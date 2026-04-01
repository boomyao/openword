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
  StaticLayoutConfig,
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
  if (/[(\[{《【“‘]/.test(next)) {
    return true;
  }
  return false;
}

function resolveParagraphStyle(paragraph: StaticParagraph): "title" | "heading" | "body" | "blank" {
  const trimmed = sanitizeLayoutText(paragraph.text).trim();
  if (!trimmed.length) {
    return "blank";
  }
  if (trimmed === "民事起诉状") {
    return "title";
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

  const lines: StaticTextLine[] = [];
  let begin = 0;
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
      const nextWidth = width + measureGlyphWidth(text[end], charMetrics);
      if (nextWidth > availableWidth && end > begin) {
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
    while (begin < text.length && /\s/.test(text[begin])) {
      begin += 1;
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
