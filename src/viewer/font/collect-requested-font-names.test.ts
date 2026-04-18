import { expect, test } from "bun:test";

import { collectRequestedFontNames } from "./collect-requested-font-names";

test("collectRequestedFontNames includes symbol and ruby font families outside the font table", () => {
  const names = collectRequestedFontNames({
    fontTable: {
      reservedFonts: [],
      fonts: [
        { name: "宋体", altName: "汉仪书宋二KW" },
        { name: "Times New Roman" },
        { name: "Traditional Arabic" },
      ],
    },
    theme: {
      name: "Office",
      baseStyle: {
        colorScheme: { name: "Office", colors: [] },
        fontScheme: {
          name: "Office",
          majorFont: {
            latinFont: { name: "Calibri Light" },
            eastAsianFont: { name: "等线" },
            complexScriptFont: { name: "Arial" },
          },
          minorFont: {
            latinFont: { name: "Calibri" },
            eastAsianFont: { name: "宋体" },
            complexScriptFont: { name: "Arial" },
          },
        },
      },
    },
    chpxRuns: [
      {
        pos: 0,
        len: 1,
        prop: {
          fontNameComplex: 1,
          fontNameFtcbi: 2,
          symbolFontName: "Wingdings 2",
        },
      },
      {
        pos: 1,
        len: 1,
        prop: {
          rubyData: {
            rubyText: "yin",
            rubyFontFamily: "黑体",
            baseTextLen: 1,
          },
        },
      },
    ],
  });

  expect(names).toEqual([
    "宋体",
    "汉仪书宋二KW",
    "Times New Roman",
    "Traditional Arabic",
    "Calibri Light",
    "等线",
    "Arial",
    "Calibri",
    "Wingdings 2",
    "黑体",
  ]);
});

test("collectRequestedFontNames preloads Arial for implicit western fallback runs", () => {
  const names = collectRequestedFontNames({
    fontTable: {
      reservedFonts: [],
      fonts: [
        { name: "宋体" },
        { name: "Calibri" },
      ],
    },
    theme: undefined,
    chpxRuns: [],
  });

  expect(names).toEqual([
    "宋体",
    "Calibri",
    "Arial",
  ]);
});
