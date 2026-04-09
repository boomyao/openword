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
