import { expect, test } from "bun:test";

import { resolveFontFamily } from "./font-resolver";

const TEST_THEME = {
  name: "Office",
  baseStyle: {
    colorScheme: { name: "Office", colors: [] },
    fontScheme: {
      name: "Office",
      majorFont: {
        latinFont: { name: "Theme Major Latin" },
        eastAsianFont: { name: "Theme Major East Asia" },
        complexScriptFont: { name: "Theme Major Complex" },
      },
      minorFont: {
        latinFont: { name: "Theme Minor Latin" },
        eastAsianFont: { name: "Theme Minor East Asia" },
        complexScriptFont: { name: "Theme Minor Complex" },
      },
    },
  },
} as const;

const OFFICE_THEME = {
  name: "Office",
  baseStyle: {
    colorScheme: { name: "Office", colors: [] },
    fontScheme: {
      name: "Office",
      majorFont: {
        latinFont: { name: "Calibri Light" },
        eastAsianFont: { name: "宋体" },
        complexScriptFont: { name: "Arial" },
      },
      minorFont: {
        latinFont: { name: "Calibri" },
        eastAsianFont: { name: "宋体" },
        complexScriptFont: { name: "Arial" },
      },
    },
  },
} as const;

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
  ).toBe("宋体");
});

test("resolveFontFamily uses east asia slot for hinted ASCII spaces", () => {
  expect(
    resolveFontFamily(
      " ".charCodeAt(0),
      undefined,
      "宋体",
      undefined,
      undefined,
      1,
      false,
      false,
      TEST_THEME as any,
      undefined,
    ),
  ).toBe("宋体");
});

test("resolveFontFamily uses east asia slot for hinted ASCII digits and punctuation", () => {
  expect(
    resolveFontFamily(
      "9".charCodeAt(0),
      undefined,
      "宋体",
      undefined,
      undefined,
      1,
      false,
      false,
      TEST_THEME as any,
      undefined,
    ),
  ).toBe("宋体");

  expect(
    resolveFontFamily(
      ".".charCodeAt(0),
      undefined,
      "宋体",
      undefined,
      undefined,
      1,
      false,
      false,
      TEST_THEME as any,
      undefined,
    ),
  ).toBe("宋体");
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

test("resolveFontFamily falls back from ascii to hAnsi before theme fonts", () => {
  expect(
    resolveFontFamily(
      "A".charCodeAt(0),
      undefined,
      "宋体",
      undefined,
      "Times New Roman",
      0,
      false,
      false,
      TEST_THEME as any,
      undefined,
    ),
  ).toBe("Times New Roman");
});

test("resolveFontFamily falls back from hAnsi to eastAsia before theme fonts", () => {
  expect(
    resolveFontFamily(
      "9".charCodeAt(0),
      undefined,
      "宋体",
      undefined,
      undefined,
      0,
      false,
      false,
      TEST_THEME as any,
      undefined,
    ),
  ).toBe("宋体");
});

test("resolveFontFamily uses Arial for western runs with no explicit slots under Office defaults", () => {
  expect(
    resolveFontFamily(
      "A".charCodeAt(0),
      undefined,
      undefined,
      undefined,
      undefined,
      0,
      false,
      false,
      OFFICE_THEME as any,
      undefined,
    ),
  ).toBe("Arial");

  expect(
    resolveFontFamily(
      "9".charCodeAt(0),
      undefined,
      undefined,
      undefined,
      undefined,
      0,
      false,
      false,
      OFFICE_THEME as any,
      undefined,
    ),
  ).toBe("Arial");
});

test("resolveFontFamily keeps explicit western slots ahead of the concrete Arial fallback", () => {
  expect(
    resolveFontFamily(
      "A".charCodeAt(0),
      "Calibri",
      undefined,
      undefined,
      undefined,
      0,
      false,
      false,
      OFFICE_THEME as any,
      undefined,
    ),
  ).toBe("Calibri");
});

test("resolveFontFamily uses Arial Unicode MS for legacy KaiTi GB2312 CJK and digit runs", () => {
  expect(
    resolveFontFamily(
      "司".charCodeAt(0),
      "楷体_GB2312",
      "楷体_GB2312",
      "楷体_GB2312",
      "楷体_GB2312",
      1,
      false,
      false,
      undefined,
      undefined,
    ),
  ).toBe("Arial Unicode MS");

  expect(
    resolveFontFamily(
      "2".charCodeAt(0),
      "楷体_GB2312",
      "楷体_GB2312",
      "楷体_GB2312",
      "楷体_GB2312",
      1,
      false,
      false,
      undefined,
      undefined,
    ),
  ).toBe("Arial Unicode MS");
});

test("resolveFontFamily uses Arial Unicode MS for legacy Hei families", () => {
  expect(
    resolveFontFamily(
      "附".charCodeAt(0),
      "方正黑体_GBK",
      "方正黑体_GBK",
      "方正黑体_GBK",
      "方正黑体_GBK",
      1,
      false,
      false,
      undefined,
      undefined,
    ),
  ).toBe("Arial Unicode MS");
});
