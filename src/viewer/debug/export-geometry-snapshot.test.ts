import { expect, test } from "bun:test";

import type { LayoutFloatingImage, LayoutFloatingShape, LayoutFloatingTable, LayoutLine, LayoutPage, LayoutTableRowHost } from "../types";
import {
  GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
  GEOMETRY_STRICT_STANDARD_VERSION,
  classifyFloatingAnchorNormalizationKind,
  exportGeometrySnapshotFromPages,
  resolveFloatingAnchorNormalizationCandidate,
  resolveHostLineParent,
} from "./export-geometry-snapshot";

function makeLine(
  begin: number,
  end: number,
  top: number,
  text: string,
): LayoutLine {
  return {
    range: { begin, end },
    rect: { left: 12, top, width: 40, height: 10 },
    baseline: 7,
    ascent: 7,
    descent: 3,
    glyphs: [...text].map((char, index) => ({
      position: begin + index,
      char,
      x: index * 8,
      width: 8,
      font: { family: "Test", sizePx: 12, bold: false, italic: false },
      color: "#000000",
    })),
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
}

test("exportGeometrySnapshotFromPages exports page-local lines and floating objects", () => {
  const headerLine = makeLine(1, 3, 8, "HD");
  const mainLine = makeLine(100, 105, 30, "Main!");
  const textboxLine = makeLine(200, 203, 66, "Box");

  const floatingImage: LayoutFloatingImage = {
    x: 20,
    y: 90,
    width: 30,
    height: 18,
    anchorRange: { pos: 102, len: 1 },
    wrapMode: 3,
    imageDataUrl: "data:image/png;base64,AA==",
    zOrder: 1,
    behindText: false,
  };

  const floatingShape: LayoutFloatingShape = {
    x: 50,
    y: 60,
    width: 40,
    height: 24,
    range: { pos: 200, len: 3 },
    anchorRange: { pos: 104, len: 1 },
    wrapMode: 0,
    zOrder: 2,
    behindText: false,
    textLines: [textboxLine],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [mainLine],
    headerLines: [headerLine],
    floatingImages: [floatingImage],
    floatingShapes: [floatingShape],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-001",
    sourcePath: "raw/docx/phase1/sample-001.docx",
  });

  expect(snapshot.version).toBe(GEOMETRY_SNAPSHOT_SCHEMA_VERSION);
  expect(snapshot.standardVersion).toBe(GEOMETRY_STRICT_STANDARD_VERSION);
  expect(snapshot.pageCount).toBe(1);
  expect(snapshot.pages[0]?.outerRect).toEqual({
    left: 0,
    top: 0,
    right: 100,
    bottom: 140,
  });
  expect(snapshot.pages[0]?.lines.map((line) => line.source)).toEqual(["header", "main", "textbox"]);
  expect(snapshot.pages[0]?.lines[1]).toMatchObject({
    range: { pos: 100, len: 5 },
    baseline: 37,
  });
  expect(snapshot.pages[0]?.objects).toEqual([
    { objectId: "obj:0:floating-image:anchor:102:1" },
    { objectId: "obj:0:textbox-shape:range:200:3" },
  ]);
  expect(snapshot.objects).toHaveLength(2);
  expect(snapshot.objects[0]).toMatchObject({
    objectId: "obj:0:floating-image:anchor:102:1",
    anchorRange: { pos: 102, len: 1 },
    wrapMode: "3",
  });
  expect(snapshot.objects[1]).toMatchObject({
    objectId: "obj:0:textbox-shape:range:200:3",
    kind: "textbox-shape",
    range: { pos: 200, len: 3 },
    anchorRange: { pos: 104, len: 1 },
    wrapMode: "0",
    rect: {
      left: 50,
      top: 60,
      right: 90,
      bottom: 84,
    },
  });
  expect(snapshot.pages[0]?.lines[2]?.hostPath).toBe("obj:0:textbox-shape:range:200:3");
});

test("exportGeometrySnapshotFromPages flattens structured table hosts for main flow", () => {
  const lineA = makeLine(10, 11, 40, "甲");
  lineA.isTableLine = true;
  lineA.tableHostId = "table:10:12:row:0";
  const lineB = makeLine(11, 12, 40, "乙");
  lineB.rect.left = 68;
  lineB.isTableLine = true;
  lineB.tableHostId = "table:10:12:row:0";
  const tableHost: LayoutTableRowHost = {
    id: "table:10:12:row:0",
    rowIndex: 0,
    range: { begin: 10, end: 12 },
    rect: { left: 12, top: 40, width: 80, height: 10 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 12, top: 40, width: 40, height: 10 },
        lines: [lineA],
      },
      {
        cellIndex: 1,
        rect: { left: 56, top: 40, width: 36, height: 10 },
        clipRect: { left: 60, top: 42, width: 28, height: 6 },
        lines: [lineB],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 80, height: 110 },
    lines: [lineA, lineB],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-host-main",
  });

  expect(snapshot.pages[0]?.lines).toHaveLength(2);
  expect(snapshot.pages[0]?.lines.map((line) => line.hostPath)).toEqual([
    undefined,
    undefined,
  ]);
  expect(snapshot.pages[0]?.lines.map((line) => line.lineId)).toEqual([
    "line:0:main:10:1:TableLine:root:3782bcd5",
    "line:0:main:11:1:TableLine:root:dc611e94",
  ]);
  expect(snapshot.pages[0]?.lines.every((line) => line.layoutType === "TableLine")).toBe(true);
  expect(snapshot.pages[0]?.tableHosts).toMatchObject([{
    tableHostId: "table-host:0:main:10:2:root",
    pageIndex: 0,
    rowIndex: 0,
    source: "main",
    range: { pos: 10, len: 2 },
    rect: { left: 12, top: 40, right: 92, bottom: 50 },
    cells: [
      {
        tableCellId: "table-host:0:main:10:2:root:cell:0",
        cellIndex: 0,
        range: { pos: 10, len: 1 },
        rect: { left: 12, top: 40, right: 52, bottom: 50 },
        lineBoxRect: { left: 12, top: 40, right: 20, bottom: 50 },
        contentRect: { left: 12, top: 40, right: 20, bottom: 50 },
        lineCount: 1,
        textDigest: expect.any(String),
      },
      {
        tableCellId: "table-host:0:main:10:2:root:cell:1",
        cellIndex: 1,
        range: { pos: 11, len: 1 },
        rect: { left: 56, top: 40, right: 92, bottom: 50 },
        clipRect: { left: 60, top: 42, right: 88, bottom: 48 },
        lineBoxRect: { left: 68, top: 40, right: 76, bottom: 50 },
        contentRect: { left: 68, top: 40, right: 76, bottom: 50 },
        lineCount: 1,
        textDigest: expect.any(String),
      },
    ],
  }]);
  expect(snapshot.pages[0]?.tableBorderSegments).toBeUndefined();
});

test("exportGeometrySnapshotFromPages exports page-level table border segments from SVG fragments", () => {
  const line = makeLine(10, 11, 40, "甲");
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 80, height: 110 },
    lines: [line],
    tableBorders: [
      '<line x1="12.00" y1="40.00" x2="52.00" y2="40.00" stroke="#000000" stroke-width="0.67"/>',
      '<line x1="52.00" y1="40.00" x2="52.00" y2="60.00" stroke="#000000" stroke-width="0.67"/>',
      '<line x1="12.00" y1="40.00" x2="52.00" y2="80.00" stroke="#000000" stroke-width="0.67"/>',
    ],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-border-segments",
  });

  expect(snapshot.pages[0]?.tableBorderSegments).toEqual([
    { axis: "horizontal", start: 12, end: 52, cross: 40 },
    { axis: "vertical", start: 40, end: 60, cross: 52 },
  ]);
});

test("exportGeometrySnapshotFromPages omits merge-continuation cells and renumbers visible table cells", () => {
  const visibleLineA = makeLine(20, 21, 60, "甲");
  visibleLineA.isTableLine = true;
  visibleLineA.tableHostId = "table:20:30:row:1";
  visibleLineA.rect.left = 48;
  const visibleLineB = makeLine(21, 22, 60, "乙");
  visibleLineB.isTableLine = true;
  visibleLineB.tableHostId = "table:20:30:row:1";
  visibleLineB.rect.left = 84;

  const tableHost: LayoutTableRowHost = {
    id: "table:20:30:row:1",
    rowIndex: 1,
    range: { begin: 20, end: 22 },
    rect: { left: 12, top: 60, width: 96, height: 14 },
    cells: [
      {
        cellIndex: 0,
        isMergeContinue: true,
        rect: { left: 12, top: 60, width: 28, height: 14 },
        lines: [],
      },
      {
        cellIndex: 1,
        rect: { left: 44, top: 60, width: 28, height: 14 },
        lines: [visibleLineA],
      },
      {
        cellIndex: 2,
        rect: { left: 80, top: 60, width: 28, height: 14 },
        lines: [visibleLineB],
      },
    ],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 100, height: 110 },
    lines: [visibleLineA, visibleLineB],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-host-merged",
  });

  expect(snapshot.pages[0]?.tableHosts).toMatchObject([{
    tableHostId: "table-host:0:main:20:2:root",
    cells: [
      {
        tableCellId: "table-host:0:main:20:2:root:cell:0",
        cellIndex: 0,
        range: { pos: 20, len: 1 },
        rect: { left: 44, top: 60, right: 72, bottom: 74 },
      },
      {
        tableCellId: "table-host:0:main:20:2:root:cell:1",
        cellIndex: 1,
        range: { pos: 21, len: 1 },
        rect: { left: 80, top: 60, right: 108, bottom: 74 },
      },
    ],
  }]);
});

test("exportGeometrySnapshotFromPages keeps merged restart cell rects pinned to the host row slot", () => {
  const mergedLine = makeLine(30, 31, 120, "甲");
  mergedLine.isTableLine = true;
  mergedLine.tableHostId = "table:30:40:row:2";

  const tableHost: LayoutTableRowHost = {
    id: "table:30:40:row:2",
    rowIndex: 2,
    range: { begin: 30, end: 31 },
    rect: { left: 12, top: 120, width: 80, height: 20 },
    cells: [{
      cellIndex: 0,
      rect: { left: 12, top: 120, width: 40, height: 80 },
      clipRect: { left: 12, top: 120, width: 40, height: 80 },
      lines: [mergedLine],
    }],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 160,
    contentRect: { left: 10, top: 12, width: 80, height: 136 },
    lines: [mergedLine],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-host-merged-rect",
  });

  expect(snapshot.pages[0]?.tableHosts?.[0]?.cells[0]).toMatchObject({
    rect: { left: 12, top: 120, right: 52, bottom: 140 },
    clipRect: { left: 12, top: 120, right: 52, bottom: 200 },
  });
});

test("classifyFloatingAnchorNormalizationKind only flags paragraph-relative anchor contexts", () => {
  expect(classifyFloatingAnchorNormalizationKind({
    anchorContext: {
      vertRel: 0,
      paragraphHasTextContent: false,
      paragraphHasVisibleText: false,
    },
  })).toBe("page-relative-empty-standalone");

  expect(classifyFloatingAnchorNormalizationKind({
    anchorContext: { vertRel: 0, paragraphHasVisibleText: false },
  })).toBe("passthrough");

  expect(classifyFloatingAnchorNormalizationKind({
    anchorContext: { vertRel: 2, paragraphHasVisibleText: true },
  })).toBe("paragraph-relative-inline-text");

  expect(classifyFloatingAnchorNormalizationKind({
    anchorContext: {
      vertRel: 2,
      paragraphHasTextContent: false,
      paragraphHasVisibleText: false,
      paragraphEndsWithSectionBreak: false,
    },
  })).toBe("paragraph-relative-empty-standalone");

  expect(classifyFloatingAnchorNormalizationKind({
    anchorContext: {
      vertRel: 2,
      paragraphHasTextContent: false,
      paragraphHasVisibleText: false,
      paragraphEndsWithSectionBreak: true,
    },
  })).toBe("paragraph-relative-empty-section-closing");
});

test("exportGeometrySnapshotFromPages normalizes anchorRange for paragraph-relative textbox candidates", () => {
  const textboxLine = makeLine(200, 203, 66, "Box");
  const floatingShape: LayoutFloatingShape = {
    x: 50,
    y: 60,
    width: 40,
    height: 24,
    range: { pos: 200, len: 3 },
    anchorRange: { pos: 104, len: 1 },
    anchorContext: {
      vertRel: 2,
      paragraphHasTextContent: false,
      paragraphHasVisibleText: false,
      paragraphEndsWithSectionBreak: true,
      paragraphFollowsTable: true,
    },
    wrapMode: 0,
    zOrder: 2,
    behindText: false,
    textLines: [textboxLine],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [makeLine(100, 105, 30, "Main!")],
    floatingShapes: [floatingShape],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-anchor-candidate",
  });

  expect(snapshot.objects[0]).toMatchObject({
    kind: "textbox-shape",
    anchorRange: { pos: 100, len: 1 },
  });
});

test("exportGeometrySnapshotFromPages flattens structured table hosts for textbox shapes", () => {
  const textboxLine = makeLine(200, 203, 66, "Box");
  textboxLine.isTableLine = true;
  textboxLine.tableHostId = "textbox:row:0";
  textboxLine.rect.left = 50;
  textboxLine.rect.width = 24;
  const floatingShape: LayoutFloatingShape = {
    x: 50,
    y: 60,
    width: 40,
    height: 24,
    range: { pos: 200, len: 3 },
    anchorRange: { pos: 104, len: 1 },
    wrapMode: 0,
    zOrder: 2,
    behindText: false,
    textLines: [textboxLine],
    tableHosts: [{
      id: "textbox:row:0",
      rowIndex: 0,
      range: { begin: 200, end: 203 },
      rect: { left: 50, top: 66, width: 40, height: 10 },
      cells: [{
        cellIndex: 0,
        rect: { left: 50, top: 66, width: 40, height: 10 },
        lines: [textboxLine],
      }],
    }],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [makeLine(100, 105, 30, "Main!")],
    floatingShapes: [floatingShape],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-host-textbox",
  });

  expect(snapshot.pages[0]?.lines.at(-1)?.hostPath).toBe("obj:0:textbox-shape:range:200:3");
  expect(snapshot.pages[0]?.lines.at(-1)?.layoutType).toBe("TableLine");
  expect(snapshot.pages[0]?.tableHosts).toMatchObject([{
    tableHostId: "table-host:0:textbox:200:3:obj:0:textbox-shape:range:200:3",
    pageIndex: 0,
    rowIndex: 0,
    source: "textbox",
    hostPath: "obj:0:textbox-shape:range:200:3",
    range: { pos: 200, len: 3 },
    rect: { left: 50, top: 66, right: 90, bottom: 76 },
    cells: [{
      tableCellId: "table-host:0:textbox:200:3:obj:0:textbox-shape:range:200:3:cell:0",
      cellIndex: 0,
      range: { pos: 200, len: 3 },
      rect: { left: 50, top: 66, right: 90, bottom: 76 },
      contentRect: { left: 50, top: 66, right: 74, bottom: 76 },
      lineCount: 1,
      textDigest: expect.any(String),
    }],
  }]);
});

test("exportGeometrySnapshotFromPages synthesizes floating-image objects from inline-object-only main lines", () => {
  const line: LayoutLine = {
    range: { begin: 10, end: 12 },
    rect: { left: 100, top: 240, width: 580, height: 206 },
    baseline: 430,
    ascent: 183,
    descent: 0,
    glyphs: [{
      position: 10,
      char: "\x01",
      x: 197,
      width: 184,
      font: { family: "Test", sizePx: 12, bold: false, italic: false },
      color: "#000000",
      isInlineObject: true,
      objectWidth: 184,
      objectHeight: 183,
      imageDataUrl: "data:image/png;base64,AA==",
    }],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1000,
    contentRect: {
      left: 100,
      top: 100,
      width: 600,
      height: 800,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-inline-image-object",
  });

  expect(snapshot.pages[0]?.objects).toEqual([
    { objectId: "obj:0:floating-image:range:10:2" },
  ]);
  expect(snapshot.objects[0]).toMatchObject({
    kind: "floating-image",
    range: { pos: 10, len: 2 },
    anchorRange: { pos: 10, len: 1 },
    wrapMode: "7",
    rect: {
      left: 297,
      top: 240,
      right: 481,
      bottom: 423,
    },
  });
});

test("exportGeometrySnapshotFromPages uses glyph-bounds rects for centered auto-480 single-line cover headings", () => {
  const line: LayoutLine = {
    range: { begin: 1, end: 9 },
    rect: { left: 105.47, top: 145.6, width: 582.8, height: 83.2 },
    baseline: 58.85,
    ascent: 45.6,
    descent: 16.8,
    glyphs: [
      { position: 1, char: "招", x: 159.4, width: 48, font: { family: "Test", sizePx: 12, bold: true, italic: false }, color: "#000" },
      { position: 2, char: " ", x: 207.4, width: 24, font: { family: "Test", sizePx: 12, bold: true, italic: false }, color: "#000" },
      { position: 3, char: "标", x: 231.4, width: 48, font: { family: "Test", sizePx: 12, bold: true, italic: false }, color: "#000" },
      { position: 4, char: " ", x: 279.4, width: 24, font: { family: "Test", sizePx: 12, bold: true, italic: false }, color: "#000" },
      { position: 5, char: "文", x: 303.4, width: 48, font: { family: "Test", sizePx: 12, bold: true, italic: false }, color: "#000" },
      { position: 6, char: " ", x: 351.4, width: 24, font: { family: "Test", sizePx: 12, bold: true, italic: false }, color: "#000" },
      { position: 7, char: "件", x: 375.4, width: 48, font: { family: "Test", sizePx: 12, bold: true, italic: false }, color: "#000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 1,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1000,
    contentRect: {
      left: 100,
      top: 100,
      width: 600,
      height: 800,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-centered-cover-heading",
    layoutDocument: {
      getPapxAt: () => ({
        alignMode: 1,
        textAlign: 0,
        lineSpacing: { rule: "auto", value: 480 },
        keepNext: false,
        keepLines: false,
        pageBreakBefore: false,
      }),
    },
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    rect: {
      left: 264.87,
      top: 145.6,
      right: 528.87,
      bottom: 208,
    },
    baseline: 194.05,
  });
});

test("exportGeometrySnapshotFromPages keeps page-relative textbox anchors as passthrough", () => {
  const textboxLine = makeLine(200, 203, 66, "Box");
  const floatingShape: LayoutFloatingShape = {
    x: 50,
    y: 60,
    width: 40,
    height: 24,
    range: { pos: 200, len: 3 },
    anchorRange: { pos: 104, len: 1 },
    anchorContext: {
      vertRel: 0,
      paragraphHasTextContent: true,
      paragraphHasVisibleText: false,
      paragraphEndsWithSectionBreak: true,
      paragraphFollowsTable: true,
    },
    wrapMode: 0,
    zOrder: 2,
    behindText: false,
    textLines: [textboxLine],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [makeLine(100, 105, 30, "Main!")],
    floatingShapes: [floatingShape],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-anchor-page-relative",
  });

  expect(snapshot.objects[0]).toMatchObject({
    kind: "textbox-shape",
    anchorRange: { pos: 104, len: 1 },
  });
});

test("exportGeometrySnapshotFromPages normalizes non-table textbox ranges when a leading paragraph mark is present", () => {
  const textboxLine = makeLine(2, 5, 66, "Box");
  const floatingShape: LayoutFloatingShape = {
    x: 50,
    y: 60,
    width: 40,
    height: 24,
    range: { pos: 2, len: 3 },
    anchorRange: { pos: 6, len: 1 },
    wrapMode: 0,
    zOrder: 2,
    behindText: false,
    textLines: [textboxLine],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [makeLine(0, 1, 30, "\r"), makeLine(6, 7, 40, "N")],
    floatingShapes: [floatingShape],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-non-table-textbox-range",
    documentText: "\r\rBox\rN",
  });

  expect(snapshot.objects[0]).toMatchObject({
    kind: "textbox-shape",
    range: { pos: 1, len: 3 },
  });
});

test("exportGeometrySnapshotFromPages normalizes table-host textbox ranges", () => {
  const tableTextboxLine = makeLine(2, 5, 66, "Box");
  tableTextboxLine.isTableLine = true;
  const floatingShape: LayoutFloatingShape = {
    x: 50,
    y: 60,
    width: 40,
    height: 24,
    range: { pos: 2, len: 3 },
    anchorRange: { pos: 6, len: 1 },
    wrapMode: 0,
    zOrder: 2,
    behindText: false,
    textLines: [tableTextboxLine],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [makeLine(0, 1, 30, "\r"), makeLine(6, 7, 40, "N")],
    floatingShapes: [floatingShape],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-textbox-range",
    documentText: "\r\rBox\rN",
  });

  expect(snapshot.objects[0]).toMatchObject({
    kind: "textbox-shape",
    range: { pos: 1, len: 3 },
  });
});

test("resolveFloatingAnchorNormalizationCandidate falls back to the previous visible line start", () => {
  const previousLine = makeLine(9, 10, 20, "A");
  const currentLine = makeLine(11, 25, 36, "Visible");
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [previousLine, currentLine],
  };

  expect(resolveFloatingAnchorNormalizationCandidate(page, {
    anchorRange: { pos: 10, len: 1 },
    anchorContext: {
      vertRel: 2,
      paragraphHasTextContent: true,
      paragraphHasVisibleText: true,
    },
  }, "A\rVisible")).toEqual({ pos: 9, len: 1 });
});

test("resolveFloatingAnchorNormalizationCandidate uses the checklist token before a double-space tail", () => {
  const checklistLine = makeLine(96, 127, 20, "□首次登记 □转移登记 □变更登记 □注销登记  □预告登记");
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 180,
    contentRect: {
      left: 10,
      top: 12,
      width: 180,
      height: 140,
    },
    lines: [checklistLine],
  };
  const documentText = "\u0000".repeat(96) + "□首次登记 □转移登记 □变更登记 □注销登记  □预告登记\r\b\f";

  expect(resolveFloatingAnchorNormalizationCandidate(page, {
    anchorRange: { pos: 127, len: 1 },
    anchorContext: {
      vertRel: 2,
      paragraphHasTextContent: false,
      paragraphHasVisibleText: false,
      paragraphEndsWithSectionBreak: true,
    },
  }, documentText)).toEqual({ pos: 114, len: 1 });
});

test("resolveFloatingAnchorNormalizationCandidate collapses empty standalone anchors to the first main-flow line", () => {
  const firstLine = makeLine(2, 9, 20, "      \r");
  const emptyLine = makeLine(28, 29, 36, "\r");
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 180,
    contentRect: {
      left: 10,
      top: 12,
      width: 180,
      height: 140,
    },
    lines: [firstLine, emptyLine],
  };

  expect(resolveFloatingAnchorNormalizationCandidate(page, {
    anchorRange: { pos: 29, len: 1 },
    anchorContext: {
      vertRel: 2,
      paragraphHasTextContent: false,
      paragraphHasVisibleText: false,
      previousParagraphHasVisibleText: false,
      nextParagraphHasVisibleText: false,
    },
  }, "      \r\r")).toEqual({ pos: 2, len: 1 });
});

test("resolveFloatingAnchorNormalizationCandidate snaps page-relative empty standalone anchors to the previous line start", () => {
  const previousLine = makeLine(26, 27, 20, "\r");
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 180,
    contentRect: {
      left: 10,
      top: 12,
      width: 180,
      height: 140,
    },
    lines: [previousLine],
  };

  expect(resolveFloatingAnchorNormalizationCandidate(page, {
    anchorRange: { pos: 27, len: 1 },
    anchorContext: {
      vertRel: 0,
      paragraphHasTextContent: false,
      paragraphHasVisibleText: false,
    },
  }, "\r\b\r")).toEqual({ pos: 26, len: 1 });
});

test("exportGeometrySnapshotFromPages exports nested-positioned-host tagged lines exactly like ordinary lines", () => {
  const ordinary = makeLine(100, 105, 30, "Main!");
  const tagged = makeLine(100, 105, 30, "Main!");
  Object.defineProperty(tagged, "isNestedPositionedHost", {
    value: true,
    enumerable: false,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(tagged, "nestedPositionedHostSidecarRef", {
    value: { sliceRef: { startPos: 14, endPos: 33 } },
    enumerable: false,
    writable: true,
    configurable: true,
  });

  const makePage = (line: LayoutLine): LayoutPage => ({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [line],
  });

  const ordinarySnapshot = exportGeometrySnapshotFromPages([makePage(ordinary)], {
    sampleId: "ordinary-line",
  });
  const taggedSnapshot = exportGeometrySnapshotFromPages([makePage(tagged)], {
    sampleId: "tagged-line",
  });

  expect(resolveHostLineParent(tagged)).toEqual({ kind: "main-root" });
  expect(resolveHostLineParent(ordinary)).toEqual({ kind: "main-root" });
  expect(taggedSnapshot.pages[0]?.lines[0]).toEqual(ordinarySnapshot.pages[0]?.lines[0]);
});

test("exportGeometrySnapshotFromPages omits nested host lines from the main-root export when their parent resolves to floating-shape", () => {
  const ordinary = makeLine(100, 105, 30, "Main!");
  const tagged = makeLine(14, 19, 18, "收件编");
  Object.defineProperty(tagged, "isNestedPositionedHost", {
    value: true,
    enumerable: false,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(tagged, "nestedPositionedHostSidecarRef", {
    value: {
      sliceRef: { startPos: 14, endPos: 33 },
      hostInnerRowGeometry: [
        { innerRowIndex: 0, innerLineIndex: 0, docStartPos: 14, docLen: 5, rectTopPx: 2.46, rectBottomPx: 18.01, baselinePx: 11.97, widthPx: 69, glyphCount: 4 },
      ],
    },
    enumerable: false,
    writable: true,
    configurable: true,
  });

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [ordinary, tagged],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "host-filter",
  });

  expect(resolveHostLineParent(tagged)).toEqual({
    kind: "floating-shape",
    objectRange: [14, 33],
  });
  expect(resolveHostLineParent(ordinary)).toEqual({ kind: "main-root" });
  expect(snapshot.pages[0]?.lines).toHaveLength(1);
  expect(snapshot.pages[0]?.lines[0]?.range).toEqual({ pos: 100, len: 5 });
});

test("exportGeometrySnapshotFromPages emits a floating-shape object for nested positioned hosts from page carriers", () => {
  const ordinary = makeLine(33, 38, 30, "登记事由");
  const page = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [ordinary],
    nestedPositionedHosts: [
      {
        sidecar: {
          startPos: 14,
          endPos: 33,
          sliceRef: { startPos: 14, endPos: 33 },
          innerTableHeight: 66.33,
          innerTableWidth: 257.13,
          hostInnerRowGeometry: [
            { innerRowIndex: 0, innerLineIndex: 0, docStartPos: 14, docLen: 5, rectTopPx: 2.47, rectBottomPx: 18.01, baselinePx: 11.97, widthPx: 69, glyphCount: 4 },
          ],
        },
        tableId: 1,
        rowIndex: 0,
        cellIndex: 0,
        innerTableId: 2,
        innerTableHeight: 66.33,
        innerTableWidth: 257.13,
        pageIndex: 0,
      },
    ],
  } satisfies LayoutPage & {
    nestedPositionedHosts: Array<{
      sidecar: {
        startPos: number;
        endPos: number;
        sliceRef: { startPos: number; endPos: number };
        innerTableHeight: number;
        innerTableWidth: number;
        hostInnerRowGeometry: unknown[];
      };
      tableId: number;
      rowIndex: number;
      cellIndex: number;
      innerTableId: number;
      innerTableHeight: number;
      innerTableWidth: number;
      pageIndex: number;
    }>;
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "nested-host-object",
  });

  const object = snapshot.objects.find((candidate) => candidate.kind === "floating-shape");
  expect(object).toBeDefined();
  expect(object?.range).toEqual({ pos: 14, len: 19 });
  expect(object?.anchorRange).toEqual({ pos: 14, len: 1 });
  expect(object?.rect.left).toBeCloseTo(0, 4);
  expect(object?.rect.top).toBeCloseTo(0, 4);
  expect(object?.rect.right).toBeCloseTo(257.13, 2);
  expect(object?.rect.bottom).toBeCloseTo(67, 4);
});

test("exportGeometrySnapshotFromPages emits line-local glyphGroups for char geometry diffing", () => {
  const line = makeLine(10, 12, 24, "A,");
  line.rect.left = 10;
  line.lineMdInfo = {
    dxList: [{ idx: 1, dx: -4 }],
    dOffsetList: [{ idx: 0, dOffset: -4 }],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-glyph-groups",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: -4, widthSum: 8, charCount: 1, text: "A" },
    { x: 8, dispOffsetX: 0, widthSum: 8, charCount: 1, text: "," },
  ]);
});

test("exportGeometrySnapshotFromPages keeps table-line glyphGroups line-local when the line is inset from the page content origin", () => {
  const line = makeLine(13, 19, 24, "项目名");
  line.rect.left = 30;
  line.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-local-glyph-groups",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "项目名" },
  ]);
});

test("exportGeometrySnapshotFromPages uses render-width adjusted glyph advances for table-line groups", () => {
  const line = makeLine(13, 16, 40, "是/否");
  line.rect.left = 30;
  line.isTableLine = true;
  line.glyphs[0]!.width = 14;
  line.glyphs[1]!.x = 14;
  line.glyphs[1]!.width = 7;
  line.glyphs[1]!.renderWidth = 4;
  line.glyphs[2]!.width = 14;
  line.glyphs[2]!.x = 18;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-render-width",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 14, charCount: 1, text: "是" },
    { x: 14, dispOffsetX: 0, widthSum: 4, charCount: 1, text: "/" },
    { x: 18, dispOffsetX: 0, widthSum: 14, charCount: 1, text: "否" },
  ]);
});

test("exportGeometrySnapshotFromPages anchors trailing control groups to the committed advance of compressed punctuation", () => {
  const line = makeLine(0, 2, 40, "。");
  line.rect.left = 30;
  line.isTableLine = true;
  line.glyphs[0]!.width = 7;
  line.glyphs[0]!.renderWidth = 14;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-trailing-control-advance",
    documentText: "。\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 7, charCount: 1, text: "。" },
    { x: 7, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages uses the committed advance for trailing compressed tail punctuation in table line rects", () => {
  const line = makeLine(0, 2, 40, "。");
  line.rect.left = 30;
  line.isTableLine = true;
  line.glyphs[0]!.width = 7;
  line.glyphs[0]!.renderWidth = 14;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-trailing-tail-rect",
  });

  expect(snapshot.pages[0]?.lines[0]?.rect).toEqual({
    left: 30,
    top: 40,
    right: 37,
    bottom: 50,
  });
});

test("exportGeometrySnapshotFromPages uses the page content origin for centered table lines that start before it", () => {
  const line = makeLine(13, 19, 24, "项目名");
  line.rect.left = 6;
  line.isTableLine = true;
  line.alignment = 1;
  line.glyphs[0]!.x = 20;
  line.glyphs[1]!.x = 28;
  line.glyphs[2]!.x = 36;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-content-origin-glyph-groups",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 16, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "项目名" },
  ]);
});

test("exportGeometrySnapshotFromPages offsets table-line glyphGroups by first-line indent from the cell origin", () => {
  const line = makeLine(13, 19, 24, "项目名");
  line.rect.left = 30;
  line.isTableLine = true;
  line.firstLineIndentPx = 24;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-first-line-indent-glyph-groups",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 24, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "项目名" },
  ]);
});

test("exportGeometrySnapshotFromPages offsets table-line glyphGroups by paragraph left indent from the cell origin", () => {
  const line = makeLine(13, 19, 24, "项目名");
  line.rect.left = 30;
  line.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-left-indent-glyph-groups",
    layoutDocument: {
      getPapxAt() {
        return { leftIndentAbs: 540 };
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 36, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "项目名" },
  ]);
});

test("exportGeometrySnapshotFromPages centers empty paragraph markers for centered blank lines", () => {
  const line = makeLine(10, 11, 24, "");
  line.rect = { left: 10, top: 24, width: 80, height: 30 };
  line.glyphs = [];

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-centered-empty-line-glyph-group",
    documentText: `${"X".repeat(10)}\r`,
    layoutDocument: {
      getPapxAt() {
        return {
          alignMode: 1,
          lineSpacing: { rule: "exact", value: 450 },
        };
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 40, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages centers empty paragraph markers for centered blank table lines", () => {
  const line = makeLine(10, 11, 24, "");
  line.rect = { left: 10, top: 24, width: 80, height: 30 };
  line.glyphs = [];
  line.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-centered-empty-table-line-glyph-group",
    documentText: `${"X".repeat(10)}\r`,
    layoutDocument: {
      getPapxAt() {
        return {
          alignMode: 1,
          lineSpacing: { rule: "exact", value: 450 },
        };
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 40, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages normalizes exact-spacing blank line geometry from paragraph spacing", () => {
  const line = makeLine(10, 11, 24, "");
  line.rect = { left: 10, top: 24, width: 80, height: 30 };
  line.baseline = 18;
  line.ascent = 13;
  line.descent = 5;
  line.glyphs = [];
  line.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-exact-blank-line-geometry",
    documentText: `${"X".repeat(10)}\r`,
    layoutDocument: {
      getPapxAt() {
        return {
          alignMode: 0,
          textAlign: 0,
          lineSpacing: { rule: "exact", value: 240 },
        };
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    rect: {
      left: 10,
      top: 24,
      right: 90,
      bottom: 40,
    },
    baseline: 36.8,
  });
});

test("exportGeometrySnapshotFromPages uses paragraph spacing alignment for auto blank line baselines", () => {
  const line = makeLine(10, 11, 24, "");
  line.rect = { left: 10, top: 24, width: 80, height: 31.2 };
  line.baseline = 23.63;
  line.ascent = 13.05;
  line.descent = 4.42;
  line.glyphs = [];
  line.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-auto-blank-line-baseline",
    documentText: `${"X".repeat(10)}\r`,
    layoutDocument: {
      getPapxAt() {
        return {
          alignMode: 0,
          textAlign: 0,
          lineSpacing: { rule: "auto", value: 360 },
        };
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.baseline).toBeCloseTo(43.92, 2);
});

test("exportGeometrySnapshotFromPages tightens header spacer blank lines to paragraph-mark height", () => {
  const headerLine = makeLine(299, 311, 56.73, "委托书");
  headerLine.rect = { left: 113.4, top: 56.73, width: 604.73, height: 30.91 };
  headerLine.baseline = 24.73;
  headerLine.alignment = 1;
  headerLine.glyphs = [
    {
      position: 299,
      char: "委",
      x: 218.37,
      width: 24,
      font: { family: "宋体", sizePx: 24, bold: true, italic: false },
      color: "#000000",
    },
  ];

  const spacerLine = makeLine(311, 312, 89.31, "");
  spacerLine.rect = { left: 113.4, top: 89.31, width: 604.73, height: 15.42 };
  spacerLine.baseline = 12.33;
  spacerLine.ascent = 10.86;
  spacerLine.descent = 2.54;
  spacerLine.alignment = 3;
  spacerLine.glyphs = [];

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 794,
    pageHeight: 1123,
    contentRect: {
      left: 120,
      top: 96,
      width: 554,
      height: 931,
    },
    lines: [],
    headerLines: [headerLine, spacerLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-header-spacer-blank-line",
    documentText: `${"X".repeat(299)}${"A".repeat(11)}\r\r`,
    layoutDocument: {
      getPapxAt(pos: number) {
        if (pos >= 311) {
          return {
            alignMode: 3,
            textAlign: 0,
            lineSpacing: { rule: "auto", value: 240 },
          };
        }
        return {
          alignMode: 1,
          textAlign: 0,
          lineSpacing: { rule: "auto", value: 240 },
        };
      },
      getChpxAt(pos: number) {
        if (pos >= 311) {
          return { fontSizeNormal: 180 };
        }
        return { fontSizeNormal: 360 };
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[1]).toMatchObject({
    source: "header",
    range: { pos: 311, len: 1 },
    rect: {
      left: 113.4,
      top: 89.31,
      right: 718.13,
      bottom: 103.11,
    },
  });
  expect(snapshot.pages[0]?.lines[1]?.baseline).toBeCloseTo(100.37, 2);
});

test("exportGeometrySnapshotFromPages keeps auto blank line baselines when textAlign is explicit", () => {
  const line = makeLine(10, 11, 24, "");
  line.rect = { left: 10, top: 24, width: 80, height: 30.43 };
  line.baseline = 30.43;
  line.ascent = 13.3;
  line.descent = 4.9;
  line.glyphs = [];
  line.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-auto-blank-line-explicit-text-align",
    documentText: `${"X".repeat(10)}\r`,
    layoutDocument: {
      getPapxAt() {
        return {
          alignMode: 3,
          textAlign: 2,
          lineSpacing: { rule: "auto", value: 240 },
        };
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.baseline).toBeCloseTo(54.43, 2);
});

test("exportGeometrySnapshotFromPages shifts a table line up after a shortened exact blank predecessor", () => {
  const blank = makeLine(10, 11, 24, "");
  blank.rect = { left: 10, top: 24, width: 80, height: 20 };
  blank.baseline = 16;
  blank.ascent = 13;
  blank.descent = 5;
  blank.glyphs = [];
  blank.isTableLine = true;

  const next = makeLine(11, 14, 44, "后续");
  next.rect = { left: 10, top: 44, width: 80, height: 16 };
  next.baseline = 12;
  next.ascent = 12;
  next.descent = 4;
  next.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [blank, next],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-shift-after-exact-blank-line",
    documentText: `${"X".repeat(10)}\r后续`,
    layoutDocument: {
      getPapxAt(pos: number) {
        if (pos === 10) {
          return {
            alignMode: 0,
            textAlign: 0,
            lineSpacing: { rule: "exact", value: 240 },
          };
        }
        return {};
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[1]).toMatchObject({
    rect: {
      left: 10,
      top: 40,
      right: 26,
      bottom: 56,
    },
    baseline: 52,
  });
});

test("exportGeometrySnapshotFromPages merges contiguous script runs into WPS-style glyphGroups", () => {
  const line = makeLine(0, 11, 24, "在XXX会议上的讲话\r");
  line.rect.left = 10;
  line.glyphs.at(-1)!.width = 0;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-script-glyph-groups",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 8, charCount: 1, text: "在" },
    { x: 8, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "XXX" },
    { x: 32, dispOffsetX: 0, widthSum: 48, charCount: 6, text: "会议上的讲话" },
    { x: 80, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages splits title-case Latin words into WPS-style glyphGroups", () => {
  const line = makeLine(0, 15, 24, "Times New Roman");
  line.rect.left = 10;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-title-case-glyph-groups",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 8, charCount: 1, text: "T" },
    { x: 8, dispOffsetX: 0, widthSum: 32, charCount: 4, text: "imes" },
    { x: 40, dispOffsetX: 0, widthSum: 8, charCount: 1, text: " " },
    { x: 48, dispOffsetX: 0, widthSum: 8, charCount: 1, text: "N" },
    { x: 56, dispOffsetX: 0, widthSum: 16, charCount: 2, text: "ew" },
    { x: 72, dispOffsetX: 0, widthSum: 8, charCount: 1, text: " " },
    { x: 80, dispOffsetX: 0, widthSum: 8, charCount: 1, text: "R" },
    { x: 88, dispOffsetX: 0, widthSum: 32, charCount: 4, text: "oman" },
  ]);
});

test("exportGeometrySnapshotFromPages splits glyph groups at source chpx run boundaries", () => {
  const line = makeLine(100, 112, 24, "参照通用文件排版格式要求");
  line.rect.left = 10;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-chpx-run-glyph-groups",
    layoutDocument: {
      getChpxAt(pos) {
        return pos >= 110 ? { shareHint: 1 } : {};
      },
      getChpxRunIndexAt(pos) {
        return pos >= 110 ? 1 : 0;
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 80, charCount: 10, text: "参照通用文件排版格式" },
    { x: 80, dispOffsetX: 0, widthSum: 16, charCount: 2, text: "要求" },
  ]);
});

test("exportGeometrySnapshotFromPages keeps tabs and punctuation as standalone glyphGroups", () => {
  const line = makeLine(0, 8, 24, "AB\t地点：X\r");
  line.rect.left = 10;
  line.glyphs[2]!.width = 6;
  line.glyphs[3]!.x = 22;
  line.glyphs[4]!.x = 30;
  line.glyphs[5]!.x = 38;
  line.glyphs[6]!.x = 46;
  line.glyphs[7]!.x = 54;
  line.glyphs.at(-1)!.width = 0;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-control-glyph-groups",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 16, charCount: 2, text: "AB" },
    { x: 16, dispOffsetX: 0, widthSum: 6, charCount: 1, text: "\t" },
    { x: 22, dispOffsetX: 0, widthSum: 16, charCount: 2, text: "地点" },
    { x: 38, dispOffsetX: 0, widthSum: 8, charCount: 1, text: "：" },
    { x: 46, dispOffsetX: 0, widthSum: 8, charCount: 1, text: "X" },
    { x: 54, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages normalizes suspicious textbox extents to visible geometry", () => {
  const textboxLine = makeLine(10, 13, 20, "Box");
  textboxLine.rect = { left: 12, top: 20, width: 5000, height: 10 };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [],
    floatingShapes: [{
      x: 12,
      y: 20,
      width: 5000,
      height: 40,
      zOrder: 0,
      behindText: false,
      textBoxRect: {
        x: 12,
        y: 20,
        width: 5000,
        height: 40,
      },
      textLines: [textboxLine],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-002",
  });

  expect(snapshot.pages[0]?.lines[0]?.rect).toEqual({
    left: 12,
    top: 20,
    right: 36,
    bottom: 30,
  });
  expect(snapshot.objects[0]?.rect).toEqual({
    left: 12,
    top: 20,
    right: 36,
    bottom: 30,
  });
});

test("exportGeometrySnapshotFromPages skips duplicated footer textbox lines when textbox objects are exported separately", () => {
  const footerLine = makeLine(1, 2, 90, "");
  const duplicatedTextboxLine = makeLine(200, 203, 95, "Box");

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [],
    footerLines: [footerLine, duplicatedTextboxLine],
    floatingShapes: [{
      x: 40,
      y: 95,
      width: 40,
      height: 20,
      range: { pos: 200, len: 3 },
      anchorRange: { pos: 150, len: 1 },
      wrapMode: 3,
      zOrder: 0,
      behindText: false,
      textLines: [duplicatedTextboxLine],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-003",
  });

  expect(snapshot.pages[0]?.lines.map((line) => `${line.source}:${line.range.pos}:${line.range.len}`)).toEqual([
    "footer:1:1",
    "textbox:200:3",
  ]);
});

test("exportGeometrySnapshotFromPages excludes floating objects anchored outside the page main range", () => {
  const mainLine = makeLine(100, 110, 30, "MainFlow");
  const footerLine = makeLine(700, 701, 120, "");
  const mainTextboxLine = makeLine(200, 203, 60, "Box");
  const footerTextboxLine = makeLine(800, 803, 126, "Dup");

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [mainLine],
    footerLines: [footerLine],
    floatingImages: [{
      x: 40,
      y: 90,
      width: 20,
      height: 16,
      anchorRange: { pos: 750, len: 1 },
      wrapMode: 3,
      zOrder: 0,
      behindText: false,
    }],
    floatingShapes: [
      {
        x: 30,
        y: 60,
        width: 40,
        height: 20,
        range: { pos: 200, len: 3 },
        anchorRange: { pos: 105, len: 1 },
        wrapMode: 3,
        zOrder: 1,
        behindText: false,
        textLines: [mainTextboxLine],
      },
      {
        x: 30,
        y: 126,
        width: 40,
        height: 20,
        range: { pos: 800, len: 3 },
        anchorRange: { pos: 750, len: 1 },
        wrapMode: 3,
        zOrder: 2,
        behindText: false,
        textLines: [footerTextboxLine],
      },
    ],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004",
  });

  expect(snapshot.pages[0]?.objects).toEqual([
    { objectId: "obj:0:textbox-shape:range:200:3" },
  ]);
  expect(snapshot.objects).toHaveLength(1);
  expect(snapshot.pages[0]?.lines.map((line) => `${line.source}:${line.range.pos}:${line.range.len}`)).toEqual([
    "main:100:10",
    "textbox:200:3",
    "footer:700:1",
  ]);
});

test("exportGeometrySnapshotFromPages includes floating objects anchored at the page main-range end", () => {
  const mainLine = makeLine(100, 110, 30, "MainFlow");
  const textboxLine = makeLine(200, 203, 60, "Box");

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [mainLine],
    floatingShapes: [{
      x: 30,
      y: 60,
      width: 40,
      height: 20,
      range: { pos: 200, len: 3 },
      anchorRange: { pos: 110, len: 1 },
      wrapMode: 3,
      zOrder: 1,
      behindText: false,
      textLines: [textboxLine],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-end-anchor",
  });

  expect(snapshot.pages[0]?.objects).toEqual([
    { objectId: "obj:0:textbox-shape:range:200:3" },
  ]);
  expect(snapshot.pages[0]?.lines.map((line) => `${line.source}:${line.range.pos}:${line.range.len}`)).toEqual([
    "main:100:10",
    "textbox:200:3",
  ]);
});

test("exportGeometrySnapshotFromPages normalizes textbox host ranges to include a leading paragraph mark", () => {
  const textboxLine = makeLine(200, 203, 60, "Box");

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [],
    floatingShapes: [{
      x: 30,
      y: 60,
      width: 40,
      height: 20,
      range: { pos: 200, len: 3 },
      anchorRange: { pos: 10, len: 1 },
      wrapMode: 3,
      zOrder: 1,
      behindText: false,
      textLines: [textboxLine],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-textbox-host-range",
    documentText: "\r".padStart(200, "X") + "Box",
  });

  expect(snapshot.pages[0]?.objects).toEqual([
    { objectId: "obj:0:textbox-shape:range:199:3" },
  ]);
  expect(snapshot.objects[0]?.range).toEqual({ pos: 199, len: 3 });
  expect(snapshot.pages[0]?.lines[0]?.hostPath).toBe("obj:0:textbox-shape:range:199:3");
});

test("exportGeometrySnapshotFromPages keeps the first textbox table host on the leading boundary span", () => {
  const textboxLine = makeLine(200, 203, 66, "Box");
  textboxLine.isTableLine = true;
  textboxLine.tableHostId = "textbox:row:0";
  textboxLine.rect.left = 50;
  textboxLine.rect.width = 24;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [],
    floatingShapes: [{
      x: 50,
      y: 60,
      width: 40,
      height: 24,
      range: { pos: 200, len: 3 },
      anchorRange: { pos: 104, len: 1 },
      wrapMode: 0,
      zOrder: 2,
      behindText: false,
      textLines: [textboxLine],
      tableHosts: [{
        id: "textbox:row:0",
        rowIndex: 0,
        range: { begin: 200, end: 203 },
        rect: { left: 50, top: 66, width: 40, height: 10 },
        cells: [{
          cellIndex: 0,
          rect: { left: 50, top: 66, width: 40, height: 10 },
          lines: [textboxLine],
        }],
      }],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-textbox-table-host-range",
    documentText: "\r".padStart(200, "X") + "Box",
  });

  expect(snapshot.pages[0]?.tableHosts).toMatchObject([{
    tableHostId: "table-host:0:textbox:199:3:obj:0:textbox-shape:range:199:3",
    hostPath: "obj:0:textbox-shape:range:199:3",
    range: { pos: 199, len: 3 },
    cells: [{
      tableCellId: "table-host:0:textbox:199:3:obj:0:textbox-shape:range:199:3:cell:0",
      range: { pos: 200, len: 3 },
    }],
  }]);
});

test("exportGeometrySnapshotFromPages assigns shared textbox table boundary chars to the preceding host range", () => {
  const firstLine = makeLine(200, 201, 66, "A");
  firstLine.isTableLine = true;
  firstLine.tableHostId = "textbox:row:0";
  firstLine.rect.left = 50;
  firstLine.rect.width = 16;

  const secondLine = makeLine(202, 203, 78, "B");
  secondLine.isTableLine = true;
  secondLine.tableHostId = "textbox:row:1";
  secondLine.rect.left = 50;
  secondLine.rect.width = 16;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 80,
      height: 110,
    },
    lines: [],
    floatingShapes: [{
      x: 50,
      y: 60,
      width: 40,
      height: 36,
      range: { pos: 200, len: 4 },
      anchorRange: { pos: 104, len: 1 },
      wrapMode: 0,
      zOrder: 2,
      behindText: false,
      textLines: [firstLine, secondLine],
      tableHosts: [{
        id: "textbox:row:0",
        rowIndex: 0,
        range: { begin: 200, end: 201 },
        rect: { left: 50, top: 66, width: 40, height: 10 },
        cells: [{
          cellIndex: 0,
          rect: { left: 50, top: 66, width: 40, height: 10 },
          lines: [firstLine],
        }],
      }, {
        id: "textbox:row:1",
        rowIndex: 1,
        range: { begin: 201, end: 203 },
        rect: { left: 50, top: 78, width: 40, height: 10 },
        cells: [{
          cellIndex: 0,
          rect: { left: 50, top: 78, width: 40, height: 10 },
          lines: [secondLine],
        }],
      }],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-textbox-table-shared-boundary-range",
    documentText: "\r".padStart(200, "X") + "A\rB\r",
  });

  expect(snapshot.pages[0]?.tableHosts).toMatchObject([{
    tableHostId: "table-host:0:textbox:199:2:obj:0:textbox-shape:range:199:4",
    range: { pos: 199, len: 2 },
    cells: [{
      tableCellId: "table-host:0:textbox:199:2:obj:0:textbox-shape:range:199:4:cell:0",
      range: { pos: 200, len: 1 },
    }],
  }, {
    tableHostId: "table-host:0:textbox:202:2:obj:0:textbox-shape:range:199:4",
    range: { pos: 202, len: 2 },
    cells: [{
      tableCellId: "table-host:0:textbox:202:2:obj:0:textbox-shape:range:199:4:cell:0",
      range: { pos: 202, len: 1 },
    }],
  }]);
});

test("exportGeometrySnapshotFromPages synthesizes a leading host boundary line for pure-table textboxes", () => {
  const first = makeLine(1, 2, 0.33, "");
  first.isTableLine = true;
  first.rect = { left: 0.33, top: 0.33, width: 26.56, height: 1.33 };
  first.baseline = 0.66;
  first.ascent = 1;
  first.descent = 0.33;
  first.glyphs = [];
  first.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 95.2,
    cellY: 269.75,
    cellW: 106.8,
    cellH: 326.77,
  };

  const second = makeLine(2, 4, 20.2, "申请");
  second.isTableLine = true;
  second.rect = { left: 0.33, top: 20.2, width: 26.56, height: 16.46 };
  second.baseline = 12.43;
  second.ascent = 13.3;
  second.descent = 4.9;
  second.glyphs[0]!.x = 6.28;
  second.glyphs[0]!.width = 14;
  second.glyphs[1]!.x = 20.28;
  second.glyphs[1]!.width = 14;
  second.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 95.2,
    cellY: 269.75,
    cellW: 106.8,
    cellH: 326.77,
  };

  const third = makeLine(4, 5, 340, "表");
  third.isTableLine = true;
  third.rect = { left: 400, top: 340, width: 30, height: 16.46 };
  third.baseline = 12.43;
  third.ascent = 13.3;
  third.descent = 4.9;
  third.glyphs[0]!.x = 0;
  third.glyphs[0]!.width = 14;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1100,
    contentRect: {
      left: 10,
      top: 12,
      width: 780,
      height: 1000,
    },
    lines: [],
    floatingShapes: [{
      x: 57.13,
      y: 269.75,
      width: 714.8,
      height: 813.27,
      range: { pos: 1, len: 4 },
      anchorRange: { pos: 10, len: 1 },
      wrapMode: 3,
      zOrder: 1,
      behindText: false,
      textLines: [first, second, third],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-textbox-leading-boundary",
    documentText: "\r\r申请\u0007表",
  });

  expect(snapshot.pages[0]?.lines.slice(0, 2)).toMatchObject([
    {
      source: "textbox",
      range: { pos: 0, len: 1 },
      rect: { left: 57.13, top: 269.75, right: 771.93, bottom: 271.08 },
      baseline: 270.81,
      layoutType: "TextLine",
    },
    {
      source: "textbox",
      range: { pos: 1, len: 3 },
      layoutType: "TableLine",
    },
  ]);
});

test("exportGeometrySnapshotFromPages shifts single-line textbox TextLine ranges to include a leading paragraph mark", () => {
  const textboxLine = makeLine(200, 203, 60, "Box");

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [],
    floatingShapes: [{
      x: 30,
      y: 60,
      width: 40,
      height: 20,
      range: { pos: 200, len: 3 },
      anchorRange: { pos: 10, len: 1 },
      wrapMode: 3,
      zOrder: 1,
      behindText: false,
      textLines: [textboxLine],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-textbox-single-line-range",
    documentText: "\r".padStart(200, "X") + "Box",
  });

  expect(snapshot.pages[0]?.lines[0]?.range).toEqual({ pos: 199, len: 3 });
  expect(snapshot.pages[0]?.lines[0]?.lineId).toContain(":199:3:TextLine:");
});

test("exportGeometrySnapshotFromPages shifts textbox TableLine ranges to include the leading cell boundary", () => {
  const textboxLine = makeLine(200, 203, 60, "Box");
  textboxLine.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [],
    floatingShapes: [{
      x: 30,
      y: 60,
      width: 40,
      height: 20,
      range: { pos: 200, len: 3 },
      anchorRange: { pos: 10, len: 1 },
      wrapMode: 3,
      zOrder: 1,
      behindText: false,
      textLines: [textboxLine],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-textbox-table-line-range",
    documentText: "\r".padStart(200, "X") + "Box",
  });

  expect(snapshot.pages[0]?.lines[0]?.range).toEqual({ pos: 199, len: 3 });
  expect(snapshot.pages[0]?.lines[0]?.lineId).toContain(":199:3:TableLine:");
});

test("exportGeometrySnapshotFromPages shifts textbox continuation TableLine ranges to the preceding pure-text slot", () => {
  const firstLine = makeLine(200, 204, 60, "ABCD");
  firstLine.isTableLine = true;

  const secondLine = makeLine(204, 207, 72, "EFG");
  secondLine.isTableLine = true;
  secondLine.beforeSpace = 0;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [],
    floatingShapes: [{
      x: 30,
      y: 60,
      width: 40,
      height: 30,
      range: { pos: 200, len: 7 },
      anchorRange: { pos: 10, len: 1 },
      wrapMode: 3,
      zOrder: 1,
      behindText: false,
      textLines: [firstLine, secondLine],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-textbox-table-line-continuation-range",
    documentText: "\r".padStart(200, "X") + "ABCDEFG",
    layoutDocument: {
      getChpxAt: () => ({}),
      getChpxRunIndexAt: () => -1,
      getPapxAt: () => ({ paraId: 1 }),
      mapTextPositionToPureText: (pos) => pos,
    } as any,
  });

  expect(snapshot.pages[0]?.lines.map((line) => `${line.range.pos}:${line.range.len}`)).toEqual([
    "199:4",
    "203:3",
  ]);
  expect(snapshot.pages[0]?.lines[1]?.lineId).toContain(":203:3:TableLine:");
});

test("exportGeometrySnapshotFromPages preserves TableLine layout type without cell transforms", () => {
  const tableLine = makeLine(20, 24, 30, "Cell");
  tableLine.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [tableLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004",
  });

  expect(snapshot.pages[0]?.lines[0]?.layoutType).toBe("TableLine");
  expect(snapshot.pages[0]?.lines[0]?.lineId).toContain(":TableLine:");
});

test("exportGeometrySnapshotFromPages tightens non-empty TableLine rects to glyph bounds", () => {
  const tableLine = makeLine(20, 24, 30, "Cell");
  tableLine.isTableLine = true;
  tableLine.rect = { left: 100, top: 30, width: 80, height: 10 };
  tableLine.glyphs[0]!.x = 16;
  tableLine.glyphs[1]!.x = 24;
  tableLine.glyphs[2]!.x = 32;
  tableLine.glyphs[3]!.x = 40;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [tableLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-tableline-bounds",
  });

  expect(snapshot.pages[0]?.lines[0]?.rect).toEqual({
    left: 116,
    top: 30,
    right: 148,
    bottom: 40,
  });
});

test("exportGeometrySnapshotFromPages merges transpose-char table cell runs into one TableLine", () => {
  const first = makeLine(0, 3, 0.33, "抵押情");
  first.isTableLine = true;
  first.rect = { left: 7.87, top: 0.33, width: 54.2, height: 18.2 };
  first.baseline = 9.1;
  first.ascent = 13.3;
  first.descent = 4.9;
  first.glyphs.forEach((glyph, index) => {
    glyph.x = 6.1 + index * 14;
    glyph.width = 14;
  });
  first.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 94.13,
    cellY: 81.6,
    cellW: 127.8,
    cellH: 69.93,
  };

  const second = makeLine(3, 5, 18.53, "况");
  second.isTableLine = true;
  second.rect = { left: 7.87, top: 18.53, width: 54.2, height: 18.2 };
  second.baseline = 9.1;
  second.ascent = 13.3;
  second.descent = 4.9;
  second.glyphs[0]!.x = 20.1;
  second.glyphs[0]!.width = 14;
  second.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 94.13,
    cellY: 81.6,
    cellW: 127.8,
    cellH: 69.93,
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 240,
    contentRect: {
      left: 10,
      top: 12,
      width: 180,
      height: 200,
    },
    lines: [first, second],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-transpose-group",
  });

  expect(snapshot.pages[0]?.lines).toHaveLength(1);
  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    range: { pos: 0, len: 5 },
    layoutType: "TableLine",
    rect: {
      left: 124.87,
      top: 81.93,
      right: 180.87,
      bottom: 100.13,
    },
    baseline: 96.03,
  });
});

test("exportGeometrySnapshotFromPages remaps single transpose-char table cell lines into page-local geometry", () => {
  const line = makeLine(10, 13, 0.33, "附记");
  line.isTableLine = true;
  line.rect = { left: 14.47, top: 0.33, width: 34.47, height: 16.3 };
  line.baseline = 12.35;
  line.ascent = 13.3;
  line.descent = 4.9;
  line.glyphs[0]!.x = 3.23;
  line.glyphs[0]!.width = 14;
  line.glyphs[1]!.x = 17.23;
  line.glyphs[1]!.width = 14;
  line.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 94.13,
    cellY: 188.87,
    cellW: 127.8,
    cellH: 49.27,
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 260,
    contentRect: {
      left: 10,
      top: 12,
      width: 180,
      height: 220,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-transpose-single",
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    range: { pos: 10, len: 3 },
    rect: {
      left: 111.83,
      top: 203.34,
      right: 139.83,
      bottom: 219.64,
    },
    baseline: 215.54,
  });
});

test("exportGeometrySnapshotFromPages uses the local top for single transpose-char lines with before-space", () => {
  const line = makeLine(10, 13, 4.4, "附记");
  line.isTableLine = true;
  line.rect = { left: 14.47, top: 4.4, width: 34.47, height: 16.3 };
  line.baseline = 12.35;
  line.ascent = 13.3;
  line.descent = 4.9;
  line.beforeSpace = 4.07;
  line.glyphs[0]!.x = 3.23;
  line.glyphs[0]!.width = 14;
  line.glyphs[1]!.x = 17.23;
  line.glyphs[1]!.width = 14;
  line.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 94.13,
    cellY: 188.87,
    cellW: 127.8,
    cellH: 49.27,
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 260,
    contentRect: {
      left: 10,
      top: 12,
      width: 180,
      height: 220,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-transpose-single-before-space",
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    range: { pos: 10, len: 3 },
    rect: {
      left: 111.83,
      top: 193.27,
      right: 139.83,
      bottom: 209.57,
    },
    baseline: 205.47,
  });
});

test("exportGeometrySnapshotFromPages ignores leading empty transpose boundary lines when merging textbox geometry", () => {
  const boundary = makeLine(0, 1, 0.33, "");
  boundary.isTableLine = true;
  boundary.rect = { left: 0.33, top: 0.33, width: 26.56, height: 1.33 };
  boundary.baseline = 0.66;
  boundary.ascent = 1;
  boundary.descent = 0.33;
  boundary.glyphs = [];
  boundary.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 95.2,
    cellY: 269.75,
    cellW: 106.8,
    cellH: 326.77,
  };

  const first = makeLine(1, 2, 20.2, "申");
  first.isTableLine = true;
  first.rect = { left: 0.33, top: 20.2, width: 26.56, height: 16.46 };
  first.baseline = 12.43;
  first.ascent = 13.3;
  first.descent = 4.9;
  first.beforeSpace = 18.53;
  first.glyphs[0]!.x = 6.28;
  first.glyphs[0]!.width = 14;
  first.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 95.2,
    cellY: 269.75,
    cellW: 106.8,
    cellH: 326.77,
  };

  const second = makeLine(2, 4, 36.66, "况");
  second.isTableLine = true;
  second.rect = { left: 0.33, top: 36.66, width: 26.56, height: 16.46 };
  second.baseline = 12.43;
  second.ascent = 13.3;
  second.descent = 4.9;
  second.glyphs[0]!.x = 6.28;
  second.glyphs[0]!.width = 14;
  second.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 95.2,
    cellY: 269.75,
    cellW: 106.8,
    cellH: 326.77,
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1100,
    contentRect: {
      left: 10,
      top: 12,
      width: 780,
      height: 1000,
    },
    lines: [],
    floatingShapes: [{
      x: 57.13,
      y: 269.75,
      width: 714.8,
      height: 813.27,
      range: { pos: 0, len: 5 },
      anchorRange: { pos: 0, len: 1 },
      wrapMode: 0,
      zOrder: 0,
      behindText: false,
      textLines: [boundary, first, second],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-transpose-textbox-leading-empty-boundary",
    documentText: "\r申况\u0007",
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    source: "textbox",
    range: { pos: 0, len: 3 },
    rect: {
      left: 248.74,
      top: 289.95,
      right: 276.74,
      bottom: 306.41,
    },
    baseline: 302.31,
    layoutType: "TableLine",
  });
});

test("exportGeometrySnapshotFromPages trims trailing textbox boundaries from transpose groups and anchors to the preceding pure-text slot", () => {
  const first = makeLine(1, 4, 0.33, "ABC");
  first.isTableLine = true;
  first.rect = { left: 0.33, top: 0.33, width: 24, height: 16.3 };
  first.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 94.13,
    cellY: 188.87,
    cellW: 127.8,
    cellH: 49.27,
  };

  const second = makeLine(4, 7, 16.63, "DE");
  second.isTableLine = true;
  second.rect = { left: 0.33, top: 16.63, width: 16, height: 16.3 };
  second.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 94.13,
    cellY: 188.87,
    cellW: 127.8,
    cellH: 49.27,
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 260,
    contentRect: {
      left: 10,
      top: 12,
      width: 180,
      height: 220,
    },
    lines: [],
    floatingShapes: [{
      x: 50,
      y: 60,
      width: 40,
      height: 24,
      range: { pos: 0, len: 7 },
      anchorRange: { pos: 0, len: 1 },
      wrapMode: 0,
      zOrder: 0,
      behindText: false,
      textLines: [first, second],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-transpose-textbox-boundary-range",
    documentText: "\rABCDE\u0007",
    layoutDocument: {
      mapTextPositionToPureText(pos) {
        return pos > 0 ? pos + 1 : pos;
      },
    },
  });

  expect(snapshot.pages[0]?.lines).toHaveLength(1);
  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    source: "textbox",
    range: { pos: 1, len: 6 },
    layoutType: "TableLine",
  });
});

test("exportGeometrySnapshotFromPages remaps table line positions into WPS pure-text coordinates", () => {
  const tableLine = makeLine(27, 30, 30, "专业");
  tableLine.isTableLine = true;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [tableLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-pure-text",
    layoutDocument: {
      getChpxAt() {
        return {};
      },
      getChpxRunIndexAt() {
        return 0;
      },
      mapTextPositionToPureText(pos) {
        return pos > 26 ? pos + 1 : pos;
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    range: { pos: 28, len: 3 },
    layoutType: "TableLine",
  });
  expect(snapshot.pages[0]?.lines[0]?.lineId).toContain(":28:3:TableLine:");
});

test("exportGeometrySnapshotFromPages exports positioned tables as floating objects and skips their inner lines", () => {
  const floatingTableId = "table:0:0:12";
  const tableLine = makeLine(0, 4, 18, "Cell");
  tableLine.isTableLine = true;
  tableLine.floatingTableId = floatingTableId;
  const mainLine = makeLine(20, 24, 60, "Next");

  const floatingTable: LayoutFloatingTable = {
    tableId: floatingTableId,
    x: 14,
    y: 16,
    width: 80,
    height: 40,
    range: { pos: 0, len: 12 },
    anchorRange: { pos: 0, len: 1 },
    wrapMode: 0,
    zOrder: 0,
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [tableLine, mainLine],
    floatingTables: [floatingTable],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-floating-table",
  });

  expect(snapshot.pages[0]?.lines.map((line) => `${line.range.pos}:${line.range.len}`)).toEqual([
    "20:4",
  ]);
  expect(snapshot.pages[0]?.objects).toEqual([
    { objectId: "obj:0:floating-shape:range:0:12" },
  ]);
  expect(snapshot.objects[0]).toMatchObject({
    objectId: "obj:0:floating-shape:range:0:12",
    kind: "floating-shape",
    range: { pos: 0, len: 12 },
    anchorRange: { pos: 0, len: 1 },
    wrapMode: "0",
    rect: {
      left: 14,
      top: 16,
      right: 94,
      bottom: 56,
    },
  });
  expect(snapshot.pages[0]?.mainRange).toEqual({ pos: 0, len: 24 });
});

test("exportGeometrySnapshotFromPages derives synthetic host ranges for floating art anchored immediately before a line", () => {
  const topLine = makeLine(2, 9, 20, "TopLine");
  const middleLine = makeLine(11, 14, 40, "Mid");
  const bottomLine = makeLine(28, 29, 60, "B");

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 180,
      height: 110,
    },
    lines: [topLine, middleLine, bottomLine],
    floatingShapes: [
      {
        x: 80,
        y: 18,
        width: 40,
        height: 20,
        anchorRange: { pos: 14, len: 1 },
        zOrder: 0,
        behindText: false,
      },
      {
        x: 90,
        y: 22,
        width: 20,
        height: 20,
        anchorRange: { pos: 10, len: 1 },
        zOrder: 1,
        behindText: false,
      },
      {
        x: 0,
        y: 50,
        width: 100,
        height: 2,
        anchorRange: { pos: 10, len: 1 },
        zOrder: 2,
        behindText: false,
      },
    ],
    floatingImages: [
      {
        x: 40,
        y: 58,
        width: 20,
        height: 20,
        anchorRange: { pos: 27, len: 1 },
        wrapMode: 3,
        imageDataUrl: "data:image/png;base64,AA==",
        zOrder: 3,
        behindText: false,
      },
    ],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-003",
  });

  expect(snapshot.objects).toEqual([
    expect.objectContaining({ kind: "floating-image", range: { pos: 14, len: 15 }, anchorRange: { pos: 27, len: 1 } }),
    expect.objectContaining({ kind: "floating-shape", range: undefined, anchorRange: { pos: 14, len: 1 } }),
    expect.objectContaining({ kind: "floating-shape", range: { pos: 10, len: 4 }, anchorRange: { pos: 10, len: 1 } }),
    expect.objectContaining({ kind: "floating-shape", range: { pos: 10, len: 4 }, anchorRange: { pos: 10, len: 1 } }),
  ]);
});

test("exportGeometrySnapshotFromPages hashes raw document text for field-backed line identities", () => {
  const footerLine = makeLine(0, 28, 90, "1");

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [],
    footerLines: [footerLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-raw-digest",
    documentText: "\x03\x13PAGE   \\* MERGEFORMAT\x141\x15\x04\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.textDigest).toBe("a92e8b37");
  expect(snapshot.pages[0]?.lines[0]?.lineId).toContain(":a92e8b37");
});

test("exportGeometrySnapshotFromPages synthesizes a trailing host boundary line for pure-table textboxes", () => {
  const lineA = makeLine(200, 202, 140, "表格");
  lineA.isTableLine = true;
  lineA.rect = { left: 12, top: 140, width: 48, height: 16.46 };
  lineA.baseline = 12.43;
  lineA.ascent = 13.3;
  lineA.descent = 4.9;

  const lineB = makeLine(202, 203, 184, "尾");
  lineB.isTableLine = true;
  lineB.rect = { left: 12, top: 184, width: 24, height: 14.94 };
  lineB.baseline = 11.67;
  lineB.ascent = 11.67;
  lineB.descent = 3.27;

  const layoutDocument = {
    text: "X".repeat(199) + "\r表格尾\r\r",
    theme: undefined,
    themeFontLang: undefined,
    settings: {},
    getNormalStyle() {
      return undefined;
    },
    getStyleById() {
      return undefined;
    },
    getNumLevelAt() {
      return undefined;
    },
    getPapxAt() {
      return {
        textAlign: 2,
        lineSpacing: { rule: "auto", value: 240 },
      };
    },
    getChpxAt() {
      return {
        fontSizeNormal: 210,
        fontNameAscii: 1,
      };
    },
    getChpxRunIndexAt() {
      return 0;
    },
    getFontName() {
      return "Arial";
    },
    getFontMetricsByName() {
      return {
        ascent: 1854,
        descent: 434,
        emsize: 2048,
      };
    },
    isInHyperlinkResult() {
      return false;
    },
    mapTextPositionToPureText(pos: number) {
      return pos;
    },
  } as any;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 260,
    contentRect: {
      left: 10,
      top: 12,
      width: 200,
      height: 220,
    },
    lines: [],
    floatingShapes: [{
      x: 30,
      y: 60,
      width: 120,
      height: 180,
      range: { pos: 200, len: 5 },
      anchorRange: { pos: 10, len: 1 },
      wrapMode: 3,
      zOrder: 1,
      behindText: false,
      textLines: [lineA, lineB],
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-004-textbox-trailing-boundary",
    documentText: layoutDocument.text,
    layoutDocument,
  });

  const trailing = snapshot.pages[0]?.lines.at(-1);
  expect(trailing).toMatchObject({
    source: "textbox",
    range: { pos: 203, len: 1 },
    rect: { left: 30, top: 184, right: 150, bottom: 199.64 },
    baseline: 196.67,
    layoutType: "TextLine",
  });
});
