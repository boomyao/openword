import { expect, test } from "bun:test";

import { batchGlyphs } from "./svg-text-run";

import type { LayoutLine, ResolvedFont } from "../types";

const FONT: ResolvedFont = {
  family: "宋体",
  sizePx: 16,
  bold: false,
  italic: false,
};

test("batchGlyphs splits emphasis runs when east Asia language changes", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 2 },
    rect: { left: 0, top: 0, width: 40, height: 20 },
    baseline: 14,
    ascent: 10,
    descent: 4,
    glyphs: [
      {
        position: 0,
        char: "漢",
        x: 0,
        width: 16,
        font: FONT,
        color: "#000000",
        emphasisType: 1,
        eastAsiaLanguage: "ja-JP",
      },
      {
        position: 1,
        char: "汉",
        x: 16,
        width: 16,
        font: FONT,
        color: "#000000",
        emphasisType: 1,
        eastAsiaLanguage: "zh-CN",
      },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const runs = batchGlyphs(line);

  expect(runs).toHaveLength(2);
  expect(runs[0]?.eastAsiaLanguage).toBe("ja-JP");
  expect(runs[1]?.eastAsiaLanguage).toBe("zh-CN");
});

test("batchGlyphs offsets superscript and subscript runs from glyph metrics, not line max metrics", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 2 },
    rect: { left: 0, top: 0, width: 40, height: 24 },
    baseline: 20,
    ascent: 18,
    descent: 6,
    measureAscent: 22,
    measureDescent: 8,
    glyphs: [
      {
        position: 0,
        char: "A",
        x: 0,
        width: 8,
        font: FONT,
        color: "#000000",
        measureAscent: 10,
        measureDescent: 4,
        scriptPos: 1,
        scriptScale: 0.6,
      },
      {
        position: 1,
        char: "B",
        x: 8,
        width: 8,
        font: FONT,
        color: "#000000",
        measureAscent: 10,
        measureDescent: 4,
        scriptPos: -1,
        scriptScale: 0.6,
      },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const runs = batchGlyphs(line);

  expect(runs).toHaveLength(2);
  expect(runs[0]?.scriptPos).toBe(1);
  expect(runs[0]?.yPositions[0]).toBeCloseTo(16, 6);
  expect(runs[1]?.scriptPos).toBe(-1);
  expect(runs[1]?.yPositions[0]).toBeCloseTo(21.6, 6);
});

test("batchGlyphs prefers renderBaselineOverride when present", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 12, top: 30, width: 40, height: 20.8 },
    baseline: 17.84,
    renderBaselineOverride: 16.16,
    ascent: 17.4,
    descent: 3.4,
    glyphs: [
      {
        position: 0,
        char: "签",
        x: 0,
        width: 16,
        font: FONT,
        color: "#000000",
      },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const runs = batchGlyphs(line);

  expect(runs).toHaveLength(1);
  expect(runs[0]?.yPositions[0]).toBeCloseTo(46.16, 6);
  expect(runs[0]?.lineBaseline).toBeCloseTo(46.16, 6);
});
