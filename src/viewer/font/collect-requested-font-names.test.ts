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
    "汉仪中等线KW",
    "Arial",
    "Calibri",
    "Wingdings 2",
    "Kingsoft Confetti",
    "黑体",
    "冬青黑体简体中文",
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

test("collectRequestedFontNames preloads concrete Arial Unicode fallback families for legacy CJK runs", () => {
  const names = collectRequestedFontNames({
    fontTable: {
      reservedFonts: [],
      fonts: [
        { name: "楷体_GB2312" },
        { name: "方正黑体_GBK" },
      ],
    },
    theme: undefined,
    chpxRuns: [],
  });

  expect(names).toEqual([
    "楷体_GB2312",
    "汉仪楷体KW",
    "Arial Unicode MS",
    "方正黑体_GBK",
    "Arial",
  ]);
});
