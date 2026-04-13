import { expect, test } from "bun:test";

import type { GeometrySnapshot } from "./export-geometry-snapshot";
import { diffGeometrySnapshots } from "./diff-geometry-snapshots";

function makeSnapshot(overrides?: Partial<GeometrySnapshot>): GeometrySnapshot {
  return {
    sampleId: "sample-001",
    producer: "openword",
    version: 1,
    pageCount: 2,
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [
          {
            lineId: "line:a",
            pageIndex: 0,
            range: { pos: 10, len: 3 },
            rect: { left: 12, top: 20, right: 40, bottom: 30 },
            baseline: 27,
            glyphGroups: [
              { x: 0, dispOffsetX: 0, widthSum: 10, text: "A", charCount: 1 },
              { x: 10, dispOffsetX: 0, widthSum: 10, text: "B", charCount: 1 },
              { x: 20, dispOffsetX: 0, widthSum: 8, text: "C", charCount: 1 },
            ],
            layoutType: "TextLine",
            textDigest: "aaa",
            source: "main",
          },
        ],
        objects: [
          { objectId: "obj:shape-a" },
          { objectId: "obj:shape-b" },
        ],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:shape-a",
        pageIndex: 0,
        kind: "floating-shape",
        range: { pos: 200, len: 2 },
        rect: { left: 40, top: 60, right: 80, bottom: 100 },
      },
      {
        objectId: "obj:shape-b",
        pageIndex: 0,
        kind: "floating-shape",
        anchorRange: { pos: 300, len: 1 },
        rect: { left: 60, top: 80, right: 90, bottom: 110 },
      },
    ],
    ...overrides,
  };
}

test("diffGeometrySnapshots returns ok for identical snapshots", () => {
  const expected = makeSnapshot();
  const report = diffGeometrySnapshots(expected, expected);

  expect(report.ok).toBe(true);
  expect(report.mismatches).toHaveLength(0);
  expect(report.summary).toEqual({
    pageCountExpected: 2,
    pageCountActual: 2,
    structuralMismatchCount: 0,
    pageAnchorMismatchCount: 0,
    geometryMismatchCount: 0,
    charGeometryMismatchCount: 0,
    weakMatchCount: 0,
  });
});

test("diffGeometrySnapshots reports charGeometry mismatches when glyph group widths differ", () => {
  const expected = makeSnapshot();
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            glyphGroups: [
              { x: 0, dispOffsetX: 0, widthSum: 10, text: "A", charCount: 1 },
              { x: 10, dispOffsetX: 0, widthSum: 9.2, text: "B", charCount: 1 },
              { x: 20, dispOffsetX: 0, widthSum: 8, text: "C", charCount: 1 },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.summary.charGeometryMismatchCount).toBe(1);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    field: "glyphGroups[1].widthSum",
  }));
});

test("diffGeometrySnapshots ignores missing glyphGroups for backward compatibility", () => {
  const expected = makeSnapshot();
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            glyphGroups: undefined,
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.summary.charGeometryMismatchCount).toBe(0);
  expect(report.mismatches.filter((item) => item.bucket === "charGeometry")).toHaveLength(0);
});

test("diffGeometrySnapshots classifies page-anchor, geometry, and weak-match issues", () => {
  const expected = makeSnapshot({
    objects: [
      {
        objectId: "obj:shape-a",
        pageIndex: 0,
        kind: "floating-shape",
        range: { pos: 200, len: 2 },
        rect: { left: 40, top: 60, right: 80, bottom: 100 },
      },
      {
        objectId: "obj:shape-b",
        pageIndex: 0,
        kind: "floating-shape",
        textDigest: "digest-only",
        rect: { left: 60, top: 80, right: 90, bottom: 110 },
      },
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [],
        objects: [{ objectId: "obj:shape-a" }, { objectId: "obj:shape-b" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100.8, bottom: 280 },
        lines: [
          {
            lineId: "line:a",
            pageIndex: 1,
            range: { pos: 10, len: 3 },
            rect: { left: 12, top: 20, right: 40, bottom: 30 },
            baseline: 27,
            layoutType: "TextLine",
            textDigest: "aaa",
            source: "main",
          },
        ],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:shape-a",
        pageIndex: 0,
        kind: "floating-shape",
        range: { pos: 200, len: 2 },
        rect: { left: 40, top: 60, right: 82.5, bottom: 100 },
      },
      {
        objectId: "obj:shape-b",
        pageIndex: 0,
        kind: "floating-shape",
        textDigest: "digest-only",
        rect: { left: 60, top: 80, right: 90, bottom: 110 },
      },
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);
  const buckets = report.mismatches.map((item) => item.bucket);

  expect(report.ok).toBe(false);
  expect(buckets).toContain("page-anchor");
  expect(buckets).toContain("geometry");
  expect(buckets).toContain("weak-match");
  expect(report.summary.pageAnchorMismatchCount).toBeGreaterThanOrEqual(1);
  expect(report.summary.geometryMismatchCount).toBeGreaterThanOrEqual(1);
  expect(report.summary.weakMatchCount).toBeGreaterThanOrEqual(1);
});

test("diffGeometrySnapshots reports structural presence mismatches", () => {
  const expected = makeSnapshot();
  const actual = makeSnapshot({
    pageCount: 1,
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [],
        objects: [],
      },
    ],
    objects: [],
  });

  const report = diffGeometrySnapshots(expected, actual);
  const structuralFields = report.mismatches
    .filter((item) => item.bucket === "structural")
    .map((item) => item.field);

  expect(report.ok).toBe(false);
  expect(structuralFields).toContain("pageCount");
  expect(structuralFields).toContain("presence");
});

test("diffGeometrySnapshots weak-matches identical text digests after range mismatches", () => {
  const expected = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [
          {
            lineId: "line:textbox-expected",
            pageIndex: 0,
            range: { pos: 54, len: 12 },
            rect: { left: 20, top: 30, right: 60, bottom: 42 },
            baseline: 38,
            layoutType: "TextLine",
            textDigest: "digest-1",
            source: "textbox",
            hostPath: "obj:textbox-a",
          },
        ],
        objects: [{ objectId: "obj:textbox-a" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:textbox-a",
        pageIndex: 0,
        kind: "textbox-shape",
        range: { pos: 54, len: 12 },
        rect: { left: 18, top: 24, right: 70, bottom: 60 },
        textDigest: "digest-1",
      },
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [
          {
            lineId: "line:textbox-actual",
            pageIndex: 0,
            range: { pos: 52, len: 12 },
            rect: { left: 22, top: 32, right: 62, bottom: 44 },
            baseline: 40,
            layoutType: "TextLine",
            textDigest: "digest-1",
            source: "textbox",
            hostPath: "obj:textbox-b",
          },
        ],
        objects: [{ objectId: "obj:textbox-b" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:textbox-b",
        pageIndex: 0,
        kind: "textbox-shape",
        range: { pos: 52, len: 12 },
        rect: { left: 20, top: 26, right: 72, bottom: 62 },
        textDigest: "digest-1",
      },
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);
  const weakMatches = report.mismatches.filter((item) => item.bucket === "weak-match");
  const structuralPresence = report.mismatches.filter(
    (item) => item.bucket === "structural" && item.field === "presence",
  );

  expect(weakMatches.length).toBeGreaterThanOrEqual(2);
  expect(structuralPresence).toHaveLength(0);
});

test("diffGeometrySnapshots weak-matches empty header lines and visual floating art without stable ids", () => {
  const expected = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [
          {
            lineId: "line:header-expected",
            pageIndex: 0,
            range: { pos: 49, len: 1 },
            rect: { left: 12, top: 20, right: 40, bottom: 30 },
            baseline: 27,
            layoutType: "TextLine",
            source: "header",
          },
        ],
        objects: [{ objectId: "obj:image-expected" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:image-expected",
        pageIndex: 0,
        kind: "floating-shape",
        range: { pos: 0, len: 9 },
        anchorRange: { pos: 1, len: 1 },
        rect: { left: 40, top: 60, right: 80, bottom: 100 },
      },
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [
          {
            lineId: "line:header-actual",
            pageIndex: 0,
            range: { pos: 48, len: 1 },
            rect: { left: 12, top: 24, right: 40, bottom: 34 },
            baseline: 31,
            layoutType: "TextLine",
            source: "header",
          },
        ],
        objects: [{ objectId: "obj:image-actual" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:image-actual",
        pageIndex: 0,
        kind: "floating-image",
        anchorRange: { pos: 1, len: 1 },
        rect: { left: 40, top: 78, right: 80, bottom: 118 },
      },
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);
  const structuralPresence = report.mismatches.filter(
    (item) => item.bucket === "structural" && item.field === "presence",
  );
  const geometryFields = report.mismatches
    .filter((item) => item.bucket === "geometry")
    .map((item) => item.field);

  expect(structuralPresence).toHaveLength(0);
  expect(report.summary.weakMatchCount).toBeGreaterThanOrEqual(2);
  expect(geometryFields).toContain("rect.top");
  expect(geometryFields).toContain("baseline");
});

test("diffGeometrySnapshots weak-matches near-identical visual floating art with sub-pixel size drift", () => {
  const expected = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [],
        objects: [{ objectId: "obj:line-expected" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:line-expected",
        pageIndex: 0,
        kind: "floating-shape",
        range: { pos: 10, len: 4 },
        rect: { left: 0.07, top: 552.18, right: 799.4, bottom: 554.32 },
      },
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [],
        objects: [{ objectId: "obj:line-actual" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:line-actual",
        pageIndex: 0,
        kind: "floating-shape",
        anchorRange: { pos: 10, len: 1 },
        rect: { left: 0.07, top: 552.12, right: 799.4, bottom: 554.25 },
      },
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);
  const structuralPresence = report.mismatches.filter(
    (item) => item.bucket === "structural" && item.field === "presence",
  );

  expect(structuralPresence).toHaveLength(0);
  expect(report.summary.weakMatchCount).toBeGreaterThanOrEqual(1);
});

test("diffGeometrySnapshots primary-matches floating art across image-vs-shape kind differences when ranges align", () => {
  const expected = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [],
        objects: [{ objectId: "obj:shape-expected" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:shape-expected",
        pageIndex: 0,
        kind: "floating-shape",
        range: { pos: 27, len: 2 },
        rect: { left: 20, top: 50, right: 40, bottom: 70 },
      },
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [],
        objects: [{ objectId: "obj:image-actual" }],
      },
      {
        pageIndex: 1,
        pageNum: 2,
        outerRect: { left: 0, top: 140, right: 100, bottom: 280 },
        lines: [],
        objects: [],
      },
    ],
    objects: [
      {
        objectId: "obj:image-actual",
        pageIndex: 0,
        kind: "floating-image",
        range: { pos: 27, len: 2 },
        rect: { left: 20, top: 50, right: 40, bottom: 70 },
      },
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.weakMatchCount).toBe(0);
  expect(report.summary.structuralMismatchCount).toBe(0);
  expect(report.summary.geometryMismatchCount).toBe(0);
});
