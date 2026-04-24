import { expect, test } from "bun:test";
import {
  GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
  GEOMETRY_STRICT_STANDARD_VERSION,
  type GeometryPage,
} from "../../src/viewer/debug/export-geometry-snapshot";

import {
  advanceVirtualizedCaptureStabilityState,
  buildRenderedTableCellRectEvalExpression,
  buildCellMatchRegions,
  captureTableBorderSegmentsFromSvgMarkup,
  captureTextRectsFromTextNode,
  isVirtualizedCaptureSettled,
  matchRenderedTextCandidateForLine,
  matchRenderedTextCandidatesForCell,
  mergeRenderedTableBorderSegmentsIntoSnapshot,
  mergeRenderedTableCellRectsIntoSnapshot,
  normalizePageTextCandidatesToPageLocal,
  pickCellMatchRegion,
  unionMatchingTextCandidates,
  unionMatchingTextRects,
} from "./browser-rendered-table-cell-rects";

test("pickCellMatchRegion prefers contentRect over lineBoxRect and clipRect", () => {
  expect(pickCellMatchRegion({
    rect: { left: 100, top: 100, right: 200, bottom: 220 },
    clipRect: { left: 108, top: 100, right: 192, bottom: 120 },
    lineBoxRect: { left: 120, top: 150, right: 180, bottom: 170 },
    contentRect: { left: 128, top: 154, right: 172, bottom: 166 },
  })).toEqual({
    left: 128,
    top: 154,
    right: 172,
    bottom: 166,
  });
});

test("pickCellMatchRegion falls back to cell rect when every derived region drifts outside the cell", () => {
  expect(pickCellMatchRegion({
    rect: { left: 94.2, top: 151.09, right: 238.67, bottom: 217.22 },
    clipRect: { left: 94.45, top: 151.76, right: 238.33, bottom: 247.82 },
    lineBoxRect: { left: 110.05, top: 218.09, right: 170.05, bottom: 247.83 },
    contentRect: { left: 110.05, top: 228.16, right: 170.05, bottom: 247.83 },
  })).toEqual({
    left: 94.2,
    top: 151.09,
    right: 238.67,
    bottom: 217.22,
  });
});

test("buildCellMatchRegions excludes drifted line and content regions outside the cell", () => {
  expect(buildCellMatchRegions({
    rect: { left: 94.2, top: 151.09, right: 238.67, bottom: 217.22 },
    clipRect: { left: 94.45, top: 151.76, right: 238.33, bottom: 247.82 },
    lineBoxRect: { left: 110.05, top: 218.09, right: 170.05, bottom: 247.83 },
    contentRect: { left: 110.05, top: 228.16, right: 170.05, bottom: 247.83 },
  })).toEqual([
    { left: 94.2, top: 151.09, right: 238.67, bottom: 217.22 },
  ]);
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

test("unionMatchingTextRects falls back to overlap when text bbox extends below the match region", () => {
  const textRects = [{
    left: 581.15,
    top: 281.29,
    right: 635.95,
    bottom: 297.29,
    centerX: 608.55,
    centerY: 289.29,
  }];

  const match = unionMatchingTextRects(textRects, {
    left: 580.8,
    top: 270.92,
    right: 636,
    bottom: 287.3,
  });

  expect(match).toEqual({
    left: 581.15,
    top: 281.29,
    right: 635.95,
    bottom: 297.29,
  });
});

test("unionMatchingTextRects ignores incidental overlap from text that only grazes the match region", () => {
  const textRects = [{
    left: 222.26,
    top: 185.04,
    right: 290.13,
    bottom: 201.04,
    centerX: 256.2,
    centerY: 193.04,
  }];

  const match = unionMatchingTextRects(textRects, {
    left: 221.93,
    top: 198.74,
    right: 735.27,
    bottom: 248.01,
  });

  expect(match).toBeNull();
});

test("unionMatchingTextCandidates prefers the dominant overlapping text node over incidental glyph hits", () => {
  const match = unionMatchingTextCandidates([
    {
      bbox: {
        left: 150.9,
        top: 113.29,
        right: 164.9,
        bottom: 169.29,
        centerX: 157.9,
        centerY: 141.29,
      },
      glyphRects: [
        {
          left: 150.9,
          top: 113.29,
          right: 164.9,
          bottom: 127.29,
          centerX: 157.9,
          centerY: 120.29,
        },
        {
          left: 150.9,
          top: 127.29,
          right: 164.9,
          bottom: 141.29,
          centerX: 157.9,
          centerY: 134.29,
        },
        {
          left: 150.9,
          top: 141.29,
          right: 164.9,
          bottom: 155.29,
          centerX: 157.9,
          centerY: 148.29,
        },
        {
          left: 150.9,
          top: 155.29,
          right: 164.9,
          bottom: 169.29,
          centerX: 157.9,
          centerY: 162.29,
        },
      ],
    },
    {
      bbox: {
        left: 222,
        top: 166.42,
        right: 404.13,
        bottom: 197.02,
        centerX: 313.06,
        centerY: 181.72,
      },
      glyphRects: [
        {
          left: 222,
          top: 166.42,
          right: 236,
          bottom: 180.42,
          centerX: 229,
          centerY: 173.42,
        },
        {
          left: 222,
          top: 183.02,
          right: 236,
          bottom: 197.02,
          centerX: 229,
          centerY: 190.02,
        },
      ],
    },
  ], {
    left: 94.2,
    top: 151.09,
    right: 238.67,
    bottom: 217.22,
  });

  expect(match).toEqual({
    left: 150.9,
    top: 113.29,
    right: 164.9,
    bottom: 169.29,
  });
});

test("unionMatchingTextCandidates prefers glyph-union bounds over a taller text-node bbox", () => {
  const match = unionMatchingTextCandidates([{
    bbox: {
      left: 100,
      top: 1004,
      right: 156,
      bottom: 1032,
      centerX: 128,
      centerY: 1018,
    },
    glyphRects: [
      { left: 100, top: 1018, right: 114, bottom: 1032, centerX: 107, centerY: 1025 },
      { left: 114, top: 1018, right: 128, bottom: 1032, centerX: 121, centerY: 1025 },
      { left: 128, top: 1018, right: 142, bottom: 1032, centerX: 135, centerY: 1025 },
      { left: 142, top: 1018, right: 156, bottom: 1032, centerX: 149, centerY: 1025 },
    ],
  }], {
    left: 90,
    top: 980,
    right: 320,
    bottom: 1040,
  });

  expect(match).toEqual({
    left: 100,
    top: 1018,
    right: 156,
    bottom: 1032,
  });
});

test("matchRenderedTextCandidateForLine prefers exact digest matches for ordinary lines", () => {
  const match = matchRenderedTextCandidateForLine([
    {
      bbox: { left: 10, top: 12, right: 40, bottom: 26, centerX: 25, centerY: 19 },
      glyphRects: [],
      textDigest: "other",
    },
    {
      bbox: { left: 100, top: 200, right: 220, bottom: 228, centerX: 160, centerY: 214 },
      glyphRects: [],
      textDigest: "title",
    },
  ], {
    rect: { left: 90, top: 190, right: 230, bottom: 235 },
    textDigest: "title",
  });

  expect(match).toEqual({
    left: 100,
    top: 200,
    right: 220,
    bottom: 228,
  });
});

test("matchRenderedTextCandidateForLine falls back to leading-space-trimmed digests for indented signature lines", () => {
  const match = matchRenderedTextCandidateForLine([
    {
      bbox: { left: 414.87, top: 610.2, right: 666.87, bottom: 638.7, centerX: 540.87, centerY: 624.45 },
      glyphRects: [],
      textDigest: "candidate-without-indent",
      leadingTrimmedTextDigest: "trimmed-signature",
    },
    {
      bbox: { left: 297.23, top: 411.43, right: 333.23, bottom: 423.83, centerX: 315.23, centerY: 417.63 },
      glyphRects: [],
      textDigest: "nearest-fallback",
      leadingTrimmedTextDigest: "nearest-fallback",
    },
  ], {
    rect: { left: 120, top: 607.73, right: 673.73, bottom: 637.07 },
    textDigest: "signature-with-leading-spaces",
    leadingTrimmedTextDigest: "trimmed-signature",
  });

  expect(match).toEqual({
    left: 414.87,
    top: 610.2,
    right: 666.87,
    bottom: 638.7,
  });
});

test("unionMatchingTextCandidates slices oversized vertical text nodes down to the glyphs inside the cell region", () => {
  const match = unionMatchingTextCandidates([{
    bbox: {
      left: 101.82,
      top: 270,
      right: 115.82,
      bottom: 326,
      centerX: 108.82,
      centerY: 298,
    },
    glyphRects: [
      { left: 101.82, top: 290.16, right: 115.82, bottom: 304.16, centerX: 108.82, centerY: 297.16 },
      { left: 101.82, top: 304.16, right: 115.82, bottom: 318.16, centerX: 108.82, centerY: 311.16 },
      { left: 101.82, top: 318.16, right: 115.82, bottom: 332.16, centerX: 108.82, centerY: 325.16 },
    ],
  }], {
    left: 95.2,
    top: 270.42,
    right: 202,
    bottom: 297.55,
  });

  expect(match).toEqual({
    left: 101.82,
    top: 290.16,
    right: 115.82,
    bottom: 304.16,
  });
});

test("buildCellMatchRegions falls back to clipRect when it is materially broader than the primary region", () => {
  expect(buildCellMatchRegions({
    rect: { left: 95.2, top: 270.42, right: 202, bottom: 297.55 },
    clipRect: { left: 95.2, top: 270.42, right: 202, bottom: 596.96 },
    lineBoxRect: { left: 101.82, top: 289.62, right: 115.82, bottom: 306.18 },
  })).toEqual([
    { left: 95.2, top: 270.42, right: 202, bottom: 297.55 },
    { left: 95.2, top: 270.42, right: 202, bottom: 596.96 },
    { left: 101.82, top: 289.62, right: 115.82, bottom: 306.18 },
  ]);
});

test("matchRenderedTextCandidatesForCell falls back to clipRect for merged vertical labels outside the restart-row line box", () => {
  const match = matchRenderedTextCandidatesForCell([{
    bbox: {
      left: 131.82,
      top: 399.39,
      right: 145.82,
      bottom: 469.39,
      centerX: 138.82,
      centerY: 434.39,
    },
    glyphRects: [
      { left: 131.82, top: 399.39, right: 145.82, bottom: 413.39, centerX: 138.82, centerY: 406.39 },
      { left: 131.82, top: 413.39, right: 145.82, bottom: 427.39, centerX: 138.82, centerY: 420.39 },
      { left: 131.82, top: 427.39, right: 145.82, bottom: 441.39, centerX: 138.82, centerY: 434.39 },
      { left: 131.82, top: 441.39, right: 145.82, bottom: 455.39, centerX: 138.82, centerY: 448.39 },
      { left: 131.82, top: 455.39, right: 145.82, bottom: 469.39, centerX: 138.82, centerY: 462.39 },
    ],
  }], {
    rect: { left: 95.2, top: 270.42, right: 202, bottom: 297.55 },
    clipRect: { left: 95.2, top: 270.42, right: 202, bottom: 596.96 },
    lineBoxRect: { left: 101.82, top: 289.62, right: 115.82, bottom: 306.18 },
  });

  expect(match).toEqual({
    left: 131.82,
    top: 399.39,
    right: 145.82,
    bottom: 469.39,
  });
});

test("matchRenderedTextCandidatesForCell upgrades a partial restart-row match to the fuller clipRect match", () => {
  const match = matchRenderedTextCandidatesForCell([
    {
      bbox: {
        left: 106.47,
        top: 664.11,
        right: 148.47,
        bottom: 696.31,
        centerX: 127.47,
        centerY: 680.21,
      },
      glyphRects: [
        { left: 106.47, top: 664.11, right: 120.47, bottom: 678.11, centerX: 113.47, centerY: 671.11 },
        { left: 120.47, top: 664.11, right: 134.47, bottom: 678.11, centerX: 127.47, centerY: 671.11 },
        { left: 134.47, top: 664.11, right: 148.47, bottom: 678.11, centerX: 141.47, centerY: 671.11 },
        { left: 120.47, top: 682.31, right: 134.47, bottom: 696.31, centerX: 127.47, centerY: 689.31 },
      ],
    },
  ], {
    rect: { left: 95.2, top: 596.72, right: 202, bottom: 647.19 },
    clipRect: { left: 95.2, top: 596.72, right: 202, bottom: 762.79 },
    lineBoxRect: { left: 106.47, top: 661.89, right: 176.47, bottom: 680.09 },
  });

  expect(match).toEqual({
    left: 106.47,
    top: 664.11,
    right: 148.47,
    bottom: 696.31,
  });
});

test("matchRenderedTextCandidatesForCell returns null for cells with no visible text", () => {
  const match = matchRenderedTextCandidatesForCell([{
    bbox: {
      left: 671.29,
      top: 845.35,
      right: 699.29,
      bottom: 859.35,
      centerX: 685.29,
      centerY: 852.35,
    },
    glyphRects: [
      { left: 671.29, top: 845.35, right: 685.29, bottom: 859.35, centerX: 678.29, centerY: 852.35 },
      { left: 685.29, top: 845.35, right: 699.29, bottom: 859.35, centerX: 692.29, centerY: 852.35 },
    ],
  }], {
    rect: { left: 577.73, top: 839.86, right: 733.87, bottom: 916.12 },
    lineBoxRect: { left: 601.87, top: 843.92, right: 629.87, bottom: 860.53 },
    contentRect: { left: 601.87, top: 843.92, right: 629.87, bottom: 860.53 },
    hasVisibleText: false,
  });

  expect(match).toBeNull();
});

test("matchRenderedTextCandidatesForCell can still recover a strict rect match when runtime missed visible text", () => {
  const match = matchRenderedTextCandidatesForCell([{
    bbox: {
      left: 149.4,
      top: 216.84,
      right: 163.4,
      bottom: 244.84,
      centerX: 156.4,
      centerY: 230.84,
    },
    glyphRects: [
      { left: 149.4, top: 216.84, right: 163.4, bottom: 230.84, centerX: 156.4, centerY: 223.84 },
      { left: 149.4, top: 230.84, right: 163.4, bottom: 244.84, centerX: 156.4, centerY: 237.84 },
    ],
  }], {
    rect: { left: 94.14, top: 197.95, right: 221.94, bottom: 247.22 },
    clipRect: { left: 94.39, top: 198.62, right: 221.61, bottom: 9007199254741072 },
    hasVisibleText: false,
  });

  expect(match).toEqual({
    left: 149.4,
    top: 216.84,
    right: 163.4,
    bottom: 244.84,
  });
});

test("normalizePageTextCandidatesToPageLocal rebases stacked WPS page coordinates before matching", () => {
  const normalized = normalizePageTextCandidatesToPageLocal({
    tableHosts: [{
      cells: [
        {
          rect: { left: 94.14, top: 81.6, right: 221.94, bottom: 151.53 },
          hasVisibleText: false,
        },
        {
          rect: { left: 221.94, top: 81.6, right: 349.74, bottom: 151.53 },
          lineBoxRect: { left: 257.4, top: 95.9, right: 271.4, bottom: 123.9 },
          textDigest: "anchor-a",
        },
        {
          rect: { left: 94.14, top: 151.53, right: 349.74, bottom: 221.46 },
          lineBoxRect: { left: 103.87, top: 166.95, right: 313.87, bottom: 183.56 },
          textDigest: "anchor-b",
        },
        {
          rect: { left: 94.14, top: 221.46, right: 349.74, bottom: 291.39 },
          lineBoxRect: { left: 104.2, top: 236.33, right: 132.2, bottom: 252.94 },
          textDigest: "anchor-c",
        },
      ],
    }],
  }, [
    {
      bbox: { left: 257.4, top: 898.9, right: 271.4, bottom: 926.9, centerX: 264.4, centerY: 912.9 },
      glyphRects: [],
      textDigest: "anchor-a",
    },
    {
      bbox: { left: 103.87, top: 969.95, right: 313.87, bottom: 986.56, centerX: 208.87, centerY: 978.26 },
      glyphRects: [],
      textDigest: "anchor-b",
    },
    {
      bbox: { left: 104.2, top: 1039.33, right: 132.2, bottom: 1055.94, centerX: 118.2, centerY: 1047.64 },
      glyphRects: [],
      textDigest: "anchor-c",
    },
    {
      bbox: { left: 140.28, top: 884.66, right: 154.28, bottom: 940.66, centerX: 147.28, centerY: 912.66 },
      glyphRects: [],
      textDigest: "target",
    },
  ]);

  expect(normalized[3]).toEqual({
    bbox: {
      left: 140.28,
      top: 81.66,
      right: 154.28,
      bottom: 137.66,
      centerX: 147.28,
      centerY: 109.66,
    },
    glyphRects: [],
    textDigest: "target",
  });

  expect(matchRenderedTextCandidatesForCell(normalized, {
    rect: { left: 94.14, top: 81.6, right: 221.94, bottom: 151.53 },
    clipRect: { left: 94.39, top: 82.27, right: 221.61, bottom: 9007199254741072 },
    hasVisibleText: false,
  })).toEqual({
    left: 140.28,
    top: 81.66,
    right: 154.28,
    bottom: 137.66,
  });
});

test("virtualized capture stability waits for ready-page text counts to settle before finishing", () => {
  let state = {
    bestValue: 0,
    bestScore: 0,
    lastSignature: null,
    readyStableRepeats: 0,
    readyAttempts: 0,
  };

  state = advanceVirtualizedCaptureStabilityState(state, 3, 3, "3:12", true);
  expect(isVirtualizedCaptureSettled(state)).toBeFalse();

  state = advanceVirtualizedCaptureStabilityState(state, 4, 4, "4:16", false);
  expect(isVirtualizedCaptureSettled(state)).toBeFalse();

  state = advanceVirtualizedCaptureStabilityState(state, 8, 8, "8:30", false);
  expect(isVirtualizedCaptureSettled(state)).toBeFalse();

  state = advanceVirtualizedCaptureStabilityState(state, 8, 8, "8:30", false);
  expect(isVirtualizedCaptureSettled(state)).toBeFalse();

  state = advanceVirtualizedCaptureStabilityState(state, 8, 8, "8:30", false);
  expect(state.bestValue).toBe(8);
  expect(isVirtualizedCaptureSettled(state)).toBeTrue();
});

test("virtualized capture stability can settle empty ready pages after repeated confirmation", () => {
  let state = {
    bestValue: [],
    bestScore: 0,
    lastSignature: null,
    readyStableRepeats: 0,
    readyAttempts: 0,
  };

  for (let attempt = 0; attempt < 4; attempt += 1) {
    state = advanceVirtualizedCaptureStabilityState(state, [], 0, "0:0", false);
  }

  expect(isVirtualizedCaptureSettled(state)).toBeTrue();
});

test("normalizePageTextCandidatesToPageLocal leaves already page-local candidates untouched", () => {
  const candidates = [{
    bbox: { left: 149.4, top: 216.84, right: 163.4, bottom: 244.84, centerX: 156.4, centerY: 230.84 },
    glyphRects: [],
    textDigest: "anchor-a",
  }];

  expect(normalizePageTextCandidatesToPageLocal({
    tableHosts: [{
      cells: [{
        rect: { left: 94.14, top: 197.95, right: 221.94, bottom: 247.22 },
        lineBoxRect: { left: 149.4, top: 216.84, right: 163.4, bottom: 244.84 },
        textDigest: "anchor-a",
      }],
    }],
  }, candidates)).toEqual(candidates);
});

test("matchRenderedTextCandidatesForCell prefers candidates with matching textDigest", () => {
  const match = matchRenderedTextCandidatesForCell([
    {
      bbox: {
        left: 94.2,
        top: 158.26,
        right: 151.4,
        bottom: 199.38,
        centerX: 122.8,
        centerY: 178.82,
      },
      glyphRects: [],
      textDigest: "other",
    },
    {
      bbox: {
        left: 141.9,
        top: 645.36,
        right: 155.9,
        bottom: 715.36,
        centerX: 148.9,
        centerY: 680.36,
      },
      glyphRects: [],
      textDigest: "bc70f25f",
    },
  ], {
    rect: { left: 95.2, top: 596.3, right: 202, bottom: 646.77 },
    hasVisibleText: true,
    textDigest: "bc70f25f",
  });

  expect(match).toEqual({
    left: 141.9,
    top: 645.36,
    right: 155.9,
    bottom: 715.36,
  });
});

test("buildRenderedTableCellRectEvalExpression passes hasVisibleText through to the page probe", () => {
  const expression = buildRenderedTableCellRectEvalExpression([{
    pageIndex: 0,
    pageWidth: 100,
    pageHeight: 100,
    mainRange: { pos: 0, len: 0 },
    lines: [],
    objects: [],
    tableHosts: [{
      tableHostId: "host:0",
      pageIndex: 0,
      rowIndex: 0,
      rect: { left: 10, top: 10, right: 90, bottom: 90 },
      cells: [{
        tableCellId: "host:0:cell:0",
        pageIndex: 0,
        cellIndex: 0,
        rect: { left: 10, top: 10, right: 90, bottom: 90 },
        hasVisibleText: false,
        textDigest: "deadbeef",
      }],
    }],
  } as any]);

  expect(expression).toContain("\"hasVisibleText\":false");
  expect(expression).toContain("\"textDigest\":\"deadbeef\"");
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

test("captureTextRectsFromTextNode keeps already page-local extents when only the root SVG is translated", () => {
  const fakeSvg = {
    getCTM: () => ({ a: 1, b: 0, c: 0, d: 1, e: -433.73, f: 96 }),
  } as unknown as SVGSVGElement;
  const fakeTextNode = {
    ownerSVGElement: fakeSvg,
    textContent: "标题",
    getCTM: () => ({
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      e: 0,
      f: 0,
    }),
    getNumberOfChars: () => 2,
    getExtentOfChar: (index: number) => {
      if (index === 0) {
        return { x: 323.53, y: 100.37, width: 29.34, height: 34.5 };
      }
      return { x: 352.87, y: 100.37, width: 29.34, height: 34.5 };
    },
    getBBox: () => ({ x: 323.53, y: 100.37, width: 58.68, height: 34.5 }),
  } as unknown as Element;

  expect(captureTextRectsFromTextNode(fakeTextNode)).toEqual([
    { left: 323.53, top: 100.37, right: 352.87, bottom: 134.87, centerX: 338.2, centerY: 117.62 },
    { left: 352.87, top: 100.37, right: 382.21, bottom: 134.87, centerX: 367.54, centerY: 117.62 },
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

test("captureTableBorderSegmentsFromSvgMarkup resolves translated WPS table borders", () => {
  const page = {
    tableHosts: [{
      rect: { left: 94, top: 80, right: 194, bottom: 120 },
      cells: [{
        rect: { left: 94, top: 80, right: 194, bottom: 120 },
      }],
    }],
  } as unknown as GeometryPage;
  const svgMarkup = `
    <svg class="text-page" width="794" height="1123" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg">
      <g id="top-shapes">
        <path fill="none" stroke="#000000" d="M 0 0 L 100 0" />
      </g>
      <g transform="translate(94, 80)">
        <path fill="none" stroke="#000000" d="M 0 0 L 100 0" />
        <path fill="none" stroke="#000000" d="M 0 0 L 0 40" />
      </g>
    </svg>
  `;

  expect(captureTableBorderSegmentsFromSvgMarkup(svgMarkup, page)).toEqual([
    { axis: "horizontal", start: 94, end: 194, cross: 80 },
    { axis: "vertical", start: 80, end: 120, cross: 94 },
  ]);
});

test("captureTableBorderSegmentsFromSvgMarkup accepts compact black WPS strokes", () => {
  const page = {
    tableHosts: [{
      rect: { left: 94, top: 80, right: 194, bottom: 120 },
      cells: [{
        rect: { left: 94, top: 80, right: 194, bottom: 120 },
      }],
    }],
  } as unknown as GeometryPage;
  const svgMarkup = `
    <svg class="text-page" width="794" height="1123" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(94, 80)">
        <path fill="none" stroke="#000" d="M 0 0 L 100 0" />
        <path fill="none" stroke="#0D0D0D1F" d="M 0 20 L 100 20" />
      </g>
    </svg>
  `;

  expect(captureTableBorderSegmentsFromSvgMarkup(svgMarkup, page)).toEqual([
    { axis: "horizontal", start: 94, end: 194, cross: 80 },
  ]);
});
