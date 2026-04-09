import { expect, test } from "bun:test";

import { PropertyResolver } from "./property-resolver";

test("resolvePapx defaults missing line spacing to WPS single-spacing", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).lineSpacing).toEqual({ rule: "auto", value: 240 });
});

test("resolveChpx applies default hyperlink styling only inside hyperlink result text", () => {
  const resolver = new PropertyResolver({
    text: "\x13HYPERLINK\x14A\x15",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult(pos: number) {
      return pos === 11;
    },
  } as any);

  const resultChpx = resolver.resolveChpx(11);
  const instructionChpx = resolver.resolveChpx(1);

  expect(resultChpx.color).toBe("#0563C1");
  expect(resultChpx.underline).toBe(true);
  expect(resultChpx.underlineType).toBe(1);
  expect(instructionChpx.color).toBe("#000000");
  expect(instructionChpx.underline).toBe(false);
});

test("resolveChpx preserves shading pattern back and fill colors", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {
        shadingFillColor: "#112233",
        shadingBackColor: "#abcdef",
        shadingTexture: 3,
      };
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  const chpx = resolver.resolveChpx(0);

  expect(chpx.shadingPattern).toEqual({
    texture: 3,
    back: "#112233",
    fill: "#abcdef",
  });
  expect(chpx.shadingBackColor).toBe("#112233");
});

test("resolvePapx folds negative hanging indent into the absolute left indent like WPS getBeforeIndent", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        leftIndentAbs: 720,
        firstLineIndentAbs: -360,
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  const papx = resolver.resolvePapx(0);

  expect(papx.leftIndent).toBe(360);
  expect(papx.firstLineIndent).toBe(-360);
});
