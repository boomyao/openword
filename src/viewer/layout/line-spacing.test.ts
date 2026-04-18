import { expect, test } from "bun:test";

import { BaselineAlign, getBaselineAlign, resolveLineHeight, snapToGrid } from "./line-spacing";

import { twipsToPixels } from "../types";

test("resolveLineHeight uses text-only base height for auto spacing", () => {
  const height = resolveLineHeight(
    { rule: "auto", value: 360 },
    30,
    undefined,
    18,
  );

  expect(height).toBeCloseTo(39, 5);
});

test("resolveLineHeight uses section grid height directly for grid-aligned auto spacing", () => {
  const height = resolveLineHeight(
    { rule: "auto", value: 360 },
    14,
    312,
    14,
  );

  expect(height).toBeCloseTo(twipsToPixels(312) * 1.5, 5);
});

test("snapToGrid rounds against the scaled grid step", () => {
  expect(snapToGrid(14, 312, 1.5)).toBeCloseTo(twipsToPixels(312) * 1.5, 5);
  expect(snapToGrid(25, 312, 1.5)).toBeCloseTo(twipsToPixels(312) * 1.5, 5);
  expect(snapToGrid(32, 312, 1.5)).toBeCloseTo(twipsToPixels(312) * 3, 5);
});

test("getBaselineAlign keeps fixed middle alignment when line spacing is omitted", () => {
  expect(getBaselineAlign(undefined, 2)).toBe(BaselineAlign.FixedMiddle);
});

test("getBaselineAlign still uses web middle alignment for explicit auto spacing", () => {
  expect(getBaselineAlign({ rule: "auto", value: 240 }, 2)).toBe(BaselineAlign.Middle);
});
