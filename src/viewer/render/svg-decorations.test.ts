import { expect, test } from "bun:test";

import { renderStrikeToString, renderUnderlineToString } from "./svg-decorations";

import type { TextRun } from "./svg-text-run";

function createRun(overrides: Partial<TextRun> = {}): TextRun {
  return {
    fontFamily: "Test",
    fontSizePx: 16,
    fontWeight: "normal",
    fontStyle: "normal",
    fill: "#000000",
    measureAscent: 10,
    measureDescent: 4,
    chars: ["A"],
    xPositions: [10],
    yPositions: [20],
    widths: [8],
    underline: false,
    underlineType: 0,
    underlineColor: "#000000",
    strike: false,
    doubleStrike: false,
    isCJKBold: false,
    highlightColor: undefined,
    characterScale: undefined,
    emphasisType: 0,
    eastAsiaLanguage: undefined,
    shadow: false,
    outLine: false,
    emboss: false,
    imprint: false,
    revisionType: null,
    revisionAuthor: null,
    isFangSongBold: false,
    charBorderType: 0,
    charBorderColor: null,
    charBorderSize: 0,
    shadingColor: undefined,
    isRTL: false,
    lineTop: 0,
    lineBottom: 24,
    lineBaseline: 20,
    lineDescent: 4,
    isFixedSpacing: false,
    ...overrides,
  };
}

test("renderUnderlineToString positions underline from measureDescent", () => {
  const parts: string[] = [];

  renderUnderlineToString(parts, createRun({
    underline: true,
    underlineType: 1,
  }));

  expect(parts.join("")).toContain('y1="22.50"');
  expect(parts.join("")).toContain('y2="22.50"');
});

test("renderStrikeToString centers strike and stacks double strike upward", () => {
  const parts: string[] = [];

  renderStrikeToString(parts, createRun({
    strike: true,
    doubleStrike: true,
  }));

  const svg = parts.join("");
  expect(svg).toContain('y1="16.50"');
  expect(svg).toContain('y2="16.50"');
  expect(svg).toContain('y1="13.50"');
  expect(svg).toContain('y2="13.50"');
});
