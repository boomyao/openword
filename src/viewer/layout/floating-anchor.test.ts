import { expect, test } from "bun:test";

import { rectFromBox, resolveFloatingAnchorPosition } from "./floating-anchor";

test("resolveFloatingAnchorPosition uses page-core offsets in twips", () => {
  const position = resolveFloatingAnchorPosition(
    {
      horzRel: 0,
      vertRel: 0,
      relHorzPos: 150,
      relVertPos: 300,
    },
    40,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 50,
      columnRight: 530,
      actualPageNumber: 1,
    },
  );

  expect(position).toEqual({ x: 60, y: 60 });
});

test("resolveFloatingAnchorPosition uses content top and bottom for margin-relative vertical offsets when provided", () => {
  const position = resolveFloatingAnchorPosition(
    {
      vertRel: 0,
      relVertPos: -300,
    },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      contentTop: 66,
      contentBottom: 720,
      columnLeft: 50,
      columnRight: 530,
      actualPageNumber: 1,
    },
  );

  expect(position).toEqual({ x: 50, y: 46 });
});

test("resolveFloatingAnchorPosition flips inside and outside margins by page parity", () => {
  const oddInside = resolveFloatingAnchorPosition(
    { horzRel: 6, relHorzPos: 0 },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 50,
      columnRight: 530,
      actualPageNumber: 1,
    },
  );
  const evenInside = resolveFloatingAnchorPosition(
    { horzRel: 6, relHorzPos: 0 },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 50,
      columnRight: 530,
      actualPageNumber: 2,
    },
  );
  const oddOutside = resolveFloatingAnchorPosition(
    { horzRel: 7, relHorzPos: 0 },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 50,
      columnRight: 530,
      actualPageNumber: 1,
    },
  );

  expect(oddInside.x).toBe(0);
  expect(evenInside.x).toBe(530);
  expect(oddOutside.x).toBe(530);
});

test("resolveFloatingAnchorPosition uses character rect when available and column rect fallback otherwise", () => {
  const fallback = resolveFloatingAnchorPosition(
    { horzRel: 3, relHorzPos: 150 },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 80,
      columnRight: 530,
      actualPageNumber: 1,
    },
  );
  const withCharRect = resolveFloatingAnchorPosition(
    { horzRel: 3, relHorzPos: 150, vertRel: 2, relVertPos: 300 },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 80,
      columnRight: 530,
      actualPageNumber: 1,
      charRect: rectFromBox(120, 140, 12, 18),
      paragraphRect: rectFromBox(90, 100, 320, 24),
    },
  );

  expect(fallback).toEqual({ x: 90, y: 40 });
  expect(withCharRect).toEqual({ x: 130, y: 120 });
});

test("resolveFloatingAnchorPosition clamps negative paragraph-relative offsets for wrapped anchors", () => {
  const position = resolveFloatingAnchorPosition(
    {
      wrapMode: 0,
      vertRel: 2,
      relVertPos: -300,
    },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 80,
      columnRight: 530,
      actualPageNumber: 1,
      paragraphRect: rectFromBox(90, 100, 320, 24),
    },
  );

  expect(position).toEqual({ x: 50, y: 100 });
});

test("resolveFloatingAnchorPosition keeps negative paragraph-relative offsets for wrap-none anchors", () => {
  const position = resolveFloatingAnchorPosition(
    {
      wrapMode: 3,
      vertRel: 2,
      relVertPos: -300,
    },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 80,
      columnRight: 530,
      actualPageNumber: 1,
      paragraphRect: rectFromBox(90, 100, 320, 24),
    },
  );

  expect(position).toEqual({ x: 50, y: 80 });
});

test("resolveFloatingAnchorPosition uses line-relative offsets when a line rect is available", () => {
  const position = resolveFloatingAnchorPosition(
    {
      wrapMode: 3,
      vertRel: 3,
      relVertPos: 150,
    },
    20,
    20,
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 50,
      marginRight: 70,
      marginTop: 40,
      marginBottom: 60,
      columnLeft: 80,
      columnRight: 530,
      actualPageNumber: 1,
      lineRect: rectFromBox(90, 140, 320, 24),
    },
  );

  expect(position).toEqual({ x: 50, y: 150 });
});

test("resolveFloatingAnchorPosition honors percentage-relative page positions", () => {
  const position = resolveFloatingAnchorPosition(
    {
      wrapMode: 3,
      horzRel: 1,
      vertRel: 1,
      pctRelHorzPos: 500,
      pctRelVertPos: 250,
      relHorzPos: 0,
      relVertPos: 0,
    },
    20,
    10,
    {
      pageWidth: 200,
      pageHeight: 100,
      marginLeft: 20,
      marginRight: 20,
      marginTop: 30,
      marginBottom: 10,
      columnLeft: 20,
      columnRight: 180,
      actualPageNumber: 1,
    },
  );

  expect(position).toEqual({ x: 100, y: 25 });
});

test("resolveFloatingAnchorPosition clamps wrapped anchors to the page bounds", () => {
  const position = resolveFloatingAnchorPosition(
    {
      wrapMode: 0,
      horzRel: 1,
      vertRel: 1,
      relHorzPos: 1500,
      relVertPos: 1350,
    },
    30,
    20,
    {
      pageWidth: 100,
      pageHeight: 80,
      marginLeft: 20,
      marginRight: 20,
      marginTop: 20,
      marginBottom: 20,
      columnLeft: 20,
      columnRight: 80,
      actualPageNumber: 1,
    },
  );

  expect(position).toEqual({ x: 70, y: 60 });
});

test("resolveFloatingAnchorPosition keeps wrap mode 7 unclamped like WPS", () => {
  const position = resolveFloatingAnchorPosition(
    {
      wrapMode: 7,
      horzRel: 1,
      vertRel: 1,
      relHorzPos: 1500,
      relVertPos: 1350,
    },
    30,
    20,
    {
      pageWidth: 100,
      pageHeight: 80,
      marginLeft: 20,
      marginRight: 20,
      marginTop: 20,
      marginBottom: 20,
      columnLeft: 20,
      columnRight: 80,
      actualPageNumber: 1,
    },
  );

  expect(position).toEqual({ x: 100, y: 90 });
});
