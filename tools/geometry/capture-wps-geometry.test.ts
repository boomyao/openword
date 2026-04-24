import { expect, test } from "bun:test";

import {
  mergeVisibleTopShapeObjectsIntoSnapshot,
  normalizeSnapshotPageMainRanges,
} from "./capture-wps-geometry";
import type { GeometrySnapshot } from "../../src/viewer/debug/export-geometry-snapshot";

test("normalizeSnapshotPageMainRanges derives per-page main ranges from main-source lines", () => {
  const snapshot: GeometrySnapshot = {
    version: 1,
    sampleId: "sample",
    sourcePath: "raw/docx/sample.docx",
    pageCount: 2,
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, width: 100, height: 100 },
        mainRange: { pos: 0, len: 999 },
        lines: [
          {
            lineId: "main-0",
            pageIndex: 0,
            range: { pos: 0, len: 10 },
            rect: { left: 0, top: 0, width: 10, height: 10 },
            source: "main",
          },
          {
            lineId: "textbox-0",
            pageIndex: 0,
            range: { pos: 900, len: 25 },
            rect: { left: 0, top: 0, width: 10, height: 10 },
            source: "textbox",
          },
          {
            lineId: "main-1",
            pageIndex: 0,
            range: { pos: 12, len: 8 },
            rect: { left: 0, top: 0, width: 10, height: 10 },
            source: "main",
          },
        ],
        objects: [],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 100, width: 100, height: 100 },
        mainRange: { pos: 0, len: 999 },
        lines: [
          {
            lineId: "textbox-1",
            pageIndex: 1,
            range: { pos: 950, len: 10 },
            rect: { left: 0, top: 0, width: 10, height: 10 },
            source: "textbox",
          },
          {
            lineId: "main-2",
            pageIndex: 1,
            range: { pos: 100, len: 11 },
            rect: { left: 0, top: 0, width: 10, height: 10 },
            source: "main",
          },
          {
            lineId: "main-3",
            pageIndex: 1,
            range: { pos: 120, len: 6 },
            rect: { left: 0, top: 0, width: 10, height: 10 },
            source: "main",
          },
        ],
        objects: [],
      },
    ],
    objects: [],
  };

  normalizeSnapshotPageMainRanges(snapshot);

  expect(snapshot.pages[0]?.mainRange).toEqual({ pos: 0, len: 20 });
  expect(snapshot.pages[1]?.mainRange).toEqual({ pos: 100, len: 26 });
});

test("mergeVisibleTopShapeObjectsIntoSnapshot deduplicates captured top-shapes already represented as textboxes", () => {
  const snapshot: GeometrySnapshot = {
    version: 1,
    sampleId: "sample",
    sourcePath: "raw/docx/sample.docx",
    pageCount: 1,
    pages: [{
      pageIndex: 0,
      pageNum: 1,
      outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
      lines: [],
      objects: [{ objectId: "obj:0:floating-shape:ordinal:floating-shape:top-shape:0" }],
      objectRefs: [{ objectId: "obj:0:floating-shape:ordinal:floating-shape:top-shape:0" }],
    }],
    objects: [{
      objectId: "obj:0:textbox-shape:range:10:4",
      pageIndex: 0,
      kind: "textbox-shape",
      rect: { left: 100, top: 80, right: 220, bottom: 110 },
      textDigest: "abcd1234",
    }, {
      objectId: "obj:0:floating-shape:ordinal:floating-shape:top-shape:0",
      pageIndex: 0,
      kind: "floating-shape",
      rect: { left: 101, top: 81, right: 219, bottom: 109 },
      textDigest: "abcd1234",
    }],
  };

  mergeVisibleTopShapeObjectsIntoSnapshot(snapshot, 0, [{
    objectId: "captured-top-shape:0:0",
    pageIndex: 0,
    kind: "floating-shape",
    rect: { left: 101, top: 81, right: 219, bottom: 109 },
    textDigest: "abcd1234",
  }]);

  expect(snapshot.objects.map((object) => object.objectId)).toEqual([
    "obj:0:textbox-shape:range:10:4",
  ]);
  expect(snapshot.pages[0]?.objects).toEqual([]);
  expect(snapshot.pages[0]?.objectRefs).toEqual([]);
});
