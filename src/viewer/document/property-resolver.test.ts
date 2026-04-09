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
