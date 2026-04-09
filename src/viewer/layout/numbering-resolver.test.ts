import { expect, test } from "bun:test";

import { createNumberingState, resolveNumbering } from "./numbering-resolver";

import type { LayoutDocument } from "../document/layout-document";
import type { FontMeasurer, ResolvedFont } from "../types";

const TEST_FONT: ResolvedFont = {
  family: "Test",
  sizePx: 12,
  bold: false,
  italic: false,
};

const TEST_MEASURER: FontMeasurer = {
  measureChar() {
    return 5;
  },
  getFontMetrics() {
    return { ascent: 8, descent: 2 };
  },
};

test("resolveNumbering applies lvlJc to the numbering text width before follow-tab expansion", () => {
  const doc = {
    numbering: [
      {
        autoNum: {
          listId: 7,
          levelCount: 1,
          levelFrom: 0,
          levels: [
            {
              xst: "%1.",
              startAt: 1,
              nfc: 0,
              jc: 2,
              charFollow: 0,
              papx: {
                leftIndentAbs: 720,
                firstLineIndentAbs: -360,
                tabStops: {
                  defTabLen: 420,
                  stops: [{ pos: 720, type: 0 }],
                },
              },
              chpx: {},
            },
          ],
        },
        name: "",
        listGalleryType: 1,
        listGalleryIndex: -1,
      },
    ],
    theme: {},
    themeFontLang: {},
    getFontName() {
      return TEST_FONT.family;
    },
  } as unknown as LayoutDocument;

  const info = resolveNumbering(
    { listId: 7, listLevel: 0 },
    doc,
    createNumberingState(),
    TEST_MEASURER,
  );

  expect(info).not.toBeNull();
  expect(info?.text).toBe("1.\t");
  expect(info?.xPositions).toEqual([-10, -5, 0]);
  expect(info?.width).toBeGreaterThan(10);
});

test("resolveNumbering continues list numbering after an intervening non-list paragraph", () => {
  const doc = {
    numbering: [
      {
        autoNum: {
          listId: 9,
          levelCount: 1,
          levelFrom: 0,
          levels: [{
            xst: "%1.",
            startAt: 1,
            nfc: 0,
            jc: 0,
            charFollow: 1,
            papx: {},
            chpx: {},
          }],
        },
        name: "",
        listGalleryType: 1,
        listGalleryIndex: -1,
      },
    ],
    theme: {},
    themeFontLang: {},
    getFontName() {
      return TEST_FONT.family;
    },
  } as unknown as LayoutDocument;

  const state = createNumberingState();
  const first = resolveNumbering({ listId: 9, listLevel: 0 }, doc, state, TEST_MEASURER);
  const second = resolveNumbering({ listId: 9, listLevel: 0 }, doc, state, TEST_MEASURER);

  expect(first?.text).toBe("1. ");
  expect(second?.text).toBe("2. ");
});

test("resolveNumbering uses effective paragraph indents for follow-tab expansion", () => {
  const doc = {
    numbering: [
      {
        autoNum: {
          listId: 12,
          levelCount: 1,
          levelFrom: 0,
          levels: [{
            xst: "%1.",
            startAt: 1,
            nfc: 0,
            jc: 0,
            charFollow: 0,
            papx: {
              leftIndentAbs: 720,
              firstLineIndentAbs: -360,
              tabStops: {
                defTabLen: 420,
                stops: [{ pos: 720, type: 0 }],
              },
            },
            chpx: {},
          }],
        },
        name: "",
        listGalleryType: 1,
        listGalleryIndex: -1,
      },
    ],
    theme: {},
    themeFontLang: {},
    getFontName() {
      return TEST_FONT.family;
    },
  } as unknown as LayoutDocument;

  const info = resolveNumbering(
    { listId: 12, listLevel: 0 },
    doc,
    createNumberingState(),
    TEST_MEASURER,
    {
      leftIndent: 1440,
      firstLineIndent: -720,
      tabStops: {
        defTabLen: 420,
        stops: [{ pos: 1440, type: 0 }],
      },
    },
  );

  expect(info).not.toBeNull();
  expect(info?.text).toBe("1.\t");
  expect(info?.width).toBe(48);
});
