import { pendingByOutdatedRange } from "../invalidation/range";
import { closureRollback, resumeByLookaheads } from "../recovery/lookahead";
import { DEFAULT_STATIC_LAYOUT_CONFIG } from "../measurement/font-metrics";
import { breakParagraphIntoLines } from "./line-updater";
import { buildStaticParagraphsFromText } from "./page-updater";
import type {
  LayoutPage,
  Lookahead,
  OutdatedRange,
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
  outdatedRanges: OutdatedRange[];
  lookaheads: Lookahead[];
  rollbacks: Rollback[];
  anchorParagraphIndex: number;
  anchorPageIndex: number;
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
  const height = line.bottom - line.top;
  return {
    ...line,
    range: { ...line.range },
    index,
    top,
    bottom: top + height,
  };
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
    left.top === right.top &&
    left.bottom === right.bottom &&
    left.indentX === right.indentX &&
    left.fontSize === right.fontSize &&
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

function diffPageIndexes(prevPages: LayoutPage[], nextPages: LayoutPage[]): number[] {
  const updated = new Set<number>();
  const pageCount = Math.max(prevPages.length, nextPages.length);
  for (let index = 0; index < pageCount; index += 1) {
    if (!comparePages(prevPages[index], nextPages[index])) {
      updated.add(index);
    }
  }
  return Array.from(updated).sort((left, right) => left - right);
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

function buildRecoveryArtifacts(updatedPages: number[]): { lookaheads: Lookahead[]; rollbacks: Rollback[] } {
  const groups = compactPageGroups(updatedPages);
  const rawLookaheads = groups.map((group) => ({
    begin: group.begin,
    end: group.end,
    type: "rollback" as const,
    hostPath: null,
  }));
  const rawRollbacks = groups.map((group) => ({
    begin: group.begin,
    end: group.end,
    hostPath: null,
  }));
  return {
    lookaheads: resumeByLookaheads(rawLookaheads),
    rollbacks: closureRollback(rawRollbacks),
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
      const lineHeight = line.bottom - line.top;
      if (currentLines.length && currentTop + lineHeight > config.contentHeight) {
        commitPage();
      }
      currentLines.push(cloneLine(line, currentLines.length, currentTop));
      currentTop += lineHeight;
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

    const lines = breakParagraphIntoLines(paragraph, {
      config: previous.config,
      styleSpans: normalizedNextStyleSpans,
    });
    for (const line of lines) {
      const lineHeight = line.bottom - line.top;
      if (currentLines.length && currentTop + lineHeight > previous.config.contentHeight) {
        commitPage();
      }
      currentLines.push(cloneLine(line, currentLines.length, currentTop));
      currentTop += lineHeight;
    }
  }

  if (currentLines.length || !rebuiltPages.length) {
    commitPage();
  }

  const pages = reusedPages.concat(
    rebuiltPages.map((page, index) => ({
      ...page,
      layoutIndex: reusedPages.length + index,
      pageNum: reusedPages.length + index + 1,
      outerRect: buildPageRect(reusedPages.length + index, previous.config),
    })),
  );
  const updatedPages = diffPageIndexes(previous.pages, pages);
  const outdated = pendingByOutdatedRange({
    pos: anchorBegin,
    len: Math.max(previous.text.length, nextText.length) - anchorBegin,
  });
  const recovery = buildRecoveryArtifacts(updatedPages);

  return {
    text: nextText,
    config: previous.config,
    paragraphs: nextParagraphs,
    styleSpans: normalizedNextStyleSpans,
    pages,
    updatedPages,
    reusedPages: reusedPages.map((page) => page.layoutIndex),
    outdatedRanges: outdated ? [outdated] : [],
    lookaheads: recovery.lookaheads,
    rollbacks: recovery.rollbacks,
    anchorParagraphIndex,
    anchorPageIndex,
  };
}
