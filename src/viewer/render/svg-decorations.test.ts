import { expect, test } from "bun:test";

import { renderEnclosureToString, renderShadingToString, renderStrikeToString, renderUnderlineToString } from "./svg-decorations";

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
    shadingPattern: undefined,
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

test("renderShadingToString uses glyph metrics for shading bounds", () => {
  const parts: string[] = [];

  renderShadingToString(parts, createRun({
    fontSizePx: 10,
    measureAscent: 12,
    measureDescent: 6,
    yPositions: [30],
    shadingColor: "#ffeeaa",
  }));

  expect(parts.join("")).toContain('y="15.75"');
  expect(parts.join("")).toContain('height="22.50"');
  expect(parts.join("")).toContain('fill="#ffeeaa"');
});

test("renderShadingToString preserves pattern back and fill colors", () => {
  const parts: string[] = [];

  renderShadingToString(parts, createRun({
    shadingPattern: {
      texture: 3,
      back: "#112233",
      fill: "#abcdef",
    },
  }));

  const svg = parts.join("");
  expect(svg).toContain('<defs><pattern id="shd_3_112233_abcdef"');
  expect(svg).toContain('fill="#112233"');
  expect(svg).toContain('fill="#abcdef"');
  expect(svg).toContain('fill="url(#shd_3_112233_abcdef)"');
});

test("renderEnclosureToString expands the box by the rounded border width", () => {
  const parts: string[] = [];

  renderEnclosureToString(parts, createRun({
    chars: ["A"],
    xPositions: [10],
    widths: [8],
    yPositions: [20],
    measureAscent: 10,
    measureDescent: 4,
    charBorderType: 1,
    charBorderColor: "#123456",
    charBorderSize: 8,
  }));

  const svg = parts.join("");
  expect(svg).toContain('x="9.00"');
  expect(svg).toContain('y="9.50"');
  expect(svg).toContain('width="10.00"');
  expect(svg).toContain('height="15.50"');
  expect(svg).toContain('stroke="#123456"');
  expect(svg).toContain('stroke-width="1.00"');
});
