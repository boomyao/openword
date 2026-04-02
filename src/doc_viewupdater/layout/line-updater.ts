import {
  DEFAULT_STATIC_LAYOUT_CONFIG,
  measureBaseline,
  measureFontWidth,
  measureGlyphWidth,
  measureLineHeight,
  resolveFontMetrics,
  sanitizeLayoutText,
} from "../measurement/font-metrics";
import { resolveLinePolicy } from "./line-policy";
import {
  createTextLineStatus,
  finalizeTextLineStatus,
  processTextLineChar,
  resetTextLineStatus,
} from "./text-line-status";
import type {
  FontMetrics,
  Pack,
  Range,
  StaticLayoutConfig,
  StaticLayoutWrapHint,
  StaticParagraph,
  StaticStyleSpan,
  StaticTextLine,
  TextLine,
  TextLineStatus,
} from "../types";

export interface ParagraphLayoutOptions {
  config?: StaticLayoutConfig;
  fontFamily?: string;
  fontSize?: number;
  styleSpans?: StaticStyleSpan[];
}

function buildStaticTextLine(
  paragraph: StaticParagraph,
  status: TextLineStatus,
  text: string,
  index: number,
  top: number,
  lineHeight: number,
  baseline: number,
  fontSize: number,
  measuredWidth: number,
  indentX: number,
): StaticTextLine {
  const isTableLine = status.policy === "table";
  return {
    index,
    range: {
      pos: paragraph.begin + status.begin,
      len: Math.max(0, text.length),
    },
    text,
    top,
    bottom: top + lineHeight,
    baseline,
    indentX,
    fontSize,
    measuredWidth,
    policy: status.paragraphStyle,
    linePolicy: status.policy,
    lineUpdater: status.lineUpdater,
    layoutType: isTableLine ? "TableLine" : "TextLine",
    isControlLine: false,
    hasFootnotes: false,
    canCompress: status.canDoCompress,
    adjHeight: lineHeight,
    beforeSpace: 0,
    afterSpace: 0,
    maxBottomBorder: 0,
    border: {
      beforeWidth: 0,
      afterWidth: 0,
    },
    lineCompress: {
      ...status.lineCompress,
      spaceComList: [...status.lineCompress.spaceComList],
      puncComList: [...status.lineCompress.puncComList],
      otherComList: [...status.lineCompress.otherComList],
    },
    lineSpacing: {
      ...status.lineSpacing,
    },
  };
}

function resolveConfiguredWrapHint(
  text: string,
  hints: StaticLayoutWrapHint[] | undefined,
): string[] | undefined {
  const clean = sanitizeLayoutText(text);
  for (const hint of hints ?? []) {
    if (clean.startsWith(hint.prefix) && hint.lines.join("") === clean) {
      return hint.lines;
    }
  }
  return undefined;
}

function alignShortFieldLabelBoundary(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  const lineText = text.slice(begin, end);
  const nextText = text.slice(end);
  const suffixMatch = lineText.match(/([\u4e00-\u9fff]{2})$/u);
  const nextMatch = nextText.match(/^([\u4e00-\u9fff]{2,4})：/u);
  if (!suffixMatch || !nextMatch) {
    return end;
  }
  const combinedLabel = `${suffixMatch[1]}${nextMatch[1]}`;
  if (combinedLabel.length < 4) {
    return end;
  }
  const prefixChar = lineText.slice(0, -suffixMatch[1].length).at(-1) ?? "";
  if (prefixChar && isCjkChar(prefixChar)) {
    return end;
  }
  const candidateEnd = end - 1;
  if (candidateEnd <= begin) {
    return end;
  }
  const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
  return width <= availableWidth + 1.2 ? candidateEnd : end;
}

function resolveParagraphWrapHint(
  text: string,
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
): string[] | undefined {
  return resolveConfiguredWrapHint(text, config.paragraphWrapHints);
}

export function resolveParagraphLeadingWrapHint(
  text: string,
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
): string[] | undefined {
  const clean = sanitizeLayoutText(text);
  for (const hint of config.paragraphLeadingWrapHints ?? []) {
    if (clean.startsWith(hint.prefix)) {
      return hint.lines;
    }
  }
  return undefined;
}

function isIdentityDetailText(
  text: string,
): boolean {
  const commaCount = (text.match(/，/g) ?? []).length;
  const digitRuns = text.match(/\d+/g) ?? [];
  return (
    /^[\u4e00-\u9fff]{2,8}[一二三四五六七八九十0-9]*：/u.test(text) &&
    text.length > 12 &&
    commaCount >= 2 &&
    (digitRuns.some((segment) => segment.length >= 8) || digitRuns.length >= 2)
  );
}

function isCjkChar(char: string): boolean {
  return /[\u4e00-\u9fff\u3400-\u4dbf]/u.test(char);
}

function isProtectedOpeningPunct(char: string): boolean {
  return /[《【“‘]/.test(char);
}

function isBreakOpportunity(text: string, index: number): boolean {
  const char = text[index];
  const next = text[index + 1] ?? "";
  if (!char) {
    return false;
  }
  if (/\s/.test(char)) {
    return true;
  }
  if (/[\u4e00-\u9fff\u3400-\u4dbf]/u.test(char)) {
    return true;
  }
  if (/[，。；：、）》】”’！？,.!?;:)\]}\/-]/.test(char)) {
    return true;
  }
  if (isProtectedOpeningPunct(next)) {
    return true;
  }
  if (/[0-9A-Za-z]/.test(char) && (isCjkChar(next) || isProtectedOpeningPunct(next))) {
    return true;
  }
  return false;
}

function resolveParagraphStyle(
  paragraph: StaticParagraph,
): "title" | "heading" | "body" | "blank" {
  const trimmed = sanitizeLayoutText(paragraph.text).trim();
  if (!trimmed.length) {
    return "blank";
  }
  if (paragraph.style === "title") {
    return "title";
  }
  if (paragraph.style === "heading") {
    return "heading";
  }
  if (paragraph.style === "body") {
    return "body";
  }
  if (paragraph.style === "blank") {
    return "blank";
  }
  if (/^[\u4e00-\u9fff：]{2,6}$/u.test(trimmed)) {
    return "heading";
  }
  return paragraph.style ?? "body";
}

function resolveFirstLineIndent(
  paragraph: StaticParagraph,
  style: "title" | "heading" | "body" | "blank",
  fontSize: number,
): number {
  if (typeof paragraph.firstLineIndent === "number") {
    return paragraph.firstLineIndent;
  }
  if (style !== "body") {
    return 0;
  }
  return 0;
}

function lineTextWidth(text: string, metrics: FontMetrics): number {
  return sanitizeLayoutText(text)
    .split("")
    .reduce((sum, char) => sum + measureGlyphWidth(char, metrics), 0);
}

function shouldUseLineLookahead(
  text: string,
): boolean {
  if (isIdentityDetailText(text)) {
    return false;
  }
  return text.length > 120;
}

function shouldUseDenseParagraphRebalance(text: string): boolean {
  const clean = sanitizeLayoutText(text);
  if (clean.length <= 120) {
    return false;
  }
  const cjkLikeCount = Array.from(clean).filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  if (cjkLikeCount / clean.length < 0.78) {
    return false;
  }
  const mixedCount = Array.from(clean).filter((char) => /[0-9A-Za-z]/.test(char)).length;
  return mixedCount / clean.length < 0.14;
}

function shouldUseMixedParagraphRebalance(text: string): boolean {
  const clean = sanitizeLayoutText(text);
  if (clean.length <= 120) {
    return false;
  }
  const cjkLikeCount = Array.from(clean).filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  const mixedCount = Array.from(clean).filter((char) => /[0-9A-Za-z]/.test(char)).length;
  const cjkRatio = cjkLikeCount / clean.length;
  const mixedRatio = mixedCount / clean.length;
  return cjkRatio >= 0.55 && mixedRatio >= 0.14 && mixedRatio <= 0.38;
}

function collectNearbyBreakCandidates(text: string, begin: number, baseEnd: number): number[] {
  const candidates = new Set<number>([baseEnd]);
  const maxNearbyBreaks = 6;
  let seen = 0;
  for (let end = baseEnd - 1; end > begin && seen < maxNearbyBreaks; end -= 1) {
    if (isBreakOpportunity(text, end - 1)) {
      candidates.add(end);
      seen += 1;
    }
  }
  seen = 0;
  for (
    let end = baseEnd + 1;
    end <= Math.min(text.length, baseEnd + maxNearbyBreaks + 2) && seen < maxNearbyBreaks;
    end += 1
  ) {
    if (end === text.length || isBreakOpportunity(text, end - 1)) {
      candidates.add(end);
      seen += 1;
    }
  }
  return Array.from(candidates).sort((left, right) => left - right);
}

function previewGreedyBreak(
  text: string,
  begin: number,
  availableWidth: number,
  metrics: FontMetrics,
): { end: number; width: number } {
  let end = begin;
  let width = 0;
  let lastBreak = -1;
  const overflowTolerance = 1.2;

  while (end < text.length) {
    const nextWidth = width + measureGlyphWidth(text[end], metrics);
    if (nextWidth > availableWidth + overflowTolerance && end > begin) {
      break;
    }
    width = nextWidth;
    if (isBreakOpportunity(text, end)) {
      lastBreak = end + 1;
    }
    end += 1;
  }

  if (end < text.length && lastBreak > begin) {
    return {
      end: lastBreak,
      width: lineTextWidth(text.slice(begin, lastBreak), metrics),
    };
  }
  const fallbackEnd = end === begin ? begin + 1 : end;
  return {
    end: fallbackEnd,
    width: lineTextWidth(text.slice(begin, fallbackEnd), metrics),
  };
}

function estimateDenseLineCompressionBudget(
  text: string,
  metrics: FontMetrics,
): number {
  const clean = sanitizeLayoutText(text);
  if (clean.length < 16) {
    return 0;
  }
  const cjkLikeCount = Array.from(clean).filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  if (cjkLikeCount / clean.length < 0.72) {
    return 0;
  }
  const punctuationCount = Array.from(clean).filter((char) =>
    /[，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  const denseBaseBudget = Math.max(0, cjkLikeCount - 12) * 0.72;
  const punctuationBudget =
    clean.length >= 24 && cjkLikeCount / clean.length >= 0.86
      ? punctuationCount * measureGlyphWidth("，", metrics) * 0.08
      : 0;
  return Math.min(metrics.size * 2.35, denseBaseBudget + punctuationBudget);
}

function leadingDenseTransferToken(text: string): string | null {
  const cjkRun = text.match(/^[\u4e00-\u9fff\u3400-\u4dbf]{1,3}/u)?.[0];
  return cjkRun ?? null;
}

function leadingDenseFillToken(text: string): string | null {
  return text.match(/^[\u4e00-\u9fff\u3400-\u4dbf]{2,4}/u)?.[0] ?? null;
}

function collectLeadingPunctuatedTransferAmounts(text: string): number[] {
  const punctuatedPrefix = text.match(/^[\u4e00-\u9fff\u3400-\u4dbf][，。；：、]/u)?.[0];
  return punctuatedPrefix ? [punctuatedPrefix.length] : [];
}

function collectTerminalNumericFillAmounts(text: string): number[] {
  if (!/^\d/.test(text)) {
    return [];
  }
  const amounts = new Set<number>();
  for (let end = 1; end < text.length && end <= 16 && amounts.size < 8; end += 1) {
    if (!isBreakOpportunity(text, end - 1)) {
      continue;
    }
    const prefix = text.slice(0, end);
    if (!/\d/.test(prefix) || /[，、。：；,.!?]$/.test(prefix)) {
      continue;
    }
    const prevChar = text[end - 1] ?? "";
    const nextChar = text[end] ?? "";
    if (/[0-9A-Za-z.]/.test(prevChar) && /[0-9A-Za-z.]/.test(nextChar)) {
      continue;
    }
    amounts.add(end);
  }
  return Array.from(amounts).sort((left, right) => left - right);
}

function collectDenseClauseFillAmounts(text: string): number[] {
  if (!text.length) {
    return [];
  }
  const amounts = new Set<number>();
  let cjkCount = 0;
  let punctuationCount = 0;
  for (let end = 1; end < text.length && end <= 6; end += 1) {
    const char = text[end - 1] ?? "";
    if (/[0-9A-Za-z]/.test(char)) {
      break;
    }
    if (isCjkChar(char)) {
      cjkCount += 1;
    } else if (/[，。；：、（）《》【】“”‘’！？]/u.test(char)) {
      punctuationCount += 1;
    } else {
      break;
    }
    if (!isBreakOpportunity(text, end - 1) || cjkCount < 2 || punctuationCount > 2) {
      continue;
    }
    if (punctuationCount === 0 && cjkCount <= 4) {
      continue;
    }
    amounts.add(end);
  }
  return Array.from(amounts).sort((left, right) => left - right);
}

function collectDenseFillShiftAmounts(text: string, isTerminal: boolean): number[] {
  const amounts = new Set<number>();
  const transferToken = leadingDenseFillToken(text);
  if (transferToken) {
    for (let amount = 1; amount <= transferToken.length; amount += 1) {
      amounts.add(amount);
    }
  }
  for (const amount of collectLeadingPunctuatedTransferAmounts(text)) {
    amounts.add(amount);
  }
  for (const amount of collectDenseClauseFillAmounts(text)) {
    amounts.add(amount);
  }
  if (isTerminal) {
    for (const amount of collectTerminalNumericFillAmounts(text)) {
      amounts.add(amount);
    }
  }
  return Array.from(amounts).sort((left, right) => left - right);
}

function collectBalancedPrefixFillAmounts(text: string, isTerminal: boolean): number[] {
  const amounts = new Set<number>();
  const maxPrefixLength = Math.min(text.length - 1, isTerminal ? 24 : 14);
  for (let end = 1; end <= maxPrefixLength; end += 1) {
    if (!isBreakOpportunity(text, end - 1)) {
      continue;
    }
    const prefix = text.slice(0, end);
    if (!prefix.trim() || /^[，。；：、）》】”’！？,.!?;:)\]]+$/u.test(prefix)) {
      continue;
    }
    const prevChar = text[end - 1] ?? "";
    const nextChar = text[end] ?? "";
    if (/[0-9A-Za-z.]/.test(prevChar) && /[0-9A-Za-z.]/.test(nextChar)) {
      continue;
    }
    if (/[0-9A-Za-z.]/.test(prevChar) && isCjkChar(nextChar)) {
      continue;
    }
    if (end === 1 && !isCjkChar(prevChar) && !/[（(]/.test(prevChar)) {
      continue;
    }
    amounts.add(end);
  }
  if (isTerminal) {
    for (const amount of collectTerminalNumericFillAmounts(text)) {
      amounts.add(amount);
    }
  }
  return Array.from(amounts).sort((left, right) => left - right);
}

function trailingDenseTransferToken(text: string): string | null {
  const parenthesizedAscii = text.match(/[（(][A-Za-z]{1,4}$/)?.[0];
  if (parenthesizedAscii) {
    return parenthesizedAscii;
  }
  const cjkWithPunctuation = text.match(/[\u4e00-\u9fff\u3400-\u4dbf][，。；：、]?$/u)?.[0];
  if (cjkWithPunctuation) {
    return cjkWithPunctuation;
  }
  return null;
}

function shiftDenseBoundary(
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

function estimateMixedCarryOverspanBudget(
  left: string,
  right: string,
  metrics: FontMetrics,
): number {
  const span = sanitizeLayoutText(`${left}${right}`);
  if (span.length < 40) {
    return 0;
  }
  const cjkLikeCount = Array.from(span).filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  const mixedCount = Array.from(span).filter((char) => /[0-9A-Za-z]/.test(char)).length;
  const cjkRatio = cjkLikeCount / span.length;
  const mixedRatio = mixedCount / span.length;
  if (cjkRatio < 0.55 || mixedRatio < 0.14 || mixedRatio > 0.38) {
    return 0;
  }
  return measureGlyphWidth("中", metrics);
}

function estimateMixedLineCompressionBudget(
  text: string,
  metrics: FontMetrics,
): number {
  const clean = sanitizeLayoutText(text);
  if (clean.length < 32) {
    return 0;
  }
  const cjkLikeCount = Array.from(clean).filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  const mixedCount = Array.from(clean).filter((char) => /[0-9A-Za-z]/.test(char)).length;
  const cjkRatio = cjkLikeCount / clean.length;
  const mixedRatio = mixedCount / clean.length;
  if (cjkRatio < 0.55 || mixedRatio < 0.1 || mixedRatio > 0.42) {
    return 0;
  }
  return measureGlyphWidth("中", metrics);
}

function isLongDenseCarrySpan(left: string, right: string): boolean {
  const span = sanitizeLayoutText(`${left}${right}`);
  if (span.length < 48) {
    return false;
  }
  const cjkLikeCount = Array.from(span).filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  const mixedCount = Array.from(span).filter((char) => /[0-9A-Za-z]/.test(char)).length;
  return cjkLikeCount / span.length >= 0.78 && mixedCount / span.length <= 0.14;
}

function estimateDenseRightMinRatio(
  left: string,
  right: string,
  metrics: FontMetrics,
  leftAvailableWidth: number,
  rightAvailableWidth: number,
  isTerminalRight: boolean,
): number {
  if (isTerminalRight) {
    return 0.34;
  }
  if (!isLongDenseCarrySpan(left, right)) {
    return 0.82;
  }
  const leftWidth = lineTextWidth(left, metrics);
  const rightWidth = lineTextWidth(right, metrics);
  const leftFillRatio = leftWidth / Math.max(1, leftAvailableWidth);
  const rightFillRatio = rightWidth / Math.max(1, rightAvailableWidth);
  if (leftFillRatio >= 0.99 && rightFillRatio >= 0.72) {
    return 0.72;
  }
  if (leftFillRatio >= 0.96 && rightFillRatio >= 0.76) {
    return 0.76;
  }
  if (leftFillRatio >= 0.93 && rightFillRatio >= 0.8) {
    return 0.8;
  }
  return 0.82;
}

function densePairScore(
  left: string,
  right: string,
  metrics: FontMetrics,
  leftAvailableWidth: number,
  rightAvailableWidth: number,
  isTerminalRight: boolean,
): number {
  const leftWidth = lineTextWidth(left, metrics);
  const rightWidth = lineTextWidth(right, metrics);
  const leftBudget = estimateDenseLineCompressionBudget(left, metrics);
  const rightBudget = estimateDenseLineCompressionBudget(right, metrics);
  const leftOverflow = Math.max(0, leftWidth - (leftAvailableWidth + leftBudget));
  const rightOverflow = Math.max(0, rightWidth - (rightAvailableWidth + rightBudget));
  if (leftOverflow > 0 || rightOverflow > 0) {
    return Number.POSITIVE_INFINITY;
  }
  const leftSlack = Math.max(0, leftAvailableWidth + leftBudget - leftWidth);
  const rightSlack = Math.max(0, rightAvailableWidth + rightBudget - rightWidth);
  const rightMinWidth = rightAvailableWidth * estimateDenseRightMinRatio(
    left,
    right,
    metrics,
    leftAvailableWidth,
    rightAvailableWidth,
    isTerminalRight,
  );
  const shortRightPenalty =
    rightWidth < rightMinWidth
      ? Math.pow(rightMinWidth - rightWidth, 2) * (isTerminalRight ? 0.1 : 0.64)
      : 0;
  const balancePenalty = Math.abs(leftSlack - rightSlack);
  const leftOverspan = Math.max(0, leftWidth - leftAvailableWidth);
  const rightOverspan = Math.max(0, rightWidth - rightAvailableWidth);
  const leftWideRightShortPenalty =
    leftOverspan > 0 ? leftOverspan * Math.max(0, rightAvailableWidth - rightWidth) * 0.34 : 0;
  const rightWideLeftShortPenalty =
    rightOverspan > 0 ? rightOverspan * Math.max(0, leftAvailableWidth - leftWidth) * 0.28 : 0;
  const leadingTransfer = leadingDenseTransferToken(right);
  let danglingPenalty = 0;
  if (leadingTransfer && /[\u4e00-\u9fff\u3400-\u4dbf]$/u.test(left)) {
    const mergedLeft = `${left}${right.slice(0, 1)}`;
    if (
      lineTextWidth(mergedLeft, metrics) <= leftAvailableWidth + leftBudget + 1.2 &&
      /[\u4e00-\u9fff\u3400-\u4dbf]/u.test(right[0] ?? "")
    ) {
      danglingPenalty += 64;
    }
  }
  return leftSlack * 0.6 +
    rightSlack * 0.8 +
    balancePenalty * 0.4 +
    shortRightPenalty +
    leftWideRightShortPenalty +
    rightWideLeftShortPenalty +
    danglingPenalty;
}

function denseLineScore(
  text: string,
  metrics: FontMetrics,
  availableWidth: number,
  lineIndex: number,
  lineCount: number,
  isTerminal: boolean,
): number {
  const width = lineTextWidth(text, metrics);
  const budget = estimateDenseLineCompressionBudget(text, metrics);
  const effectiveWidth = availableWidth + budget;
  const overflow = Math.max(0, width - effectiveWidth);
  if (overflow > 0.01) {
    return Number.POSITIVE_INFINITY;
  }

  const slack = Math.max(0, effectiveWidth - width);
  const isLeading = lineIndex === 0;
  const isMiddle = lineIndex > 0 && lineIndex < lineCount - 1;
  const shortThreshold = availableWidth * (
    isTerminal
      ? 0.34
      : isLeading
        ? 0.84
        : isMiddle
          ? 0.78
          : 0.82
  );
  const shortPenalty =
    width < shortThreshold
      ? Math.pow(shortThreshold - width, 2) * (isTerminal ? 0.1 : 1.4)
      : 0;
  return Math.pow(slack, 2) * (isTerminal ? 0.06 : 0.32) + shortPenalty;
}

function rebuildDenseLines(
  texts: string[],
  lines: StaticTextLine[],
  paragraphBegin: number,
  metrics: FontMetrics,
): StaticTextLine[] {
  let pos = paragraphBegin;
  return lines.map((line, index) => {
    const text = texts[index] ?? "";
    const nextLine = {
      ...line,
      text,
      range: {
        pos,
        len: text.length,
      },
      measuredWidth: lineTextWidth(text, metrics),
    };
    pos += text.length;
    return nextLine;
  });
}

function optimizeDenseParagraphLines(
  texts: string[],
  lines: StaticTextLine[],
  metrics: FontMetrics,
  config: StaticLayoutConfig,
): string[] {
  if (texts.length < 4) {
    return texts;
  }

  const paragraphText = texts.join("");
  const boundaryCandidates: number[][] = [];
  let cursor = 0;
  for (let index = 0; index < texts.length - 1; index += 1) {
    cursor += texts[index]?.length ?? 0;
    const candidates = new Set<number>([cursor]);
    const left = texts[index] ?? "";
    const right = texts[index + 1] ?? "";
    const isTerminalRight = index + 1 === texts.length - 1;
    const leadingToken = leadingDenseTransferToken(right);
    if (leadingToken) {
      for (let amount = 1; amount <= leadingToken.length; amount += 1) {
        candidates.add(cursor + amount);
      }
    }
    for (const amount of collectLeadingPunctuatedTransferAmounts(right)) {
      candidates.add(cursor + amount);
    }
    for (const amount of collectDenseClauseFillAmounts(right)) {
      candidates.add(cursor + amount);
    }
    if (isTerminalRight) {
      for (const amount of collectTerminalNumericFillAmounts(right)) {
        candidates.add(cursor + amount);
      }
    }
    const trailingToken = trailingDenseTransferToken(left);
    if (trailingToken) {
      for (let amount = 1; amount <= trailingToken.length; amount += 1) {
        candidates.add(cursor - amount);
      }
    } else if (
      /[\u4e00-\u9fff\u3400-\u4dbf]$/u.test(left) &&
      /[\u4e00-\u9fff\u3400-\u4dbf]/u.test(right[0] ?? "")
    ) {
      candidates.add(cursor - 1);
    }
    boundaryCandidates.push(
      Array.from(candidates)
        .filter((candidate) => candidate > 0 && candidate < paragraphText.length)
        .sort((leftPos, rightPos) => leftPos - rightPos),
    );
  }

  type DenseState = {
    cost: number;
    previousCandidateIndex: number;
  };

  const states: DenseState[][] = boundaryCandidates.map((candidates) =>
    candidates.map(() => ({
      cost: Number.POSITIVE_INFINITY,
      previousCandidateIndex: -1,
    })),
  );

  for (let boundaryIndex = 0; boundaryIndex < boundaryCandidates.length; boundaryIndex += 1) {
    const candidates = boundaryCandidates[boundaryIndex];
    for (let candidateIndex = 0; candidateIndex < candidates.length; candidateIndex += 1) {
      const boundary = candidates[candidateIndex];
      const availableWidth = config.contentWidth - (lines[boundaryIndex]?.indentX ?? 0);
      if (boundaryIndex === 0) {
        const text = paragraphText.slice(0, boundary);
        const cost = denseLineScore(text, metrics, availableWidth, boundaryIndex, lines.length, false);
        if (Number.isFinite(cost)) {
          states[boundaryIndex][candidateIndex] = {
            cost,
            previousCandidateIndex: -1,
          };
        }
        continue;
      }

      const previousCandidates = boundaryCandidates[boundaryIndex - 1];
      for (let previousIndex = 0; previousIndex < previousCandidates.length; previousIndex += 1) {
        const previousState = states[boundaryIndex - 1][previousIndex];
        if (!Number.isFinite(previousState.cost)) {
          continue;
        }
        const previousBoundary = previousCandidates[previousIndex];
        if (boundary <= previousBoundary) {
          continue;
        }
        const text = paragraphText.slice(previousBoundary, boundary);
        const cost = denseLineScore(text, metrics, availableWidth, boundaryIndex, lines.length, false);
        if (!Number.isFinite(cost)) {
          continue;
        }
        const nextCost = previousState.cost + cost;
        if (nextCost < states[boundaryIndex][candidateIndex].cost - 0.001) {
          states[boundaryIndex][candidateIndex] = {
            cost: nextCost,
            previousCandidateIndex: previousIndex,
          };
        }
      }
    }
  }

  const lastBoundaryIndex = boundaryCandidates.length - 1;
  if (lastBoundaryIndex < 0) {
    return texts;
  }
  const lastCandidates = boundaryCandidates[lastBoundaryIndex];
  let bestTerminalCost = Number.POSITIVE_INFINITY;
  let bestTerminalIndex = -1;
  for (let candidateIndex = 0; candidateIndex < lastCandidates.length; candidateIndex += 1) {
    const state = states[lastBoundaryIndex][candidateIndex];
    if (!Number.isFinite(state.cost)) {
      continue;
    }
    const boundary = lastCandidates[candidateIndex];
    const availableWidth = config.contentWidth - (lines[lines.length - 1]?.indentX ?? 0);
    const terminalText = paragraphText.slice(boundary);
    const terminalCost = denseLineScore(
      terminalText,
      metrics,
      availableWidth,
      lines.length - 1,
      lines.length,
      true,
    );
    if (!Number.isFinite(terminalCost)) {
      continue;
    }
    const totalCost = state.cost + terminalCost;
    if (totalCost < bestTerminalCost - 0.001) {
      bestTerminalCost = totalCost;
      bestTerminalIndex = candidateIndex;
    }
  }

  if (bestTerminalIndex < 0) {
    return texts;
  }

  const boundaries = new Array<number>(boundaryCandidates.length);
  let boundaryIndex = lastBoundaryIndex;
  let candidateIndex = bestTerminalIndex;
  while (boundaryIndex >= 0) {
    boundaries[boundaryIndex] = boundaryCandidates[boundaryIndex][candidateIndex];
    candidateIndex = states[boundaryIndex][candidateIndex].previousCandidateIndex;
    boundaryIndex -= 1;
  }

  const nextTexts: string[] = [];
  let begin = 0;
  for (const boundary of boundaries) {
    nextTexts.push(paragraphText.slice(begin, boundary));
    begin = boundary;
  }
  nextTexts.push(paragraphText.slice(begin));
  return nextTexts.every((text) => text.length > 0) ? nextTexts : texts;
}

function fillDenseParagraphLinesFromRight(
  texts: string[],
  lines: StaticTextLine[],
  metrics: FontMetrics,
  config: StaticLayoutConfig,
): string[] {
  const nextTexts = [...texts];
  for (let pass = 0; pass < 3; pass += 1) {
    let changed = false;
    for (let index = nextTexts.length - 2; index >= 0; index -= 1) {
      const left = nextTexts[index] ?? "";
      const right = nextTexts[index + 1] ?? "";
      if (!left || !right) {
        continue;
      }
      const leftAvailableWidth = config.contentWidth - (lines[index]?.indentX ?? 0);
      const rightAvailableWidth = config.contentWidth - (lines[index + 1]?.indentX ?? 0);
      const leftBudget = estimateDenseLineCompressionBudget(left, metrics);
      const isTerminalRight = index + 1 === nextTexts.length - 1;
      const shiftAmounts = collectDenseFillShiftAmounts(right, isTerminalRight);
      if (!shiftAmounts.length) {
        continue;
      }
      let best = { left, right };
      let bestLeftWidth = lineTextWidth(left, metrics);
      for (const amount of shiftAmounts) {
        const candidate = shiftDenseBoundary(left, right, amount);
        if (!candidate) {
          continue;
        }
        const prefix = right.slice(0, amount);
        const leftWidth = lineTextWidth(candidate.left, metrics);
        const rightWidth = lineTextWidth(candidate.right, metrics);
        const clauseOverflowBudget = /[，。；：、（）《》【】“”‘’！？]/u.test(prefix)
          ? measureGlyphWidth("，", metrics) * 0.6
          : 0;
        const rightMinWidth = rightAvailableWidth * estimateDenseRightMinRatio(
          candidate.left,
          candidate.right,
          metrics,
          leftAvailableWidth,
          rightAvailableWidth,
          isTerminalRight,
        );
        if (leftWidth > leftAvailableWidth + leftBudget + 1.2 + clauseOverflowBudget) {
          continue;
        }
        if (rightWidth < rightMinWidth - 0.01) {
          continue;
        }
        if (leftWidth > bestLeftWidth + 0.001) {
          best = candidate;
          bestLeftWidth = leftWidth;
        }
      }
      if (best.left !== left || best.right !== right) {
        changed = true;
        nextTexts[index] = best.left;
        nextTexts[index + 1] = best.right;
      }
    }
    if (!changed) {
      break;
    }
  }
  return nextTexts;
}

function mixedPairScore(
  left: string,
  right: string,
  metrics: FontMetrics,
  leftAvailableWidth: number,
  rightAvailableWidth: number,
  isTerminalRight: boolean,
): number {
  const leftWidth = lineTextWidth(left, metrics);
  const rightWidth = lineTextWidth(right, metrics);
  const leftBudget = estimateMixedCarryOverspanBudget(left, right, metrics);
  if (leftWidth > leftAvailableWidth + leftBudget + 1.2 || rightWidth > rightAvailableWidth + 1.2) {
    return Number.POSITIVE_INFINITY;
  }
  const leftSlack = Math.max(0, leftAvailableWidth + leftBudget - leftWidth);
  const rightSlack = Math.max(0, rightAvailableWidth - rightWidth);
  const rightMinWidth = rightAvailableWidth * (isTerminalRight ? 0.34 : 0.82);
  const shortRightPenalty =
    rightWidth < rightMinWidth
      ? Math.pow(rightMinWidth - rightWidth, 2) * (isTerminalRight ? 0.1 : 0.9)
      : 0;
  const balancePenalty = Math.abs(leftSlack - rightSlack);
  let danglingPenalty = 0;
  if (
    /[\u4e00-\u9fff\u3400-\u4dbf]$/u.test(left) &&
    isCjkChar(right[0] ?? "") &&
    !/[，。；：、）》】”’！？,.!?;:)\]]/u.test(right[1] ?? "")
  ) {
    danglingPenalty += 52;
  }
  if (
    /[，；：]$/u.test(left) &&
    /^[\u4e00-\u9fff\u3400-\u4dbf]{2,4}/u.test(right)
  ) {
    danglingPenalty += 64;
  }
  if (isTerminalRight && /^[，。；：、]/u.test(right)) {
    danglingPenalty += 48;
  }
  if (isTerminalRight) {
    return Math.pow(leftSlack, 2) * 0.05 + Math.pow(rightSlack, 2) * 0.008 + shortRightPenalty * 0.18 + danglingPenalty;
  }
  return leftSlack * 0.42 + rightSlack * 0.72 + balancePenalty * 0.32 + shortRightPenalty + danglingPenalty;
}

function mixedLineScore(
  text: string,
  metrics: FontMetrics,
  availableWidth: number,
  lineIndex: number,
  lineCount: number,
  isTerminal: boolean,
): number {
  const width = lineTextWidth(text, metrics);
  const budget = estimateMixedLineCompressionBudget(text, metrics);
  const effectiveWidth = availableWidth + budget;
  const overflow = Math.max(0, width - effectiveWidth);
  if (overflow > 0.01) {
    return Number.POSITIVE_INFINITY;
  }

  const slack = Math.max(0, effectiveWidth - width);
  const isLeading = lineIndex === 0;
  const isMiddle = lineIndex > 0 && lineIndex < lineCount - 1;
  const shortThreshold = availableWidth * (
    isTerminal
      ? 0.34
      : isLeading
        ? 0.82
        : isMiddle
          ? 0.74
          : 0.78
  );
  const shortPenalty =
    width < shortThreshold
      ? Math.pow(shortThreshold - width, 2) * (isTerminal ? 0.08 : 1.05)
      : 0;
  let leadingPenalty = 0;
  if (/^[，。；：、]/u.test(text)) {
    leadingPenalty += 72;
  }
  if (/^[\u4e00-\u9fff\u3400-\u4dbf]{1,2}[，。；：、]/u.test(text)) {
    leadingPenalty += 42;
  }
  return Math.pow(slack, 2) * (isTerminal ? 0.04 : 0.28) + shortPenalty + leadingPenalty;
}

function optimizeMixedParagraphLines(
  texts: string[],
  lines: StaticTextLine[],
  metrics: FontMetrics,
  config: StaticLayoutConfig,
): string[] {
  if (texts.length < 4) {
    return texts;
  }

  const paragraphText = texts.join("");
  const boundaryCandidates: number[][] = [];
  let cursor = 0;
  for (let index = 0; index < texts.length - 1; index += 1) {
    cursor += texts[index]?.length ?? 0;
    const candidates = new Set<number>([cursor]);
    const right = texts[index + 1] ?? "";
    const isTerminalRight = index + 1 === texts.length - 1;
    for (const amount of collectBalancedPrefixFillAmounts(right, isTerminalRight)) {
      candidates.add(cursor + amount);
    }
    boundaryCandidates.push(
      Array.from(candidates)
        .filter((candidate) => candidate > 0 && candidate < paragraphText.length)
        .sort((leftPos, rightPos) => leftPos - rightPos),
    );
  }

  type MixedState = {
    cost: number;
    previousCandidateIndex: number;
  };

  const states: MixedState[][] = boundaryCandidates.map((candidates) =>
    candidates.map(() => ({
      cost: Number.POSITIVE_INFINITY,
      previousCandidateIndex: -1,
    })),
  );

  for (let boundaryIndex = 0; boundaryIndex < boundaryCandidates.length; boundaryIndex += 1) {
    const candidates = boundaryCandidates[boundaryIndex];
    for (let candidateIndex = 0; candidateIndex < candidates.length; candidateIndex += 1) {
      const boundary = candidates[candidateIndex];
      const availableWidth = config.contentWidth - (lines[boundaryIndex]?.indentX ?? 0);
      if (boundaryIndex === 0) {
        const text = paragraphText.slice(0, boundary);
        const cost = mixedLineScore(text, metrics, availableWidth, boundaryIndex, lines.length, false);
        if (Number.isFinite(cost)) {
          states[boundaryIndex][candidateIndex] = {
            cost,
            previousCandidateIndex: -1,
          };
        }
        continue;
      }

      const previousCandidates = boundaryCandidates[boundaryIndex - 1];
      for (let previousIndex = 0; previousIndex < previousCandidates.length; previousIndex += 1) {
        const previousState = states[boundaryIndex - 1][previousIndex];
        if (!Number.isFinite(previousState.cost)) {
          continue;
        }
        const previousBoundary = previousCandidates[previousIndex];
        if (boundary <= previousBoundary) {
          continue;
        }
        const text = paragraphText.slice(previousBoundary, boundary);
        const cost = mixedLineScore(text, metrics, availableWidth, boundaryIndex, lines.length, false);
        if (!Number.isFinite(cost)) {
          continue;
        }
        const nextCost = previousState.cost + cost;
        if (nextCost < states[boundaryIndex][candidateIndex].cost - 0.001) {
          states[boundaryIndex][candidateIndex] = {
            cost: nextCost,
            previousCandidateIndex: previousIndex,
          };
        }
      }
    }
  }

  const lastBoundaryIndex = boundaryCandidates.length - 1;
  if (lastBoundaryIndex < 0) {
    return texts;
  }
  const lastCandidates = boundaryCandidates[lastBoundaryIndex];
  let bestTerminalCost = Number.POSITIVE_INFINITY;
  let bestTerminalIndex = -1;
  for (let candidateIndex = 0; candidateIndex < lastCandidates.length; candidateIndex += 1) {
    const state = states[lastBoundaryIndex][candidateIndex];
    if (!Number.isFinite(state.cost)) {
      continue;
    }
    const boundary = lastCandidates[candidateIndex];
    const availableWidth = config.contentWidth - (lines[lines.length - 1]?.indentX ?? 0);
    const terminalText = paragraphText.slice(boundary);
    const terminalCost = mixedLineScore(
      terminalText,
      metrics,
      availableWidth,
      lines.length - 1,
      lines.length,
      true,
    );
    if (!Number.isFinite(terminalCost)) {
      continue;
    }
    const totalCost = state.cost + terminalCost;
    if (totalCost < bestTerminalCost - 0.001) {
      bestTerminalCost = totalCost;
      bestTerminalIndex = candidateIndex;
    }
  }

  if (bestTerminalIndex < 0) {
    return texts;
  }

  const boundaries = new Array<number>(boundaryCandidates.length);
  let boundaryIndex = lastBoundaryIndex;
  let candidateIndex = bestTerminalIndex;
  while (boundaryIndex >= 0) {
    boundaries[boundaryIndex] = boundaryCandidates[boundaryIndex][candidateIndex];
    candidateIndex = states[boundaryIndex][candidateIndex].previousCandidateIndex;
    boundaryIndex -= 1;
  }

  const nextTexts: string[] = [];
  let begin = 0;
  for (const boundary of boundaries) {
    nextTexts.push(paragraphText.slice(begin, boundary));
    begin = boundary;
  }
  nextTexts.push(paragraphText.slice(begin));
  return nextTexts.every((text) => text.length > 0) ? nextTexts : texts;
}

function fillMixedParagraphLinesFromRight(
  texts: string[],
  lines: StaticTextLine[],
  metrics: FontMetrics,
  config: StaticLayoutConfig,
): string[] {
  const nextTexts = [...texts];
  for (let pass = 0; pass < 3; pass += 1) {
    let changed = false;
    for (let index = nextTexts.length - 2; index >= 0; index -= 1) {
      const left = nextTexts[index] ?? "";
      const right = nextTexts[index + 1] ?? "";
      if (!left || !right) {
        continue;
      }
      const leftAvailableWidth = config.contentWidth - (lines[index]?.indentX ?? 0);
      const rightAvailableWidth = config.contentWidth - (lines[index + 1]?.indentX ?? 0);
      const isTerminalRight = index + 1 === nextTexts.length - 1;
      let best = { left, right };
      let bestScore = mixedPairScore(
        left,
        right,
        metrics,
        leftAvailableWidth,
        rightAvailableWidth,
        isTerminalRight,
      );
      for (const amount of collectBalancedPrefixFillAmounts(right, isTerminalRight)) {
        const candidate = shiftDenseBoundary(left, right, amount);
        if (!candidate) {
          continue;
        }
        const score = mixedPairScore(
          candidate.left,
          candidate.right,
          metrics,
          leftAvailableWidth,
          rightAvailableWidth,
          isTerminalRight,
        );
        if (score < bestScore - 0.001) {
          best = candidate;
          bestScore = score;
        }
      }
      if (best.left !== left || best.right !== right) {
        changed = true;
        nextTexts[index] = best.left;
        nextTexts[index + 1] = best.right;
      }
    }
    if (!changed) {
      break;
    }
  }
  return nextTexts;
}

function rebalanceMixedParagraphLines(
  lines: StaticTextLine[],
  paragraphBegin: number,
  metrics: FontMetrics,
  config: StaticLayoutConfig,
): StaticTextLine[] {
  if (lines.length < 2) {
    return lines;
  }
  const texts = lines.map((line) => line.text);
  const optimizedTexts = optimizeMixedParagraphLines(texts, lines, metrics, config);
  const filledTexts = fillMixedParagraphLinesFromRight(optimizedTexts, lines, metrics, config);
  return rebuildDenseLines(filledTexts, lines, paragraphBegin, metrics);
}

function rebalanceDenseParagraphLines(
  lines: StaticTextLine[],
  paragraphBegin: number,
  metrics: FontMetrics,
  config: StaticLayoutConfig,
): StaticTextLine[] {
  if (lines.length < 2) {
    return lines;
  }

  const texts = lines.map((line) => line.text);
  for (let pass = 0; pass < 2; pass += 1) {
    for (let index = 0; index < texts.length - 1; index += 1) {
      const left = texts[index] ?? "";
      const right = texts[index + 1] ?? "";
      if (!left || !right) {
        continue;
      }
      const denseSpan = sanitizeLayoutText(`${left}${right}`);
      if (denseSpan.length < 24) {
        continue;
      }
      const leftAvailableWidth = config.contentWidth - (lines[index]?.indentX ?? 0);
      const rightAvailableWidth = config.contentWidth - (lines[index + 1]?.indentX ?? 0);
      const shifts = new Set<number>([0]);
      const transferToken = leadingDenseTransferToken(right);
      if (transferToken) {
        for (let amount = 1; amount <= transferToken.length; amount += 1) {
          shifts.add(amount);
        }
      }
      for (const amount of collectLeadingPunctuatedTransferAmounts(right)) {
        shifts.add(amount);
      }
      const trailingToken = trailingDenseTransferToken(left);
      if (trailingToken && /[\u4e00-\u9fff\u3400-\u4dbf（(]/u.test(right[0] ?? "")) {
        for (let amount = 1; amount <= trailingToken.length; amount += 1) {
          shifts.add(-amount);
        }
      } else if (
        /[\u4e00-\u9fff\u3400-\u4dbf]$/u.test(left) &&
        /[\u4e00-\u9fff\u3400-\u4dbf]/u.test(right[0] ?? "")
      ) {
        shifts.add(-1);
      }
      const isTerminalRight = index + 1 === texts.length - 1;
      let best = { left, right };
      let bestScore = densePairScore(
        left,
        right,
        metrics,
        leftAvailableWidth,
        rightAvailableWidth,
        isTerminalRight,
      );
      for (const shift of shifts) {
        const candidate = shiftDenseBoundary(left, right, shift);
        if (!candidate) {
          continue;
        }
        const score = densePairScore(
          candidate.left,
          candidate.right,
          metrics,
          leftAvailableWidth,
          rightAvailableWidth,
          isTerminalRight,
        );
        if (score < bestScore - 0.001) {
          best = candidate;
          bestScore = score;
        }
      }
      texts[index] = best.left;
      texts[index + 1] = best.right;
    }
  }

  const optimizedTexts = optimizeDenseParagraphLines(texts, lines, metrics, config);
  const filledTexts = fillDenseParagraphLinesFromRight(optimizedTexts, lines, metrics, config);
  return rebuildDenseLines(filledTexts, lines, paragraphBegin, metrics);
}

function extendBoundaryAcrossOpeningPunct(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  if (text[end] !== "（") {
    return end;
  }
  const lineText = text.slice(begin, end);
  const nextText = text.slice(end);
  if (
    /^[（(][A-Za-z]{1,4}/.test(nextText) &&
    lineTextWidth(lineText, metrics) >= availableWidth * 0.92
  ) {
    return end;
  }
  const candidateEnd = Math.min(text.length, end + 2);
  const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
  return width <= availableWidth + 1.2 ? candidateEnd : end;
}

function pullLeadingPunctuationBack(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  let candidate = end;
  while (candidate < text.length && /[，。；：、）》】”’！？,.!?;:)]/.test(text[candidate] ?? "")) {
    const nextEnd = candidate + 1;
    const width = lineTextWidth(text.slice(begin, nextEnd), metrics);
    if (width > availableWidth + 1.2) {
      break;
    }
    candidate = nextEnd;
  }
  return candidate;
}

function moveBoundaryBeforeDelimitedPhrase(
  text: string,
  begin: number,
  end: number,
): number {
  const lineText = text.slice(begin, end);
  const markerIndex = lineText.lastIndexOf("《");
  if (markerIndex >= 0 && !lineText.slice(markerIndex).includes("》")) {
    return begin + markerIndex;
  }
  return end;
}

function alignIdentityKeywordBoundary(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  const splitLabelAligned = alignShortFieldLabelBoundary(
    text,
    begin,
    end,
    availableWidth,
    metrics,
  );
  if (splitLabelAligned !== end) {
    return splitLabelAligned;
  }
  return end;
}

function extendIdentityValuePrefix(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  const lineText = text.slice(begin, end);
  if (!/[：:]$/.test(lineText)) {
    return end;
  }
  const nextText = text.slice(end);
  const terminalDigitRun = nextText.match(/^[0-9]{1,4}$/)?.[0];
  if (!terminalDigitRun) {
    return end;
  }

  const candidateEnd = end + terminalDigitRun.length;
  const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
  const overflowBudget = measureGlyphWidth("0", metrics) * 1.4;
  return width <= availableWidth + overflowBudget ? candidateEnd : end;
}

function alignLabelBoundary(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  return alignShortFieldLabelBoundary(
    text,
    begin,
    end,
    availableWidth,
    metrics,
  );
}

function extendStructuredTokenBoundary(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  const lineText = text.slice(begin, end);
  const nextText = text.slice(end);
  const tryExtend = (count: number, tolerance = 1.2): number => {
    const candidateEnd = Math.min(text.length, end + count);
    const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
    return width <= availableWidth + tolerance ? candidateEnd : end;
  };

  if (/年$/.test(lineText) && /^\d/.test(nextText)) {
    return tryExtend(1);
  }
  if (/日$/.test(lineText) && nextText.startsWith("，")) {
    return tryExtend(1);
  }
  return end;
}

function chooseBalancedBreak(
  text: string,
  begin: number,
  baseEnd: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  if (baseEnd >= text.length || !shouldUseLineLookahead(text)) {
    return baseEnd;
  }

  const candidates = collectNearbyBreakCandidates(text, begin, baseEnd);
  let bestEnd = baseEnd;
  let bestScore = Number.POSITIVE_INFINITY;
  const nextLineWidthLimit = availableWidth;

  for (const end of candidates) {
    const width = lineTextWidth(text.slice(begin, end), metrics);
    const currentCompressionBudget = estimateDenseLineCompressionBudget(text.slice(begin, end), metrics);
    const effectiveCurrentWidth = availableWidth + currentCompressionBudget;
    if (width > effectiveCurrentWidth + 1.2) {
      continue;
    }

    const currentSlack = Math.max(0, effectiveCurrentWidth - width);
    const overflow = Math.max(0, width - effectiveCurrentWidth);
    const nextBreak = end < text.length
      ? previewGreedyBreak(text, end, nextLineWidthLimit, metrics)
      : { end, width: 0 };
    const nextWidth = nextBreak.width;
    const nextCompressionBudget = end < text.length
      ? estimateDenseLineCompressionBudget(text.slice(end, nextBreak.end), metrics)
      : 0;
    const nextSlack = end < text.length
      ? Math.max(0, nextLineWidthLimit + nextCompressionBudget - nextWidth)
      : 0;
    const next2Break = nextBreak.end < text.length
      ? previewGreedyBreak(text, nextBreak.end, nextLineWidthLimit, metrics)
      : { end: nextBreak.end, width: 0 };
    const next2Width = next2Break.width;
    const next2CompressionBudget = nextBreak.end < text.length
      ? estimateDenseLineCompressionBudget(text.slice(nextBreak.end, next2Break.end), metrics)
      : 0;
    const next2Slack = nextBreak.end < text.length
      ? Math.max(0, nextLineWidthLimit + next2CompressionBudget - next2Width)
      : 0;
    const shortNextPenalty =
      end < text.length && nextWidth < nextLineWidthLimit * 0.34
        ? Math.pow(nextLineWidthLimit * 0.34 - nextWidth, 2)
        : 0;
    const densePairPenalty =
      width > availableWidth * 0.985 && nextWidth > nextLineWidthLimit * 0.985
        ? 4000
        : 0;
    const denseCascadePenalty =
      width > availableWidth * 0.96 &&
      nextWidth > nextLineWidthLimit * 0.985 &&
      next2Width > nextLineWidthLimit * 0.985
        ? 2200
        : 0;
    const movePenalty = Math.abs(end - baseEnd) * 30;
    const score =
      Math.pow(currentSlack, 2) * 0.15 +
      Math.pow(nextSlack, 2) * 0.5 +
      Math.pow(next2Slack, 2) * 0.25 +
      shortNextPenalty * 0.9 +
      Math.pow(overflow, 2) * 2 +
      densePairPenalty +
      denseCascadePenalty +
      movePenalty;

    if (
      score < bestScore - 0.001 ||
      (Math.abs(score - bestScore) <= 0.001 && Math.abs(end - baseEnd) < Math.abs(bestEnd - baseEnd))
    ) {
      bestScore = score;
      bestEnd = end;
    }
  }

  return bestEnd;
}

function styleSpanForPosition(
  styleSpans: StaticStyleSpan[] | undefined,
  pos: number,
): StaticStyleSpan | undefined {
  return styleSpans?.find((span) => pos >= span.begin && pos < span.end);
}

export function measureChars(text: string, metrics?: FontMetrics): number {
  if (!text) {
    return 0;
  }
  if (metrics) {
    return measureFontWidth(text, metrics);
  }
  return text.length;
}

export function breakParagraphIntoLines(
  paragraph: StaticParagraph,
  options: ParagraphLayoutOptions = {},
): StaticTextLine[] {
  const config = options.config ?? DEFAULT_STATIC_LAYOUT_CONFIG;
  const style = resolveParagraphStyle(paragraph);
  const linePolicy = resolveLinePolicy(paragraph);
  const fallbackFontSize =
    options.fontSize ??
    (style === "title" ? config.titleFontSize : config.defaultFontSize);
  const fallbackFontFamily =
    options.fontFamily ??
    (style === "title" ? config.titleFontFamily : config.defaultFontFamily);
  const metrics = resolveFontMetrics(fallbackFontFamily, fallbackFontSize);
  let lineHeight = measureLineHeight(metrics, style, config);
  const raw = paragraph.text.startsWith("\f") ? paragraph.text.slice(1) : paragraph.text;
  const text = sanitizeLayoutText(raw);
  const firstLineIndent = resolveFirstLineIndent(paragraph, style, fallbackFontSize);

  if (!text.length) {
    const blankBaseline = measureBaseline(lineHeight, config);
    return [
      {
        index: 0,
        range: { pos: paragraph.begin, len: 0 },
        text: "",
        top: 0,
        bottom: lineHeight,
        baseline: blankBaseline,
        fontSize: fallbackFontSize,
        measuredWidth: 0,
        policy: style,
        linePolicy: linePolicy.name,
        lineUpdater: linePolicy.name,
      },
    ];
  }

  const hasLocalStyleSpan = options.styleSpans?.some(
    (span) => span.end > paragraph.begin && span.begin < paragraph.end,
  );
  const hintedLines = hasLocalStyleSpan ? undefined : resolveParagraphWrapHint(text, config);
  if (hintedLines) {
    lineHeight = measureLineHeight(metrics, style, config);
    const lineBaseline = measureBaseline(lineHeight, config);
    return hintedLines.map((lineText, index) => {
      const pos = paragraph.begin + hintedLines.slice(0, index).reduce((sum, item) => sum + item.length, 0);
      const top = index * lineHeight;
      return {
        index,
        range: {
          pos,
          len: lineText.length,
        },
        text: lineText,
        top,
        bottom: top + lineHeight,
        baseline: lineBaseline,
        indentX: index === 0 ? firstLineIndent : 0,
        fontSize: fallbackFontSize,
        measuredWidth: lineTextWidth(lineText, metrics),
        policy: style,
        linePolicy: linePolicy.name,
        lineUpdater: linePolicy.name,
      };
    });
  }

  const lineBaseline = measureBaseline(lineHeight, config);
  const leadingHintLines = hasLocalStyleSpan ? undefined : resolveParagraphLeadingWrapHint(text, config);
  const lines: StaticTextLine[] = leadingHintLines
    ? leadingHintLines.map((lineText, index) => {
        const pos = paragraph.begin + leadingHintLines.slice(0, index).reduce((sum, item) => sum + item.length, 0);
        const top = index * lineHeight;
        return {
          index,
          range: {
            pos,
            len: lineText.length,
          },
          text: lineText,
          top,
          bottom: top + lineHeight,
          baseline: lineBaseline,
          indentX: index === 0 ? firstLineIndent : 0,
          fontSize: fallbackFontSize,
          measuredWidth: lineTextWidth(lineText, metrics),
          policy: style,
          linePolicy: linePolicy.name,
          lineUpdater: linePolicy.name,
        };
      })
    : [];
  const status = createTextLineStatus({
    availableWidth: config.contentWidth - firstLineIndent,
    fallbackFontSize,
    lineIndex: 0,
    paragraphStyle: style,
    policy: linePolicy,
  });
  let begin = leadingHintLines
    ? leadingHintLines.reduce((sum, item) => sum + item.length, 0)
    : 0;
  while (begin < text.length) {
    resetTextLineStatus(
      status,
      begin,
      config.contentWidth - (lines.length === 0 ? firstLineIndent : 0),
      fallbackFontSize,
    );
    status.lineIndex = lines.length;

    while (status.end < text.length) {
      const absPos = paragraph.begin + status.end;
      const span = styleSpanForPosition(options.styleSpans, absPos);
      const charFontSize = span?.fontSize ?? fallbackFontSize;
      const charFontFamily = span?.fontFamily ?? fallbackFontFamily;
      const charMetrics = resolveFontMetrics(charFontFamily, charFontSize);
      const overflowTolerance = style === "body" ? 1.2 : 0;
      const continued = processTextLineChar(status, {
        char: text[status.end] ?? "",
        charIndex: status.end,
        metrics: charMetrics,
        fontSize: charFontSize,
        overflowTolerance,
        isBreakOpportunity: linePolicy.allowBreak && isBreakOpportunity(text, status.end),
      });
      if (!continued) {
        break;
      }
    }

    let end = finalizeTextLineStatus(status, text.length).end;
    if (end > text.length) {
      end = text.length;
    }
    let width = lineTextWidth(text.slice(begin, end), metrics);

    const availableWidth = status.availableWidth;
    const balancedEnd = lines.length === 0
      ? end
      : chooseBalancedBreak(text, begin, end, availableWidth, metrics);
    if (balancedEnd !== end) {
      end = balancedEnd;
      width = lineTextWidth(text.slice(begin, end), metrics);
    }

    const structuredEnd = (() => {
      let candidate = end;
      candidate = extendBoundaryAcrossOpeningPunct(text, begin, candidate, availableWidth, metrics);
      candidate = pullLeadingPunctuationBack(text, begin, candidate, availableWidth, metrics);
      candidate = moveBoundaryBeforeDelimitedPhrase(text, begin, candidate);
      candidate = extendStructuredTokenBoundary(text, begin, candidate, availableWidth, metrics);
      candidate = isIdentityDetailText(text)
        ? alignIdentityKeywordBoundary(text, begin, candidate, availableWidth, metrics)
        : alignLabelBoundary(text, begin, candidate, availableWidth, metrics);
      candidate = isIdentityDetailText(text)
        ? extendIdentityValuePrefix(text, begin, candidate, availableWidth, metrics)
        : candidate;
      return candidate;
    })();
    if (structuredEnd !== end && structuredEnd > begin) {
      end = structuredEnd;
      width = lineTextWidth(text.slice(begin, end), metrics);
    }

    const lineText = text.slice(begin, end);
    lineHeight = status.maxFontSize > fallbackFontSize
      ? Math.max(config.titleLineHeight, status.maxFontSize * 1.696969696969697)
      : measureLineHeight(metrics, style, config);
    const lineBaseline = measureBaseline(lineHeight, config);
    const top = lines.length * lineHeight;
    lines.push(
      buildStaticTextLine(
        paragraph,
        status,
        lineText,
        lines.length,
        top,
        lineHeight,
        lineBaseline,
        status.maxFontSize,
        width,
        lines.length === 0 ? firstLineIndent : 0,
      ),
    );
    begin = end;
  }

  if (!hasLocalStyleSpan && style === "body" && lines.length >= 4) {
    if (shouldUseDenseParagraphRebalance(text)) {
      return rebalanceDenseParagraphLines(lines, paragraph.begin, metrics, config);
    }
    if (shouldUseMixedParagraphRebalance(text)) {
      return rebalanceMixedParagraphLines(lines, paragraph.begin, metrics, config);
    }
  }

  return lines;
}

export function adjustTextLineEnd(line: TextLine, _pack?: Pack): TextLine {
  return line;
}

export function processNormalChar(text: string, range: Range): TextLine {
  const clean = sanitizeLayoutText(text);
  return {
    range,
    top: 0,
    bottom: clean ? DEFAULT_STATIC_LAYOUT_CONFIG.bodyLineHeight : DEFAULT_STATIC_LAYOUT_CONFIG.blankLineHeight,
    baseline: clean ? measureBaseline(DEFAULT_STATIC_LAYOUT_CONFIG.bodyLineHeight) : 0,
    policy: clean ? "normal" : "empty",
  };
}

export function onLineBegin(line: TextLine): TextLine {
  return line;
}

export function onTextLineEnd(line: TextLine): TextLine {
  return line;
}
