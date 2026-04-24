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

test("batchGlyphs honors glyph renderBoldOverride for renderer-only title fixes", () => {
  const boldFont: ResolvedFont = {
    family: "方正小标宋简体",
    sizePx: 23.33,
    bold: true,
    italic: false,
  };
  const line: LayoutLine = {
    range: { begin: 0, end: 2 },
    rect: { left: 0, top: 0, width: 60, height: 27 },
    baseline: 20.74,
    ascent: 20.74,
    descent: 6.26,
    glyphs: [
      {
        position: 0,
        char: "不",
        x: 0,
        width: 25.4,
        font: boldFont,
        color: "#000000",
        renderBoldOverride: false,
      },
      {
        position: 1,
        char: "动",
        x: 25.4,
        width: 25.4,
        font: boldFont,
        color: "#000000",
        renderBoldOverride: false,
      },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 1,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const runs = batchGlyphs(line);

  expect(runs).toHaveLength(1);
  expect(runs[0]?.fontWeight).toBe("normal");
  expect(runs[0]?.isCJKBold).toBe(false);
});

test("batchGlyphs applies hosted WPS title-family bold render policy", () => {
  const boldFont: ResolvedFont = {
    family: "方正小标宋简体",
    sizePx: 23.33,
    bold: true,
    italic: false,
  };
  const line: LayoutLine = {
    range: { begin: 0, end: 2 },
    rect: { left: 0, top: 0, width: 60, height: 27 },
    baseline: 20.74,
    ascent: 20.74,
    descent: 6.26,
    glyphs: [
      {
        position: 0,
        char: "不",
        x: 0,
        width: 25.4,
        font: boldFont,
        color: "#000000",
      },
      {
        position: 1,
        char: "动",
        x: 25.4,
        width: 25.4,
        font: boldFont,
        color: "#000000",
      },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 1,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const runs = batchGlyphs(line);

  expect(runs).toHaveLength(1);
  expect(runs[0]?.fontWeight).toBe("normal");
  expect(runs[0]?.isCJKBold).toBe(false);
});

test("batchGlyphs keeps leading underlined space runs for gov-style form rules", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 6 },
    rect: { left: 120, top: 697.6, width: 64, height: 40 },
    baseline: 32,
    ascent: 21.33,
    descent: 7.11,
    glyphs: [
      {
        position: 0,
        char: " ",
        x: 0,
        width: 10.67,
        font: FONT,
        color: "#000000",
      },
      {
        position: 1,
        char: " ",
        x: 10.67,
        width: 10.67,
        font: FONT,
        color: "#000000",
      },
      {
        position: 2,
        char: " ",
        x: 21.33,
        width: 10.67,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 3,
        char: " ",
        x: 32,
        width: 10.67,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 4,
        char: " ",
        x: 42.67,
        width: 10.67,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 5,
        char: "\r",
        x: 53.34,
        width: 0,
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
  expect(runs[0]?.chars.join("")).toBe("   ");
  expect(runs[0]?.underline).toBe(true);
  expect(runs[0]?.underlineType).toBe(1);
});

test("batchGlyphs splits trailing underlined whitespace into a separate tail run", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 10 },
    rect: { left: 120, top: 640, width: 320, height: 40 },
    baseline: 32,
    ascent: 21.33,
    descent: 7.11,
    glyphs: [
      {
        position: 0,
        char: "（",
        x: 0,
        width: 21.33,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 1,
        char: "示",
        x: 21.33,
        width: 21.33,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 2,
        char: "例",
        x: 42.66,
        width: 21.33,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 3,
        char: "）",
        x: 63.99,
        width: 21.33,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 4,
        char: " ",
        x: 85.32,
        width: 10.67,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 5,
        char: " ",
        x: 95.99,
        width: 10.67,
        font: FONT,
        color: "#000000",
        underline: true,
        underlineType: 1,
      },
      {
        position: 6,
        char: "\r",
        x: 106.66,
        width: 0,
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

  expect(runs).toHaveLength(2);
  expect(runs[0]?.chars.join("")).toBe("（示例）");
  expect(runs[0]?.underline).toBe(true);
  expect(runs[1]?.chars.join("")).toBe("  ");
  expect(runs[1]?.underline).toBe(true);
});
