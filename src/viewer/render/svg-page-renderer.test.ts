import { expect, test } from "bun:test";

import { renderPageToString } from "./svg-page-renderer";

import type { LayoutLine, LayoutPage, ResolvedFont } from "../types";

const SONG_FONT: ResolvedFont = {
  family: "宋体",
  sizePx: 14,
  bold: false,
  italic: false,
};

const CALIBRI_FONT: ResolvedFont = {
  family: "Calibri",
  sizePx: 14,
  bold: false,
  italic: false,
};

function createLine(): LayoutLine {
  return {
    range: { begin: 0, end: 7 },
    rect: { left: 0, top: 0, width: 120, height: 20 },
    baseline: 14,
    ascent: 14,
    descent: 4,
    glyphs: [
      { position: 0, char: "本", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
      { position: 1, char: "表", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
      { position: 2, char: " ", x: 28, width: 7, font: CALIBRI_FONT, color: "#000000" },
      { position: 3, char: "w", x: 35, width: 10, font: CALIBRI_FONT, color: "#000000" },
      { position: 4, char: "o", x: 45, width: 7, font: CALIBRI_FONT, color: "#000000" },
      { position: 5, char: "r", x: 52, width: 4.5, font: CALIBRI_FONT, color: "#000000" },
      { position: 6, char: "d", x: 56.5, width: 7, font: CALIBRI_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
}

function createPage(): LayoutPage {
  return {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 200,
    contentRect: { left: 0, top: 0, width: 200, height: 200 },
    lines: [createLine()],
  };
}

test("renderPageToString preserves run-leading spaces after a font change", () => {
  const svg = renderPageToString(createPage());

  expect(svg).toContain(">本表</text>");
  expect(svg).toContain('xml:space="preserve"');
  expect(svg).toContain("> word</text>");
});
