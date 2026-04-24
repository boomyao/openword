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

test("justify clears pre-tab space slots once a later tab segment is surveyed", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 7 },
    rect: { left: 0, top: 0, width: 76, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: "中", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 1, char: " ", x: 10, width: 5, font: TEST_FONT, color: "#000" },
      { position: 2, char: "文", x: 15, width: 10, font: TEST_FONT, color: "#000" },
      { position: 3, char: "\t", x: 25, width: 6, font: TEST_FONT, color: "#000" },
      { position: 4, char: "A", x: 31, width: 10, font: TEST_FONT, color: "#000" },
      { position: 5, char: " ", x: 41, width: 5, font: TEST_FONT, color: "#000" },
      { position: 6, char: "中", x: 46, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: false,
    isParaLast: false,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
  };

  applyAlignment(line);

  expect(line.lineMdInfo?.dxList).toEqual([{ idx: 5, dx: 20 }]);
  expect(computeRenderGlyphGeometry(line).map((glyph) => glyph.x)).toEqual([0, 10, 15, 25, 31, 41, 66]);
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

test("justify skips leading spaces before the first visible content", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 4 },
    rect: { left: 0, top: 0, width: 50, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: " ", x: 0, width: 5, font: TEST_FONT, color: "#000" },
      { position: 1, char: "A", x: 5, width: 10, font: TEST_FONT, color: "#000" },
      { position: 2, char: " ", x: 15, width: 5, font: TEST_FONT, color: "#000" },
      { position: 3, char: "中", x: 20, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: false,
    isParaLast: false,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
  };

  applyAlignment(line);

  expect(line.lineMdInfo?.dxList).toEqual([{ idx: 2, dx: 20 }]);
  expect(computeRenderGlyphGeometry(line).map((glyph) => glyph.x)).toEqual([0, 5, 15, 40]);
});

test("justify keeps mixed-script slots at CJK boundaries and word spaces", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 6 },
    rect: { left: 0, top: 0, width: 75, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 1, char: "A", x: 10, width: 10, font: TEST_FONT, color: "#000" },
      { position: 2, char: " ", x: 20, width: 5, font: TEST_FONT, color: "#000" },
      { position: 3, char: "B", x: 25, width: 10, font: TEST_FONT, color: "#000" },
      { position: 4, char: "中", x: 35, width: 10, font: TEST_FONT, color: "#000" },
      { position: 5, char: "文", x: 45, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: false,
    isParaLast: false,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
  };

  applyAlignment(line);

  expect(line.lineMdInfo?.dxList).toEqual([
    { idx: 0, dx: 5 },
    { idx: 2, dx: 5 },
    { idx: 3, dx: 5 },
    { idx: 4, dx: 5 },
  ]);
  expect(computeRenderGlyphGeometry(line).map((glyph) => glyph.x)).toEqual([0, 15, 25, 35, 50, 65]);
});

test("justify only adds latin slots where a western run meets CJK content", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 5 },
    rect: { left: 0, top: 0, width: 65, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 1, char: "A", x: 10, width: 10, font: TEST_FONT, color: "#000" },
      { position: 2, char: "B", x: 20, width: 10, font: TEST_FONT, color: "#000" },
      { position: 3, char: "中", x: 30, width: 10, font: TEST_FONT, color: "#000" },
      { position: 4, char: "文", x: 40, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: false,
    isParaLast: false,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
  };

  applyAlignment(line);

  expect(line.lineMdInfo?.dxList).toEqual([
    { idx: 0, dx: 5 },
    { idx: 2, dx: 5 },
    { idx: 3, dx: 5 },
  ]);
  expect(computeRenderGlyphGeometry(line).map((glyph) => glyph.x)).toEqual([0, 15, 25, 40, 55]);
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

test("applyAlignment widens trailing spaces on right-aligned CJK fill-in labels", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 9 },
    rect: { left: 0, top: 0, width: 90, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: "时", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 1, char: "间", x: 10, width: 10, font: TEST_FONT, color: "#000" },
      { position: 2, char: "：", x: 20, width: 10, font: TEST_FONT, color: "#000" },
      { position: 3, char: " ", x: 30, width: 5, font: TEST_FONT, color: "#000" },
      { position: 4, char: " ", x: 35, width: 5, font: TEST_FONT, color: "#000" },
      { position: 5, char: " ", x: 40, width: 5, font: TEST_FONT, color: "#000" },
      { position: 6, char: " ", x: 45, width: 5, font: TEST_FONT, color: "#000" },
      { position: 7, char: " ", x: 50, width: 5, font: TEST_FONT, color: "#000" },
      { position: 8, char: " ", x: 55, width: 5, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 2,
    beforeSpace: 0,
    afterSpace: 0,
  };

  applyAlignment(line);

  expect(line.glyphs.slice(3).every((glyph) => glyph.width === 8)).toBe(true);
  expect(line.glyphs[0]!.x).toBeCloseTo(12, 6);
  expect(computeRenderGlyphGeometry(line)[0]?.x).toBeCloseTo(12, 6);
});

test("applyAlignment leaves latin right-aligned trailing spaces at their measured width", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 9 },
    rect: { left: 0, top: 0, width: 90, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 0, char: "A", x: 0, width: 10, font: TEST_FONT, color: "#000" },
      { position: 1, char: "B", x: 10, width: 10, font: TEST_FONT, color: "#000" },
      { position: 2, char: "C", x: 20, width: 10, font: TEST_FONT, color: "#000" },
      { position: 3, char: " ", x: 30, width: 5, font: TEST_FONT, color: "#000" },
      { position: 4, char: " ", x: 35, width: 5, font: TEST_FONT, color: "#000" },
      { position: 5, char: " ", x: 40, width: 5, font: TEST_FONT, color: "#000" },
      { position: 6, char: " ", x: 45, width: 5, font: TEST_FONT, color: "#000" },
      { position: 7, char: " ", x: 50, width: 5, font: TEST_FONT, color: "#000" },
      { position: 8, char: " ", x: 55, width: 5, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 2,
    beforeSpace: 0,
    afterSpace: 0,
  };

  applyAlignment(line);

  expect(line.glyphs.slice(3).every((glyph) => glyph.width === 5)).toBe(true);
  expect(line.glyphs[0]!.x).toBeCloseTo(30, 6);
});
