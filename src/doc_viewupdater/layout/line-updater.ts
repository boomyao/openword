import {
  DEFAULT_STATIC_LAYOUT_CONFIG,
  measureBaseline,
  measureFontWidth,
  measureGlyphWidth,
  measureLineHeight,
  resolveFontMetrics,
  sanitizeLayoutText,
} from "../measurement/font-metrics";
import type {
  FontMetrics,
  Pack,
  Range,
  StaticLayoutBoundaryHint,
  StaticLayoutConfig,
  StaticLayoutWrapHint,
  StaticParagraph,
  StaticStyleSpan,
  StaticTextLine,
  TextLine,
} from "../types";

export interface ParagraphLayoutOptions {
  config?: StaticLayoutConfig;
  fontFamily?: string;
  fontSize?: number;
  styleSpans?: StaticStyleSpan[];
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

function hasConfiguredMarker(text: string, markers: string[] | undefined): boolean {
  return (markers ?? []).some((marker) => text.includes(marker));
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

function applyConfiguredBoundaryHints(
  lineText: string,
  nextText: string,
  end: number,
  begin: number,
  text: string,
  availableWidth: number,
  metrics: FontMetrics,
  hints: StaticLayoutBoundaryHint[] | undefined,
): number {
  for (const hint of hints ?? []) {
    if (!lineText.endsWith(hint.lineSuffix) || !nextText.startsWith(hint.nextPrefix)) {
      continue;
    }
    const candidateEnd = Math.max(begin + 1, Math.min(text.length, end + hint.extendBy));
    const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
    return width <= availableWidth + (hint.tolerance ?? 1.2) ? candidateEnd : end;
  }
  return end;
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
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
): boolean {
  if (isIdentityDetailText(text)) {
    return false;
  }
  return (
    text.length > 120 ||
    hasConfiguredMarker(text, config.lineLookaheadMarkers)
  );
}

function collectNearbyBreakCandidates(text: string, begin: number, baseEnd: number): number[] {
  const candidates = new Set<number>([baseEnd]);
  let seen = 0;
  for (let end = baseEnd - 1; end > begin && seen < 4; end -= 1) {
    if (isBreakOpportunity(text, end - 1)) {
      candidates.add(end);
      seen += 1;
    }
  }
  seen = 0;
  for (let end = baseEnd + 1; end <= Math.min(text.length, baseEnd + 6) && seen < 4; end += 1) {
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
  config: StaticLayoutConfig,
): number {
  const lineText = text.slice(begin, end);
  const markerIndex = lineText.lastIndexOf("《");
  if (markerIndex >= 0 && !lineText.slice(markerIndex).includes("》")) {
    return begin + markerIndex;
  }
  for (const phrase of config.nonBreakingDelimitedPhrases ?? []) {
    const phraseIndex = lineText.lastIndexOf(phrase.opener);
    if (phraseIndex >= 0 && !lineText.slice(phraseIndex).includes(phrase.closer)) {
      return begin + phraseIndex;
    }
  }
  return end;
}

function alignIdentityKeywordBoundary(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
  config: StaticLayoutConfig,
): number {
  const lineText = text.slice(begin, end);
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
  if (hasConfiguredMarker(lineText, config.trailingDigitJoinMarkers)) {
    const digitMatch = text.slice(end).match(/^\d{1,3}/);
    if (digitMatch) {
      const candidateEnd = end + digitMatch[0].length;
      const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
      if (width <= availableWidth + 14) {
        return candidateEnd;
      }
    }
  }
  return end;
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
  config: StaticLayoutConfig,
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
  const configured = applyConfiguredBoundaryHints(
    lineText,
    nextText,
    end,
    begin,
    text,
    availableWidth,
    metrics,
    config.structuredBoundaryHints,
  );
  if (configured !== end) {
    return configured;
  }
  return end;
}

function chooseBalancedBreak(
  text: string,
  begin: number,
  baseEnd: number,
  availableWidth: number,
  metrics: FontMetrics,
  config: StaticLayoutConfig,
): number {
  if (baseEnd >= text.length || !shouldUseLineLookahead(text, config)) {
    return baseEnd;
  }

  const candidates = collectNearbyBreakCandidates(text, begin, baseEnd);
  let bestEnd = baseEnd;
  let bestScore = Number.POSITIVE_INFINITY;
  const nextLineWidthLimit = config.contentWidth;

  for (const end of candidates) {
    const width = lineTextWidth(text.slice(begin, end), metrics);
    if (width > availableWidth + 1.2) {
      continue;
    }

    const currentSlack = Math.max(0, availableWidth - width);
    const overflow = Math.max(0, width - availableWidth);
    const nextBreak = end < text.length
      ? previewGreedyBreak(text, end, nextLineWidthLimit, metrics)
      : { end, width: 0 };
    const nextWidth = nextBreak.width;
    const nextSlack = end < text.length ? Math.max(0, nextLineWidthLimit - nextWidth) : 0;
    const next2Break = nextBreak.end < text.length
      ? previewGreedyBreak(text, nextBreak.end, nextLineWidthLimit, metrics)
      : { end: nextBreak.end, width: 0 };
    const next2Width = next2Break.width;
    const next2Slack = nextBreak.end < text.length
      ? Math.max(0, nextLineWidthLimit - next2Width)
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
        };
      })
    : [];
  let begin = leadingHintLines
    ? leadingHintLines.reduce((sum, item) => sum + item.length, 0)
    : 0;
  while (begin < text.length) {
    let end = begin;
    let width = 0;
    let lastBreak = -1;
    let maxFontSize = fallbackFontSize;

    while (end < text.length) {
      const absPos = paragraph.begin + end;
      const span = styleSpanForPosition(options.styleSpans, absPos);
      const charFontSize = span?.fontSize ?? fallbackFontSize;
      const charFontFamily = span?.fontFamily ?? fallbackFontFamily;
      const charMetrics = resolveFontMetrics(charFontFamily, charFontSize);
      maxFontSize = Math.max(maxFontSize, charFontSize);
      const availableWidth = config.contentWidth - (lines.length === 0 ? firstLineIndent : 0);
      const overflowTolerance = style === "body" ? 1.2 : 0;
      const nextWidth = width + measureGlyphWidth(text[end], charMetrics);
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
      end = lastBreak;
      width = lineTextWidth(text.slice(begin, end), metrics);
    } else if (end === begin) {
      end = begin + 1;
      width = lineTextWidth(text.slice(begin, end), metrics);
    }

    const availableWidth = config.contentWidth - (lines.length === 0 ? firstLineIndent : 0);
    const balancedEnd = lines.length === 0
      ? end
      : chooseBalancedBreak(text, begin, end, availableWidth, metrics, config);
    if (balancedEnd !== end) {
      end = balancedEnd;
      width = lineTextWidth(text.slice(begin, end), metrics);
    }

    const structuredEnd = (() => {
      let candidate = end;
      candidate = extendBoundaryAcrossOpeningPunct(text, begin, candidate, availableWidth, metrics);
      candidate = pullLeadingPunctuationBack(text, begin, candidate, availableWidth, metrics);
      candidate = moveBoundaryBeforeDelimitedPhrase(text, begin, candidate, config);
      candidate = extendStructuredTokenBoundary(text, begin, candidate, availableWidth, metrics, config);
      candidate = isIdentityDetailText(text)
        ? alignIdentityKeywordBoundary(text, begin, candidate, availableWidth, metrics, config)
        : alignLabelBoundary(text, begin, candidate, availableWidth, metrics);
      return candidate;
    })();
    if (structuredEnd !== end && structuredEnd > begin) {
      end = structuredEnd;
      width = lineTextWidth(text.slice(begin, end), metrics);
    }

    const lineText = text.slice(begin, end);
    lineHeight = maxFontSize > fallbackFontSize
      ? Math.max(config.titleLineHeight, maxFontSize * 1.696969696969697)
      : measureLineHeight(metrics, style, config);
    const lineBaseline = measureBaseline(lineHeight, config);
    const top = lines.length * lineHeight;
    lines.push({
      index: lines.length,
      range: {
        pos: paragraph.begin + begin,
        len: Math.max(0, lineText.length),
      },
      text: lineText,
      top,
      bottom: top + lineHeight,
      baseline: lineBaseline,
      indentX: lines.length === 0 ? firstLineIndent : 0,
      fontSize: maxFontSize,
      measuredWidth: width,
      policy: style,
    });
    begin = end;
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
