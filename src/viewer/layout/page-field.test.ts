import { expect, test } from "bun:test";

import { formatPageFieldValue, substitutePageFieldGlyphs } from "./page-field";

import type { FontMeasurer, LayoutLine, ResolvedFont } from "../types";

const TEST_FONT: ResolvedFont = {
  family: "Test",
  sizePx: 16,
  bold: false,
  italic: false,
};

const measurer: FontMeasurer = {
  measureChar(char) {
    if (char === "1") return 8;
    if (char === "2") return 9;
    return 10;
  },
  getFontMetrics() {
    return { ascent: 8, descent: 2 };
  },
};

function createLine(): LayoutLine {
  return {
    range: { begin: 0, end: 5 },
    rect: { left: 0, top: 0, width: 200, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 10, char: "—", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 11, char: " ", x: 10, width: 5, font: TEST_FONT, color: "#000" },
      { position: 12, char: "9", x: 15, width: 10, font: TEST_FONT, color: "#000" },
      { position: 13, char: " ", x: 25, width: 5, font: TEST_FONT, color: "#000" },
      { position: 14, char: "—", x: 30, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: false,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
}

test("substitutePageFieldGlyphs replaces PAGE result glyphs and shifts trailing glyphs", () => {
  const line = createLine();
  substitutePageFieldGlyphs([line], 12, 13, "12", measurer);

  expect(line.glyphs.map((glyph) => glyph.char)).toEqual(["—", " ", "1", "2", " ", "—"]);
  expect(line.glyphs.map((glyph) => glyph.x)).toEqual([0, 10, 15, 23, 32, 37]);
  expect(line.glyphs.map((glyph) => glyph.width)).toEqual([10, 5, 8, 9, 5, 10]);
  expect(line.lineMdInfo).toBeUndefined();
});

test("formatPageFieldValue respects roman and Arabic switches while ignoring MERGEFORMAT", () => {
  expect(formatPageFieldValue(14, "PAGE \\* roman \\* MERGEFORMAT")).toBe("xiv");
  expect(formatPageFieldValue(14, "PAGE \\* ROMAN")).toBe("XIV");
  expect(formatPageFieldValue(14, "PAGE \\* Arabic \\* MERGEFORMAT")).toBe("14");
});
