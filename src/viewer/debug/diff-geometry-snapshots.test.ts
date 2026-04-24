import { expect, test } from "bun:test";

import {
  GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
  GEOMETRY_STRICT_STANDARD_VERSION,
  type GeometrySnapshot,
  type GeometryTableHost,
} from "./export-geometry-snapshot";
import {
  GEOMETRY_DIFF_REPORT_VERSION,
  diffGeometrySnapshots,
} from "./diff-geometry-snapshots";

function makeTableHost(overrides?: Partial<GeometryTableHost>): GeometryTableHost {
  return {
    tableHostId: "table-host:0:main:10:4:root",
    pageIndex: 0,
    rowIndex: 0,
    source: "main",
    range: { pos: 10, len: 4 },
    rect: { left: 12, top: 40, right: 92, bottom: 70 },
    cells: [
      {
        tableCellId: "table-host:0:main:10:4:root:cell:0",
        pageIndex: 0,
        cellIndex: 0,
        range: { pos: 10, len: 2 },
        rect: { left: 12, top: 40, right: 52, bottom: 70 },
        renderedTextRect: { left: 18, top: 46, right: 44, bottom: 62 },
        lineBoxRect: { left: 18, top: 44, right: 44, bottom: 64 },
        contentRect: { left: 18, top: 46, right: 44, bottom: 60 },
        lineCount: 1,
        textDigest: "aaa",
      },
      {
        tableCellId: "table-host:0:main:10:4:root:cell:1",
        pageIndex: 0,
        cellIndex: 1,
        range: { pos: 12, len: 2 },
        rect: { left: 52, top: 40, right: 92, bottom: 70 },
        renderedTextRect: { left: 58, top: 46, right: 84, bottom: 62 },
        lineBoxRect: { left: 58, top: 44, right: 84, bottom: 64 },
        contentRect: { left: 58, top: 46, right: 84, bottom: 60 },
        lineCount: 1,
        textDigest: "bbb",
      },
    ],
    ...overrides,
  };
}

function makeSnapshot(overrides?: Partial<GeometrySnapshot>): GeometrySnapshot {
  return {
    sampleId: "sample-001",
    producer: "openword",
    version: GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
    standardVersion: GEOMETRY_STRICT_STANDARD_VERSION,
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
  expect(report.version).toBe(GEOMETRY_DIFF_REPORT_VERSION);
  expect(report.standardVersion).toBe(GEOMETRY_STRICT_STANDARD_VERSION);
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

test("diffGeometrySnapshots compares table host and cell geometry when available", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: makeTableHost().cells.map((cell) => ({
            ...cell,
            renderedTextRect: undefined,
          })),
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          rect: { left: 12, top: 44, right: 92, bottom: 74 },
          cells: [
            {
              ...makeTableHost().cells[0]!,
              renderedTextRect: undefined,
            },
            {
              ...makeTableHost().cells[1]!,
              renderedTextRect: undefined,
              rect: { left: 52, top: 44, right: 96, bottom: 74 },
              lineBoxRect: { left: 58, top: 50, right: 88, bottom: 68 },
            },
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableHost",
    field: "rect.top",
  }));
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "rect.right",
  }));
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "lineBoxRect.top",
  }));
});

test("diffGeometrySnapshots ignores lineBoxRect geometry for invisible-only table cells", () => {
  const emptyExpectedCell = {
    ...makeTableHost().cells[0]!,
    renderedTextRect: undefined,
    contentRect: undefined,
    textDigest: undefined,
    hasVisibleText: false,
  };
  const emptyActualCell = {
    ...emptyExpectedCell,
    lineBoxRect: { left: 18, top: 50, right: 44, bottom: 68 },
  };
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({ cells: [emptyExpectedCell] })],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({ cells: [emptyActualCell] })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "lineBoxRect.top",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "contentRect.top",
  }));
});

test("diffGeometrySnapshots prefers renderedTextRect over lineBoxRect for table cells", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              renderedTextRect: { left: 18, top: 50, right: 44, bottom: 66 },
              lineBoxRect: { left: 18, top: 44, right: 44, bottom: 64 },
            },
            makeTableHost().cells[1]!,
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "renderedTextRect.top",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "lineBoxRect.top",
  }));
});

test("diffGeometrySnapshots requires renderedTextRect when either snapshot provides it", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: makeTableHost().cells.map((cell) => ({
            ...cell,
            renderedTextRect: undefined,
            lineBoxRect: undefined,
          })),
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "structural",
    entity: "tableCell",
    field: "renderedTextRect.presence",
  }));
});

test("diffGeometrySnapshots falls back to lineBoxRect when renderedTextRect is missing on one side", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: makeTableHost().cells.map((cell) => ({
            ...cell,
            renderedTextRect: undefined,
          })),
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots uses matching contentRect for table cell horizontal edges when lineBox drifts", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              renderedTextRect: undefined,
              lineBoxRect: { left: 16, top: 44, right: 42, bottom: 64 },
              contentRect: { left: 18, top: 46, right: 44, bottom: 60 },
            },
            makeTableHost().cells[1]!,
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              renderedTextRect: undefined,
              lineBoxRect: { left: 18.4, top: 44, right: 44.4, bottom: 64 },
              contentRect: { left: 18.4, top: 45, right: 44.4, bottom: 61 },
            },
            makeTableHost().cells[1]!,
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    entity: "tableCell",
    field: "lineBoxRect.left",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    entity: "tableCell",
    field: "lineBoxRect.right",
  }));
});

test("diffGeometrySnapshots ignores renderedTextRect that escapes the cell bounds and falls back to lineBoxRect", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              renderedTextRect: { left: 8, top: 36, right: 60, bottom: 76 },
              lineBoxRect: { left: 18, top: 44, right: 44, bottom: 64 },
            },
            makeTableHost().cells[1]!,
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots keeps renderedTextRect when it escapes rect but still fits inside a larger clipRect", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              rect: { left: 12, top: 40, right: 52, bottom: 70 },
              clipRect: { left: 12, top: 40, right: 52, bottom: 140 },
              renderedTextRect: { left: 18, top: 86, right: 32, bottom: 128 },
              lineBoxRect: { left: 18, top: 44, right: 44, bottom: 64 },
            },
            makeTableHost().cells[1]!,
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              rect: { left: 12, top: 40, right: 52, bottom: 70 },
              clipRect: { left: 12, top: 40, right: 52, bottom: 140 },
              renderedTextRect: { left: 22, top: 91, right: 36, bottom: 133 },
              lineBoxRect: { left: 18, top: 44, right: 44, bottom: 64 },
            },
            makeTableHost().cells[1]!,
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "renderedTextRect.top",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "lineBoxRect.top",
  }));
});

test("diffGeometrySnapshots keeps renderedTextRect when lineBoxRect already expands the visual bounds", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              rect: { left: 12, top: 40, right: 52, bottom: 70 },
              renderedTextRect: { left: 18, top: 86, right: 32, bottom: 128 },
              lineBoxRect: { left: 18, top: 84, right: 44, bottom: 130 },
              contentRect: { left: 18, top: 84, right: 44, bottom: 130 },
            },
            makeTableHost().cells[1]!,
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              rect: { left: 12, top: 40, right: 52, bottom: 70 },
              renderedTextRect: { left: 28, top: 98, right: 42, bottom: 126 },
              lineBoxRect: { left: 18, top: 84, right: 44, bottom: 130 },
              contentRect: { left: 18, top: 84, right: 44, bottom: 130 },
            },
            makeTableHost().cells[1]!,
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "renderedTextRect.top",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "lineBoxRect.top",
  }));
});

test("diffGeometrySnapshots falls back to contentRect when lineBoxRect is present on only one side", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              renderedTextRect: undefined,
              lineBoxRect: { left: 8, top: 36, right: 60, bottom: 76 },
              contentRect: { left: 18, top: 49, right: 44, bottom: 63 },
            },
            {
              ...makeTableHost().cells[1]!,
              renderedTextRect: undefined,
              lineBoxRect: undefined,
              contentRect: { left: 58, top: 49, right: 84, bottom: 63 },
            },
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          cells: [
            {
              ...makeTableHost().cells[0]!,
              renderedTextRect: undefined,
              lineBoxRect: undefined,
              contentRect: { left: 18, top: 49, right: 44, bottom: 63 },
            },
            {
              ...makeTableHost().cells[1]!,
              renderedTextRect: undefined,
              lineBoxRect: undefined,
              contentRect: { left: 58, top: 49, right: 84, bottom: 63 },
            },
          ],
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots ignores table line baseline when both cells provide renderedTextRect", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:table-cell",
            pageIndex: 0,
            range: { pos: 10, len: 2 },
            rect: { left: 18, top: 46, right: 44, bottom: 62 },
            baseline: 58,
            glyphGroups: [
              { x: 18, dispOffsetX: 0, widthSum: 26, text: "姓名", charCount: 2 },
            ],
            layoutType: "TableLine",
            textDigest: "aaa",
            source: "main",
          },
        ],
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:table-cell",
            pageIndex: 0,
            range: { pos: 10, len: 2 },
            rect: { left: 18, top: 46, right: 44, bottom: 62 },
            baseline: 61,
            glyphGroups: [
              { x: 18, dispOffsetX: 0, widthSum: 26, text: "姓名", charCount: 2 },
            ],
            layoutType: "TableLine",
            textDigest: "aaa",
            source: "main",
          },
        ],
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "line",
    field: "baseline",
  }));
  expect(report.summary.geometryMismatchCount).toBe(0);
});

test("diffGeometrySnapshots ignores table line rect and glyph metrics when both cells provide renderedTextRect", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:table-cell",
            pageIndex: 0,
            range: { pos: 10, len: 2 },
            rect: { left: 18, top: 46, right: 44, bottom: 62 },
            baseline: 58,
            glyphGroups: [
              { x: 18, dispOffsetX: 0, widthSum: 26, text: "姓名", charCount: 2 },
            ],
            layoutType: "TableLine",
            textDigest: "aaa",
            source: "main",
          },
        ],
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:table-cell",
            pageIndex: 0,
            range: { pos: 10, len: 2 },
            rect: { left: 18, top: 49, right: 44, bottom: 65 },
            baseline: 61,
            glyphGroups: [
              { x: 21, dispOffsetX: 0, widthSum: 22, text: "姓名", charCount: 2 },
            ],
            layoutType: "TableLine",
            textDigest: "aaa",
            source: "main",
          },
        ],
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "line",
    field: "rect.top",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "line",
    field: "rect.bottom",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    entity: "line",
    field: "glyphGroups[0].x",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    entity: "line",
    field: "glyphGroups[0].widthSum",
  }));
  expect(report.summary.geometryMismatchCount).toBe(0);
  expect(report.summary.charGeometryMismatchCount).toBe(0);
});

test("diffGeometrySnapshots compares page-level table border segments when available", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 12, end: 52, cross: 40 },
          { axis: "vertical", start: 40, end: 70, cross: 52 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 12, end: 52, cross: 40 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "structural",
    entity: "tableBorder",
    field: "presence",
  }));
});

test("diffGeometrySnapshots tolerance-matches near-identical table border segments", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 12, end: 52, cross: 40 },
          { axis: "vertical", start: 40, end: 70, cross: 52 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 12.4, end: 52.5, cross: 40.3 },
          { axis: "vertical", start: 40.2, end: 70.6, cross: 51.6 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots presence-matches slightly drifted table borders but reports coordinates", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 12, end: 52, cross: 40 },
          { axis: "vertical", start: 40, end: 70, cross: 52 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 12, end: 52, cross: 41.8 },
          { axis: "vertical", start: 40, end: 72.1, cross: 52 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "structural",
    entity: "tableBorder",
    field: "presence",
  }));
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableBorder",
    field: "cross",
  }));
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableBorder",
    field: "end",
  }));
});

test("diffGeometrySnapshots treats split-vs-merged contiguous table border segments as equivalent", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 12, end: 32, cross: 40 },
          { axis: "horizontal", start: 32, end: 52, cross: 40 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 12, end: 52, cross: 40 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots does not forgive a missing bridge segment that creates a visible table gap", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 124.5, end: 276, cross: 250 },
          { axis: "horizontal", start: 276, end: 282, cross: 250 },
          { axis: "horizontal", start: 282, end: 370, cross: 250 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 124.5, end: 276, cross: 250 },
          { axis: "horizontal", start: 282, end: 370, cross: 250 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "structural",
    entity: "tableBorder",
    field: "presence",
  }));
});

test("diffGeometrySnapshots compares page-level underline rule segments when available", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [
          { axis: "horizontal", start: 162.67, end: 673.73, cross: 731.91 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "structural",
    entity: "ruleSegment",
    field: "presence",
  }));
});

test("diffGeometrySnapshots ignores expected-only dense nonvisual rule grids", () => {
  const denseGridSegments = Array.from({ length: 14 }, (_, rowIndex) => {
    const cross = 200 + rowIndex * 21.5;
    return [
      { axis: "horizontal" as const, start: 104.5, end: 137, cross },
      { axis: "horizontal" as const, start: 136.5, end: 179, cross },
      { axis: "horizontal" as const, start: 178.5, end: 221, cross },
      { axis: "horizontal" as const, start: 220.5, end: 694, cross },
    ];
  }).flat();
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: denseGridSegments,
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches.filter((item) =>
    item.bucket === "structural" && item.entity === "ruleSegment"
  )).toHaveLength(0);
});

test("diffGeometrySnapshots compares dense rule grids when actual visible rules exist", () => {
  const denseGridSegments = Array.from({ length: 14 }, (_, rowIndex) => {
    const cross = 200 + rowIndex * 21.5;
    return [
      { axis: "horizontal" as const, start: 104.5, end: 137, cross },
      { axis: "horizontal" as const, start: 136.5, end: 179, cross },
      { axis: "horizontal" as const, start: 178.5, end: 221, cross },
      { axis: "horizontal" as const, start: 220.5, end: 694, cross },
    ];
  }).flat();
  const actualSegments = Array.from({ length: 14 }, (_, rowIndex) => ({
    axis: "horizontal" as const,
    start: 104.5,
    end: 694,
    cross: 205 + rowIndex * 21.5,
  }));
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: denseGridSegments,
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: actualSegments,
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "structural",
    entity: "ruleSegment",
    field: "presence",
  }));
});

test("diffGeometrySnapshots lets matching table borders satisfy expected rule segments", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [
          { axis: "horizontal", start: 112.5, end: 681, cross: 256 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [],
        tableBorderSegments: [
          { axis: "horizontal", start: 112.8, end: 208.47, cross: 256 },
          { axis: "horizontal", start: 208.47, end: 393.2, cross: 256 },
          { axis: "horizontal", start: 393.2, end: 547.87, cross: 256 },
          { axis: "horizontal", start: 547.87, end: 680.93, cross: 256 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots does not count fallback table borders as extra rule segments", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [
          { axis: "horizontal", start: 112.5, end: 681, cross: 256 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [],
        tableBorderSegments: [
          { axis: "horizontal", start: 112.5, end: 681, cross: 256 },
          { axis: "horizontal", start: 112.5, end: 681, cross: 300 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches.filter((item) =>
    item.bucket === "structural" && item.entity === "ruleSegment"
  )).toHaveLength(0);
});

test("diffGeometrySnapshots does not count fallback rule segments as extra table borders", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableBorderSegments: [
          { axis: "horizontal", start: 112.5, end: 681, cross: 256 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [
          { axis: "horizontal", start: 112.5, end: 681, cross: 300 },
        ],
        tableBorderSegments: [
          { axis: "horizontal", start: 112.5, end: 681, cross: 256 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.mismatches.filter((item) =>
    item.bucket === "structural" && item.entity === "tableBorder"
  )).toHaveLength(0);
});

test("diffGeometrySnapshots still reports a rule segment when the fallback table border is visibly longer", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [
          { axis: "horizontal", start: 386.67, end: 673.73, cross: 651.6 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [],
        tableBorderSegments: [
          { axis: "horizontal", start: 386.67, end: 717.33, cross: 651.91 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "structural",
    entity: "ruleSegment",
    field: "presence",
    expected: 1,
    actual: 0,
  }));
});

test("diffGeometrySnapshots does not treat vertical table borders as fallback rule segments", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        ruleSegments: [],
        tableBorderSegments: [
          { axis: "vertical", start: 256, end: 1014.67, cross: 112.8 },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches.filter((item) =>
    item.bucket === "structural" && item.entity === "ruleSegment"
  )).toHaveLength(0);
});

test("diffGeometrySnapshots falls back to contentRect when lineBoxRect is unavailable", () => {
  const expectedHost = makeTableHost({
    cells: makeTableHost().cells.map((cell) => ({
      ...cell,
      renderedTextRect: undefined,
      lineBoxRect: undefined,
    })),
  });
  const actualHost = makeTableHost({
    cells: [
      {
        ...makeTableHost().cells[0]!,
        renderedTextRect: undefined,
        lineBoxRect: undefined,
        contentRect: { left: 18, top: 49, right: 44, bottom: 63 },
      },
      {
        ...makeTableHost().cells[1]!,
        renderedTextRect: undefined,
        lineBoxRect: undefined,
      },
    ],
  });

  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [expectedHost],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [actualHost],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "geometry",
    entity: "tableCell",
    field: "contentRect.top",
  }));
});

test("diffGeometrySnapshots ignores charGeometry drift for invisible-only glyph lines", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:blank",
            pageIndex: 0,
            range: { pos: 10, len: 4 },
            rect: { left: 12, top: 20, right: 40, bottom: 30 },
            baseline: 27,
            glyphGroups: [
              { x: 28, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
              { x: 35, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            layoutType: "TableLine",
            source: "main",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:blank",
            pageIndex: 0,
            range: { pos: 10, len: 4 },
            rect: { left: 12, top: 20, right: 40, bottom: 30 },
            baseline: 27,
            glyphGroups: [
              { x: 0, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
              { x: 7, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            layoutType: "TableLine",
            source: "main",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches.filter((item) => item.bucket === "charGeometry")).toHaveLength(0);
});

test("diffGeometrySnapshots ignores baseline drift for invisible-only glyph lines", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:blank",
            pageIndex: 0,
            range: { pos: 10, len: 4 },
            rect: { left: 12, top: 20, right: 40, bottom: 30 },
            baseline: 27,
            glyphGroups: [
              { x: 28, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
              { x: 35, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            layoutType: "TextLine",
            source: "main",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:blank",
            pageIndex: 0,
            range: { pos: 10, len: 4 },
            rect: { left: 12, top: 20, right: 40, bottom: 30 },
            baseline: 31,
            glyphGroups: [
              { x: 28, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
              { x: 35, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            layoutType: "TextLine",
            source: "main",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches.filter((item) => item.field === "baseline")).toHaveLength(0);
});

test("diffGeometrySnapshots ignores model rect drift for invisible-only glyph lines", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:blank",
            pageIndex: 0,
            range: { pos: 10, len: 4 },
            rect: { left: 12, top: 20, right: 40, bottom: 30 },
            baseline: 27,
            glyphGroups: [
              { x: 28, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
              { x: 35, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            layoutType: "TextLine",
            source: "main",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            lineId: "line:blank",
            pageIndex: 0,
            range: { pos: 10, len: 4 },
            rect: { left: 12, top: 21.2, right: 40, bottom: 31.2 },
            baseline: 27,
            glyphGroups: [
              { x: 28, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
              { x: 35, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            layoutType: "TextLine",
            source: "main",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches.filter((item) => item.field === "rect.top" || item.field === "rect.bottom")).toHaveLength(0);
});

test("diffGeometrySnapshots prefers renderedTextRect over model line geometry for ordinary lines", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            renderedTextRect: { left: 12, top: 20, right: 40, bottom: 30 },
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            rect: { left: 12, top: 24, right: 42, bottom: 34 },
            baseline: 31,
            glyphGroups: [
              { x: 0, dispOffsetX: 0, widthSum: 18, text: "ABC", charCount: 3 },
            ],
            renderedTextRect: { left: 12, top: 20, right: 40, bottom: 30 },
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches.filter((item) =>
    item.field === "rect.top"
    || item.field === "rect.bottom"
    || item.field === "baseline"
    || item.field === "glyphGroups[0].widthSum"
  )).toHaveLength(0);
  expect(report.mismatches.filter((item) => item.field.startsWith("renderedTextRect."))).toHaveLength(0);
});

test("diffGeometrySnapshots weak-matches table hosts by row index when row ranges drift", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost({
          tableHostId: "table-host:0:main:11:4:root",
          range: { pos: 11, len: 4 },
        })],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.structuralMismatchCount).toBe(0);
  expect(report.summary.weakMatchCount).toBeGreaterThanOrEqual(1);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "weak-match",
    entity: "tableHost",
    field: "match-strategy",
  }));
});

test("diffGeometrySnapshots weak-matches textbox table hosts by geometry sequence when rowIndex is offset", () => {
  const textboxHostPath = "obj:0:textbox-shape:range:936:290";
  const expectedHostA = makeTableHost({
    tableHostId: "table-host:0:textbox:937:23:obj:0:textbox-shape:range:936:290",
    source: "textbox",
    hostPath: textboxHostPath,
    rowIndex: 1,
    range: { pos: 937, len: 23 },
    rect: { left: 95.2, top: 270.42, right: 733.86, bottom: 297.56 },
    cells: [
      {
        ...makeTableHost().cells[0]!,
        tableCellId: "table-host:0:textbox:937:23:obj:0:textbox-shape:range:936:290:cell:0",
        rect: { left: 95.2, top: 270.42, right: 238.67, bottom: 297.56 },
        renderedTextRect: { left: 110.1, top: 277.5, right: 170.1, bottom: 291.5 },
      },
      {
        ...makeTableHost().cells[1]!,
        tableCellId: "table-host:0:textbox:937:23:obj:0:textbox-shape:range:936:290:cell:1",
        rect: { left: 238.67, top: 270.42, right: 733.86, bottom: 297.56 },
        renderedTextRect: { left: 250.2, top: 277.5, right: 320.2, bottom: 291.5 },
      },
    ],
  });
  const expectedHostB = makeTableHost({
    tableHostId: "table-host:0:textbox:960:10:obj:0:textbox-shape:range:936:290",
    source: "textbox",
    hostPath: textboxHostPath,
    rowIndex: 2,
    range: { pos: 960, len: 10 },
    rect: { left: 95.2, top: 297.56, right: 733.86, bottom: 323.36 },
    cells: [
      {
        ...makeTableHost().cells[0]!,
        tableCellId: "table-host:0:textbox:960:10:obj:0:textbox-shape:range:936:290:cell:0",
        rect: { left: 95.2, top: 297.56, right: 333.86, bottom: 323.36 },
        renderedTextRect: { left: 120.2, top: 303.5, right: 200.2, bottom: 317.5 },
      },
    ],
  });
  const actualHostA = makeTableHost({
    tableHostId: "table-host:0:textbox:937:24:obj:0:textbox-shape:range:936:290",
    source: "textbox",
    hostPath: textboxHostPath,
    rowIndex: 0,
    range: { pos: 937, len: 24 },
    rect: { left: 95.2, top: 269.75, right: 733.87, bottom: 296.99 },
    cells: [
      {
        ...makeTableHost().cells[0]!,
        tableCellId: "table-host:0:textbox:937:24:obj:0:textbox-shape:range:936:290:cell:0",
        rect: { left: 95.2, top: 269.75, right: 238.67, bottom: 296.99 },
        renderedTextRect: { left: 110.1, top: 276.8, right: 170.1, bottom: 290.8 },
      },
      {
        ...makeTableHost().cells[1]!,
        tableCellId: "table-host:0:textbox:937:24:obj:0:textbox-shape:range:936:290:cell:1",
        rect: { left: 238.67, top: 269.75, right: 733.87, bottom: 296.99 },
        renderedTextRect: { left: 250.2, top: 276.8, right: 320.2, bottom: 290.8 },
      },
    ],
  });
  const actualHostB = makeTableHost({
    tableHostId: "table-host:0:textbox:961:10:obj:0:textbox-shape:range:936:290",
    source: "textbox",
    hostPath: textboxHostPath,
    rowIndex: 1,
    range: { pos: 961, len: 10 },
    rect: { left: 95.2, top: 296.99, right: 733.87, bottom: 323.59 },
    cells: [
      {
        ...makeTableHost().cells[0]!,
        tableCellId: "table-host:0:textbox:961:10:obj:0:textbox-shape:range:936:290:cell:0",
        rect: { left: 95.2, top: 296.99, right: 333.87, bottom: 323.59 },
        renderedTextRect: { left: 120.2, top: 302.9, right: 200.2, bottom: 316.9 },
      },
    ],
  });

  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [expectedHostA, expectedHostB],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [actualHostA, actualHostB],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.structuralMismatchCount).toBe(0);
  expect(report.summary.geometryMismatchCount).toBe(0);
  expect(report.summary.weakMatchCount).toBeGreaterThanOrEqual(2);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "weak-match",
    entity: "tableHost",
    detail: "matched by source/hostPath/geometry sequence after range mismatch",
  }));
});

test("diffGeometrySnapshots skips table host comparison when one snapshot lacks table host data", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        tableHosts: [makeTableHost()],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot();

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.structuralMismatchCount).toBe(0);
  expect(report.summary.geometryMismatchCount).toBe(0);
  expect(report.mismatches.filter((item) => item.entity === "tableHost" || item.entity === "tableCell")).toHaveLength(0);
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

test("diffGeometrySnapshots compares display-offset punctuation by rendered x", () => {
  const basePage = makeSnapshot().pages[0]!;
  const expected = makeSnapshot({
    producer: "wps",
    pages: [
      {
        ...basePage,
        lines: [
          {
            ...basePage.lines[0]!,
            glyphGroups: [
              { x: -8, dispOffsetX: 0, widthSum: 16, text: "（", charCount: 1 },
              { x: 8, dispOffsetX: 0, widthSum: 16, text: "文", charCount: 1 },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...basePage,
        lines: [
          {
            ...basePage.lines[0]!,
            glyphGroups: [
              { x: 0, dispOffsetX: -8, widthSum: 0.7, text: "（", charCount: 1 },
              { x: 8, dispOffsetX: 0, widthSum: 16, text: "文", charCount: 1 },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.charGeometryMismatchCount).toBe(0);
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    field: "glyphGroups[0].x",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    field: "glyphGroups[0].widthSum",
  }));
});

test("diffGeometrySnapshots still reports display-offset punctuation render drift", () => {
  const basePage = makeSnapshot().pages[0]!;
  const expected = makeSnapshot({
    producer: "wps",
    pages: [
      {
        ...basePage,
        lines: [
          {
            ...basePage.lines[0]!,
            glyphGroups: [
              { x: -8, dispOffsetX: 0, widthSum: 16, text: "（", charCount: 1 },
              { x: 8, dispOffsetX: 0, widthSum: 16, text: "文", charCount: 1 },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...basePage,
        lines: [
          {
            ...basePage.lines[0]!,
            glyphGroups: [
              { x: 0, dispOffsetX: -4, widthSum: 0.7, text: "（", charCount: 1 },
              { x: 8, dispOffsetX: 0, widthSum: 16, text: "文", charCount: 1 },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.charGeometryMismatchCount).toBe(1);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    field: "glyphGroups[0].x",
  }));
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    field: "glyphGroups[0].widthSum",
  }));
});

test("diffGeometrySnapshots keeps minor punctuation display offsets on raw x comparison", () => {
  const basePage = makeSnapshot().pages[0]!;
  const expected = makeSnapshot({
    producer: "wps",
    pages: [
      {
        ...basePage,
        lines: [
          {
            ...basePage.lines[0]!,
            glyphGroups: [
              { x: 20, dispOffsetX: 0, widthSum: 13.12, text: "（", charCount: 1 },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...basePage,
        lines: [
          {
            ...basePage.lines[0]!,
            glyphGroups: [
              { x: 19.9, dispOffsetX: -0.62, widthSum: 13.12, text: "（", charCount: 1 },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.charGeometryMismatchCount).toBe(0);
  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    field: "glyphGroups[0].x",
  }));
});

test("diffGeometrySnapshots reports glyph-group font family mismatches", () => {
  const expected = makeSnapshot({
    producer: "wps",
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            glyphGroups: [
              {
                x: 0,
                dispOffsetX: 0,
                widthSum: 10,
                text: "A",
                charCount: 1,
                style: {
                  font: {
                    fontFamily: "Arial Unicode MS",
                  },
                },
              } as any,
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            glyphGroups: [
              {
                x: 0,
                dispOffsetX: 0,
                widthSum: 10,
                text: "A",
                charCount: 1,
                fontFamily: "汉仪楷体KW",
              },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(false);
  expect(report.summary.structuralMismatchCount).toBe(1);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "structural",
    entity: "line",
    field: "glyphGroups[0].fontFamily",
    expected: "Arial Unicode MS",
    actual: "汉仪楷体KW",
  }));
});

test("diffGeometrySnapshots ignores glyph-group font family mismatches on whitespace-only groups", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            glyphGroups: [
              {
                x: 0,
                dispOffsetX: 0,
                widthSum: 5,
                text: " ",
                charCount: 1,
                fontFamily: "Times New Roman",
              },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            glyphGroups: [
              {
                x: 0,
                dispOffsetX: 0,
                widthSum: 5,
                text: " ",
                charCount: 1,
                fontFamily: "方正小标宋_GBK",
              },
            ],
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.mismatches).not.toContainEqual(expect.objectContaining({
    field: "glyphGroups[0].fontFamily",
  }));
});

test("diffGeometrySnapshots treats matching textbox text and rects as stable despite range drift", () => {
  const baseLine = makeSnapshot().pages[0]!.lines[0]!;
  const expectedLine = {
    ...baseLine,
    lineId: "line:0:textbox:10:4",
    range: { pos: 10, len: 4 },
    source: "textbox" as const,
    hostPath: "obj:0:textbox-shape:range:10:4",
    textDigest: "unit-text",
    rect: { left: 100, top: 80, right: 220, bottom: 110 },
  };
  const actualLine = {
    ...expectedLine,
    lineId: "line:0:textbox:11:4",
    range: { pos: 11, len: 4 },
    hostPath: "obj:0:textbox-shape:range:11:4",
    rect: { left: 100, top: 80, right: 260, bottom: 110 },
  };
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [expectedLine],
      },
      makeSnapshot().pages[1]!,
    ],
    objects: [{
      objectId: "obj:0:textbox-shape:range:10:4",
      pageIndex: 0,
      kind: "textbox-shape",
      range: { pos: 10, len: 4 },
      rect: { left: 100, top: 80, right: 220, bottom: 110 },
      textDigest: "unit-text",
    }],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [actualLine],
      },
      makeSnapshot().pages[1]!,
    ],
    objects: [{
      objectId: "obj:0:textbox-shape:range:11:4",
      pageIndex: 0,
      kind: "textbox-shape",
      range: { pos: 11, len: 4 },
      rect: { left: 100, top: 80, right: 220, bottom: 110 },
      textDigest: "unit-text",
    }],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.summary.weakMatchCount).toBe(0);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots keeps duplicate decorative object text digests separated by page", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        objects: [{ objectId: "obj:footer-0" }],
      },
      {
        ...makeSnapshot().pages[1]!,
        objects: [{ objectId: "obj:footer-1" }],
      },
    ],
    objects: [
      {
        objectId: "obj:footer-0",
        pageIndex: 0,
        kind: "floating-shape",
        rect: { left: 40, top: 100, right: 80, bottom: 120 },
        textDigest: "same-page-number",
      },
      {
        objectId: "obj:footer-1",
        pageIndex: 1,
        kind: "floating-shape",
        rect: { left: 40, top: 240, right: 80, bottom: 260 },
        textDigest: "same-page-number",
      },
    ],
  });
  const actual = structuredClone(expected);

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.structuralMismatchCount).toBe(0);
  expect(report.summary.weakMatchCount).toBe(0);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots keeps duplicate decorative object ranges separated by page", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        objects: [{ objectId: "obj:footer-0" }],
      },
      {
        ...makeSnapshot().pages[1]!,
        objects: [{ objectId: "obj:footer-1" }],
      },
    ],
    objects: [
      {
        objectId: "obj:footer-0",
        pageIndex: 0,
        kind: "floating-shape",
        range: { pos: 500, len: 31 },
        rect: { left: 40, top: 100, right: 80, bottom: 120 },
      },
      {
        objectId: "obj:footer-1",
        pageIndex: 1,
        kind: "floating-shape",
        range: { pos: 500, len: 31 },
        rect: { left: 40, top: 240, right: 80, bottom: 260 },
      },
    ],
  });
  const actual = structuredClone(expected);

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.ok).toBe(true);
  expect(report.summary.structuralMismatchCount).toBe(0);
  expect(report.summary.weakMatchCount).toBe(0);
  expect(report.mismatches).toHaveLength(0);
});

test("diffGeometrySnapshots ignores uniform glyph x origin drift", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            layoutType: "TextLine",
            glyphGroups: [
              { x: -0.47, dispOffsetX: 0, widthSum: 100, text: "投标文件", charCount: 4 },
              { x: 99.53, dispOffsetX: 0, widthSum: 120, text: "组成说明", charCount: 4 },
              { x: 219.53, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            textDigest: "origin-shift",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            layoutType: "TextLine",
            glyphGroups: [
              { x: 32, dispOffsetX: 0, widthSum: 100, text: "投标文件", charCount: 4 },
              { x: 132, dispOffsetX: 0, widthSum: 120, text: "组成说明", charCount: 4 },
              { x: 252, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            textDigest: "origin-shift",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.charGeometryMismatchCount).toBe(0);
  expect(report.mismatches.filter((item) => item.bucket === "charGeometry")).toHaveLength(0);
});

test("diffGeometrySnapshots reports non-uniform centered table title glyph x drift", () => {
  const expected = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            layoutType: "TableLine",
            glyphGroups: [
              { x: 240.65, dispOffsetX: 0, widthSum: 100.1, text: "当事人信息", charCount: 5 },
              { x: 340.75, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            textDigest: "f3448dab",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      {
        ...makeSnapshot().pages[0]!,
        lines: [
          {
            ...makeSnapshot().pages[0]!.lines[0]!,
            layoutType: "TableLine",
            glyphGroups: [
              { x: 242.83, dispOffsetX: 0, widthSum: 100, text: "当事人信息", charCount: 5 },
              { x: 346.83, dispOffsetX: 0, widthSum: 0, text: "\r", charCount: 1 },
            ],
            textDigest: "f3448dab",
          },
        ],
      },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.charGeometryMismatchCount).toBe(2);
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    field: "glyphGroups[0].x",
  }));
  expect(report.mismatches).toContainEqual(expect.objectContaining({
    bucket: "charGeometry",
    field: "glyphGroups[1].x",
  }));
});

test("diffGeometrySnapshots normalizes long filler-space runs inside table lines without dropping visible glyph checks", () => {
  const expectedLine = {
    ...makeSnapshot().pages[0]!.lines[0]!,
    range: { pos: 133, len: 20 },
    rect: { left: 212.67, top: 431.6, right: 420, bottom: 452.4 },
    baseline: 447.03,
    layoutType: "TableLine" as const,
    textDigest: "spacer-line",
    source: "main" as const,
    glyphGroups: [
      { x: 28, dispOffsetX: 0, widthSum: 42, text: "本人申", charCount: 3 },
      { x: 70, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
      { x: 77, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
      { x: 84, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
      { x: 91, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
      { x: 98, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
      { x: 105, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
      { x: 112, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
      { x: 119, dispOffsetX: 0, widthSum: 7, text: " ", charCount: 1 },
      { x: 126, dispOffsetX: 0, widthSum: 28, text: "完成", charCount: 2 },
      { x: 154, dispOffsetX: 0, widthSum: 14, text: "。", charCount: 1 },
      { x: 168, dispOffsetX: 0, widthSum: 28, text: "准许", charCount: 2 },
    ],
  };
  const actualLine = {
    ...expectedLine,
    glyphGroups: [
      { x: 28, dispOffsetX: 0, widthSum: 42.9, text: "本人申", charCount: 3 },
      { x: 70.9, dispOffsetX: 0, widthSum: 7.3, text: " ", charCount: 1 },
      { x: 78.2, dispOffsetX: 0, widthSum: 7.3, text: " ", charCount: 1 },
      { x: 85.5, dispOffsetX: 0, widthSum: 7.3, text: " ", charCount: 1 },
      { x: 92.8, dispOffsetX: 0, widthSum: 7.3, text: " ", charCount: 1 },
      { x: 100.1, dispOffsetX: 0, widthSum: 7.3, text: " ", charCount: 1 },
      { x: 107.4, dispOffsetX: 0, widthSum: 7.3, text: " ", charCount: 1 },
      { x: 114.7, dispOffsetX: 0, widthSum: 7.3, text: " ", charCount: 1 },
      { x: 122, dispOffsetX: 0, widthSum: 7.3, text: " ", charCount: 1 },
      { x: 129.3, dispOffsetX: 0, widthSum: 28.6, text: "完成", charCount: 2 },
      { x: 157.9, dispOffsetX: 0, widthSum: 8.7, text: "。", charCount: 1 },
      { x: 166.6, dispOffsetX: 0, widthSum: 28.6, text: "准许", charCount: 2 },
    ],
  };
  const expected = makeSnapshot({
    pages: [
      { ...makeSnapshot().pages[0]!, lines: [expectedLine] },
      makeSnapshot().pages[1]!,
    ],
  });
  const actual = makeSnapshot({
    pages: [
      { ...makeSnapshot().pages[0]!, lines: [actualLine] },
      makeSnapshot().pages[1]!,
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);

  expect(report.summary.charGeometryMismatchCount).toBe(0);
  expect(report.mismatches.filter((item) => item.bucket === "charGeometry")).toHaveLength(0);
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

test("diffGeometrySnapshots weak-matches decorative floating shapes by text digest when one side lacks ranges", () => {
  const expected = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [],
        objects: [{ objectId: "obj:shape-expected" }],
      },
    ],
    objects: [
      {
        objectId: "obj:shape-expected",
        pageIndex: 0,
        kind: "floating-shape",
        rect: { left: 36.4, top: 1042, right: 100.75, bottom: 1069.18 },
        textDigest: "b5bb1820",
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
        objects: [{ objectId: "obj:shape-actual" }],
      },
    ],
    objects: [
      {
        objectId: "obj:shape-actual",
        pageIndex: 0,
        kind: "floating-shape",
        range: { pos: 7727, len: 31 },
        anchorRange: { pos: 7597, len: 1 },
        rect: { left: 36.4, top: 1042, right: 100.75, bottom: 1069.18 },
        textDigest: "b5bb1820",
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

test("diffGeometrySnapshots treats primary text-digest decorative floating shape matches as strong when both sides lack ranges", () => {
  const expected = makeSnapshot({
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 100, bottom: 140 },
        lines: [],
        objects: [{ objectId: "obj:shape-expected" }],
      },
    ],
    objects: [
      {
        objectId: "obj:shape-expected",
        pageIndex: 0,
        kind: "floating-shape",
        rect: { left: 36.4, top: 1042, right: 100.75, bottom: 1069.18 },
        textDigest: "b5bb1820",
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
        objects: [{ objectId: "obj:shape-actual" }],
      },
    ],
    objects: [
      {
        objectId: "obj:shape-actual",
        pageIndex: 0,
        kind: "floating-shape",
        rect: { left: 36.4, top: 1042, right: 100.75, bottom: 1069.18 },
        textDigest: "b5bb1820",
      },
    ],
  });

  const report = diffGeometrySnapshots(expected, actual);
  const weakMatches = report.mismatches.filter((item) => item.bucket === "weak-match");

  expect(weakMatches).toHaveLength(0);
  expect(report.summary.weakMatchCount).toBe(0);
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
