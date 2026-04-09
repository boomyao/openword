import { expect, test } from "bun:test";

import { applyMirrorIndents } from "./mirror-indents";

import type { ResolvedPapx } from "../document/property-resolver";

const BASE_PAPX: ResolvedPapx = {
  alignMode: 0,
  paraMarginBefore: 0,
  paraMarginAfter: 0,
  paraMarginBeforeAuto: false,
  paraMarginAfterAuto: false,
  lineSpacing: undefined,
  snapToGrid: true,
  leftIndent: 720,
  rightIndent: 1440,
  firstLineIndent: 0,
  keepNext: false,
  keepLines: false,
  pageBreakBefore: false,
  widowControl: true,
  contextualSpacing: false,
  baseStyleId: undefined,
  borderTop: null,
  borderBottom: null,
  borderLeft: null,
  borderRight: null,
  borderBetween: null,
  shadingFillColor: undefined,
  shadingTexture: undefined,
  shadingBackColor: undefined,
  topLinePunct: false,
  dropCap: null,
  autoSpaceDE: false,
  autoSpaceDn: false,
  kinsoku: true,
  overflowPunct: true,
  wordWrap: false,
  textAlign: 0,
  paraLineUnitMarginBefore: 0,
  paraLineUnitMarginAfter: 0,
  bidi: false,
};

test("applyMirrorIndents swaps paragraph left and right indents on even pages", () => {
  const mirrored = applyMirrorIndents(BASE_PAPX, { mirrorMargins: true }, 1);

  expect(mirrored.leftIndent).toBe(1440);
  expect(mirrored.rightIndent).toBe(720);
});

test("applyMirrorIndents skips odd pages and gutter-at-top documents", () => {
  expect(applyMirrorIndents(BASE_PAPX, { mirrorMargins: true }, 0)).toBe(BASE_PAPX);
  expect(applyMirrorIndents(BASE_PAPX, { mirrorMargins: true, gutterPos: 1 }, 1)).toBe(BASE_PAPX);
});
