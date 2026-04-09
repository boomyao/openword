import { expect, test } from "bun:test";

import { applyAlignment } from "./alignment";

import { computeRenderGlyphGeometry } from "../line-md";
import type { LayoutLine, ResolvedFont } from "../types";

const TEST_FONT: ResolvedFont = {
  family: "Test",
  sizePx: 16,
  bold: false,
  italic: false,
};

function createLine(alignment: number): LayoutLine {
  return {
    range: { begin: 0, end: 3 },
    rect: { left: 0, top: 0, width: 40, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 1, char: "乙", x: 10, width: 10, font: TEST_FONT, color: "#000" },
      { position: 2, char: "丙", x: 20, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: false,
    isParaLast: false,
    alignment,
    beforeSpace: 0,
    afterSpace: 0,
  };
}

test("justify stores extra spacing in lineMdInfo without mutating glyph x", () => {
  const line = createLine(3);
  applyAlignment(line);

  expect(line.glyphs.map((glyph) => glyph.x)).toEqual([0, 10, 20]);
  expect(line.lineMdInfo?.dxList).toEqual([
    { idx: 0, dx: 5 },
    { idx: 1, dx: 5 },
  ]);
  expect(computeRenderGlyphGeometry(line).map((glyph) => glyph.x)).toEqual([0, 15, 30]);
});

test("distribute stores per-gap spacing in lineMdInfo", () => {
  const line = createLine(4);
  applyAlignment(line);

  expect(line.glyphs.map((glyph) => glyph.x)).toEqual([0, 10, 20]);
  expect(line.lineMdInfo?.dxList).toEqual([
    { idx: 0, dx: 5 },
    { idx: 1, dx: 5 },
  ]);
  expect(computeRenderGlyphGeometry(line).map((glyph) => glyph.x)).toEqual([0, 15, 30]);
});

test("justify resets earlier adjustify gaps after a tab stop", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 5 },
    rect: { left: 0, top: 0, width: 55, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 1, char: "乙", x: 10, width: 10, font: TEST_FONT, color: "#000" },
      { position: 2, char: "\t", x: 20, width: 5, font: TEST_FONT, color: "#000" },
      { position: 3, char: "丙", x: 25, width: 10, font: TEST_FONT, color: "#000" },
      { position: 4, char: "丁", x: 35, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: false,
    isParaLast: false,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
  };

  applyAlignment(line);

  expect(line.lineMdInfo?.dxList).toEqual([{ idx: 3, dx: 10 }]);
  expect(computeRenderGlyphGeometry(line).map((glyph) => glyph.x)).toEqual([0, 10, 20, 25, 45]);
});

test("justify leaves Latin-only runs untouched when no adjustify boundary exists", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 3 },
    rect: { left: 0, top: 0, width: 45, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: "A", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 1, char: "B", x: 10, width: 10, font: TEST_FONT, color: "#000" },
      { position: 2, char: "C", x: 20, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: false,
    isParaLast: false,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
  };

  applyAlignment(line);

  expect(line.lineMdInfo?.dxList).toBeUndefined();
  expect(computeRenderGlyphGeometry(line).map((glyph) => glyph.x)).toEqual([0, 10, 20]);
});

test("applyAlignment swaps left and right alignment for RTL paragraphs", () => {
  const rtlLeftAligned = createLine(0);
  rtlLeftAligned.isRTL = true;
  applyAlignment(rtlLeftAligned);

  expect(rtlLeftAligned.glyphs.map((glyph) => glyph.x)).toEqual([10, 20, 30]);

  const rtlRightAligned = createLine(2);
  rtlRightAligned.isRTL = true;
  applyAlignment(rtlRightAligned);

  expect(rtlRightAligned.glyphs.map((glyph) => glyph.x)).toEqual([0, 10, 20]);
});
