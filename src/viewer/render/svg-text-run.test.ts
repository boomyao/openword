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
