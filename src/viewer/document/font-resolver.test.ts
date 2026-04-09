import { expect, test } from "bun:test";

import { resolveFontFamily } from "./font-resolver";

test("resolveFontFamily keeps CJK serif fallback for ASCII when ascii slot uses a CJK family", () => {
  expect(
    resolveFontFamily(
      "9".charCodeAt(0),
      "仿宋_GB2312",
      "仿宋_GB2312",
      undefined,
      undefined,
      undefined,
    ),
  ).toBe("仿宋_GB2312, Songti SC, STSong, SimSun, 宋体, Noto Serif SC, serif");
});

test("resolveFontFamily keeps CJK sans fallback for ASCII when ascii slot uses a CJK sans family", () => {
  expect(
    resolveFontFamily(
      "A".charCodeAt(0),
      "黑体",
      "黑体",
      undefined,
      undefined,
      undefined,
    ),
  ).toBe("黑体, Hiragino Sans GB, PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif");
});

test("resolveFontFamily falls back to east asia family for ASCII when latin slot is empty in CJK docs", () => {
  expect(
    resolveFontFamily(
      "1".charCodeAt(0),
      undefined,
      "宋体",
      undefined,
      undefined,
      undefined,
    ),
  ).toBe("宋体, Songti SC, STSong, SimSun, 宋体, Noto Serif SC, serif");
});

test("resolveFontFamily keeps latin fallback for latin fonts", () => {
  expect(
    resolveFontFamily(
      "A".charCodeAt(0),
      "Calibri",
      "宋体",
      undefined,
      undefined,
      undefined,
    ),
  ).toBe("Calibri, sans-serif");
});
