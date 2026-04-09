import { expect, test } from "bun:test";

import { DocumentLayouter } from "./document-layouter";

import type { ResolvedPapx } from "../document/property-resolver";
import { twipsToPixels } from "../types";

function createLayouter(): DocumentLayouter {
  return Object.create(DocumentLayouter.prototype) as DocumentLayouter;
}

const BASE_PAPX: ResolvedPapx = {
  alignMode: 0,
  paraMarginBefore: 0,
  paraMarginAfter: 0,
  paraMarginBeforeAuto: false,
  paraMarginAfterAuto: false,
  lineSpacing: undefined,
  snapToGrid: true,
  leftIndent: 0,
  rightIndent: 0,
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

function makePapx(overrides: Partial<ResolvedPapx> = {}): ResolvedPapx {
  return { ...BASE_PAPX, ...overrides };
}

test("calcWrapPlacement keeps the first surviving interval for both-side square wrap", () => {
  const layouter = createLayouter() as any;

  const placement = layouter.calcWrapPlacement(
    [{
      anchorPos: 0,
      x: 40,
      y: 20,
      width: 30,
      height: 30,
      distLeft: 0,
      distRight: 0,
      distTop: 0,
      distBottom: 0,
      wrapMode: 0,
      wrapSide: 0,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: 0,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
    }],
    25,
    35,
    0,
    120,
  );

  expect(placement).toEqual({ left: 0, right: 40, skipToY: 0 });
});

test("calcWrapPlacement skips below top-and-bottom cards", () => {
  const layouter = createLayouter() as any;

  const placement = layouter.calcWrapPlacement(
    [{
      anchorPos: 0,
      x: 20,
      y: 15,
      width: 40,
      height: 25,
      distLeft: 0,
      distRight: 0,
      distTop: 0,
      distBottom: 0,
      wrapMode: 4,
      wrapSide: 0,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: 0,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
    }],
    20,
    30,
    0,
    120,
  );

  expect(placement.skipToY).toBe(40);
});

test("getAbsoluteWrapPoints rotates wrap polygon around the shape center", () => {
  const layouter = createLayouter() as any;

  const points = layouter.getAbsoluteWrapPoints({
    x: 100,
    y: 50,
    width: 80,
    height: 40,
    wrapPoints: [
      { x: 0, y: 0 },
      { x: 21600, y: 0 },
    ],
    wrapCoordWidth: 21600,
    wrapCoordHeight: 21600,
    rotationDeg: 90,
    flipH: false,
    flipV: false,
  });

  expect(points?.[0]).toEqual({ x: 160, y: 30 });
  expect(points?.[1]).toEqual({ x: 160, y: 110 });
});

test("calcWrapPlacement only uses the text band for tight wrap overlap", () => {
  const layouter = createLayouter() as any;

  const placement = layouter.calcWrapPlacement(
    [{
      anchorPos: 0,
      x: 30,
      y: 5,
      width: 20,
      height: 10,
      distLeft: 0,
      distRight: 0,
      distTop: 0,
      distBottom: 0,
      wrapMode: 1,
      wrapSide: 0,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: 0,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
    }],
    0,
    40,
    0,
    120,
    20,
    30,
  );

  expect(placement).toEqual({ left: 0, right: 120, skipToY: 0 });
});

test("calcSpaceBefore keeps previous raw after-space from reappearing after contextual zeroing", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ paraMarginBefore: 240 });
  const prevPapx = makePapx({ paraMarginAfter: 360 });

  const beforeSpace = layouter.calcSpaceBefore(papx, prevPapx, 0, 24, true, false, 0);

  expect(beforeSpace).toBe(0);
});

test("calcSpaceBefore subtracts only the previous effective after-space once raw after-space no longer dominates", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ paraMarginBefore: 480 });
  const prevPapx = makePapx({ paraMarginAfter: 360 });

  const beforeSpace = layouter.calcSpaceBefore(papx, prevPapx, 12, 24, true, false, 0);

  expect(beforeSpace).toBe(20);
});

test("calcRawSpaceBefore falls back to default grid height when section snap mode is disabled", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ paraLineUnitMarginBefore: 100 });

  const beforeSpace = layouter.calcRawSpaceBefore(papx, 312, 0);

  expect(beforeSpace).toBeCloseTo(twipsToPixels(240), 5);
});

test("computeLineVerticalBands only snaps to section grid when the paragraph opts in", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 10,
    descent: 4,
    baseHeight: 14,
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const noSnapBands = layouter.computeLineVerticalBands(0, line, makePapx({ snapToGrid: false }), geo);
  const snapBands = layouter.computeLineVerticalBands(0, line, makePapx({ snapToGrid: true }), geo);

  expect(noSnapBands.targetHeight).toBe(14);
  expect(snapBands.targetHeight).toBeCloseTo(twipsToPixels(312), 5);
});
