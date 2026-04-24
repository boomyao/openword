import { expect, test } from "bun:test";

import { LineBreaker } from "./line-breaker";
import { computeRenderGlyphGeometry } from "../line-md";

import type { LayoutDocument } from "../document/layout-document";
import type { PropertyResolver, ResolvedChpx, ResolvedPapx } from "../document/property-resolver";
import type { FontMeasurer, ResolvedFont } from "../types";
import { twipsToPixels } from "../types";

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

function createWpsLikeMeasurer(): FontMeasurer {
  return {
    measureChar(char) {
      if (char === "，" || char === "：") return 20.530666666666697;
      if (char === "*") return 9.088;
      if (char === "0") return 11.648;
      if (char === "1") return 10.368;
      if (char === "2" || char === "4") return 10.453333333333331;
      if (char === "3") return 10.453333333333331;
      if (char === "5" || char === "8") return 10.069333333333333;
      if (char === "6") return 10.154666666666666;
      if (char === "9") return 10.176;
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

function createTocLeaderMeasurer(): FontMeasurer {
  return {
    measureChar(char) {
      if (char === "…") return 10.666666666666666;
      if (/[0-9]/.test(char)) return 11.861333333333333;
      return 21.333333333333332;
    },
    getFontMetrics() {
      return {
        ascent: 21.5,
        descent: 7.47,
      };
    },
  };
}

function createAsciiMeasurer(): FontMeasurer {
  return {
    measureChar(char) {
      if (char === "-") return 6;
      return 10;
    },
    getFontMetrics() {
      return {
        ascent: 8,
        descent: 2,
      };
    },
  };
}

function createFormulaPunctuationMeasurer(): FontMeasurer {
  return {
    measureChar(char) {
      if (char === "=") return 10.672;
      if (char === "/") return 8;
      if (char === "（" || char === "）") return 16;
      return 16;
    },
    getFontMetrics() {
      return {
        ascent: 12,
        descent: 4,
      };
    },
  };
}

function createUniformCjkPunctuationMeasurer(): FontMeasurer {
  return {
    measureChar(char) {
      if (char === " ") return 7;
      return 14;
    },
    getFontMetrics() {
      return {
        ascent: 10,
        descent: 4,
      };
    },
  };
}

function createGov001PunctuationMeasurer(): FontMeasurer {
  return {
    measureChar(char) {
      if (char === "，" || char === "（" || char === "）") return 10.666666666666666;
      if (char === ".") return 10;
      return 21.333333333333332;
    },
    getFontMetrics() {
      return {
        ascent: 16,
        descent: 4,
      };
    },
  };
}

function createSizeDrivenMeasurer(): FontMeasurer {
  return {
    measureChar() {
      return 10;
    },
    getFontMetrics(font) {
      return {
        ascent: font.sizePx,
        descent: font.sizePx / 2,
      };
    },
  };
}

function createInflatedMeasurer(): FontMeasurer {
  return {
    measureChar() {
      return 10;
    },
    getFontMetrics(font) {
      return {
        ascent: font.sizePx * 3,
        descent: font.sizePx,
      };
    },
  };
}

function createMildlyInflatedMeasurer(): FontMeasurer {
  return {
    measureChar() {
      return 10;
    },
    getFontMetrics(font) {
      return {
        ascent: font.sizePx * 1.16,
        descent: font.sizePx * 0.393,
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

function createResolver(overrides: Partial<ResolvedChpx> = {}): PropertyResolver {
  return {
    resolveChpx() {
      return {
        ...DEFAULT_CHPX,
        ...overrides,
      };
    },
  } as unknown as PropertyResolver;
}

function createSpaceWidthMeasurer(
  spaceWidth: number,
  defaultWidth = 14,
  options: { avgCharWidth?: number } = {},
): FontMeasurer {
  return {
    measureChar(char) {
      if (char === " ") return spaceWidth;
      return defaultWidth;
    },
    getFontMetrics() {
      return {
        ascent: 10,
        descent: 4,
      };
    },
    getAvgCharWidth() {
      return options.avgCharWidth;
    },
  };
}

test("breakLine uses the paragraph mark font for empty decorative anchor-only lines", () => {
  const text = "\b\r\b\r";
  const lineBreaker = new LineBreaker({
    ...createStubDocument(text),
    subdocMap: {
      mainText: { pos: 4, len: 0 },
      headerFooter: { pos: 0, len: 4 },
    },
    getFloatingAnchorAt(pos: number) {
      return pos === 0 || pos === 2 ? ({ pos, len: 1 } as any) : undefined;
    },
  } as LayoutDocument, {
    resolveChpx(pos: number) {
      if (pos === 2) {
        return {
          ...DEFAULT_CHPX,
          font: { ...DEFAULT_CHPX.font, family: "Big", sizePx: 18 },
        };
      }
      if (pos === 3) {
        return {
          ...DEFAULT_CHPX,
          font: { ...DEFAULT_CHPX.font, family: "Para", sizePx: 14 },
        };
      }
      return {
        ...DEFAULT_CHPX,
        font: { ...DEFAULT_CHPX.font, family: "Small", sizePx: 12 },
      };
    },
  } as unknown as PropertyResolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics(font) {
      return {
        ascent: font.sizePx,
        descent: font.sizePx / 2,
      };
    },
  });

  const result = lineBreaker.breakLine(3, text.length, 100, 0, 0, true, DEFAULT_PAPX);

  expect(result.line.ascent).toBe(14);
  expect(result.line.descent).toBe(7);
});

test("breakLine uses WPS hosted Song metrics for bold Ftcbi-only auto360 empty paragraphs", () => {
  const text = "\r";
  const lineBreaker = new LineBreaker({
    ...createStubDocument(text),
    getChpxAt() {
      return {
        special: true,
        bold: 1,
        fontSizeNormal: 240,
        fontSizeCs: 240,
        fontNameFtcbi: 0,
      };
    },
    getPapxAt() {
      return {
        lineSpacing: { rule: "auto", value: 360 },
        snapToGrid: false,
      };
    },
  } as unknown as LayoutDocument, {
    resolveChpx() {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "Calibri",
          sizePx: 16,
          bold: true,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver, {
    measureChar() {
      return 0;
    },
    getFontMetrics() {
      return {
        ascent: 15.234375,
        descent: 4.296875,
      };
    },
    getDetailedFontMetrics() {
      return {
        ascent: 15.234375,
        descent: 4.296875,
        height: 19.53125,
        measureAscent: 15.234375,
        measureDescent: 4.296875,
      };
    },
  });

  const result = lineBreaker.breakLine(
    0,
    text.length,
    100,
    0,
    0,
    true,
    {
      ...DEFAULT_PAPX,
      lineSpacing: { rule: "auto", value: 360 },
      snapToGrid: false,
    },
  );

  expect(result.line.ascent).toBeCloseTo(16.125, 6);
  expect(result.line.descent).toBeCloseTo(4.625, 6);
});

test("breakLine can still inherit empty-line metrics from non-anchor decorative content", () => {
  const text = "X\r\b\r";
  const lineBreaker = new LineBreaker({
    ...createStubDocument(text),
    subdocMap: {
      mainText: { pos: 4, len: 0 },
      headerFooter: { pos: 0, len: 4 },
    },
    getFloatingAnchorAt(pos: number) {
      return pos === 2 ? ({ pos, len: 1 } as any) : undefined;
    },
  } as LayoutDocument, {
    resolveChpx(pos: number) {
      if (pos === 0) {
        return {
          ...DEFAULT_CHPX,
          font: { ...DEFAULT_CHPX.font, family: "Earlier", sizePx: 18 },
        };
      }
      if (pos === 2) {
        return {
          ...DEFAULT_CHPX,
          font: { ...DEFAULT_CHPX.font, family: "Immediate", sizePx: 12 },
        };
      }
      return {
        ...DEFAULT_CHPX,
        font: { ...DEFAULT_CHPX.font, family: "Para", sizePx: 14 },
      };
    },
  } as unknown as PropertyResolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics(font) {
      return {
        ascent: font.sizePx,
        descent: font.sizePx / 2,
      };
    },
  });

  const result = lineBreaker.breakLine(3, text.length, 100, 0, 0, true, DEFAULT_PAPX);

  expect(result.line.ascent).toBe(18);
  expect(result.line.descent).toBe(9);
});

test("breakLine ignores unicode whitespace and zero-width glyphs when visible text determines line metrics", () => {
  const text = " \u3000\u200BA\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    {
      resolveChpx(pos: number) {
        if (pos === 3) {
          return {
            ...DEFAULT_CHPX,
            font: { ...DEFAULT_CHPX.font, family: "Small", sizePx: 14 },
          };
        }
        return {
          ...DEFAULT_CHPX,
          font: { ...DEFAULT_CHPX.font, family: "Big", sizePx: 24 },
        };
      },
    } as unknown as PropertyResolver,
    createSizeDrivenMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 0, true, DEFAULT_PAPX);

  expect(result.line.ascent).toBe(14);
  expect(result.line.descent).toBe(7);
});

test("breakLine keeps whitespace-only paragraphs on paragraph-mark metrics", () => {
  const text = " \u3000\u200B\r";
  const lineBreaker = new LineBreaker(
    {
      ...createStubDocument(text),
      getChpxAt(pos: number) {
        if (pos === text.length - 1) {
          return { special: true, fontSizeNormal: 210 };
        }
        return {};
      },
    } as LayoutDocument,
    {
      resolveChpx(pos: number) {
        if (pos === text.length - 1) {
          return {
            ...DEFAULT_CHPX,
            font: { ...DEFAULT_CHPX.font, family: "ParaMark", sizePx: 14 },
          };
        }
        return {
          ...DEFAULT_CHPX,
          font: { ...DEFAULT_CHPX.font, family: "Spacer", sizePx: 24 },
        };
      },
    } as unknown as PropertyResolver,
    createSizeDrivenMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 0, true, DEFAULT_PAPX);

  expect(result.line.ascent).toBe(14);
  expect(result.line.descent).toBe(7);
});

test("breakLine keeps a consecutive blank paragraph on its own paragraph-mark font", () => {
  const text = "A\r\r";
  const lineBreaker = new LineBreaker({
    ...createStubDocument(text),
    getPapxAt(pos: number) {
      if (pos === 1) {
        return {
          alignMode: 1,
          lineSpacing: { rule: "exact", value: 560 },
        };
      }
      if (pos === 2) {
        return {
          alignMode: 3,
          lineSpacing: { rule: "auto", value: 240 },
        };
      }
      return {};
    },
  } as LayoutDocument, {
    resolveChpx(pos: number) {
      if (pos === 2) {
        return {
          ...DEFAULT_CHPX,
          font: { ...DEFAULT_CHPX.font, family: "Blank", sizePx: 14 },
        };
      }
      return {
        ...DEFAULT_CHPX,
        font: { ...DEFAULT_CHPX.font, family: "Earlier", sizePx: 18 },
      };
    },
  } as unknown as PropertyResolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics(font) {
      return {
        ascent: font.sizePx,
        descent: font.sizePx / 2,
      };
    },
  });

  const result = lineBreaker.breakLine(2, text.length, 100, 0, 0, true, DEFAULT_PAPX);

  expect(result.line.ascent).toBe(14);
  expect(result.line.descent).toBe(7);
});

test("breakLine does not over-compress punctuation to keep a following CJK char on the same line", () => {
  const text = "甲甲甲，联\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const availableWidth = 90;

  const result = lineBreaker.breakLine(0, text.length, availableWidth, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲甲甲，");
  expect(result.nextPos).toBe(4);
});

test("breakLine does not spend tail-compressed sentence punctuation width on the next CJK word", () => {
  const text = "甲  甲。乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "TestCJK",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createUniformCjkPunctuationMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 49, 0, 0, false, DEFAULT_PAPX);
  const lineText = result.line.glyphs.map((glyph) => glyph.char).join("");
  const tailSentenceStop = result.line.glyphs.at(-1);

  expect(lineText).toBe("甲  甲。");
  expect(result.nextPos).toBe(5);
  expect(tailSentenceStop).toMatchObject({
    char: "。",
    width: 7,
    renderWidth: 14,
  });
});

test("breakLine still lets later CJK glyphs use width saved by earlier overflow-compressed punctuation", () => {
  const text = "甲甲甲，甲甲甲，甲甲甲；甲甲甲甲\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "TestCJK",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createUniformCjkPunctuationMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 261.66666666666663, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲甲甲，甲甲甲，甲甲甲；甲甲甲甲");
  expect(result.nextPos).toBe(text.length);
});

test("breakLine wraps CJK text at character boundaries even when wordWrap is disabled", () => {
  const text = "中文测试\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 45, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("中文");
  expect(result.nextPos).toBe(2);
});

test("breakLine does not compress leading full-width spaces to keep an extra CJK glyph on the line", () => {
  const text = "　　甲甲甲\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 96, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("　　甲甲");
  expect(result.nextPos).toBe(4);
});

test("breakLine keeps ASCII digit runs intact even when wordWrap is enabled", () => {
  const text = "材料13246846800\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    wordWrap: true,
  };

  const result = lineBreaker.breakLine(0, text.length, 120, 0, 0, false, papx);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("材料");
  expect(result.nextPos).toBe(2);
});

test("breakLine still allows ASCII alphabetic runs to break mid-word when wordWrap is enabled", () => {
  const text = "ABCDEF\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createAsciiMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    wordWrap: true,
  };

  const result = lineBreaker.breakLine(0, text.length, 35, 0, 0, false, papx);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("ABC");
  expect(result.nextPos).toBe(3);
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

test("breakLine uses the preceding visible character formatting for empty paragraph lines without para-mark rPr", () => {
  const text = "甲\r\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 0) return { fontSizeNormal: 450 };
      if (pos === 1 || pos === 2) return { special: true };
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "Arial",
          sizePx: pos === 0 ? 30 : 10,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createSizeDrivenMeasurer());
  const result = lineBreaker.breakLine(2, text.length, 100, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.rect.height).toBe(45);
});

test("breakLine still falls back to the preceding visible character when the para mark only carries font-family ids", () => {
  const text = "甲\r\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 0) return { fontSizeNormal: 450 };
      if (pos === 2) return { special: true, fontNameAscii: 1 };
      return { special: true };
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: pos === 2 ? "SimSun" : "Arial",
          sizePx: pos === 0 ? 30 : 10,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createSizeDrivenMeasurer());
  const result = lineBreaker.breakLine(2, text.length, 100, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.rect.height).toBe(45);
});

test("breakLine keeps doc-start empty paragraphs on their own paragraph-mark formatting", () => {
  const text = "\r甲\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 0) return { special: true };
      if (pos === 1) return { fontSizeNormal: 450 };
      if (pos === 2) return { special: true };
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "Arial",
          sizePx: pos === 0 ? 10 : 30,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createSizeDrivenMeasurer());
  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.rect.height).toBe(15);
});

test("breakLine uses paragraph-mark metrics as baseHeight for inline-object-only lines", () => {
  const text = "\x01\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange(begin: number) {
      if (begin === 0) {
        return [{
          shapeData: {
            transform2D: {
              extentCx: 1753235,
              extentCy: 1748155,
            },
            imageDataUrl: "data:image/png;base64,AA==",
          },
        }];
      }
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 1) return { special: true, fontSizeNormal: 450 };
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "Arial",
          sizePx: pos === 1 ? 30 : 10,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createSizeDrivenMeasurer());
  const result = lineBreaker.breakLine(0, text.length, 400, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.baseHeight).toBe(45);
});

test("breakLine uses size-driven paragraph-mark metrics for inline-object-only paragraphs when font-table metrics are inflated", () => {
  const text = "\x01\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange(begin: number) {
      if (begin === 0) {
        return [{
          shapeData: {
            transform2D: {
              extentCx: 914400,
              extentCy: 914400,
            },
            imageDataUrl: "data:image/png;base64,AA==",
          },
        }];
      }
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 1) return { special: true, fontSizeNormal: 300 };
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx() {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "宋体",
          sizePx: 20,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createInflatedMeasurer());
  const result = lineBreaker.breakLine(0, text.length, 400, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.baseHeight).toBeCloseTo(26, 3);
});

test("breakLine uses size-driven empty-line metrics for blank separators adjacent to inline-object-only paragraphs", () => {
  const text = "\r\x01\r\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange(begin: number) {
      if (begin === 1) {
        return [{
          shapeData: {
            transform2D: {
              extentCx: 914400,
              extentCy: 914400,
            },
            imageDataUrl: "data:image/png;base64,AA==",
          },
        }];
      }
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 0 || pos === 2 || pos === 3) {
        return { special: true, fontSizeNormal: 300 };
      }
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx() {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "宋体",
          sizePx: 20,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createInflatedMeasurer());
  const leadingBlank = lineBreaker.breakLine(0, text.length, 400, 0, 0, false, DEFAULT_PAPX);
  const trailingBlank = lineBreaker.breakLine(3, text.length, 400, 0, 0, false, DEFAULT_PAPX);

  expect(leadingBlank.line.rect.height).toBeCloseTo(26, 3);
  expect(trailingBlank.line.rect.height).toBeCloseTo(26, 3);
});

test("breakLine prefers size-driven empty-line metrics for CJK inline-object paragraphs even under mild metric inflation", () => {
  const text = "\r\x01\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange(begin: number) {
      if (begin === 1) {
        return [{
          shapeData: {
            transform2D: {
              extentCx: 914400,
              extentCy: 914400,
            },
            imageDataUrl: "data:image/png;base64,AA==",
          },
        }];
      }
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 0 || pos === 2) {
        return { special: true, fontSizeNormal: 300 };
      }
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx() {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "华文宋体",
          sizePx: 20,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createMildlyInflatedMeasurer());
  const leadingBlank = lineBreaker.breakLine(0, text.length, 400, 0, 0, false, DEFAULT_PAPX);
  const inlineObject = lineBreaker.breakLine(1, text.length, 400, 0, 0, false, DEFAULT_PAPX);

  expect(leadingBlank.line.rect.height).toBeCloseTo(26, 2);
  expect(inlineObject.line.baseHeight).toBeCloseTo(26, 2);
});

test("breakLine does not borrow main-text formatting across a subdocument boundary marker", () => {
  const text = "甲\b\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getFloatingAnchorAt() {
      return undefined;
    },
    getChpxAt(pos: number) {
      if (pos === 0) return { fontSizeNormal: 450 };
      if (pos === 1 || pos === 2) return { special: true };
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "Arial",
          sizePx: pos === 0 ? 30 : 10,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createSizeDrivenMeasurer());
  const result = lineBreaker.breakLine(2, text.length, 100, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.rect.height).toBe(15);
});

test("breakLine prefers a real floating-anchor marker before borrowing earlier paragraph formatting", () => {
  const text = "甲\b\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getFloatingAnchorAt(pos: number) {
      return pos === 1 ? { pos: 1, len: 1 } : undefined;
    },
    getChpxAt(pos: number) {
      if (pos === 0) return { fontSizeNormal: 450 };
      if (pos === 1 || pos === 2) return { special: true };
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "Arial",
          sizePx: pos === 0 ? 30 : pos === 1 ? 20 : 10,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createSizeDrivenMeasurer());
  const result = lineBreaker.breakLine(2, text.length, 100, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.rect.height).toBe(30);
});

test("breakLine treats an anchor-plus-section-break paragraph as an empty control-only line", () => {
  const text = "\b\f甲\r";
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getFloatingAnchorAt(pos: number) {
      return pos === 0 ? ({ pos, len: 1 } as any) : undefined;
    },
    getChpxAt() {
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: pos === 0 ? "Anchor" : "Body",
          sizePx: pos === 0 ? 20 : 10,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createSizeDrivenMeasurer());
  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, true, DEFAULT_PAPX);

  expect(result.isParaEnd).toBe(true);
  expect(result.nextPos).toBe(2);
  expect(result.line.range).toEqual({ begin: 0, end: 2 });
  expect(result.line.glyphs).toEqual([]);
  expect(result.line.rect.height).toBe(30);
});

test("breakLine keeps empty subdocument lines inside their own subdocument range", () => {
  const text = "甲\r\r";
  const doc = {
    text,
    settings: {},
    subdocMap: {
      mainText: { pos: 0, len: 2 },
      footnote: { pos: 2, len: 1 },
      headerFooter: { pos: 2, len: 1 },
      macro: { pos: 0, len: 0 },
      comment: { pos: 0, len: 0 },
      endnote: { pos: 0, len: 0 },
      textBox: { pos: 0, len: 0 },
      headerTextBox: { pos: 0, len: 0 },
    },
    getInlineAnchorsInRange() {
      return [];
    },
    getFloatingAnchorAt() {
      return undefined;
    },
    getChpxAt(pos: number) {
      if (pos === 0) return { fontSizeNormal: 450 };
      if (pos === 1 || pos === 2) return { special: true };
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "Arial",
          sizePx: pos === 0 ? 30 : 10,
          bold: false,
          italic: false,
        },
      };
    },
  } as unknown as PropertyResolver;

  const lineBreaker = new LineBreaker(doc, resolver, createSizeDrivenMeasurer());
  const result = lineBreaker.breakLine(2, text.length, 100, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.rect.height).toBe(15);
});

test("breakLine turns legacy FORMCHECKBOX fields into dedicated checkbox glyphs", () => {
  const text = "\x13\x14☒\x15\r";
  const fieldData = {
    type: "checkbox" as const,
    autoSize: true,
    defaultCheck: true,
    checked: false,
  };
  const doc = {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getFieldRangeAt(pos: number) {
      return pos === 0
        ? {
            pos: 0,
            len: 4,
            fieldType: "FORMCHECKBOX",
            separatorOffset: 1,
            data: fieldData,
          }
        : undefined;
    },
    getChpxAt() {
      return {
        fontSizeNormal: 240,
        characterScale: 100,
        spacing: 0,
      };
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    resolveChpx() {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "SimSun",
          sizePx: 16,
          bold: false,
          italic: false,
        },
        color: "#445566",
      };
    },
  } as unknown as PropertyResolver;

  const result = new LineBreaker(doc, resolver, createAsciiMeasurer())
    .breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs).toHaveLength(1);
  expect(result.line.glyphs[0]).toMatchObject({
    char: "\x01",
    isFormCheckbox: true,
    formCheckboxChecked: false,
    color: "#445566",
  });
  expect(result.line.glyphs[0]?.width).toBeCloseTo(twipsToPixels(276), 6);
  expect(result.line.glyphs[0]?.formCheckboxHeight).toBeCloseTo(twipsToPixels(240), 6);
  expect(result.nextPos).toBe(text.length);
});

test("breakLine uses punctuation minWidth compression before dropping the last digit", () => {
  const text = "甲甲：12501\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 102, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲甲：12501");
  expect(result.nextPos).toBe(9);
});

test("breakLine uses ideographic-comma overflow compression to keep an extra CJK glyph when it is the only available tail-punctuation capacity", () => {
  const text = "1、甲甲甲\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 85, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("1、甲甲甲");
  expect(result.nextPos).toBe(text.length);
});

test("breakLine preserves the lead enumeration comma width for justified FangSong section lines", () => {
  const text = "一、行\r";
  const resolver = createResolver({
    font: {
      family: "汉仪仿宋KW",
      sizePx: 21.333333333333332,
      bold: false,
      italic: false,
    },
    eastAsiaLanguage: "zh-CN",
  });
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    alignMode: 3,
  };
  const lineBreaker = new LineBreaker(createStubDocument(text), resolver, createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, papx);
  const enumerationComma = result.line.glyphs[1]!;

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("一、行");
  expect(result.nextPos).toBe(text.length);
  expect(enumerationComma.char).toBe("、");
  expect(enumerationComma.width).toBeCloseTo(21.333333333333332, 6);
  expect(enumerationComma.renderWidth).toBeUndefined();
  expect(enumerationComma.lineTailWidth).toBeCloseTo(21.333333333333332, 6);
});

test("breakLine preserves quoted title book-quote widths for justified FangSong lines", () => {
  const text = "《行政检查情况记录表》是\r";
  const resolver = createResolver({
    font: {
      family: "汉仪仿宋KW",
      sizePx: 21.333333333333332,
      bold: false,
      italic: false,
    },
    eastAsiaLanguage: "zh-CN",
  });
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    alignMode: 3,
  };
  const lineBreaker = new LineBreaker(createStubDocument(text), resolver, createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 400, 0, 0, false, papx);
  const openingQuote = result.line.glyphs[0]!;
  const closingQuote = result.line.glyphs.find((glyph) => glyph.char === "》");

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("《行政检查情况记录表》是");
  expect(result.nextPos).toBe(text.length);
  expect(openingQuote.char).toBe("《");
  expect(openingQuote.width).toBeCloseTo(21.333333333333332, 6);
  expect(openingQuote.lineTailWidth).toBeCloseTo(21.333333333333332, 6);
  expect(closingQuote).toBeDefined();
  expect(closingQuote!.width).toBeCloseTo(21.333333333333332, 6);
  expect(closingQuote!.lineTailWidth).toBeCloseTo(21.333333333333332, 6);
});

test("breakLine widens gov-001 inline cue punctuation on justified FangSong continuation lines", () => {
  const text = "行政执法人员：您好！我们是（行政执法主体）的行政执法人员，这是我们的行政执法证件（出示行政执法证件），\r";
  const startPos = text.indexOf("政执法人员，这是我们的行政执法证件（出示行政执法证件），");
  const resolver: PropertyResolver = {
    resolveChpx(pos: number) {
      const isCueText = pos >= text.indexOf("出") && pos < text.indexOf("）");
      return {
        ...DEFAULT_CHPX,
        font: {
          family: isCueText ? "汉仪楷体KW" : "汉仪仿宋KW",
          sizePx: 21.333333333333332,
          bold: false,
          italic: false,
        },
        eastAsiaLanguage: "zh-CN",
      };
    },
  } as unknown as PropertyResolver;
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    alignMode: 3,
  };
  const lineBreaker = new LineBreaker(createStubDocument(text), resolver, createGov001PunctuationMeasurer());

  const result = lineBreaker.breakLine(startPos, text.length, 600, 0, 0, false, papx);
  const glyphText = result.line.glyphs.map((glyph) => glyph.char).join("");
  const firstComma = result.line.glyphs.find((glyph, index) => glyph.char === "，" && index < 10);
  const openingParen = result.line.glyphs.find((glyph) => glyph.char === "（");
  const trailingComma = result.line.glyphs.findLast((glyph) => glyph.char === "，");

  expect(glyphText).toBe("政执法人员，这是我们的行政执法证件（出示行政执法证件），");
  expect(firstComma).toBeDefined();
  expect(openingParen).toBeDefined();
  expect(trailingComma).toBeDefined();
  expect(firstComma!.width).toBeCloseTo(15.53, 2);
  expect(openingParen!.width).toBeCloseTo(15.53, 2);
  expect(trailingComma!.width).toBeCloseTo(21.33, 2);
});

test("breakLine keeps a final CJK glyph when it only exceeds the line edge by subpixel rounding noise", () => {
  const text = "机关法人£ 农村集体经济组织法人£  城镇农村的合作经济组织法人£ 基层群众性自治组织法人£ \r";
  const resolver = {
    resolveChpx(pos: number) {
      return {
        ...DEFAULT_CHPX,
        font: {
          family: "宋体",
          sizePx: 12,
          bold: false,
          italic: false,
        },
        eastAsiaLanguage: "zh-CN",
        ...(text[pos] === "£"
          ? {
              symbolChar: "00A3",
              symbolFontFamily: "Wingdings 2",
            }
          : {}),
      };
    },
  } as unknown as PropertyResolver;
  const measurer: FontMeasurer = {
    measureChar(char) {
      if (char === " ") return 6;
      if (char === "(") return 10.69;
      return 12;
    },
    getFontMetrics() {
      return {
        ascent: 10,
        descent: 4,
      };
    },
  };

  const result = new LineBreaker(createStubDocument(text), resolver, measurer).breakLine(
    0,
    text.length,
    363.368657272795,
    0,
    0,
    false,
    DEFAULT_PAPX,
  );

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe(
    "机关法人( 农村集体经济组织法人(  城镇农村的合作经济组织法人",
  );
  expect(result.nextPos).toBe(text.indexOf("£ 基层"));
});

test("breakLine keeps zh-CN opening double quote at full width without kerning-triggered overflow", () => {
  const text = "：“1\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const quote = result.line.glyphs[1]!;

  expect(quote.char).toBe("“");
  expect(quote.width).toBeCloseTo(21.333333333333332, 6);
  expect(quote.renderWidth).toBeUndefined();
  expect(result.line.lineMdInfo?.dOffsetList).toEqual([]);
});

test("breakLine keeps the Arabic double quote exception at full width after punctuation", () => {
  const text = "：“1\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      eastAsiaLanguage: "ar-SA",
    }),
    createStubMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const quote = result.line.glyphs[1]!;

  expect(quote.char).toBe("“");
  expect(quote.width).toBeCloseTo(21.333333333333332, 6);
  expect(quote.renderWidth).toBeUndefined();
});

test("breakLine keeps soft hyphen hidden when no line break is needed", () => {
  const text = "ab\u00ADcd\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createAsciiMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("abcd");
  expect(result.nextPos).toBe(text.length);
});

test("breakLine emits a visible hyphen when breaking at a soft hyphen opportunity", () => {
  const text = "ab\u00ADcd\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createAsciiMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 28, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("ab-");
  expect(result.nextPos).toBe(3);
});

test("breakLine honors zero-width optional break opportunities without rendering a glyph", () => {
  const text = "ab\u200Bcd\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createAsciiMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 25, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("ab");
  expect(result.nextPos).toBe(3);
});

test("breakLine keeps trailing zero-width format characters on the current line", () => {
  const text = "abc\u200C\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createAsciiMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 30, 0, 0, false, DEFAULT_PAPX);
  const zeroWidth = result.line.glyphs.find((glyph) => glyph.char === "\u200C");

  expect(result.nextPos).toBe(text.length);
  expect(result.isParaEnd).toBe(true);
  expect(zeroWidth?.width).toBe(0);
  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("abc\u200C");
});

test("breakLine consumes a paragraph mark after a manual page break", () => {
  const text = "\x0B\r正文\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, true, DEFAULT_PAPX);

  expect(result.manualBreakType).toBe("page");
  expect(result.isPageBreak).toBe(true);
  expect(result.isParaEnd).toBe(true);
  expect(result.nextPos).toBe(2);
  expect(result.line.range).toEqual({ begin: 0, end: 2 });
});

test("breakLine does not reuse the pre-spacing tail width after character spacing expands a glyph", () => {
  const text = "甲乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    {
      resolveChpx(pos: number) {
        if (pos === 1) {
          return { ...DEFAULT_CHPX, spacing: 150 };
        }
        return DEFAULT_CHPX;
      },
    } as unknown as PropertyResolver,
    createStubMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 45, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲");
  expect(result.nextPos).toBe(1);
});

test("breakLine applies doubled character spacing width to glyph advances", () => {
  const text = "甲乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    {
      resolveChpx(pos: number) {
        if (pos === 1) {
          return { ...DEFAULT_CHPX, spacing: 150 };
        }
        return DEFAULT_CHPX;
      },
    } as unknown as PropertyResolver,
    createStubMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 58, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲");
  expect(result.nextPos).toBe(1);
});

test("breakLine substitutes w:sym characters with the requested symbol font", () => {
  const text = "A\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    {
      resolveChpx() {
        return {
          ...DEFAULT_CHPX,
          symbolChar: "F0A3",
          symbolFontFamily: "Wingdings",
        };
      },
    } as unknown as PropertyResolver,
    createStubMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const glyph = result.line.glyphs[0]!;

  expect(glyph.char).toBe("(");
  expect(glyph.font.family).toBe("Wingdings");
});

test("breakLine widens Wingdings 2 00A3 placeholders to match WPS checkbox advance", () => {
  const text = "£\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    {
      resolveChpx() {
        return {
          ...DEFAULT_CHPX,
          font: {
            family: "Wingdings 2",
            sizePx: 12,
            bold: false,
            italic: false,
          },
          symbolChar: "00A3",
          symbolFontFamily: "Wingdings 2",
        };
      },
    } as unknown as PropertyResolver,
    createStubMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const glyph = result.line.glyphs[0]!;

  expect(glyph.char).toBe("(");
  expect(glyph.font.family).toBe("Wingdings 2");
  expect(glyph.width).toBeCloseTo(10.69, 2);
});

test("breakLine widens raw Wingdings 2 00A3 placeholders even without w:sym metadata", () => {
  const text = "£\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "Wingdings 2",
        sizePx: 12,
        bold: false,
        italic: false,
      },
    }),
    createStubMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const glyph = result.line.glyphs[0]!;

  expect(glyph.char).toBe("(");
  expect(glyph.font.family).toBe("Wingdings 2");
  expect(glyph.width).toBeCloseTo(10.69, 2);
});

test("breakLine keeps glyph x positions monotonic after multiple punctuation compressions", () => {
  const text = "经营者：白莉，女，汉族，****年**月**日出生，住贵州省****，联系电话：138********。\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 561.6666666666666, 0, 0, false, DEFAULT_PAPX);
  const xs = result.line.glyphs.map((glyph) => glyph.x);

  expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
  for (let i = 1; i < xs.length; i++) {
    expect(xs[i]!).toBeGreaterThanOrEqual(xs[i - 1]!);
  }
});

test("breakLine widens TOC leader ellipses to full-em advances before trailing page numbers", () => {
  const text = "一、行政检查审批表…………………………………………1\r";
  const resolver = createResolver({
    font: {
      family: "Arial Unicode MS",
      sizePx: 21.333333333333332,
      bold: false,
      italic: false,
    },
  });
  const lineBreaker = new LineBreaker(createStubDocument(text), resolver, createTocLeaderMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 700, 0, 0, false, DEFAULT_PAPX);
  const renderGlyphs = computeRenderGlyphGeometry(result.line);
  const ellipsisGlyphs = result.line.glyphs.filter((glyph) => glyph.char === "…");

  expect(ellipsisGlyphs.every((glyph) => glyph.width === 21.333333333333332)).toBe(true);
  expect(renderGlyphs[9]!.x).toBeCloseTo(192, 6);
  expect(renderGlyphs[10]!.x).toBeCloseTo(213.33333333333334, 6);
  expect(renderGlyphs[25]!.x).toBeCloseTo(533.3333333333334, 6);
});

test("breakLine tolerates float rounding when compression makes the next digit fit exactly", () => {
  const text = "原告一：凯里市御景生活超市，统一社会信用代码：92522601\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createWpsLikeMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    alignMode: 3,
    autoSpaceDE: true,
    autoSpaceDn: true,
    wordWrap: true,
  };

  const result = lineBreaker.breakLine(0, text.length, 561.6666666666666, 0, 0, false, papx);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("原告一：凯里市御景生活超市，统一社会信用代码：92522601");
  expect(result.nextPos).toBe(32);
});

test("breakLine keeps WPS line-start punctuation as compressed advance plus render offset", () => {
  const text = "（甲\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    topLinePunct: true,
  };

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, true, papx);
  const firstGlyph = result.line.glyphs[0]!;
  const secondGlyph = result.line.glyphs[1]!;
  const renderGlyphs = computeRenderGlyphGeometry(result.line);

  expect(firstGlyph.width).toBeCloseTo(10.666666666666666, 6);
  expect(firstGlyph.renderWidth).toBeCloseTo(21.333333333333332, 6);
  expect(secondGlyph.x).toBeCloseTo(firstGlyph.width, 6);
  expect(result.line.lineMdInfo?.dxList).toEqual([{ idx: 0, dx: -10.666666666666666 }]);
  expect(result.line.lineMdInfo?.dOffsetList).toEqual([{ idx: 0, dOffset: -10.666666666666666 }]);
  expect(renderGlyphs[0]!.x).toBeCloseTo(-10.666666666666666, 6);
  expect(renderGlyphs[1]!.x).toBeCloseTo(0, 6);
});

test("breakLine compresses the requested CJK opening brackets at line start", () => {
  const openingPunctuation = ["（", "「", "【", "『", "《"];

  for (const punct of openingPunctuation) {
    const text = `${punct}甲\r`;
    const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
    const papx: ResolvedPapx = {
      ...DEFAULT_PAPX,
      topLinePunct: true,
    };

    const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, true, papx);
    const firstGlyph = result.line.glyphs[0]!;
    const secondGlyph = result.line.glyphs[1]!;
    const renderGlyphs = computeRenderGlyphGeometry(result.line);

    expect(firstGlyph.char).toBe(punct);
    expect(firstGlyph.width).toBeCloseTo(10.666666666666666, 6);
    expect(firstGlyph.renderWidth).toBeCloseTo(21.333333333333332, 6);
    expect(secondGlyph.x).toBeCloseTo(firstGlyph.width, 6);
    expect(renderGlyphs[0]!.x).toBeCloseTo(-10.666666666666666, 6);
    expect(renderGlyphs[1]!.x).toBeCloseTo(0, 6);
  }
});

test("breakLine keeps internal head punctuation at full width until overflow compression needs it", () => {
  const text = "： （1\r".replace(" ", "");
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const renderGlyphs = computeRenderGlyphGeometry(result.line);
  const openParen = result.line.glyphs[1]!;
  const digit = result.line.glyphs[2]!;

  expect(openParen.char).toBe("（");
  expect(openParen.width).toBeCloseTo(21.333333333333332, 6);
  expect(openParen.renderWidth).toBeUndefined();
  expect(result.line.lineMdInfo?.dxList).toEqual([]);
  expect(result.line.lineMdInfo?.dOffsetList).toEqual([]);
  expect(renderGlyphs[1]!.x + renderGlyphs[1]!.width).toBeCloseTo(renderGlyphs[2]!.x, 6);
  expect(digit.x).toBeCloseTo(openParen.x + openParen.width, 6);
});

test("breakLine keeps compressed closing punctuation at line end with its full render width", () => {
  const text = "甲）\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 32, 0, 0, false, DEFAULT_PAPX);
  const renderGlyphs = computeRenderGlyphGeometry(result.line);
  const closeParen = result.line.glyphs[1]!;

  expect(closeParen.char).toBe("）");
  expect(closeParen.width).toBeCloseTo(10.666666666666666, 6);
  expect(closeParen.renderWidth).toBeCloseTo(21.333333333333332, 6);
  expect(result.line.lineMdInfo?.dxList).toEqual([]);
  expect(result.line.lineMdInfo?.dOffsetList).toEqual([]);
  expect(renderGlyphs[1]!.x).toBeCloseTo(closeParen.x, 6);
  expect(renderGlyphs[1]!.width).toBeCloseTo(closeParen.renderWidth!, 6);
});

test("breakLine preserves interior Song punctuation width on justified table lines", () => {
  const text = "甲，乙丙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 16,
        bold: false,
        italic: false,
      },
    }),
    createFormulaPunctuationMeasurer(),
  );

  const result = lineBreaker.breakLine(
    0,
    text.length,
    56,
    0,
    0,
    false,
    {
      ...DEFAULT_PAPX,
      alignMode: 3,
    },
    0,
    { preserveJustifiedSongInteriorPunctuationWidth: true },
  );

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲，乙");
  expect(result.nextPos).toBe(3);
});

test("breakLine uses head-punctuation minWidth during overflow compression before fitting a closing bracket", () => {
  const text = "标报价得分=（评标基准价/投标人所报折扣率）\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      eastAsiaLanguage: "zh-CN",
      kerning: 2,
    }),
    createFormulaPunctuationMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 327.73333333333335, 0, 0, false, DEFAULT_PAPX);
  const openParen = result.line.glyphs.find((glyph) => glyph.char === "（");
  const closeParen = result.line.glyphs.find((glyph) => glyph.char === "）");

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("标报价得分=（评标基准价/投标人所报折扣率）");
  expect(result.nextPos).toBe(text.length);
  expect(openParen?.width).toBeCloseTo(13.0613, 4);
  expect(openParen?.renderWidth).toBeCloseTo(16, 6);
  expect(closeParen?.width).toBeCloseTo(8, 6);
  expect(closeParen?.renderWidth).toBeCloseTo(16, 6);
});

test("breakLine compresses the requested zh-CN closing punctuation at line end", () => {
  const measurer = createStubMeasurer();
  const closingPunctuation = ["）", "」", "】", "』", "》", "。", "，", "、", "；", "：", "！"];

  for (const punct of closingPunctuation) {
    const text = `甲${punct}\r`;
    const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), measurer);
    const originalWidth = measurer.measureChar(punct, DEFAULT_FONT);
    const availableWidth = measurer.measureChar("甲", DEFAULT_FONT) + originalWidth / 2;

    const result = lineBreaker.breakLine(0, text.length, availableWidth, 0, 0, false, DEFAULT_PAPX);
    const tailGlyph = result.line.glyphs[1]!;
    const renderGlyphs = computeRenderGlyphGeometry(result.line);

    expect(tailGlyph.char).toBe(punct);
    expect(tailGlyph.width).toBeCloseTo(originalWidth / 2, 6);
    expect(tailGlyph.renderWidth).toBeCloseTo(originalWidth, 6);
    expect(renderGlyphs[1]!.width).toBeCloseTo(originalWidth, 6);
  }
});

test("breakLine folds trailing spaces before a paragraph mark into a hanging-punctuation line", () => {
  const measurer = createStubMeasurer();
  const text = "甲。 \r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), measurer);
  const availableWidth = measurer.measureChar("甲", DEFAULT_FONT) + measurer.measureChar("。", DEFAULT_FONT) / 2;

  const result = lineBreaker.breakLine(0, text.length, availableWidth, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲。 ");
  expect(result.nextPos).toBe(text.length);
  expect(result.isParaEnd).toBe(true);
});

test("breakLine keeps a trailing ellipsis run on the same line when only hanging punctuation remains", () => {
  const text = "（包括该类产品潜在供应商的数量、交付能力，以及历史成交价格、质保期、售后服务情况等） …… \r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: false,
        italic: true,
      },
      eastAsiaLanguage: "zh-CN",
    }),
    createUniformCjkPunctuationMeasurer(),
  );

  const result = lineBreaker.breakLine(0, text.length, 604.6666666666666, 0, 0, true, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("（包括该类产品潜在供应商的数量、交付能力，以及历史成交价格、质保期、售后服务情况等） …… ");
  expect(result.nextPos).toBe(text.length);
  expect(result.isParaEnd).toBe(true);
});

test("breakLine leaves the WPS full-width question mark uncompressed at line end", () => {
  const text = "甲？\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 32, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲");
  expect(result.nextPos).toBe(1);
});

test("breakLine does not compress the WPS Japanese exclamation exception to keep it on the same line", () => {
  const measurer = createStubMeasurer();
  const text = "甲！\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      eastAsiaLanguage: "ja-JP",
    }),
    measurer,
  );

  const result = lineBreaker.breakLine(0, text.length, 32, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲");
  expect(result.nextPos).toBe(1);
});

test("breakLine keeps numbered paragraph body at the list text indent", () => {
  const text = "列表项\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    leftIndent: 720,
    firstLineIndent: -360,
    hasNumbering: true,
  };

  const result = lineBreaker.breakLine(0, text.length, 300, 0, 0, true, papx);

  expect(result.line.rect.left).toBeCloseTo(48, 6);
  expect(result.line.firstLineIndentPx).toBeCloseTo(-24, 6);
});

test("breakLine keeps the first line at the paragraph indent and applies hanging indent to continuations", () => {
  const text = "甲甲甲甲\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    leftIndent: 300,
    firstLineIndent: -150,
  };

  const first = lineBreaker.breakLine(0, text.length, 70, 0, 0, true, papx);
  const second = lineBreaker.breakLine(first.nextPos, text.length, 70, 0, 0, false, papx);

  expect(first.line.rect.left).toBeCloseTo(20, 6);
  expect(first.line.firstLineIndentPx).toBeCloseTo(-10, 6);
  expect(second.line.rect.left).toBeCloseTo(10, 6);
  expect(second.line.firstLineIndentPx).toBeCloseTo(-10, 6);
});

test("breakLine uses the WPS 420-twip default tab stop when no custom stop applies", () => {
  const text = "\t甲\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, true, DEFAULT_PAPX);

  expect(result.line.glyphs[0]!.char).toBe("\t");
  expect(result.line.glyphs[0]!.width).toBeCloseTo(28, 6);
  expect(result.line.glyphs[1]!.x).toBeCloseTo(28, 6);
});

test("breakLine treats a section break marker as a paragraph end marker instead of a visible glyph", () => {
  const text = "段落\f下一段\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 400, 0, 0, true, DEFAULT_PAPX);

  expect(result.isParaEnd).toBe(true);
  expect(result.nextPos).toBe(3);
  expect(result.line.range).toEqual({ begin: 0, end: 3 });
  expect(result.line.glyphs.map((glyph) => glyph.char)).toEqual(["段", "落"]);
});

test("breakLine resolves custom tab stops from the page text margin instead of the paragraph indent", () => {
  const text = "\t甲\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    leftIndent: 300,
    tabStops: {
      defTabLen: 420,
      stops: [{ pos: 720, type: 0 }],
    },
  };

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 40, true, papx);

  expect(result.line.rect.left).toBeCloseTo(60, 6);
  expect(result.line.glyphs[0]!.width).toBeCloseTo(28, 6);
  expect(result.line.glyphs[1]!.x).toBeCloseTo(28, 6);
});

test("breakLine honors pTabRelativeTo=indent for centered absolute tabs", () => {
  const text = "\t甲\r";
  const lineBreaker = new LineBreaker(
    {
      ...createStubDocument(text),
      getChpxAt() {
        return {
          pTabAlignment: 2,
          pTabRelativeTo: 1,
        };
      },
    } as LayoutDocument,
    createStubResolver(),
    createStubMeasurer(),
  );
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    leftIndent: 300,
    rightIndent: 150,
  };

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 40, true, papx);
  const textGlyph = result.line.glyphs[1]!;

  expect(textGlyph.x + textGlyph.width / 2).toBeCloseTo(85, 6);
});

test("breakLine snaps the first implicit tab in a hanging-indent paragraph to the continuation indent", () => {
  const text = "\t甲\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    leftIndent: 300,
    firstLineIndent: -450,
  };

  const result = lineBreaker.breakLine(0, text.length, 120, 0, 0, true, papx);

  expect(result.line.rect.left).toBeCloseTo(20, 6);
  expect(result.line.glyphs[0]!.char).toBe("\t");
  expect(result.line.glyphs[0]!.width).toBeCloseTo(30, 6);
  expect(result.line.glyphs[1]!.x).toBeCloseTo(30, 6);
});

test("breakLine right-aligns text after an explicit right tab stop", () => {
  const text = "\t12\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    tabStops: {
      defTabLen: 420,
      stops: [{ pos: 720, type: 2 }],
    },
  };

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 0, true, papx);
  const glyph1 = result.line.glyphs[1]!;
  const glyph2 = result.line.glyphs[2]!;

  expect(glyph2.x + glyph2.width).toBeCloseTo(48, 6);
  expect(glyph1.x).toBeLessThan(glyph2.x);
});

test("breakLine aligns the decimal glyph at an explicit decimal tab stop", () => {
  const text = "\t12.3\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    tabStops: {
      defTabLen: 420,
      stops: [{ pos: 720, type: 3 }],
    },
  };

  const result = lineBreaker.breakLine(0, text.length, 240, 0, 0, true, papx);
  const decimalGlyph = result.line.glyphs.find((glyph) => glyph.char === ".");

  expect(decimalGlyph?.x).toBeCloseTo(48, 6);
});

test("breakLine compresses ASCII padding spaces from earlier left-tab segments before dropping the trailing digit", () => {
  const text = "甲\t  乙\t丙1\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(0, text.length, 92, 0, 0, false, DEFAULT_PAPX);

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("甲\t  乙\t丙1");
  expect(result.nextPos).toBe(text.length);
});

test("resolveFontMetrics keeps WPS detailed metrics unchanged instead of reapplying core-measure descent inflation", () => {
  const detailedMetrics = {
    ascent: 26,
    descent: 9,
    height: 35,
    measureAscent: 21,
    measureDescent: 5,
    external: 5,
    emSize: 20,
  };
  const measurer: FontMeasurer = {
    measureChar() {
      return 20;
    },
    getFontMetrics() {
      return { ascent: detailedMetrics.ascent, descent: detailedMetrics.descent };
    },
    getDetailedFontMetrics() {
      return detailedMetrics;
    },
  };
  const lineBreaker = new LineBreaker(createStubDocument("甲\r"), createStubResolver(), measurer);

  const metrics = (lineBreaker as any).resolveFontMetrics(
    { ...DEFAULT_FONT, family: "SimSun" },
    { charCode: "甲".charCodeAt(0) },
  );

  expect(metrics.ascent).toBeCloseTo(detailedMetrics.ascent, 6);
  expect(metrics.descent).toBeCloseTo(detailedMetrics.descent, 6);
  expect(metrics.height).toBeCloseTo(detailedMetrics.height, 6);
});

test("resolveFontMetrics does not inflate horizontal CJK fallback descent beyond the measured value", () => {
  const measurer: FontMeasurer = {
    measureChar() {
      return 20;
    },
    getFontMetrics() {
      return { ascent: 24, descent: 8 };
    },
  };
  const lineBreaker = new LineBreaker(createStubDocument("甲\r"), createStubResolver(), measurer);

  const metrics = (lineBreaker as any).resolveFontMetrics(
    { ...DEFAULT_FONT, family: "SimSun" },
    { preferFontCjkLeading: true },
  );

  expect(metrics.ascent).toBeCloseTo(28.8, 6);
  expect(metrics.descent).toBeCloseTo(12.8, 6);
  expect(metrics.height).toBeCloseTo(41.6, 6);
});

test("breakLine swaps paragraph indents for bidi paragraphs", () => {
  const text = "אב\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());
  const papx: ResolvedPapx = {
    ...DEFAULT_PAPX,
    bidi: true,
    leftIndent: 720,
    rightIndent: 1440,
  };

  const result = lineBreaker.breakLine(0, text.length, 240, 0, 12, false, papx);

  expect(result.line.rect.left).toBeCloseTo(12 + twipsToPixels(1440), 6);
  expect(result.line.rect.width).toBeCloseTo(240 - twipsToPixels(1440) - twipsToPixels(720), 6);
  expect(result.line.isRTL).toBe(true);
});

test("breakLine assigns RTL glyph positions in visual order for bidi paragraphs", () => {
  const text = "אבג\r";
  const lineBreaker = new LineBreaker(createStubDocument(text), createStubResolver(), createStubMeasurer());

  const result = lineBreaker.breakLine(
    0,
    text.length,
    240,
    0,
    0,
    false,
    { ...DEFAULT_PAPX, bidi: true },
  );

  expect(result.line.glyphs.map((glyph) => glyph.char).join("")).toBe("אבג");
  expect(result.line.glyphs[0]!.x).toBeCloseTo(42.666666666666664, 6);
  expect(result.line.glyphs[1]!.x).toBeCloseTo(21.333333333333332, 6);
  expect(result.line.glyphs[2]!.x).toBeCloseTo(0, 6);
});

test("breakLine preserves measured space width for direct SimSun requests when wordWrap is disabled", () => {
  const text = "甲 乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(3.5, 6);
});

test("breakLine keeps 0.5em spaces for direct SimSun placeholder runs when wordWrap is disabled", () => {
  const text = "甲    乙 \r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyphs = result.line.glyphs.filter((glyph) => glyph.char === " ");

  expect(spaceGlyphs).toHaveLength(5);
  for (const glyph of spaceGlyphs) {
    expect(glyph.width).toBeCloseTo(7, 6);
  }
});

test("breakLine keeps 0.5em spaces for direct SimSun bold requests when wordWrap is disabled", () => {
  const text = "甲 乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: true,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(7, 6);
});

test("breakLine keeps 0.5em spaces for direct SimSun italic requests when wordWrap is disabled", () => {
  const text = "甲 乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: false,
        italic: true,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(7, 6);
});

test("breakLine keeps 0.5em spaces for direct SimSun checkbox option runs when wordWrap is disabled", () => {
  const text = "甲  □乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyphs = result.line.glyphs.filter((glyph) => glyph.char === " ");

  expect(spaceGlyphs).toHaveLength(2);
  for (const glyph of spaceGlyphs) {
    expect(glyph.width).toBeCloseTo(7, 6);
  }
});

test("breakLine keeps 0.5em spaces for legacy Wingdings checkbox placeholders when wordWrap is disabled", () => {
  const text = "甲 £乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyphs = result.line.glyphs.filter((glyph) => glyph.char === " ");

  expect(spaceGlyphs).toHaveLength(1);
  for (const glyph of spaceGlyphs) {
    expect(glyph.width).toBeCloseTo(7, 6);
  }
});

test("breakLine keeps 0.5em spaces after closing punctuation for direct SimSun requests when wordWrap is disabled", () => {
  const text = "甲） 乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(7, 6);
});

test("breakLine keeps 0.5em spaces for hosted Song aliases even when wordWrap is disabled", () => {
  const text = "甲 乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "华文宋体",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 100, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(7, 6);
});

test("breakLine keeps 0.5em spaces for direct SimSun requests when wordWrap is enabled", () => {
  const text = "甲 乙\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "宋体",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(
    0,
    text.length,
    100,
    0,
    0,
    false,
    { ...DEFAULT_PAPX, wordWrap: true },
  );
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(7, 6);
});

test("breakLine preserves measured western word spaces for expected system fonts", () => {
  const text = "Times New Roman\r";
  const lineBreaker = new LineBreaker(
    createStubDocument(text),
    createResolver({
      font: {
        family: "Times New Roman",
        sizePx: 14,
        bold: false,
        italic: false,
      },
    }),
    createSpaceWidthMeasurer(3.5),
  );

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyphs = result.line.glyphs.filter((glyph) => glyph.char === " ");

  expect(spaceGlyphs).toHaveLength(2);
  for (const glyph of spaceGlyphs) {
    expect(glyph.width).toBeCloseTo(3.5, 6);
  }
});

test("breakLine uses measured boundary spaces only for CJK-letter transitions when bDiffSBMB is false", () => {
  const text = "纸型 A4\r";
  const lineBreaker = new LineBreaker(
    {
      ...createStubDocument(text),
      settings: { bDiffSBMB: false },
    } as LayoutDocument,
    {
      resolveChpx(pos: number) {
        const char = text[pos]!;
        const isWestern = char === " " || /^[A-Za-z0-9]$/.test(char);
        return {
          ...DEFAULT_CHPX,
          font: {
            family: isWestern ? "Times New Roman" : "冬青黑体简体中文",
            sizePx: 21.333333333333332,
            bold: false,
            italic: false,
          },
        };
      },
    } as unknown as PropertyResolver,
    createSpaceWidthMeasurer(5.333333333333333, 14, {
      avgCharWidth: 8.314,
    }),
  );

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(9.49, 2);
});

test("breakLine keeps 0.5em spaces for CJK-digit boundary spaces when bDiffSBMB is false", () => {
  const text = "下空 3.5\r";
  const lineBreaker = new LineBreaker(
    {
      ...createStubDocument(text),
      settings: { bDiffSBMB: false },
    } as LayoutDocument,
    {
      resolveChpx(pos: number) {
        const char = text[pos]!;
        const isWestern = char === " " || /^[A-Za-z0-9.]$/.test(char);
        return {
          ...DEFAULT_CHPX,
          font: {
            family: isWestern ? "Times New Roman" : "冬青黑体简体中文",
            sizePx: 21.333333333333332,
            bold: false,
            italic: false,
          },
        };
      },
    } as unknown as PropertyResolver,
    createSpaceWidthMeasurer(5.333333333333333, 14, {
      avgCharWidth: 8.314,
    }),
  );

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(10.666666666666666, 6);
});

test("breakLine keeps 0.5em spaces for pure-letter placeholder tokens when bDiffSBMB is false", () => {
  const text = "各位 XX：\r";
  const lineBreaker = new LineBreaker(
    {
      ...createStubDocument(text),
      settings: { bDiffSBMB: false },
    } as LayoutDocument,
    {
      resolveChpx(pos: number) {
        const char = text[pos]!;
        const isWestern = char === " " || /^[A-Za-z0-9:]$/.test(char);
        return {
          ...DEFAULT_CHPX,
          font: {
            family: isWestern ? "Times New Roman" : "冬青黑体简体中文",
            sizePx: 21.333333333333332,
            bold: false,
            italic: false,
          },
        };
      },
    } as unknown as PropertyResolver,
    createSpaceWidthMeasurer(5.333333333333333, 14, {
      avgCharWidth: 8.314,
    }),
  );

  const result = lineBreaker.breakLine(0, text.length, 200, 0, 0, false, DEFAULT_PAPX);
  const spaceGlyph = result.line.glyphs.find((glyph) => glyph.char === " ");

  expect(spaceGlyph?.width).toBeCloseTo(10.666666666666666, 6);
});

test("breakLine keeps fixed quarter-em auto spacing for direct CJK-western boundaries when bDiffSBMB is false", () => {
  const text = "甲A\r";
  const lineBreaker = new LineBreaker(
    {
      ...createStubDocument(text),
      settings: { bDiffSBMB: false },
    } as LayoutDocument,
    {
      resolveChpx(pos: number) {
        const char = text[pos]!;
        return {
          ...DEFAULT_CHPX,
          font: {
            family: /^[A-Za-z0-9]$/.test(char) ? "Times New Roman" : "冬青黑体简体中文",
            sizePx: 21.333333333333332,
            bold: false,
            italic: false,
          },
        };
      },
    } as unknown as PropertyResolver,
    createSpaceWidthMeasurer(5.333333333333333, 14, {
      avgCharWidth: 8.314,
    }),
  );

  const result = lineBreaker.breakLine(
    0,
    text.length,
    200,
    0,
    0,
    false,
    { ...DEFAULT_PAPX, autoSpaceDE: true },
  );
  const latinGlyph = result.line.glyphs.find((glyph) => glyph.char === "A");

  expect(latinGlyph?.x).toBeCloseTo(19.333333333333332, 6);
});
