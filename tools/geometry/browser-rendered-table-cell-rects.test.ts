import { expect, test } from "bun:test";
import {
  GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
  GEOMETRY_STRICT_STANDARD_VERSION,
} from "../../src/viewer/debug/export-geometry-snapshot";

import {
  captureTextRectsFromTextNode,
  mergeRenderedTableBorderSegmentsIntoSnapshot,
  mergeRenderedTableCellRectsIntoSnapshot,
  pickCellMatchRegion,
  unionMatchingTextRects,
} from "./browser-rendered-table-cell-rects";

test("pickCellMatchRegion prefers lineBoxRect over clipRect", () => {
  expect(pickCellMatchRegion({
    rect: { left: 100, top: 100, right: 200, bottom: 220 },
    clipRect: { left: 108, top: 100, right: 192, bottom: 120 },
    lineBoxRect: { left: 120, top: 150, right: 180, bottom: 170 },
  })).toEqual({
    left: 120,
    top: 150,
    right: 180,
    bottom: 170,
  });
});

test("unionMatchingTextRects matches centered table text outside clipRect", () => {
  const textRects = [{
    left: 124.2,
    top: 154.3,
    right: 175.8,
    bottom: 169.9,
    centerX: 150,
    centerY: 162.1,
  }];

  const clipOnlyMatch = unionMatchingTextRects(textRects, {
    left: 108,
    top: 100,
    right: 192,
    bottom: 120,
  });
  expect(clipOnlyMatch).toBeNull();

  const lineBoxMatch = unionMatchingTextRects(textRects, {
    left: 120,
    top: 150,
    right: 180,
    bottom: 170,
  });
  expect(lineBoxMatch).toEqual({
    left: 124.2,
    top: 154.3,
    right: 175.8,
    bottom: 169.9,
  });
});

test("captureTextRectsFromTextNode ignores whitespace-only advance in SVG text nodes", () => {
  const fakeTextNode = {
    textContent: "A A",
    getCTM: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    getNumberOfChars: () => 3,
    getExtentOfChar: (index: number) => {
      if (index === 0) {
        return { x: 10, y: 20, width: 8, height: 10 };
      }
      if (index === 2) {
        return { x: 60, y: 20, width: 8, height: 10 };
      }
      return { x: 18, y: 20, width: 42, height: 10 };
    },
    getBBox: () => ({ x: 10, y: 20, width: 58, height: 10 }),
  } as unknown as Element;

  const rects = captureTextRectsFromTextNode(fakeTextNode);
  const union = unionMatchingTextRects(rects, {
    left: 0,
    top: 0,
    right: 100,
    bottom: 100,
  });

  expect(rects).toEqual([
    { left: 10, top: 20, right: 18, bottom: 30, centerX: 14, centerY: 25 },
    { left: 60, top: 20, right: 68, bottom: 30, centerX: 64, centerY: 25 },
  ]);
  expect(union).toEqual({
    left: 10,
    top: 20,
    right: 68,
    bottom: 30,
  });
});

test("captureTextRectsFromTextNode normalizes root SVG viewport scaling back to page-local space", () => {
  const rootMatrix = { a: 2, b: 0, c: 0, d: 2, e: 200, f: 100 };
  const fakeSvg = {
    getCTM: () => rootMatrix,
  } as unknown as SVGSVGElement;
  const fakeTextNode = {
    ownerSVGElement: fakeSvg,
    textContent: "标题",
    getCTM: () => ({
      a: 2,
      b: 0,
      c: 0,
      d: 2,
      e: 440,
      f: 300,
    }),
    getNumberOfChars: () => 2,
    getExtentOfChar: (index: number) => {
      if (index === 0) {
        return { x: 0, y: 2, width: 16, height: 10 };
      }
      return { x: 16, y: 2, width: 16, height: 10 };
    },
    getBBox: () => ({ x: 0, y: 2, width: 32, height: 10 }),
  } as unknown as Element;

  expect(captureTextRectsFromTextNode(fakeTextNode)).toEqual([
    { left: 120, top: 102, right: 136, bottom: 112, centerX: 128, centerY: 107 },
    { left: 136, top: 102, right: 152, bottom: 112, centerX: 144, centerY: 107 },
  ]);
});

test("mergeRenderedTableCellRectsIntoSnapshot replaces per-cell rendered text rects", () => {
  const snapshot = {
    sampleId: "sample",
    producer: "openword",
    version: GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
    standardVersion: GEOMETRY_STRICT_STANDARD_VERSION,
    pageCount: 1,
    pages: [{
      pageIndex: 0,
      pageNum: 1,
      outerRect: { left: 0, top: 0, right: 100, bottom: 100 },
      lines: [],
      objects: [],
      tableHosts: [{
        tableHostId: "host:0",
        pageIndex: 0,
        rowIndex: 0,
        rect: { left: 10, top: 10, right: 90, bottom: 50 },
        cells: [{
          tableCellId: "cell:0",
          pageIndex: 0,
          cellIndex: 0,
          rect: { left: 10, top: 10, right: 50, bottom: 50 },
        }],
      }],
    }],
    objects: [],
  } as const;

  const merged = mergeRenderedTableCellRectsIntoSnapshot(
    structuredClone(snapshot),
    [[[{
      left: 18,
      top: 22,
      right: 44,
      bottom: 36,
    }]]],
  );

  expect(merged.pages[0]?.tableHosts?.[0]?.cells[0]?.renderedTextRect).toEqual({
    left: 18,
    top: 22,
    right: 44,
    bottom: 36,
  });
});

test("mergeRenderedTableBorderSegmentsIntoSnapshot replaces page border segments", () => {
  const snapshot = {
    sampleId: "sample",
    producer: "openword",
    version: GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
    standardVersion: GEOMETRY_STRICT_STANDARD_VERSION,
    pageCount: 1,
    pages: [{
      pageIndex: 0,
      pageNum: 1,
      outerRect: { left: 0, top: 0, right: 100, bottom: 100 },
      lines: [],
      objects: [],
      tableBorderSegments: [{
        axis: "horizontal" as const,
        start: 10,
        end: 90,
        cross: 20,
      }],
    }],
    objects: [],
  } as const;

  const merged = mergeRenderedTableBorderSegmentsIntoSnapshot(
    structuredClone(snapshot),
    [[{
      axis: "vertical",
      start: 10,
      end: 60,
      cross: 40,
    }]],
  );

  expect(merged.pages[0]?.tableBorderSegments).toEqual([{
    axis: "vertical",
    start: 10,
    end: 60,
    cross: 40,
  }]);
});
