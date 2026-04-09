import { expect, test } from "bun:test";

import { LayoutDocument } from "./layout-document";

test("getSectionGeometry swaps inside and outside margins on even pages when mirrorMargins is enabled", () => {
  const doc = new LayoutDocument({
    textContent: {
      text: "",
      chpxRuns: [],
      papxRuns: [],
    },
    document: {
      readonly: false,
      protType: 0,
      fontTable: { fonts: [] },
      styleSheet: [],
      autoNumbers: { autoNums: [], autoNumOverrides: [] },
      themeFontLanguage: { ascii: "", eastAsia: "", bidi: "" },
      themeAgent: { phColor: { toRGB: "#ff000000", type: 0, isAutoColor: false }, schemeColorMapping: [] },
      theme: {
        name: "Office",
        baseStyle: {
          colorScheme: { name: "Office", colors: [] },
          fontScheme: {
            name: "Office",
            majorFont: {
              latinFont: { name: "Calibri" },
              eastAsianFont: { name: "" },
              complexScriptFont: { name: "" },
            },
            minorFont: {
              latinFont: { name: "Calibri" },
              eastAsianFont: { name: "" },
              complexScriptFont: { name: "" },
            },
          },
        },
      },
      docsettings: {
        gutterPos: 0,
        mirrorMargins: true,
      },
      textStream: { textLength: 0 },
      rangeClasses: {
        subdocument: { mainText: { pos: 0, len: 0 } },
        section: [{
          pos: 0,
          len: 1,
          props: {
            page: {
              width: 12240,
              height: 15840,
              margin: { left: 1800, right: 1440, top: 1440, bottom: 1440 },
              gutterMargin: 360,
            },
          },
        }],
        bookmark: [],
        comment: [],
        commentBody: [],
        anchor: [],
        inlineAnchor: [],
        footnote: [],
        footnoteBody: [],
        endnote: [],
        endnoteBody: [],
        field: [],
        textboxBody: [],
        headersFooters: [],
        contentControl: [],
        math: [],
      },
    },
  } as any);

  const odd = doc.getSectionGeometry(0, 1);
  const even = doc.getSectionGeometry(0, 2);

  expect(odd.marginLeft).toBe(2160);
  expect(odd.marginRight).toBe(1440);
  expect(even.marginLeft).toBe(1440);
  expect(even.marginRight).toBe(2160);
});
