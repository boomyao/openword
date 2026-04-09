import { expect, test } from "bun:test";

import { getPageBottomAdjBottom, getPageBottomAdjHeight } from "./page-bottom";

test("getPageBottomAdjHeight keeps the full line box for fixed spacing", () => {
  const line = {
    rect: { left: 0, top: 100, width: 200, height: 46.2 },
    baseline: 27.1,
    ascent: 13.7,
    descent: 5.7,
    isFixedSpacing: true,
  };

  expect(getPageBottomAdjHeight(line)).toBeCloseTo(46.2, 6);
  expect(getPageBottomAdjBottom(line)).toBeCloseTo(146.2, 6);
});

test("getPageBottomAdjHeight uses baseline plus text descent for auto spacing", () => {
  const line = {
    rect: { left: 0, top: 988.386666666667, width: 200, height: 46.2 },
    baseline: 27.657291666666666,
    ascent: 12.6953125,
    descent: 3.580729166666667,
    isFixedSpacing: false,
  };

  expect(getPageBottomAdjHeight(line)).toBeCloseTo(31.238020833333337, 6);
  expect(getPageBottomAdjBottom(line)).toBeCloseTo(1019.6246875, 6);
});
