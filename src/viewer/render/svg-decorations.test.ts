import { expect, test } from "bun:test";

import {
  getStrikeLineSpacing,
  getStrikeLineWidth,
  renderEmphasisToString,
  renderEnclosureToString,
  renderHighlightToString,
  renderShadingToString,
  renderStrikeToString,
  renderUnderlineToString,
} from "./svg-decorations";

import type { TextRun } from "./svg-text-run";

function createRun(overrides: Partial<TextRun> = {}): TextRun {
  return {
    fontFamily: "Test",
    fontSizePx: 16,
    fontWeight: "normal",
    fontStyle: "normal",
    fill: "#000000",
    scriptPos: 0,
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

test("renderUnderlineToString stacks double underlines using WPS line spacing", () => {
  const parts: string[] = [];

  renderUnderlineToString(parts, createRun({
    underline: true,
    underlineType: 3,
  }));

  const svg = parts.join("");
  expect(svg).toContain('y1="22.50"');
  expect(svg).toContain('y2="22.50"');
  expect(svg).toContain('y1="25.50"');
  expect(svg).toContain('y2="25.50"');
});

test("renderUnderlineToString floors the WPS double-underline gap from non-integer line widths", () => {
  const parts: string[] = [];

  renderUnderlineToString(parts, createRun({
    underline: true,
    underlineType: 3,
    fontSizePx: 50,
  }));

  const svg = parts.join("");
  expect(svg).toContain('y1="22.00"');
  expect(svg).toContain('y2="22.00"');
  expect(svg).toContain('y1="25.00"');
  expect(svg).toContain('y2="25.00"');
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

test("renderStrikeToString uses Math.max(lineWidth + 2, 3) for larger double-strike gaps", () => {
  const parts: string[] = [];
  const run = createRun({
    strike: true,
    doubleStrike: true,
    fontSizePx: 80,
  });

  renderStrikeToString(parts, run);

  const svg = parts.join("");
  const expectedSecondY = (16.5 - getStrikeLineSpacing(getStrikeLineWidth(run))).toFixed(2);
  expect(svg).toContain(`y1="${expectedSecondY}"`);
  expect(svg).toContain(`y2="${expectedSecondY}"`);
});

test("renderStrikeToString snaps the strike position to Math.round(y) - 0.5", () => {
  const parts: string[] = [];

  renderStrikeToString(parts, createRun({
    strike: true,
    yPositions: [20.2],
  }));

  const svg = parts.join("");
  expect(svg).toContain('y1="16.50"');
  expect(svg).not.toContain('y1="17.20"');
});

test("renderStrikeToString scales superscript metrics before centering the line", () => {
  const parts: string[] = [];

  renderStrikeToString(parts, createRun({
    strike: true,
    scriptPos: 1,
  }));

  const svg = parts.join("");
  expect(svg).toContain('y1="17.50"');
  expect(svg).toContain('y2="17.50"');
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

test("renderHighlightToString clamps auto-spacing highlights to baseline plus descent", () => {
  const parts: string[] = [];

  renderHighlightToString(parts, createRun({
    chars: ["A", "B"],
    xPositions: [10, 18],
    widths: [8, 8],
    highlightColor: "#ffff00",
    lineTop: 2,
    lineBottom: 28,
    lineBaseline: 20,
    lineDescent: 4,
    isFixedSpacing: false,
  }));

  const svg = parts.join("");
  expect(svg).toContain('x="10.00"');
  expect(svg).toContain('y="2.00"');
  expect(svg).toContain('width="16.00"');
  expect(svg).toContain('height="22.00"');
  expect(svg).toContain('fill="#ffff00"');
});

test("renderHighlightToString uses the full line box for fixed spacing", () => {
  const parts: string[] = [];

  renderHighlightToString(parts, createRun({
    highlightColor: "#00ff00",
    lineTop: 3,
    lineBottom: 31,
    lineBaseline: 20,
    lineDescent: 4,
    isFixedSpacing: true,
  }));

  const svg = parts.join("");
  expect(svg).toContain('y="3.00"');
  expect(svg).toContain('height="28.00"');
  expect(svg).toContain('fill="#00ff00"');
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

test("renderEmphasisToString renders filled dots above or below the baseline from glyph metrics", () => {
  const aboveParts: string[] = [];
  renderEmphasisToString(aboveParts, createRun({
    chars: ["漢"],
    widths: [16],
    fontSizePx: 20,
    yPositions: [30],
    measureAscent: 12,
    measureDescent: 4,
    emphasisType: 1,
    eastAsiaLanguage: "ja-JP",
  }));

  expect(aboveParts.join("")).toContain('<circle cx="16.00" cy="16.00" r="1.60" fill="#000000"/>');

  const belowParts: string[] = [];
  renderEmphasisToString(belowParts, createRun({
    chars: ["汉"],
    widths: [16],
    fontSizePx: 20,
    yPositions: [30],
    measureAscent: 12,
    measureDescent: 4,
    emphasisType: 1,
    eastAsiaLanguage: "zh-CN",
  }));

  expect(belowParts.join("")).toContain('<circle cx="16.00" cy="36.00" r="1.60" fill="#000000"/>');
});

test("renderEmphasisToString renders circle emphasis marks with stroke only", () => {
  const parts: string[] = [];

  renderEmphasisToString(parts, createRun({
    chars: ["韓"],
    widths: [18],
    fontSizePx: 18,
    yPositions: [28],
    measureAscent: 11,
    measureDescent: 4,
    emphasisType: 2,
    eastAsiaLanguage: "ko-KR",
  }));

  expect(parts.join("")).toContain('<circle cx="15.40" cy="14.30" r="2.16" fill="none" stroke="#000000" stroke-width="0.97"/>');
});
