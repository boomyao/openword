import { expect, test } from "bun:test";

import { resolveFontFamily } from "./font-resolver";

test("resolveFontFamily keeps a single CJK face for CJK runs", () => {
  expect(
    resolveFontFamily(
      "原".charCodeAt(0),
      "仿宋_GB2312",
      "仿宋_GB2312",
      "仿宋_GB2312",
      "仿宋_GB2312",
      1,
      false,
      false,
      undefined,
      undefined,
    ),
  ).toBe("汉仪仿宋KW");
});

test("resolveFontFamily uses ascii slot for ASCII letters", () => {
  expect(
    resolveFontFamily(
      "A".charCodeAt(0),
      "Calibri",
      "宋体",
      "Traditional Arabic",
      "Times New Roman",
      0,
      false,
      false,
      undefined,
      undefined,
    ),
  ).toBe("Calibri");
});

test("resolveFontFamily uses hAnsi slot for western shared characters", () => {
  expect(
    resolveFontFamily(
      "9".charCodeAt(0),
      "Calibri",
      "宋体",
      "Traditional Arabic",
      "Times New Roman",
      0,
      false,
      false,
      undefined,
      undefined,
    ),
  ).toBe("Times New Roman");
});

test("resolveFontFamily uses east asia slot for hinted shared non-ascii characters", () => {
  expect(
    resolveFontFamily(
      "—".charCodeAt(0),
      "Calibri",
      "宋体",
      "Traditional Arabic",
      "Times New Roman",
      1,
      false,
      false,
      undefined,
      undefined,
    ),
  ).toBe("华文宋体");
});

test("resolveFontFamily uses Arial for placeholder EM SPACE runs", () => {
  expect(
    resolveFontFamily(
      0x2003,
      "宋体",
      "宋体",
      "宋体",
      "宋体",
      1,
      false,
      false,
      undefined,
      undefined,
    ),
  ).toBe("Arial");
});

test("resolveFontFamily uses complex slot for complex scripts", () => {
  expect(
    resolveFontFamily(
      "ا".charCodeAt(0),
      "Calibri",
      "宋体",
      "Traditional Arabic",
      "Times New Roman",
      0,
      true,
      true,
      undefined,
      undefined,
    ),
  ).toBe("Traditional Arabic");
});
