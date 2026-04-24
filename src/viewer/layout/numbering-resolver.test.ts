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

function createNumberingDoc(levels: Array<Record<string, unknown>>, listId = 1): LayoutDocument {
  return {
    numbering: [
      {
        autoNum: {
          listId,
          levelCount: levels.length,
          levelFrom: 0,
          levels,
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
}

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

test("resolveNumbering uses the document default tab width for follow-tab expansion when no explicit stop applies", () => {
  const doc = {
    numbering: [
      {
        autoNum: {
          listId: 13,
          levelCount: 1,
          levelFrom: 0,
          levels: [{
            xst: "%1.",
            startAt: 1,
            nfc: 0,
            jc: 0,
            charFollow: 0,
            papx: {
              leftIndentAbs: 0,
              firstLineIndentAbs: 0,
              tabStops: {
                defTabLen: 420,
                stops: [],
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
    settings: {
      defaultTabWidth: 720,
    },
    theme: {},
    themeFontLang: {},
    getFontName() {
      return TEST_FONT.family;
    },
  } as unknown as LayoutDocument;

  const info = resolveNumbering(
    { listId: 13, listLevel: 0 },
    doc,
    createNumberingState(),
    TEST_MEASURER,
  );

  expect(info?.text).toBe("1.\t");
  expect(info?.width).toBe(48);
});

test("resolveNumbering formats multi-level placeholders with the referenced level format", () => {
  const doc = createNumberingDoc([
    {
      xst: "Article %1.",
      startAt: 1,
      nfc: 1,
      jc: 0,
      charFollow: 1,
      papx: {},
      chpx: {},
    },
    {
      xst: "%1.%2.",
      startAt: 1,
      nfc: 0,
      jc: 0,
      charFollow: 2,
      papx: {},
      chpx: {},
    },
  ], 15);

  const state = createNumberingState();
  const level0 = resolveNumbering({ listId: 15, listLevel: 0 }, doc, state, TEST_MEASURER);
  const level1 = resolveNumbering({ listId: 15, listLevel: 1 }, doc, state, TEST_MEASURER);

  expect(level0?.text).toBe("Article I. ");
  expect(level1?.text).toBe("I.1.");
});

test("resolveNumbering applies legal numbering to ancestor placeholders and preserves decimalZero on the current level", () => {
  const doc = createNumberingDoc([
    {
      xst: "Article %1.",
      startAt: 1,
      nfc: 1,
      jc: 0,
      charFollow: 2,
      papx: {},
      chpx: {},
    },
    {
      xst: "Section %1.%2",
      startAt: 1,
      nfc: 22,
      legal: true,
      jc: 0,
      charFollow: 2,
      papx: {},
      chpx: {},
    },
  ], 16);

  const state = createNumberingState();
  resolveNumbering({ listId: 16, listLevel: 0 }, doc, state, TEST_MEASURER);
  const level1 = resolveNumbering({ listId: 16, listLevel: 1 }, doc, state, TEST_MEASURER);

  expect(level1?.text).toBe("Section 1.01");
});

test("resolveNumbering honors noRestart and restartAfterLevel for deeper levels", () => {
  const doc = createNumberingDoc([
    {
      xst: "%1.",
      startAt: 1,
      nfc: 0,
      jc: 0,
      charFollow: 2,
      papx: {},
      chpx: {},
    },
    {
      xst: "%1.%2.",
      startAt: 1,
      nfc: 0,
      jc: 0,
      charFollow: 2,
      papx: {},
      chpx: {},
    },
    {
      xst: "%1.%2.%3.",
      startAt: 1,
      nfc: 0,
      noRestart: true,
      restartAfterLevel: 1,
      jc: 0,
      charFollow: 2,
      papx: {},
      chpx: {},
    },
  ], 17);

  const state = createNumberingState();

  expect(resolveNumbering({ listId: 17, listLevel: 0 }, doc, state, TEST_MEASURER)?.text).toBe("1.");
  expect(resolveNumbering({ listId: 17, listLevel: 1 }, doc, state, TEST_MEASURER)?.text).toBe("1.1.");
  expect(resolveNumbering({ listId: 17, listLevel: 2 }, doc, state, TEST_MEASURER)?.text).toBe("1.1.1.");
  expect(resolveNumbering({ listId: 17, listLevel: 1 }, doc, state, TEST_MEASURER)?.text).toBe("1.2.");
  expect(resolveNumbering({ listId: 17, listLevel: 2 }, doc, state, TEST_MEASURER)?.text).toBe("1.2.2.");
  expect(resolveNumbering({ listId: 17, listLevel: 0 }, doc, state, TEST_MEASURER)?.text).toBe("2.");
  expect(resolveNumbering({ listId: 17, listLevel: 1 }, doc, state, TEST_MEASURER)?.text).toBe("2.1.");
  expect(resolveNumbering({ listId: 17, listLevel: 2 }, doc, state, TEST_MEASURER)?.text).toBe("2.1.1.");
});

test("resolveNumbering preserves Wingdings private-use bullet markers", () => {
  const doc = {
    numbering: [
      {
        autoNum: {
          listId: 21,
          levelCount: 1,
          levelFrom: 0,
          levels: [{
            xst: "\uF06E",
            startAt: 1,
            nfc: 23,
            jc: 0,
            charFollow: 0,
            papx: {
              leftIndentAbs: 420,
              firstLineIndentAbs: -420,
            },
            chpx: {
              fontNameAscii: 0,
              fontNameComplex: 0,
            },
          }],
        },
        name: "",
        listGalleryType: 1,
        listGalleryIndex: -1,
      },
    ],
    theme: {},
    themeFontLang: {},
    getFontName(index?: number) {
      return index === 0 ? "Wingdings" : TEST_FONT.family;
    },
  } as unknown as LayoutDocument;

  const info = resolveNumbering(
    { listId: 21, listLevel: 0 },
    doc,
    createNumberingState(),
    TEST_MEASURER,
  );

  expect(info).not.toBeNull();
  expect(info?.text).toBe("\uF06E\t");
  expect(info?.fontFamily).toBe("Kingsoft Confetti");
  expect(info?.isBullet).toBe(true);
});
