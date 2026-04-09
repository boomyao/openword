import { expect, test } from "bun:test";

import { batchGlyphs } from "./svg-text-run";

import type { LayoutLine, ResolvedFont } from "../types";

const TEST_FONT: ResolvedFont = {
  family: "Test",
  sizePx: 9.6,
  bold: false,
  italic: false,
};

function createScriptLine(scriptPos: 1 | -1): LayoutLine {
  return {
    range: { begin: 0, end: 1 },
    rect: { left: 0, top: 0, width: 100, height: 24 },
    baseline: 16,
    ascent: 16,
    descent: 4,
    measureAscent: 24,
    measureDescent: 6,
    glyphs: [{
      position: 0,
      char: "x",
      x: 0,
      width: 8,
      measureAscent: 12,
      measureDescent: 3,
      font: TEST_FONT,
      color: "#000000",
      scriptPos,
      scriptScale: 0.6,
    }],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
}

function createShadingPatternLine(): LayoutLine {
  return {
    range: { begin: 0, end: 2 },
    rect: { left: 0, top: 0, width: 100, height: 24 },
    baseline: 16,
    ascent: 16,
    descent: 4,
    glyphs: [
      {
        position: 0,
        char: "A",
        x: 0,
        width: 8,
        font: TEST_FONT,
        color: "#000000",
        shadingPattern: { texture: 3, back: "#112233", fill: "#445566" },
      },
      {
        position: 1,
        char: "B",
        x: 8,
        width: 8,
        font: TEST_FONT,
        color: "#000000",
        shadingPattern: { texture: 3, back: "#112233", fill: "#778899" },
      },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
}

test("batchGlyphs uses glyph metrics for superscript offset", () => {
  const [run] = batchGlyphs(createScriptLine(1), [{ x: 0, width: 8 }]);

  expect(run?.measureAscent).toBe(12);
  expect(run?.measureDescent).toBe(3);
  expect(run?.yPositions[0]).toBeCloseTo(11.2, 5);
});

test("batchGlyphs uses glyph metrics for subscript offset", () => {
  const [run] = batchGlyphs(createScriptLine(-1), [{ x: 0, width: 8 }]);

  expect(run?.yPositions[0]).toBeCloseTo(17.2, 5);
});

test("batchGlyphs splits runs when shading patterns differ", () => {
  const runs = batchGlyphs(createShadingPatternLine(), [
    { x: 0, width: 8 },
    { x: 8, width: 8 },
  ]);

  expect(runs).toHaveLength(2);
  expect(runs[0]?.chars.join("")).toBe("A");
  expect(runs[1]?.chars.join("")).toBe("B");
});
