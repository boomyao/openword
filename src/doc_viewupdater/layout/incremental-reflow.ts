import { pendingByOutdatedRange } from "../invalidation/range";
import { pendingByOutdatedAndResumeInfo } from "../recovery/pending-lines";
import {
  DEFAULT_STATIC_LAYOUT_CONFIG,
  measureBaseline,
  measureFontWidth,
  measureLineHeight,
  resolveFontMetrics,
} from "../measurement/font-metrics";
import { breakParagraphIntoLines, resolveParagraphLeadingWrapHint } from "./line-updater";
import { buildStaticParagraphsFromText } from "./page-updater";
import { acceptUpdatingLine, onCommitTextLine, reuseUpdatingLine } from "./updating-line";
import type {
  LayoutLineInvalidation,
  LayoutPage,
  Lookahead,
  OutdatedRange,
  PendingLine,
  Rollback,
  StaticLayoutConfig,
  StaticParagraph,
  StaticStyleSpan,
  StaticTextLine,
} from "../types";

export interface StaticDocumentLayout {
  text: string;
  config: StaticLayoutConfig;
  paragraphs: StaticParagraph[];
  styleSpans: StaticStyleSpan[];
  pages: LayoutPage[];
}

export interface StaticIncrementalLayoutResult extends StaticDocumentLayout {
  updatedPages: number[];
  reusedPages: number[];
  lineInvalidations: LayoutLineInvalidation[];
  outdatedRanges: OutdatedRange[];
  lookaheads: Lookahead[];
  rollbacks: Rollback[];
  pendingLines: PendingLine[];
  settledPos: number;
  anchorParagraphIndex: number;
  anchorPageIndex: number;
}

export interface StaticIncrementalReflowOptions {
  strategy?: "generic" | "templated";
  deltaKind?: "insert" | "delete" | "paragraph-break" | "style-change";
  deltaPos?: number;
  deltaLen?: number;
}

interface RecoveryWindow {
  begin: number;
  end: number;
}

function buildPageRect(pageIndex: number, config: StaticLayoutConfig) {
  const top = 8 + pageIndex * (config.pageHeight + config.pageGap);
  return {
    left: 467,
    top,
    right: 467 + config.pageWidth,
    bottom: top + config.pageHeight,
  };
}

function cloneLine(line: StaticTextLine, index = line.index ?? 0, top = line.top): StaticTextLine {
  return onCommitTextLine(
    {
      ...line,
      range: { ...line.range },
    },
    index,
    top,
  );
}

function clonePage(page: LayoutPage): LayoutPage {
  return {
    ...page,
    outerRect: page.outerRect ? { ...page.outerRect } : page.outerRect,
    lines: page.lines.map((line) => cloneLine(line as StaticTextLine)),
  };
}

function normalizeStyleSpans(styleSpans: StaticStyleSpan[] = []): StaticStyleSpan[] {
  return styleSpans
    .map((span) => ({ ...span }))
    .sort((left, right) => left.begin - right.begin || left.end - right.end);
}

function paragraphStyleSignature(
  paragraph: StaticParagraph,
  styleSpans: StaticStyleSpan[] = [],
): string {
  return styleSpans
    .filter((span) => span.end > paragraph.begin && span.begin < paragraph.end)
    .map((span) => ({
      begin: Math.max(0, span.begin - paragraph.begin),
      end: Math.min(paragraph.end, span.end) - paragraph.begin,
      fontFamily: span.fontFamily ?? null,
      fontSize: span.fontSize ?? null,
    }))
    .map((entry) => JSON.stringify(entry))
    .join("|");
}

function sameParagraphSurface(
  prevParagraph: StaticParagraph | undefined,
  nextParagraph: StaticParagraph | undefined,
  prevStyleSpans: StaticStyleSpan[],
  nextStyleSpans: StaticStyleSpan[],
): boolean {
  if (!prevParagraph || !nextParagraph) {
    return false;
  }
  return (
    prevParagraph.text === nextParagraph.text &&
    prevParagraph.firstLineIndent === nextParagraph.firstLineIndent &&
    prevParagraph.forcePageBreakBefore === nextParagraph.forcePageBreakBefore &&
    paragraphStyleSignature(prevParagraph, prevStyleSpans) ===
      paragraphStyleSignature(nextParagraph, nextStyleSpans)
  );
}

function findAnchorParagraphIndex(
  prevParagraphs: StaticParagraph[],
  nextParagraphs: StaticParagraph[],
  prevStyleSpans: StaticStyleSpan[],
  nextStyleSpans: StaticStyleSpan[],
): number {
  const maxCount = Math.max(prevParagraphs.length, nextParagraphs.length);
  for (let index = 0; index < maxCount; index += 1) {
    if (!sameParagraphSurface(prevParagraphs[index], nextParagraphs[index], prevStyleSpans, nextStyleSpans)) {
      return index;
    }
  }
  return Math.max(0, maxCount - 1);
}

function lineEnd(line: LayoutPage["lines"][number]): number {
  return line.range.pos + line.range.len;
}

function findPageIndexForParagraphBegin(pages: LayoutPage[], paragraphBegin: number): number {
  for (const page of pages) {
    const lastLine = page.lines.at(-1);
    if (!lastLine) {
      continue;
    }
    if (paragraphBegin <= lineEnd(lastLine)) {
      return page.layoutIndex;
    }
  }
  return Math.max(0, pages.length - 1);
}

function compareLineShape(
  left: LayoutPage["lines"][number] | undefined,
  right: LayoutPage["lines"][number] | undefined,
): boolean {
  if (!left || !right) {
    return left === right;
  }
  return (
    left.range.pos === right.range.pos &&
    left.range.len === right.range.len &&
    compareLineVisual(left, right)
  );
}

function compareLineVisual(
  left: LayoutPage["lines"][number] | undefined,
  right: LayoutPage["lines"][number] | undefined,
): boolean {
  if (!left || !right) {
    return left === right;
  }
  return (
    left.top === right.top &&
    left.bottom === right.bottom &&
    left.indentX === right.indentX &&
    left.fontSize === right.fontSize &&
    (left as { text?: string }).text === (right as { text?: string }).text
  );
}

function compareCarryLineSurface(
  left: LayoutPage["lines"][number] | undefined,
  right: LayoutPage["lines"][number] | undefined,
): boolean {
  if (!left || !right) {
    return left === right;
  }
  return (
    left.indentX === right.indentX &&
    left.fontSize === right.fontSize &&
    left.policy === right.policy &&
    (left as { text?: string }).text === (right as { text?: string }).text
  );
}

function comparePages(left: LayoutPage | undefined, right: LayoutPage | undefined): boolean {
  if (!left || !right) {
    return left === right;
  }
  if (left.lines.length !== right.lines.length) {
    return false;
  }
  for (let index = 0; index < left.lines.length; index += 1) {
    if (!compareLineShape(left.lines[index], right.lines[index])) {
      return false;
    }
  }
  return true;
}

function comparePagesVisual(left: LayoutPage | undefined, right: LayoutPage | undefined): boolean {
  if (!left || !right) {
    return left === right;
  }
  if (left.lines.length !== right.lines.length) {
    return false;
  }
  for (let index = 0; index < left.lines.length; index += 1) {
    if (!compareLineVisual(left.lines[index], right.lines[index])) {
      return false;
    }
  }
  return true;
}

function compareLineArraysVisual(
  left: LayoutPage["lines"],
  right: LayoutPage["lines"],
): boolean {
  if (left.length !== right.length) {
    return false;
  }
  for (let index = 0; index < left.length; index += 1) {
    if (!compareLineVisual(left[index], right[index])) {
      return false;
    }
  }
  return true;
}

function diffPageIndexes(prevPages: LayoutPage[], nextPages: LayoutPage[]): number[] {
  const updated = new Set<number>();
  const pageCount = Math.max(prevPages.length, nextPages.length);
  for (let index = 0; index < pageCount; index += 1) {
    if (!comparePagesVisual(prevPages[index], nextPages[index])) {
      updated.add(index);
    }
  }
  return Array.from(updated).sort((left, right) => left - right);
}

function filterLinesAfterParagraphEnd(
  page: LayoutPage | undefined,
  paragraphEnd: number,
): LayoutPage["lines"] {
  return (page?.lines ?? []).filter((line) => line.range.pos >= paragraphEnd);
}

function collapseAnchorContinuationPageDiffs(
  updatedPages: number[],
  previousPages: LayoutPage[],
  nextPages: LayoutPage[],
  previousParagraph: StaticParagraph,
  nextParagraph: StaticParagraph,
  anchorPageIndex: number,
): number[] {
  return updatedPages.filter((pageIndex) => {
    if (pageIndex <= anchorPageIndex) {
      return true;
    }
    const previousTrailingLines = filterLinesAfterParagraphEnd(
      previousPages[pageIndex],
      previousParagraph.end,
    );
    const nextTrailingLines = filterLinesAfterParagraphEnd(
      nextPages[pageIndex],
      nextParagraph.end,
    );
    if (!previousTrailingLines.length || !nextTrailingLines.length) {
      return true;
    }
    return !compareLineArraysVisual(previousTrailingLines, nextTrailingLines);
  });
}

function shiftRange(range: { pos: number; len: number } | undefined, delta: number) {
  if (!range) {
    return range;
  }
  if (delta === 0) {
    return { ...range };
  }
  return {
    pos: range.pos + delta,
    len: range.len,
  };
}

function rebasePageRanges(page: LayoutPage, delta: number): LayoutPage {
  if (delta === 0) {
    return clonePage(page);
  }
  return {
    ...clonePage(page),
    mainRange: shiftRange(page.mainRange, delta),
    lines: page.lines.map((line) => ({
      ...cloneLine(line as StaticTextLine),
      range: shiftRange(line.range, delta)!,
    })),
  };
}

function reconcileStableSuffix(
  previousPages: LayoutPage[],
  nextPages: LayoutPage[],
  anchorPageIndex: number,
  textDelta: number,
): { pages: LayoutPage[]; reusedSuffixPages: number[] } {
  if (previousPages.length !== nextPages.length) {
    return { pages: nextPages, reusedSuffixPages: [] };
  }

  const pages = nextPages.slice();
  const reusedSuffixPages: number[] = [];
  for (let index = nextPages.length - 1; index > anchorPageIndex; index -= 1) {
    const rebasedPrevious = rebasePageRanges(previousPages[index], textDelta);
    if (!comparePagesVisual(rebasedPrevious, nextPages[index])) {
      break;
    }
    pages[index] = rebasedPrevious;
    reusedSuffixPages.push(index);
  }

  reusedSuffixPages.sort((left, right) => left - right);
  return { pages, reusedSuffixPages };
}

function compactPageGroups(updatedPages: number[]): Array<{ begin: number; end: number }> {
  if (!updatedPages.length) {
    return [];
  }
  const groups: Array<{ begin: number; end: number }> = [];
  let begin = updatedPages[0];
  let end = begin;
  for (let index = 1; index < updatedPages.length; index += 1) {
    const pageIndex = updatedPages[index];
    if (pageIndex === end + 1) {
      end = pageIndex;
      continue;
    }
    groups.push({ begin, end: end + 1 });
    begin = pageIndex;
    end = pageIndex;
  }
  groups.push({ begin, end: end + 1 });
  return groups;
}

function compareLineForRecovery(
  left: LayoutPage["lines"][number] | undefined,
  right: LayoutPage["lines"][number] | undefined,
): boolean {
  return compareLineVisual(left, right);
}

function collectLineInvalidation(
  pageIndex: number,
  previousPage: LayoutPage | undefined,
  nextPage: LayoutPage | undefined,
): LayoutLineInvalidation | null {
  const previousLines = previousPage?.lines ?? [];
  const nextLines = nextPage?.lines ?? [];
  const maxLength = Math.max(previousLines.length, nextLines.length);
  if (!maxLength) {
    return null;
  }

  let beginLineIndex = 0;
  while (
    beginLineIndex < maxLength &&
    compareLineForRecovery(previousLines[beginLineIndex], nextLines[beginLineIndex])
  ) {
    beginLineIndex += 1;
  }

  if (beginLineIndex >= maxLength) {
    return null;
  }

  let previousTailIndex = previousLines.length - 1;
  let nextTailIndex = nextLines.length - 1;
  while (
    previousTailIndex >= beginLineIndex &&
    nextTailIndex >= beginLineIndex &&
    compareLineForRecovery(previousLines[previousTailIndex], nextLines[nextTailIndex])
  ) {
    previousTailIndex -= 1;
    nextTailIndex -= 1;
  }

  const endLineIndex = Math.max(beginLineIndex, nextTailIndex);
  const nextSlice = nextLines
    .slice(beginLineIndex, nextTailIndex + 1)
    .map((line) => cloneLine(line as StaticTextLine));
  const previousBeginLine = previousLines[beginLineIndex];
  const nextBeginLine = nextLines[beginLineIndex];
  const previousEndLine = previousLines[Math.max(beginLineIndex, previousTailIndex)];
  const nextEndLine = nextLines[Math.max(beginLineIndex, nextTailIndex)];
  const beginPos = Math.min(
    previousBeginLine?.range.pos ?? Number.POSITIVE_INFINITY,
    nextBeginLine?.range.pos ?? Number.POSITIVE_INFINITY,
  );
  const endPos = Math.max(
    previousEndLine ? previousEndLine.range.pos + previousEndLine.range.len : Number.NEGATIVE_INFINITY,
    nextEndLine ? nextEndLine.range.pos + nextEndLine.range.len : Number.NEGATIVE_INFINITY,
  );

  return {
    pageIndex,
    beginLineIndex,
    endLineIndex,
    beginPos: Number.isFinite(beginPos) ? beginPos : 0,
    endPos: Number.isFinite(endPos) ? endPos : 0,
    hostPath: `layout_pages[${pageIndex}]`,
    lines: nextSlice,
  };
}

function collectLineInvalidations(
  previousPages: LayoutPage[],
  nextPages: LayoutPage[],
  updatedPages: number[],
): LayoutLineInvalidation[] {
  const invalidations = updatedPages
    .map((pageIndex) => collectLineInvalidation(pageIndex, previousPages[pageIndex], nextPages[pageIndex]))
    .filter((item): item is LayoutLineInvalidation => Boolean(item));
  return refineCarryLineInvalidations(invalidations, previousPages, nextPages, updatedPages);
}

function detectLeadingCarryShift(
  previousPage: LayoutPage | undefined,
  nextPage: LayoutPage | undefined,
): { shift: number; matched: number } | null {
  const previousLines = previousPage?.lines ?? [];
  const nextLines = nextPage?.lines ?? [];
  if (!previousLines.length || !nextLines.length) {
    return null;
  }

  let best: { shift: number; matched: number } | null = null;
  const maxShift = Math.min(3, nextLines.length - 1);
  for (let shift = 1; shift <= maxShift; shift += 1) {
    let matched = 0;
    const maxComparable = Math.min(previousLines.length, nextLines.length - shift);
    while (
      matched < maxComparable &&
      compareCarryLineSurface(previousLines[matched], nextLines[matched + shift])
    ) {
      matched += 1;
    }
    if (matched < 3) {
      continue;
    }
    const nearFullCarry =
      matched >= maxComparable - 1 ||
      matched + shift >= previousLines.length - 1;
    if (!nearFullCarry) {
      continue;
    }
    if (!best || matched > best.matched) {
      best = { shift, matched };
    }
  }
  return best;
}

function refineCarryLineInvalidation(
  invalidation: LayoutLineInvalidation,
  previousPage: LayoutPage | undefined,
  nextPage: LayoutPage | undefined,
  hasLaterUpdatedPage: boolean,
): LayoutLineInvalidation {
  if (!hasLaterUpdatedPage || invalidation.beginLineIndex !== 0) {
    return invalidation;
  }

  const carryShift = detectLeadingCarryShift(previousPage, nextPage);
  if (!carryShift) {
    return invalidation;
  }

  const carryLines = (nextPage?.lines ?? [])
    .slice(0, carryShift.shift)
    .map((line) => cloneLine(line as StaticTextLine));
  const firstCarryLine = carryLines[0];
  const lastCarryLine = carryLines.at(-1);
  if (!firstCarryLine || !lastCarryLine) {
    return invalidation;
  }

  return {
    ...invalidation,
    endLineIndex: carryShift.shift - 1,
    beginPos: firstCarryLine.range.pos,
    endPos: lastCarryLine.range.pos + lastCarryLine.range.len,
    lines: carryLines,
  };
}

function refineCarryLineInvalidations(
  invalidations: LayoutLineInvalidation[],
  previousPages: LayoutPage[],
  nextPages: LayoutPage[],
  updatedPages: number[],
): LayoutLineInvalidation[] {
  const updatedPageSet = new Set(updatedPages);
  return invalidations.map((invalidation) =>
    refineCarryLineInvalidation(
      invalidation,
      previousPages[invalidation.pageIndex],
      nextPages[invalidation.pageIndex],
      updatedPageSet.has(invalidation.pageIndex + 1),
    ),
  );
}

function toOutdatedRanges(lineInvalidations: LayoutLineInvalidation[]): OutdatedRange[] {
  return lineInvalidations.map((lineInvalidation) => ({
    begin: lineInvalidation.beginPos,
    end: lineInvalidation.endPos,
    lines: lineInvalidation.lines.map((line) => cloneLine(line)),
    pageIndex: lineInvalidation.pageIndex,
    beginLineIndex: lineInvalidation.beginLineIndex,
    endLineIndex: lineInvalidation.endLineIndex,
    hostUpdater: lineInvalidation.hostPath,
    hostPath: lineInvalidation.hostPath,
  }));
}

function buildRecoveryArtifacts(
  updatedPages: number[],
  lineInvalidations: LayoutLineInvalidation[],
  options: StaticIncrementalReflowOptions,
  previousParagraphs: StaticParagraph[],
  nextParagraphs: StaticParagraph[],
  anchorParagraphIndex: number,
  outdatedRanges: OutdatedRange[],
): {
  lookaheads: Lookahead[];
  rollbacks: Rollback[];
  pendingLines: PendingLine[];
  settledPos: number;
} {
  const groups = compactPageGroups(updatedPages);
  const recoveryWindows = buildRecoveryWindows(
    lineInvalidations,
    options,
    previousParagraphs,
    nextParagraphs,
    anchorParagraphIndex,
  );
  const duplicatedRecoveryWindows = recoveryWindows.flatMap((window) => [window, window]);
  const rawLookaheads = duplicatedRecoveryWindows.length
    ? duplicatedRecoveryWindows.map((window) => ({
        begin: window.begin,
        end: window.end,
        type: "rollback" as const,
        hostPath: null,
        host_path: null,
      }))
    : groups.map((group) => ({
        begin: group.begin,
        end: group.end,
        type: "rollback" as const,
        hostPath: null,
      }));
  const rawRollbacks = duplicatedRecoveryWindows.length
    ? duplicatedRecoveryWindows.map((window) => ({
        begin: window.begin,
        end: window.end,
        hostPath: null,
        host_path: null,
      }))
    : groups.map((group) => ({
        begin: group.begin,
        end: group.end,
        hostPath: null,
      }));
  return pendingByOutdatedAndResumeInfo(
    outdatedRanges,
    rawLookaheads,
    rawRollbacks,
    lineInvalidations,
  );
}

function rangesOverlap(left: RecoveryWindow, right: RecoveryWindow): boolean {
  return left.begin < right.end && right.begin < left.end;
}

function dedupeRecoveryWindows(windows: RecoveryWindow[]): RecoveryWindow[] {
  const deduped: RecoveryWindow[] = [];
  const seen = new Set<string>();
  for (const window of windows) {
    if (!(window.end > window.begin)) {
      continue;
    }
    const key = `${window.begin}:${window.end}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    deduped.push(window);
  }
  return deduped;
}

function buildCursorRecoveryWindow(options: StaticIncrementalReflowOptions): RecoveryWindow | null {
  if (
    (options.deltaKind !== "insert" &&
      options.deltaKind !== "delete" &&
      options.deltaKind !== "paragraph-break") ||
    typeof options.deltaPos !== "number"
  ) {
    return null;
  }
  return {
    begin: options.deltaPos,
    end: options.deltaPos + Math.max(1, options.deltaLen ?? 1),
  };
}

function buildParagraphBreakRecoveryWindow(
  options: StaticIncrementalReflowOptions,
  previousParagraphs: StaticParagraph[],
  nextParagraphs: StaticParagraph[],
  anchorParagraphIndex: number,
): RecoveryWindow | null {
  if (options.deltaKind !== "paragraph-break") {
    return null;
  }
  const previousAnchor = previousParagraphs[anchorParagraphIndex];
  const nextFirst = nextParagraphs[anchorParagraphIndex];
  const nextSecond = nextParagraphs[anchorParagraphIndex + 1];
  if (!previousAnchor || !nextFirst || !nextSecond) {
    return null;
  }
  return {
    begin: nextFirst.begin,
    end: nextParagraphs[anchorParagraphIndex + 2]?.begin ?? nextSecond.end,
  };
}

function buildRecoveryWindows(
  lineInvalidations: LayoutLineInvalidation[],
  options: StaticIncrementalReflowOptions,
  previousParagraphs: StaticParagraph[],
  nextParagraphs: StaticParagraph[],
  anchorParagraphIndex: number,
): RecoveryWindow[] {
  if (!lineInvalidations.length) {
    return [];
  }

  const windows: RecoveryWindow[] = [];
  const coveredPages = new Set<number>();
  const cursorWindow = buildCursorRecoveryWindow(options);
  if (cursorWindow) {
    windows.push(cursorWindow);
    const cursorPage = lineInvalidations.find((lineInvalidation) =>
      cursorWindow.begin >= lineInvalidation.beginPos && cursorWindow.begin < lineInvalidation.endPos
    );
    if (cursorPage) {
      coveredPages.add(cursorPage.pageIndex);
    }
  }

  const paragraphBreakWindow = buildParagraphBreakRecoveryWindow(
    options,
    previousParagraphs,
    nextParagraphs,
    anchorParagraphIndex,
  );
  if (paragraphBreakWindow) {
    windows.push(paragraphBreakWindow);
    lineInvalidations.forEach((lineInvalidation) => {
      if (
        rangesOverlap(paragraphBreakWindow, {
          begin: lineInvalidation.beginPos,
          end: lineInvalidation.endPos,
        })
      ) {
        coveredPages.add(lineInvalidation.pageIndex);
      }
    });
  }

  lineInvalidations.forEach((lineInvalidation) => {
    if (coveredPages.has(lineInvalidation.pageIndex)) {
      return;
    }
    windows.push({
      begin: lineInvalidation.beginPos,
      end: lineInvalidation.endPos,
    });
  });

  return dedupeRecoveryWindows(windows);
}

function paragraphLineTemplates(
  pages: LayoutPage[],
  paragraph: StaticParagraph,
): StaticTextLine[] {
  return pages
    .flatMap((page) => page.lines)
    .filter((line) => {
      const begin = line.range.pos;
      const end = line.range.pos + line.range.len;
      return begin >= paragraph.begin && end <= paragraph.end;
    })
    .map((line) => cloneLine(line as StaticTextLine));
}

function segmentTextByTargets(text: string, targets: number[]): string[] {
  if (!text.length) {
    return [""];
  }
  const normalizedTargets = targets.filter((target) => target > 0);
  const fallbackTarget = normalizedTargets.at(-1) ?? text.length;
  const segments: string[] = [];
  let offset = 0;
  let targetIndex = 0;
  while (offset < text.length) {
    const target = normalizedTargets[targetIndex] ?? fallbackTarget;
    const nextOffset = Math.min(text.length, offset + Math.max(1, target));
    segments.push(text.slice(offset, nextOffset));
    offset = nextOffset;
    targetIndex += 1;
  }
  return segments;
}

function isCjkChar(char: string): boolean {
  return /[\u4e00-\u9fff]/u.test(char);
}

function leadingParenthesizedAsciiToken(text: string): string | null {
  return text.match(/^[（(][A-Za-z]{1,4}/)?.[0] ?? null;
}

function leadingCjkRunLength(text: string): number {
  let count = 0;
  while (count < text.length && isCjkChar(text[count] ?? "")) {
    count += 1;
  }
  return count;
}

function trailingCjkRunLength(text: string): number {
  let count = 0;
  while (count < text.length && isCjkChar(text[text.length - count - 1] ?? "")) {
    count += 1;
  }
  return count;
}

function shiftTemplatedBoundary(
  left: string,
  right: string,
  shift: number,
): { left: string; right: string } | null {
  if (shift === 0) {
    return { left, right };
  }
  if (shift > 0) {
    if (right.length <= shift) {
      return null;
    }
    return {
      left: `${left}${right.slice(0, shift)}`,
      right: right.slice(shift),
    };
  }
  const amount = Math.abs(shift);
  if (left.length <= amount) {
    return null;
  }
  return {
    left: left.slice(0, -amount),
    right: `${left.slice(-amount)}${right}`,
  };
}

function resolveTemplateMetrics(
  template: StaticTextLine | undefined,
  config: StaticLayoutConfig,
) {
  if (!template) {
    return resolveFontMetrics(config.defaultFontFamily, config.defaultFontSize);
  }
  const family =
    template.policy === "title"
      ? config.titleFontFamily
      : config.defaultFontFamily;
  return resolveFontMetrics(family, template.fontSize ?? config.defaultFontSize);
}

function scoreTemplatedBoundary(
  left: string,
  right: string,
  targetLeft: number,
  leftTemplate: StaticTextLine | undefined,
  config: StaticLayoutConfig,
  targetRight?: number,
  rightTemplate?: StaticTextLine,
): number {
  let score = Math.pow(Math.abs(left.length - targetLeft), 2) * 2;
  if (typeof targetRight === "number") {
    score += Math.pow(Math.abs(right.length - targetRight), 2);
  }

  const leftMetrics = resolveTemplateMetrics(leftTemplate, config);
  const leftAvailableWidth = config.contentWidth - (leftTemplate?.indentX ?? 0);
  const leftMeasuredWidth = measureFontWidth(left, leftMetrics);
  const leftSlack = Math.max(0, leftAvailableWidth - leftMeasuredWidth) / Math.max(1, leftMetrics.size);
  const leftOverflow = Math.max(0, leftMeasuredWidth - leftAvailableWidth - 1.2) / Math.max(1, leftMetrics.size);
  score += leftSlack * leftSlack * 4;
  score += leftOverflow * leftOverflow * 80;
  if (leftTemplate) {
    const leftWidthDelta =
      Math.abs(leftMeasuredWidth - leftTemplate.measuredWidth) /
      Math.max(1, leftMetrics.size);
    score += leftWidthDelta * leftWidthDelta * 2;
  }

  if (rightTemplate) {
    const rightMetrics = resolveTemplateMetrics(rightTemplate, config);
    const rightAvailableWidth = config.contentWidth - (rightTemplate.indentX ?? 0);
    const rightMeasuredWidth = measureFontWidth(right, rightMetrics);
    const rightSlack =
      Math.max(0, rightAvailableWidth - rightMeasuredWidth) / Math.max(1, rightMetrics.size);
    const rightOverflow =
      Math.max(0, rightMeasuredWidth - rightAvailableWidth - 1.2) / Math.max(1, rightMetrics.size);
    score += rightSlack * rightSlack * 2;
    score += rightOverflow * rightOverflow * 40;
    const rightWidthDelta =
      Math.abs(rightMeasuredWidth - rightTemplate.measuredWidth) /
      Math.max(1, rightMetrics.size);
    score += rightWidthDelta * rightWidthDelta;
  }

  if (!right.length) {
    return score + 500;
  }

  const leftLast = left.at(-1) ?? "";
  const rightFirst = right.at(0) ?? "";
  if (/[（《【“‘([{]$/.test(left)) {
    score += 120;
  }
  if (/^[，。；：、）》】”’！？,.!?;:)\]}]/.test(right)) {
    score += 120;
  }

  if (isCjkChar(leftLast) && isCjkChar(rightFirst)) {
    if (trailingCjkRunLength(left) === 1) {
      score += 90;
    }
    if (leadingCjkRunLength(right) === 1) {
      score += 90;
    }
  }

  const leadingToken = leadingParenthesizedAsciiToken(right);
  if (leadingToken) {
    const mergedTokenWidth = measureFontWidth(`${left}${leadingToken}`, leftMetrics);
    if (mergedTokenWidth <= leftAvailableWidth + 1.2) {
      score += 220;
    } else if (left.length + leadingToken.length <= targetLeft + 2) {
      score += 60;
    }
  }

  return score;
}

function rebalanceTemplatedSegments(
  segments: string[],
  targetLengths: number[],
  templates: StaticTextLine[] = [],
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
  options: { aggressiveLeadingCjkFill?: boolean } = {},
): string[] {
  if (segments.length < 2) {
    return segments;
  }

  const nextSegments = [...segments];

  for (let index = 0; index < nextSegments.length - 1; index += 1) {
    const leftTemplate = templates[index];
    const rightTemplate = templates[index + 1];
    const leftMetrics = resolveTemplateMetrics(leftTemplate, config);
    const leftAvailableWidth = config.contentWidth - (leftTemplate?.indentX ?? 0);
    let left = nextSegments[index] ?? "";
    let right = nextSegments[index + 1] ?? "";
    const forcedLeadingToken = leadingParenthesizedAsciiToken(right);
    if (forcedLeadingToken && right.length > forcedLeadingToken.length) {
      left = `${left}${forcedLeadingToken}`;
      right = right.slice(forcedLeadingToken.length);
    }
    let movedLeadingCjk = 0;
    while (
      movedLeadingCjk < 2 &&
      right.length > 1 &&
      isCjkChar(left.at(-1) ?? "") &&
      isCjkChar(right.at(0) ?? "")
    ) {
      const nextLeft = `${left}${right[0] ?? ""}`;
      if (
        !options.aggressiveLeadingCjkFill ||
        movedLeadingCjk > 0
      ) {
        if (measureFontWidth(nextLeft, leftMetrics) > leftAvailableWidth + 1.2) {
          break;
        }
      }
      left = nextLeft;
      right = right.slice(1);
      movedLeadingCjk += 1;
    }
    nextSegments[index] = left;
    nextSegments[index + 1] = right;
    const targetLeft = targetLengths[index] ?? left.length;
    const targetRight = targetLengths[index + 1];
    const shifts = new Set<number>([0]);
    const leadingToken = leadingParenthesizedAsciiToken(right);
    if (leadingToken) {
      shifts.add(leadingToken.length);
    }

    const leadingRun = Math.min(2, leadingCjkRunLength(right));
    for (let amount = 1; amount <= leadingRun; amount += 1) {
      shifts.add(amount);
    }

    const trailingRun = Math.min(2, trailingCjkRunLength(left));
    if (!(options.aggressiveLeadingCjkFill && movedLeadingCjk > 0)) {
      for (let amount = 1; amount <= trailingRun; amount += 1) {
        shifts.add(-amount);
      }
    }

    let bestBoundary = { left, right };
    let bestScore = scoreTemplatedBoundary(
      left,
      right,
      targetLeft,
      leftTemplate,
      config,
      targetRight,
      rightTemplate,
    );
    for (const shift of shifts) {
      const candidate = shiftTemplatedBoundary(left, right, shift);
      if (!candidate) {
        continue;
      }
      const score = scoreTemplatedBoundary(
        candidate.left,
        candidate.right,
        targetLeft,
        leftTemplate,
        config,
        targetRight,
        rightTemplate,
      );
      if (score < bestScore - 0.001) {
        bestBoundary = candidate;
        bestScore = score;
      }
    }

    nextSegments[index] = bestBoundary.left;
    nextSegments[index + 1] = bestBoundary.right;
  }

  return nextSegments;
}

function buildTemplatedLines(
  paragraph: StaticParagraph,
  segments: string[],
  templates: StaticTextLine[],
  config: StaticLayoutConfig,
): StaticTextLine[] {
  const fallbackFontSize = templates[0]?.fontSize ?? config.defaultFontSize;
  const fallbackMetrics = resolveFontMetrics(config.defaultFontFamily, fallbackFontSize);
  const fallbackLineHeight = measureLineHeight(fallbackMetrics, paragraph.style ?? "body", config);
  let top = 0;
  let pos = paragraph.begin;

  return segments.map((segment, index) => {
    const template = templates[Math.min(index, templates.length - 1)];
    const lineHeight = template ? template.bottom - template.top : fallbackLineHeight;
    const baseline = template?.baseline ?? measureBaseline(lineHeight, config);
    const fontSize = template?.fontSize ?? fallbackFontSize;
    const metrics = resolveFontMetrics(config.defaultFontFamily, fontSize);
    const nextLine: StaticTextLine = {
      index,
      range: { pos, len: segment.length },
      text: segment,
      top,
      bottom: top + lineHeight,
      baseline,
      indentX: index === 0 ? (paragraph.firstLineIndent ?? template?.indentX ?? 0) : 0,
      fontSize,
      measuredWidth: measureFontWidth(segment, metrics),
      policy: template?.policy ?? paragraph.style ?? "body",
    };
    pos += segment.length;
    top += lineHeight;
    return nextLine;
  });
}

function buildStableSuffixLines(
  paragraph: StaticParagraph,
  prefixTextLength: number,
  prefixLineCount: number,
  prefixBottom: number,
  templates: StaticTextLine[],
): StaticTextLine[] {
  let top = prefixBottom;
  let pos = paragraph.begin + prefixTextLength;
  return templates.map((template, index) => {
    const lineHeight = template.bottom - template.top;
    const candidate: StaticTextLine = {
      ...cloneLine(template),
      index: prefixLineCount + index,
      range: { pos, len: template.text.length },
      top,
      bottom: top + lineHeight,
      indentX: prefixLineCount === 0 && index === 0
        ? (paragraph.firstLineIndent ?? template.indentX ?? 0)
        : 0,
    };
    const nextLine =
      reuseUpdatingLine(template, candidate, {
        usableHeight: Number.POSITIVE_INFINITY,
      }) ?? candidate;
    pos += template.text.length;
    top += lineHeight;
    return nextLine;
  });
}

function tryBuildLeadingHintSuffixLines(
  paragraph: StaticParagraph,
  templates: StaticTextLine[],
  config: StaticLayoutConfig,
): StaticTextLine[] | null {
  const leadingHintLines = resolveParagraphLeadingWrapHint(paragraph.text, config);
  if (!leadingHintLines?.length) {
    return null;
  }
  const prefixTextLength = leadingHintLines.reduce((sum, line) => sum + line.length, 0);
  const prefixLines = buildTemplatedLines(paragraph, leadingHintLines, templates, config);
  const suffixTemplates = templates.slice(leadingHintLines.length);
  const suffixText = paragraph.text.slice(prefixTextLength);
  const suffixJoined = suffixTemplates.map((line) => line.text).join("");
  if (suffixTemplates.length && suffixJoined === suffixText) {
    return prefixLines.concat(
      buildStableSuffixLines(
        paragraph,
        prefixTextLength,
        prefixLines.length,
        prefixLines.at(-1)?.bottom ?? 0,
        suffixTemplates,
      ),
    );
  }
  if (!suffixText.length) {
    return prefixLines;
  }
  const remainderParagraph: StaticParagraph = {
    ...paragraph,
    begin: paragraph.begin + prefixTextLength,
    text: suffixText,
    firstLineIndent: 0,
  };
  const remainderLines = breakParagraphIntoLines(remainderParagraph, { config }).map((line, index) =>
    cloneLine(
      {
        ...line,
        index: prefixLines.length + index,
      } as StaticTextLine,
      prefixLines.length + index,
      (prefixLines.at(-1)?.bottom ?? 0) + line.top,
    ),
  );
  return prefixLines.concat(remainderLines);
}

function buildReconciledTemplatedLines(
  paragraph: StaticParagraph,
  targetLengths: number[],
  templates: StaticTextLine[],
  config: StaticLayoutConfig,
  minPrefixTemplateCount = 1,
  options: { aggressiveLeadingCjkFill?: boolean } = {},
): StaticTextLine[] {
  const defaultSegments = rebalanceTemplatedSegments(
    segmentTextByTargets(paragraph.text, targetLengths),
    targetLengths,
    templates,
    config,
    options,
  );
  if (!templates.length) {
    return buildTemplatedLines(paragraph, defaultSegments, templates, config);
  }

  let stableSuffixStart = templates.length;
  let stableSuffixText = "";
  for (let index = templates.length - 1; index >= 0; index -= 1) {
    const candidateSuffix = `${templates[index].text}${stableSuffixText}`;
    if (!paragraph.text.endsWith(candidateSuffix)) {
      break;
    }
    stableSuffixStart = index;
    stableSuffixText = candidateSuffix;
  }

  if (!stableSuffixText.length || stableSuffixStart < minPrefixTemplateCount) {
    return buildTemplatedLines(paragraph, defaultSegments, templates, config);
  }

  const prefixText = paragraph.text.slice(0, paragraph.text.length - stableSuffixText.length);
  const prefixTemplates = templates.slice(0, stableSuffixStart);
  const prefixTargetLengths = targetLengths.slice(0, prefixTemplates.length);
  const prefixSegments = rebalanceTemplatedSegments(
    segmentTextByTargets(prefixText, prefixTargetLengths),
    prefixTargetLengths,
    prefixTemplates,
    config,
    options,
  );
  const prefixLines = buildTemplatedLines(
    paragraph,
    prefixSegments,
    prefixTemplates,
    config,
  );
  const suffixLines = buildStableSuffixLines(
    paragraph,
    prefixText.length,
    prefixLines.length,
    prefixLines.at(-1)?.bottom ?? 0,
    templates.slice(stableSuffixStart),
  );
  return prefixLines.concat(suffixLines);
}

function deriveSameParagraphTemplateLines(
  previousPages: LayoutPage[],
  previousParagraph: StaticParagraph,
  nextParagraph: StaticParagraph,
  config: StaticLayoutConfig,
): StaticTextLine[] | null {
  const templates = paragraphLineTemplates(previousPages, previousParagraph);
  if (!templates.length) {
    return null;
  }
  const hintedLines = tryBuildLeadingHintSuffixLines(nextParagraph, templates, config);
  if (hintedLines) {
    return hintedLines;
  }
  let fixedLeadingCount = 0;
  let fixedLeadingTextLength = 0;
  while (fixedLeadingCount < templates.length) {
    const templateText = templates[fixedLeadingCount]?.text ?? "";
    if (!templateText.length) {
      break;
    }
    if (nextParagraph.text.slice(fixedLeadingTextLength, fixedLeadingTextLength + templateText.length) !== templateText) {
      break;
    }
    fixedLeadingTextLength += templateText.length;
    fixedLeadingCount += 1;
  }

  if (
    fixedLeadingCount > 0 &&
    leadingParenthesizedAsciiToken(nextParagraph.text.slice(fixedLeadingTextLength))
  ) {
    fixedLeadingCount -= 1;
    fixedLeadingTextLength -= templates[fixedLeadingCount]?.text.length ?? 0;
  }

  if (fixedLeadingCount > 0 && fixedLeadingCount < templates.length) {
    const fixedLeadingSegments = templates.slice(0, fixedLeadingCount).map((line) => line.text);
    const remainingText = nextParagraph.text.slice(fixedLeadingTextLength);
    const remainingTemplates = templates.slice(fixedLeadingCount);
    const remainingTargets = remainingTemplates.map((line) => line.range.len);
    const rebalancedSegments = rebalanceTemplatedSegments(
      segmentTextByTargets(remainingText, remainingTargets),
      remainingTargets,
      remainingTemplates,
      config,
      { aggressiveLeadingCjkFill: true },
    );
    return buildTemplatedLines(
      nextParagraph,
      fixedLeadingSegments.concat(rebalancedSegments),
      templates,
      config,
    );
  }
  const targetLengths = templates.map((line) => line.range.len);
  return buildReconciledTemplatedLines(
    nextParagraph,
    targetLengths,
    templates,
    config,
    1,
    { aggressiveLeadingCjkFill: true },
  );
}

function deriveSplitParagraphTemplateLines(
  previousPages: LayoutPage[],
  previousParagraph: StaticParagraph,
  firstParagraph: StaticParagraph,
  secondParagraph: StaticParagraph,
  config: StaticLayoutConfig,
): { first: StaticTextLine[]; second: StaticTextLine[] } | null {
  const templates = paragraphLineTemplates(previousPages, previousParagraph);
  if (!templates.length) {
    return null;
  }

  const targetLengths = templates.map((line) => line.range.len);
  const splitOffset = firstParagraph.text.length;
  const firstTargets: number[] = [];
  let secondStartIndex = 0;
  let consumed = 0;
  for (let index = 0; index < targetLengths.length; index += 1) {
    const target = targetLengths[index];
    const nextConsumed = consumed + target;
    if (splitOffset >= nextConsumed) {
      firstTargets.push(target);
      consumed = nextConsumed;
      secondStartIndex = index + 1;
      continue;
    }
    if (splitOffset > consumed) {
      firstTargets.push(splitOffset - consumed);
      secondStartIndex = index;
    } else {
      secondStartIndex = index;
    }
    break;
  }

  const secondTargets = targetLengths.slice(secondStartIndex);
  const secondTemplateSlice = templates.slice(Math.min(secondStartIndex, templates.length - 1));
  const hintedSecondLines = tryBuildLeadingHintSuffixLines(secondParagraph, secondTemplateSlice, config);
  return {
    first: buildTemplatedLines(
      firstParagraph,
      segmentTextByTargets(firstParagraph.text, firstTargets.length ? firstTargets : [splitOffset]),
      templates,
      config,
    ),
    second:
      hintedSecondLines ??
      buildReconciledTemplatedLines(
        secondParagraph,
        secondTargets.length ? secondTargets : [templates.at(-1)?.range.len ?? secondParagraph.text.length],
        secondTemplateSlice,
        config,
        2,
      ),
  };
}

export function buildStaticDocumentLayout(
  text: string,
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
  styleSpans: StaticStyleSpan[] = [],
): StaticDocumentLayout {
  const paragraphs = buildStaticParagraphsFromText(text, config);
  const pages: LayoutPage[] = [];
  let currentLines: StaticTextLine[] = [];
  let currentTop = 0;

  const commitPage = () => {
    pages.push({
      layoutIndex: pages.length,
      pageNum: pages.length + 1,
      outerRect: buildPageRect(pages.length, config),
      lines: currentLines.map((line) => cloneLine(line)),
    });
    currentLines = [];
    currentTop = 0;
  };

  for (const paragraph of paragraphs) {
    const forcePageBreakBefore = paragraph.forcePageBreakBefore || paragraph.text.startsWith("\f");
    if (forcePageBreakBefore && currentLines.length) {
      commitPage();
    }

    const lines = breakParagraphIntoLines(paragraph, { config, styleSpans });
    for (const line of lines) {
      const acceptance = acceptUpdatingLine({
        lastLine: currentLines.at(-1),
        updatingLine: cloneLine(line, currentLines.length, currentTop),
        updatingLineTop: currentTop,
        hostState: {
          host: {
            usableHeight: config.contentHeight,
            maxBottomBorder: 0,
            maxBottomMargin: 0,
          },
          curPolicyNames: line.linePolicy ? [line.linePolicy] : ["text"],
        },
      });
      if (currentLines.length && !acceptance.accepted) {
        commitPage();
      }
      currentLines.push(cloneLine(line, currentLines.length, currentTop));
      currentTop += line.bottom - line.top;
    }
  }

  if (currentLines.length || !pages.length) {
    commitPage();
  }

  return {
    text,
    config,
    paragraphs,
    styleSpans: normalizeStyleSpans(styleSpans),
    pages,
  };
}

export function reflowStaticDocumentIncrementally(
  previous: StaticDocumentLayout,
  nextText: string,
  nextStyleSpans: StaticStyleSpan[] = previous.styleSpans,
  options: StaticIncrementalReflowOptions = {},
): StaticIncrementalLayoutResult {
  const normalizedNextStyleSpans = normalizeStyleSpans(nextStyleSpans);
  const nextParagraphs = buildStaticParagraphsFromText(nextText, previous.config);
  const anchorParagraphIndex = findAnchorParagraphIndex(
    previous.paragraphs,
    nextParagraphs,
    previous.styleSpans,
    normalizedNextStyleSpans,
  );
  const anchorParagraph =
    nextParagraphs[anchorParagraphIndex] ??
    previous.paragraphs[Math.min(anchorParagraphIndex, previous.paragraphs.length - 1)];
  const anchorBegin = anchorParagraph?.begin ?? 0;
  const anchorPageIndex = findPageIndexForParagraphBegin(previous.pages, anchorBegin);
  const templatedLinesByParagraphIndex = new Map<number, StaticTextLine[]>();
  const previousAnchorParagraph = previous.paragraphs[anchorParagraphIndex];
  const nextAnchorParagraph = nextParagraphs[anchorParagraphIndex];
  const hasAnchorStyleSpan = normalizedNextStyleSpans.some(
    (span) =>
      span.end > (nextAnchorParagraph?.begin ?? Number.MAX_SAFE_INTEGER) &&
      span.begin < (nextAnchorParagraph?.end ?? Number.MIN_SAFE_INTEGER),
  );
  if (options.strategy === "templated" && previousAnchorParagraph && nextAnchorParagraph && !hasAnchorStyleSpan) {
    if (
      nextParagraphs.length === previous.paragraphs.length + 1 &&
      nextParagraphs[anchorParagraphIndex + 1] &&
      previousAnchorParagraph.text ===
        `${nextAnchorParagraph.text}${nextParagraphs[anchorParagraphIndex + 1].text}`
    ) {
      const splitLines = deriveSplitParagraphTemplateLines(
        previous.pages,
        previousAnchorParagraph,
        nextAnchorParagraph,
        nextParagraphs[anchorParagraphIndex + 1],
        previous.config,
      );
      if (splitLines) {
        templatedLinesByParagraphIndex.set(anchorParagraphIndex, splitLines.first);
        templatedLinesByParagraphIndex.set(anchorParagraphIndex + 1, splitLines.second);
      }
    } else if (nextParagraphs.length === previous.paragraphs.length) {
      const templatedLines = deriveSameParagraphTemplateLines(
        previous.pages,
        previousAnchorParagraph,
        nextAnchorParagraph,
        previous.config,
      );
      if (templatedLines) {
        templatedLinesByParagraphIndex.set(anchorParagraphIndex, templatedLines);
      }
    }
  }

  const reusedPages = previous.pages.slice(0, anchorPageIndex).map(clonePage);
  const anchorPrefixLines = (previous.pages[anchorPageIndex]?.lines ?? [])
    .filter((line) => line.range.pos < anchorBegin)
    .map((line) => cloneLine(line as StaticTextLine));

  const rebuiltPages: LayoutPage[] = [];
  let pageIndex = anchorPageIndex;
  let currentLines = anchorPrefixLines.slice();
  let currentTop = currentLines.at(-1)?.bottom ?? 0;

  const commitPage = () => {
    rebuiltPages.push({
      layoutIndex: pageIndex,
      pageNum: pageIndex + 1,
      outerRect: buildPageRect(pageIndex, previous.config),
      lines: currentLines.map((line) => cloneLine(line)),
    });
    pageIndex += 1;
    currentLines = [];
    currentTop = 0;
  };

  for (const paragraph of nextParagraphs.slice(anchorParagraphIndex)) {
    const forcePageBreakBefore = paragraph.forcePageBreakBefore || paragraph.text.startsWith("\f");
    if (forcePageBreakBefore && currentLines.length) {
      commitPage();
    }

    const lines =
      templatedLinesByParagraphIndex.get(paragraph.index) ??
      breakParagraphIntoLines(paragraph, {
        config: previous.config,
        styleSpans: normalizedNextStyleSpans,
      });
    for (const line of lines) {
      const acceptance = acceptUpdatingLine({
        lastLine: currentLines.at(-1),
        updatingLine: cloneLine(line, currentLines.length, currentTop),
        updatingLineTop: currentTop,
        hostState: {
          host: {
            usableHeight: previous.config.contentHeight,
            maxBottomBorder: 0,
            maxBottomMargin: 0,
          },
          curPolicyNames: line.linePolicy ? [line.linePolicy] : ["text"],
        },
      });
      if (currentLines.length && !acceptance.accepted) {
        commitPage();
      }
      currentLines.push(cloneLine(line, currentLines.length, currentTop));
      currentTop += line.bottom - line.top;
    }
  }

  if (currentLines.length || !rebuiltPages.length) {
    commitPage();
  }

  const rebuilt = reusedPages.concat(
    rebuiltPages.map((page, index) => ({
      ...page,
      layoutIndex: reusedPages.length + index,
      pageNum: reusedPages.length + index + 1,
      outerRect: buildPageRect(reusedPages.length + index, previous.config),
    })),
  );
  const reconciled = reconcileStableSuffix(
    previous.pages,
    rebuilt,
    anchorPageIndex,
    nextText.length - previous.text.length,
  );
  const pages = reconciled.pages;
  const rawUpdatedPages = diffPageIndexes(previous.pages, pages);
  const updatedPages =
    options.strategy === "templated" &&
    previousAnchorParagraph &&
    nextAnchorParagraph &&
    nextParagraphs.length === previous.paragraphs.length &&
    !hasAnchorStyleSpan
      ? collapseAnchorContinuationPageDiffs(
          rawUpdatedPages,
          previous.pages,
          pages,
          previousAnchorParagraph,
          nextAnchorParagraph,
          anchorPageIndex,
        )
      : rawUpdatedPages;
  const lineInvalidations = collectLineInvalidations(previous.pages, pages, updatedPages);
  const outdatedRanges = lineInvalidations.length
    ? toOutdatedRanges(lineInvalidations)
    : (() => {
        const outdated = pendingByOutdatedRange({
          pos: anchorBegin,
          len: Math.max(previous.text.length, nextText.length) - anchorBegin,
        });
        return outdated ? [outdated] : [];
      })();
  const recovery = buildRecoveryArtifacts(
    updatedPages,
    lineInvalidations,
    options,
    previous.paragraphs,
    nextParagraphs,
    anchorParagraphIndex,
    outdatedRanges,
  );
  const reusedPageIndexes = Array.from(
    new Set(
      reusedPages
        .map((page) => page.layoutIndex)
        .concat(reconciled.reusedSuffixPages)
        .concat(
          Array.from({ length: pages.length }, (_, index) => index).filter(
            (pageIndex) => !updatedPages.includes(pageIndex),
          ),
        ),
    ),
  ).sort((left, right) => left - right);

  return {
    text: nextText,
    config: previous.config,
    paragraphs: nextParagraphs,
    styleSpans: normalizedNextStyleSpans,
    pages,
    updatedPages,
    reusedPages: reusedPageIndexes,
    lineInvalidations,
    outdatedRanges,
    lookaheads: recovery.lookaheads,
    rollbacks: recovery.rollbacks,
    pendingLines: recovery.pendingLines,
    settledPos: recovery.settledPos,
    anchorParagraphIndex,
    anchorPageIndex,
  };
}
