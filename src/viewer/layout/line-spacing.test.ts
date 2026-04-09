import { expect, test } from "bun:test";

import { BaselineAlign, getBaselineAlign, resolveLineHeight } from "./line-spacing";

test("resolveLineHeight defaults missing spacing to WPS single-line auto spacing", () => {
  expect(resolveLineHeight(undefined, 18)).toBe(18);
});

test("getBaselineAlign defaults missing spacing to WPS web auto alignment", () => {
  expect(getBaselineAlign(undefined, 0)).toBe(BaselineAlign.Middle);
});
