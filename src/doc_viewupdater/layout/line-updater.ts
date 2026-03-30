import type { FontMetrics, Pack, Range, TextLine } from "../types";

export function measureChars(text: string, metrics?: FontMetrics): number {
  if (!text) {
    return 0;
  }
  if (metrics) {
    return text.length * metrics.width;
  }
  return text.length;
}

export function adjustTextLineEnd(line: TextLine, _pack?: Pack): TextLine {
  return line;
}

export function processNormalChar(text: string, range: Range): TextLine {
  return {
    range,
    top: 0,
    bottom: 0,
    baseline: 0,
    policy: text ? "normal" : "empty",
  };
}

export function onLineBegin(line: TextLine): TextLine {
  return line;
}

export function onTextLineEnd(line: TextLine): TextLine {
  return line;
}

