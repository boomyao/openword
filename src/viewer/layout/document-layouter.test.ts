import { expect, test } from "bun:test";

import { DocumentLayouter } from "./document-layouter";

function createLayouter(): DocumentLayouter {
  return Object.create(DocumentLayouter.prototype) as DocumentLayouter;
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
