import { expect, test } from "bun:test";

import { LineBreaker } from "./line-breaker";

import type { LayoutDocument } from "../document/layout-document";
import type { PropertyResolver, ResolvedChpx, ResolvedPapx } from "../document/property-resolver";
import type { FontMeasurer, ResolvedFont } from "../types";

const DEFAULT_FONT: ResolvedFont = {
  family: "仿宋_GB2312, Songti SC, STSong, SimSun, 宋体, Noto Serif SC, serif",
  sizePx: 29.333333333333332,
  bold: false,
  italic: false,
};

const DEFAULT_CHPX: ResolvedChpx = {
  font: DEFAULT_FONT,
  color: "#000000",
  underline: false,
  underlineType: 0,
  underlineColor: undefined,
  strike: false,
  doubleStrike: false,
  vanish: false,
  caps: false,
  smallCaps: false,
  scriptPos: 0,
  spacing: 0,
  characterScale: 100,
  position: 0,
  emphasisType: 0,
  eastAsiaLanguage: "zh-CN",
  highlightColor: undefined,
  shadingColor: undefined,
  shadingTexture: undefined,
  shadingBackColor: undefined,
  shadow: false,
  outLine: false,
  emboss: false,
  imprint: false,
  revisionType: null,
  revisionAuthor: null,
  borderType: 0,
  borderColor: null,
  borderSize: 0,
  combine: false,
  combineBrackets: 0,
};

const DEFAULT_PAPX: ResolvedPapx = {
  alignMode: 0,
  paraMarginBefore: 0,
  paraMarginAfter: 0,
  paraMarginBeforeAuto: false,
  paraMarginAfterAuto: false,
  lineSpacing: undefined,
  leftIndent: 0,
  rightIndent: 0,
  firstLineIndent: 0,
  keepNext: false,
  keepLines: false,
  pageBreakBefore: false,
  widowControl: true,
  contextualSpacing: false,
  baseStyleId: undefined,
  borderTop: null,
  borderBottom: null,
  borderLeft: null,
  borderRight: null,
  borderBetween: null,
  shadingFillColor: undefined,
  shadingTexture: undefined,
  shadingBackColor: undefined,
  topLinePunct: false,
  dropCap: null,
  autoSpaceDE: false,
  autoSpaceDn: false,
  kinsoku: true,
  overflowPunct: true,
  wordWrap: false,
  textAlign: 0,
  paraLineUnitMarginBefore: 0,
  paraLineUnitMarginAfter: 0,
  bidi: false,
};

function createStubMeasurer(): FontMeasurer {
  return {
    measureChar(char) {
      if (char === "，" || char === "：") return 15.29688888888889;
      if (char === "*") return 9.088;
      if (char === "0" || char === "5") return 10.069333333333333;
      if (char === "1") return 10.176;
      if (char === "2" || char === "4") return 10.453333333333331;
      if (char === "3" || char === "6") return 10.154666666666666;
      return 21.333333333333332;
    },
    getFontMetrics() {
      return {
        ascent: 29.86666666666667,
        descent: 7.466666666666667,
      };
    },
  };
}

function createStubDocument(text: string): LayoutDocument {
  return {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
}

function createStubResolver(): PropertyResolver {
  return {
    resolveChpx() {
      return DEFAULT_CHPX;
    },
  } as unknown as PropertyResolver;
}

test("breakLine does not over-compress punctuation to keep a following CJK char on the same line", () => {
  const text = "甲甲甲，联\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const availableWidth = 90;

  const result = lineBreaker.breakLine(0, text.length, availableWidth, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲甲甲，");
  expect(result.nextPos).toBe(4);
});

test("breakLine does not apply CJK-digit auto spacing across punctuation", () => {
  const text = "甲：1234\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    autoSpaceDn: true,
    wordWrap: true,
  };

  const result = lineBreaker.breakLine(0, text.length, 86, 0, 0, false, papx);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲：1234");
  expect(result.nextPos).toBe(7);
});

test("breakLine uses punctuation minWidth compression before dropping the last digit", () => {
  const text = "甲甲：12501\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 102, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲甲：12501");
  expect(result.nextPos).toBe(9);
});
