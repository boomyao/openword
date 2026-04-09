import { expect, test } from "bun:test";

import { collectRequestedFontNames } from "./collect-requested-font-names";

test("collectRequestedFontNames includes symbol and ruby font families outside the font table", () => {
  const names = collectRequestedFontNames({
    fontTable: {
      reservedFonts: [],
      fonts: [{ name: "宋体", altName: "汉仪书宋二KW" }],
    },
    chpxRuns: [
      {
        pos: 0,
        len: 1,
        prop: {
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

  expect(names).toEqual(["宋体", "汉仪书宋二KW", "Wingdings 2", "黑体"]);
});
