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

function makeGlyphsFromWidths(
  begin: number,
  chars: string[],
  widths: number[],
  fontFamily: string,
  sizePx: number,
): LayoutLine["glyphs"] {
  let x = 0;
  return chars.map((char, index) => {
    const glyph = {
      position: begin + index,
      char,
      x,
      width: widths[index] ?? 0,
      font: { family: fontFamily, sizePx, bold: false, italic: false },
      color: "#000000",
    };
    x += widths[index] ?? 0;
    return glyph;
  });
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

test("exportGeometrySnapshotFromPages preserves glyph-group font families", () => {
  const line = makeLine(10, 12, 30, "司法");
  line.glyphs = [
    {
      position: 10,
      char: "司",
      x: 0,
      width: 21.33,
      font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    },
    {
      position: 11,
      char: "法",
      x: 21.33,
      width: 21.33,
      font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    },
  ];
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 80, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-font-family",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    expect.objectContaining({
      text: "司法",
      fontFamily: "Arial Unicode MS",
    }),
  ]);
});

test("exportGeometrySnapshotFromPages reports WPS web concrete Song geometry family", () => {
  const line = makeLine(0, 3, 30, "正文");
  line.glyphs = makeGlyphsFromWidths(0, [..."正文"], [14, 14], "宋体", 14);

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 100, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-song-web-concrete-family",
    documentText: "正文\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]?.fontFamily).toBe("华文宋体");
});

test("exportGeometrySnapshotFromPages applies WPS Song table baseline band", () => {
  const line = makeLine(0, 2, 30, "正文");
  line.isTableLine = true;
  line.rect.top = 100;
  line.baseline = 14.71;
  line.glyphs = makeGlyphsFromWidths(0, [..."正文"], [12, 12], "宋体", 12);

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 100, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-song-table-baseline-band",
  });

  expect(snapshot.pages[0]?.lines[0]?.baseline).toBe(115.38);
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

test("exportGeometrySnapshotFromPages treats table cell boundary markers as non-visible text", () => {
  const markerLine = makeLine(20, 21, 40, "\x07");
  markerLine.isTableLine = true;
  markerLine.tableHostId = "table:20:21:row:0";
  const tableHost: LayoutTableRowHost = {
    id: "table:20:21:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 21 },
    rect: { left: 12, top: 40, width: 40, height: 10 },
    cells: [{
      cellIndex: 0,
      rect: { left: 12, top: 40, width: 40, height: 10 },
      lines: [markerLine],
    }],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 80, height: 110 },
    lines: [markerLine],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-empty-cell-boundary-marker",
  });

  expect(snapshot.pages[0]?.tableHosts?.[0]?.cells[0]).toMatchObject({
    textDigest: undefined,
    hasVisibleText: false,
  });
});

test("exportGeometrySnapshotFromPages keeps main-flow table host ranges on the raw host endpoints", () => {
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
    sampleId: "sample-table-host-main-boundary",
    documentText: "0123456789甲乙\b",
  });

  expect(snapshot.pages[0]?.tableHosts).toMatchObject([{
    tableHostId: "table-host:0:main:10:2:root",
    range: { pos: 10, len: 2 },
  }]);
});

test("exportGeometrySnapshotFromPages measures centered structured table-line glyph x from the outer cell origin", () => {
  const centeredLine = makeLine(20, 25, 40, "标题");
  centeredLine.isTableLine = true;
  centeredLine.alignment = 1;
  centeredLine.rect.left = 107.73;
  centeredLine.rect.width = 595.8;
  centeredLine.glyphs.forEach((glyph, index) => {
    glyph.x = 247.57 + index * 20;
    glyph.width = 20;
  });

  const tableHost: LayoutTableRowHost = {
    id: "table:20:25:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 25 },
    rect: { left: 107.73, top: 40, width: 595.8, height: 20 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 107.73, top: 40, width: 595.8, height: 20 },
        clipRect: { left: 114.93, top: 40.67, width: 581.4, height: 18.66 },
        lines: [centeredLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1120,
    contentRect: { left: 120, top: 96, width: 553.73, height: 930 },
    lines: [],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-outer-origin",
    documentText: "01234567890123456789标题\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]?.x).toBeCloseTo(247.57, 2);
});

test("exportGeometrySnapshotFromPages keeps structured inset table labels on the cell-origin glyph band", () => {
  const insetLine = makeLine(20, 24, 40, "代理人:");
  insetLine.isTableLine = true;
  insetLine.tableHostId = "table:20:24:row:0";
  insetLine.rect.left = 130;
  insetLine.glyphs = makeGlyphsFromWidths(20, [..."代理人:"], [14.53, 14.53, 14.53, 4.54], "Test", 12);

  const tableHost: LayoutTableRowHost = {
    id: "table:20:24:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 24 },
    rect: { left: 100, top: 40, width: 120, height: 20 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 100, top: 40, width: 120, height: 20 },
        lines: [insetLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 140,
    contentRect: { left: 20, top: 12, width: 200, height: 110 },
    lines: [],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-inset-cell-origin",
    documentText: "01234567890123456789代理人:\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 22.8, dispOffsetX: 0, widthSum: 43.59, charCount: 3, text: "代理人", fontFamily: "Test" },
    { x: 66.39, dispOffsetX: 0, widthSum: 4.54, charCount: 1, text: ":", fontFamily: "Test" },
  ]);
});

test("exportGeometrySnapshotFromPages carries structured first-line indents from the outer cell origin", () => {
  const insetLine = makeLine(20, 24, 40, "代理人:");
  insetLine.isTableLine = true;
  insetLine.tableHostId = "table:20:24:row:0";
  insetLine.rect.left = 128;
  insetLine.glyphs = makeGlyphsFromWidths(20, [..."代理人:"], [14.53, 14.53, 14.53, 4.54], "Test", 12);

  const tableHost: LayoutTableRowHost = {
    id: "table:20:24:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 24 },
    rect: { left: 100, top: 40, width: 120, height: 20 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 100, top: 40, width: 120, height: 20 },
        lines: [insetLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 140,
    contentRect: { left: 20, top: 12, width: 200, height: 110 },
    lines: [],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-carried-first-indent-origin",
    documentText: "01234567890123456789代理人:\r",
    layoutDocument: {
      getPapxAt() {
        return { firstLineIndentAbs: 420 };
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 28, dispOffsetX: 0, widthSum: 43.59, charCount: 3, text: "代理人", fontFamily: "Test" },
    { x: 71.59, dispOffsetX: 0, widthSum: 4.54, charCount: 1, text: ":", fontFamily: "Test" },
  ]);
});

test("exportGeometrySnapshotFromPages does not double-apply structured table first-line indents", () => {
  const insetLine = makeLine(20, 24, 40, "代理人:");
  insetLine.isTableLine = true;
  insetLine.tableHostId = "table:20:24:row:0";
  insetLine.rect.left = 135.2;
  insetLine.glyphs = makeGlyphsFromWidths(20, [..."代理人:"], [14.53, 14.53, 14.53, 4.54], "Test", 12);

  const tableHost: LayoutTableRowHost = {
    id: "table:20:24:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 24 },
    rect: { left: 100, top: 40, width: 120, height: 20 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 100, top: 40, width: 120, height: 20 },
        lines: [insetLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 140,
    contentRect: { left: 20, top: 12, width: 200, height: 110 },
    lines: [],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-inset-first-indent-origin",
    documentText: "01234567890123456789代理人:\r",
    layoutDocument: {
      getPapxAt() {
        return { firstLineIndentAbs: 420 };
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 28, dispOffsetX: 0, widthSum: 43.59, charCount: 3, text: "代理人", fontFamily: "Test" },
    { x: 71.59, dispOffsetX: 0, widthSum: 4.54, charCount: 1, text: ":", fontFamily: "Test" },
  ]);
});

test("exportGeometrySnapshotFromPages does not double-apply structured table left indents", () => {
  const insetLine = makeLine(20, 24, 40, "代理人:");
  insetLine.isTableLine = true;
  insetLine.tableHostId = "table:20:24:row:0";
  insetLine.rect.left = 142.87;
  insetLine.glyphs = makeGlyphsFromWidths(20, [..."代理人:"], [14.53, 14.53, 14.53, 4.54], "Test", 12);

  const tableHost: LayoutTableRowHost = {
    id: "table:20:24:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 24 },
    rect: { left: 100, top: 40, width: 120, height: 20 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 100, top: 40, width: 120, height: 20 },
        lines: [insetLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 140,
    contentRect: { left: 20, top: 12, width: 200, height: 110 },
    lines: [],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-inset-left-indent-origin",
    documentText: "01234567890123456789代理人:\r",
    layoutDocument: {
      getPapxAt() {
        return { leftIndentAbs: 535 };
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 35.67, dispOffsetX: 0, widthSum: 43.59, charCount: 3, text: "代理人", fontFamily: "Test" },
    { x: 79.26, dispOffsetX: 0, widthSum: 4.54, charCount: 1, text: ":", fontFamily: "Test" },
  ]);
});

test("exportGeometrySnapshotFromPages removes positive spacing from small table ASCII parens", () => {
  const labelLine = makeLine(20, 27, 40, "姓名(名称)");
  labelLine.isTableLine = true;
  labelLine.tableHostId = "table:20:26:row:0";
  labelLine.rect.left = 100;
  labelLine.glyphs = makeGlyphsFromWidths(
    20,
    [..."姓名(名称)"],
    [14.8, 14.8, 5.1, 14.8, 14.8, 5.1],
    "汉仪仿宋KW",
    14,
  );

  const tableHost: LayoutTableRowHost = {
    id: "table:20:26:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 27 },
    rect: { left: 100, top: 40, width: 120, height: 20 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 100, top: 40, width: 120, height: 20 },
        lines: [labelLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 140,
    contentRect: { left: 20, top: 12, width: 200, height: 110 },
    lines: [],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-ascii-paren-spacing",
    documentText: "01234567890123456789姓名(名称)\r",
    layoutDocument: {
      getChpxAt() {
        return { spacing: 6 };
      },
      getChpxRunIndexAt() {
        return 1;
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 29.6, charCount: 2, text: "姓名", fontFamily: "汉仪仿宋KW" },
    { x: 29.6, dispOffsetX: 0, widthSum: 4.7, charCount: 1, text: "(", fontFamily: "汉仪仿宋KW" },
    { x: 34.3, dispOffsetX: 0, widthSum: 29.6, charCount: 2, text: "名称", fontFamily: "汉仪仿宋KW" },
    { x: 63.9, dispOffsetX: 0, widthSum: 4.7, charCount: 1, text: ")", fontFamily: "汉仪仿宋KW" },
    { x: 68.6, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages keeps textbox table labels on the cell-origin glyph band", () => {
  const insetLine = makeLine(20, 24, 40, "证件号");
  insetLine.isTableLine = true;
  insetLine.rect.left = 130;
  insetLine.glyphs = makeGlyphsFromWidths(20, [..."证件号"], [13.73, 13.73, 13.73], "Test", 12);

  const tableHost: LayoutTableRowHost = {
    id: "table:20:24:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 24 },
    rect: { left: 100, top: 40, width: 120, height: 20 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 100, top: 40, width: 120, height: 20 },
        lines: [insetLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 140,
    contentRect: { left: 20, top: 12, width: 200, height: 110 },
    lines: [],
    floatingShapes: [
      {
        x: 90,
        y: 30,
        width: 150,
        height: 50,
        range: { pos: 20, len: 4 },
        anchorRange: { pos: 1, len: 1 },
        wrapMode: 3,
        textLines: [insetLine],
        tableHosts: [tableHost],
      },
    ],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-textbox-table-line-inset-cell-origin",
    documentText: "01234567890123456789证件号\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 22.8, dispOffsetX: 0, widthSum: 41.19, charCount: 3, text: "证件号", fontFamily: "Test" },
    { x: 63.99, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages ignores duplicated first-line indent for structured spaced date placeholders", () => {
  const dateText = "年       月     日 ";
  const dateLine = makeLine(20, 37, 40, dateText);
  dateLine.isTableLine = true;
  dateLine.tableHostId = "table:20:37:row:0";
  dateLine.rect.left = 290;
  dateLine.alignment = 3;
  dateLine.glyphs = makeGlyphsFromWidths(
    20,
    [...dateText],
    [12.67, 5.67, 5.67, 5.67, 5.67, 5.67, 5.67, 5.67, 12.67, 7.27, 7.27, 7.27, 7.27, 7.27, 12.67, 7],
    "Test",
    12,
  );

  const tableHost: LayoutTableRowHost = {
    id: "table:20:37:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 37 },
    rect: { left: 100, top: 40, width: 380, height: 20 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 100, top: 40, width: 380, height: 20 },
        lines: [dateLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 360,
    pageHeight: 140,
    contentRect: { left: 20, top: 12, width: 320, height: 110 },
    lines: [],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-inset-date-origin",
    documentText: `01234567890123456789${dateText}`,
    layoutDocument: {
      getPapxAt() {
        return { firstLineIndentAbs: 2850, leftIndent: -108, alignMode: 3 };
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 190, dispOffsetX: 0, widthSum: 12.67, charCount: 1, text: "年", fontFamily: "Test" },
    { x: 202.67, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 208.34, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 214.01, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 219.68, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 225.35, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 231.02, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 236.69, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 242.36, dispOffsetX: 0, widthSum: 12.67, charCount: 1, text: "月", fontFamily: "Test" },
    { x: 255.03, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 262.3, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 269.57, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 276.84, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 284.11, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "Test" },
    { x: 291.38, dispOffsetX: 0, widthSum: 12.67, charCount: 1, text: "日", fontFamily: "Test" },
    { x: 304.05, dispOffsetX: 0, widthSum: 7, charCount: 1, text: " ", fontFamily: "Test" },
  ]);
});

test("exportGeometrySnapshotFromPages carries plain table prose groups from the outer cell border band", () => {
  const proseText = "申请表与合同内容的一致性负责";
  const proseLine = makeLine(20, 33, 40, proseText);
  proseLine.isTableLine = true;
  proseLine.tableHostId = "table:20:33:row:0";
  proseLine.rect.left = 101.07;
  proseLine.glyphs = makeGlyphsFromWidths(
    20,
    [...proseText],
    Array.from({ length: proseText.length }, () => 13.33),
    "汉仪仿宋KW",
    14,
  );

  const tableHost: LayoutTableRowHost = {
    id: "table:20:33:row:0",
    rowIndex: 0,
    range: { begin: 20, end: 33 },
    rect: { left: 100, top: 40, width: 260, height: 60 },
    cells: [
      {
        cellIndex: 0,
        rect: { left: 100, top: 40, width: 260, height: 60 },
        lines: [proseLine],
      },
    ],
  };
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 360,
    pageHeight: 180,
    contentRect: { left: 20, top: 12, width: 320, height: 140 },
    lines: [],
    tableHosts: [tableHost],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-line-outer-border-carry",
    documentText: `01234567890123456789${proseText}`,
    layoutDocument: {
      getPapxAt() {
        return {
          alignMode: 3,
          lineSpacing: { rule: "auto", value: 261 },
          tableRow: {
            trPr: { height: { val: 2001, hRule: "atLeast" } },
            tcPr: { rawVerticalAlign: "top" },
          },
        };
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]?.x).toBeCloseTo(0.73, 2);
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

test("exportGeometrySnapshotFromPages exports WPS table-border bridge segments from SVG path fragments", () => {
  const line = makeLine(10, 11, 40, "甲");
  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 80, height: 110 },
    lines: [line],
    tableBorders: [
      '<path fill="none" stroke="#000000" paint-order="fill stroke markers" d=" M 124.5 250 L 276 250" stroke-dasharray=""></path>',
      '<path fill="none" stroke="#000000" paint-order="fill stroke markers" d=" M 276 250 L 282 250" stroke-dasharray=""></path>',
      '<path fill="none" stroke="#000000" paint-order="fill stroke markers" d=" M 282 250 L 370 250" stroke-dasharray=""></path>',
      '<path fill="none" stroke="#000000" paint-order="fill stroke markers" d=" M 282 250 L 282 292" stroke-dasharray=""></path>',
    ],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-table-border-path-segments",
  });

  expect(snapshot.pages[0]?.tableBorderSegments).toEqual([
    { axis: "horizontal", start: 124.5, end: 276, cross: 250 },
    { axis: "horizontal", start: 276, end: 282, cross: 250 },
    { axis: "horizontal", start: 282, end: 370, cross: 250 },
    { axis: "vertical", start: 250, end: 292, cross: 282 },
  ]);
});

test("exportGeometrySnapshotFromPages exports underline space rule segments from main lines", () => {
  const line = makeLine(10, 16, 40, "      ");
  line.glyphs.forEach((glyph, index) => {
    if (index >= 2 && index <= 4) {
      glyph.underline = true;
      glyph.underlineType = 1;
    }
  });

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 100,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 80, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-rule-segments",
    documentText: "0123456789      \r",
  });

  expect(snapshot.pages[0]?.ruleSegments).toEqual([
    { axis: "horizontal", start: 28, end: 52, cross: 49 },
  ]);
});

test("exportGeometrySnapshotFromPages injects a leading boundary control group for centered decorative main CJK banners", () => {
  const line = makeLine(11, 14, 20, "材小料");
  line.rect = { left: 48, top: 20, width: 697.73, height: 124.8 };
  line.alignment = 1;
  line.glyphs.forEach((glyph, index) => {
    glyph.x = 204.87 + index * 96;
    glyph.width = 96;
    glyph.font = { family: "汉仪仿宋KW", sizePx: 96, bold: true, italic: false };
  });

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1120,
    contentRect: { left: 48, top: 12, width: 697.73, height: 1000 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "decorative-leading-boundary",
    documentText: "0123456789\b材小料\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 204.87, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\b" },
    { x: 204.87, dispOffsetX: 0, widthSum: 288, charCount: 3, text: "材小料" },
  ]);
});

test("exportGeometrySnapshotFromPages rebuilds centered decorative digit banner groups with WPS spacing carry", () => {
  const line = makeLine(14, 26, 20, "13246846800");
  line.rect = { left: 48, top: 20, width: 697.73, height: 124.8 };
  line.alignment = 1;
  const widths = [
    57.3226666667,
    57.7066666667,
    57.7066666667,
    58.6666666667,
    56.3626666667,
    55.9786666667,
    58.6666666667,
    56.3626666667,
    55.9786666667,
    52.416,
    52.416,
  ];
  let cursorX = 39.0746666667;
  line.glyphs = "13246846800".split("").map((char, index) => {
    const width = widths[index]!;
    const glyph = {
      position: 14 + index,
      char,
      x: cursorX,
      width,
      font: { family: "汉仪仿宋KW", sizePx: 96, bold: true, italic: false },
      color: "#000000",
    };
    cursorX += width;
    return glyph;
  });

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1120,
    contentRect: { left: 48, top: 12, width: 697.73, height: 1000 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "decorative-digit-banner",
    documentText: "13246846800\r",
    layoutDocument: {
      getChpxAt(pos: number) {
        return { spacing: pos <= 22 ? 80 : 0 };
      },
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 58.81, dispOffsetX: 0, widthSum: 475.29, charCount: 9, text: "132468468" },
    { x: 534.09, dispOffsetX: 0, widthSum: 52.42, charCount: 1, text: "0" },
    { x: 586.51, dispOffsetX: 0, widthSum: 52.42, charCount: 1, text: "0" },
    { x: 638.92, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages normalizes decorative textbox badge glyph groups and baseline", () => {
  const textboxLine = makeLine(54, 66, 38.34, "C1XX实验室安全员 ");
  textboxLine.alignment = 3;
  textboxLine.rect = { left: 149.53, top: 38.34, width: 404.13, height: 83.2 };
  textboxLine.baseline = 55.04;
  textboxLine.ascent = 47.41;
  textboxLine.descent = 20.53;
  const glyphSpecs = [
    ["C", 0, 27.1787, "PingFang SC", 37.3333],
    ["1", 27.1787, 14.9707, "PingFang SC", 37.3333],
    ["X", 42.1494, 23.7813, "PingFang SC", 37.3333],
    ["X", 65.9307, 23.7813, "PingFang SC", 37.3333],
    ["实", 99.0453, 37.3333, "PingFang SC", 37.3333],
    ["验", 136.3786, 37.3333, "PingFang SC", 37.3333],
    ["室", 173.712, 37.3333, "PingFang SC", 37.3333],
    ["安", 211.0453, 37.3333, "PingFang SC", 37.3333],
    ["全", 248.3786, 37.3333, "PingFang SC", 37.3333],
    ["员", 285.712, 37.3333, "PingFang SC", 37.3333],
    [" ", 323.0453, 17.3333, "汉仪仿宋KW", 34.6667],
  ] as const;
  textboxLine.glyphs = glyphSpecs.map(([char, x, width, family, size], index) => ({
    position: 54 + index,
    char,
    x,
    width,
    font: { family, sizePx: size, bold: true, italic: false },
    color: "#000000",
  }));

  const floatingShape: LayoutFloatingShape = {
    x: 149.53,
    y: 38.34,
    width: 404.13,
    height: 83.2,
    range: { pos: 54, len: 12 },
    anchorRange: { pos: 0, len: 1 },
    wrapMode: 0,
    zOrder: 1,
    behindText: false,
    textBoxRect: {
      x: 149.53,
      y: 38.34,
      width: 404.13,
      height: 83.2,
    },
    textLines: [textboxLine],
  };

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1120,
    contentRect: { left: 48, top: 12, width: 697.73, height: 1000 },
    lines: [],
    floatingShapes: [floatingShape],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "decorative-textbox-badge",
    documentText: `${" ".repeat(54)}C1XX实验室安全员 \r`,
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    baseline: 95.39,
    glyphGroups: [
      { x: 0, widthSum: 27.32, text: "C" },
      { x: 27.32, widthSum: 15.12, text: "1" },
      { x: 42.44, widthSum: 57.19, text: "XX" },
      { x: 99.62, widthSum: 224.88, text: "实验室安全员" },
      { x: 324.5, widthSum: 17.4, text: " " },
      { x: 341.91, widthSum: 0, text: "\r" },
    ],
  });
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

test("exportGeometrySnapshotFromPages preserves centered cover-heading terminal paren pair widths", () => {
  const text = "标题（试行）\r";
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 100, top: 140, width: 207.07, height: 40 },
    baseline: 32,
    ascent: 28,
    descent: 8,
    glyphs: [
      { position: 0, char: "标", x: 0, width: 34.666666666666664, font: { family: "方正小标宋_GBK", sizePx: 34.666666666666664, bold: false, italic: false }, color: "#000000" },
      { position: 1, char: "题", x: 34.666666666666664, width: 34.666666666666664, font: { family: "方正小标宋_GBK", sizePx: 34.666666666666664, bold: false, italic: false }, color: "#000000" },
      { position: 2, char: "（", x: 69.33333333333333, width: 33.733333333333334, renderWidth: 34.666666666666664, lineTailWidth: 34.666666666666664, font: { family: "方正小标宋_GBK", sizePx: 34.666666666666664, bold: false, italic: false }, color: "#000000" },
      { position: 3, char: "试", x: 103.06666666666666, width: 34.666666666666664, font: { family: "方正小标宋_GBK", sizePx: 34.666666666666664, bold: false, italic: false }, color: "#000000" },
      { position: 4, char: "行", x: 137.73333333333332, width: 34.666666666666664, font: { family: "方正小标宋_GBK", sizePx: 34.666666666666664, bold: false, italic: false }, color: "#000000" },
      { position: 5, char: "）", x: 172.4, width: 34.666666666666664, lineTailWidth: 34.666666666666664, font: { family: "方正小标宋_GBK", sizePx: 34.666666666666664, bold: false, italic: false }, color: "#000000" },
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
    pageWidth: 500,
    pageHeight: 700,
    contentRect: { left: 90, top: 120, width: 300, height: 400 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-cover-heading-paren-pair",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 10, dispOffsetX: 0, widthSum: 69.33, charCount: 2, text: "标题", fontFamily: "方正小标宋_GBK" },
    { x: 79.33, dispOffsetX: 0, widthSum: 34.67, charCount: 1, text: "（", fontFamily: "方正小标宋_GBK" },
    { x: 114, dispOffsetX: 0, widthSum: 69.33, charCount: 2, text: "试行", fontFamily: "方正小标宋_GBK" },
    { x: 183.34, dispOffsetX: 0, widthSum: 34.67, charCount: 1, text: "）", fontFamily: "方正小标宋_GBK" },
    { x: 218.01, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r", fontFamily: undefined },
  ]);
});

test("exportGeometrySnapshotFromPages anchors quoted centered cover titles to their visible glyph band", () => {
  const text = "“十四五”发展规划纲要（标题）\r";
  const chars = [...text];
  const widths = [29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 29.33, 0];
  let x = 80.47;
  const glyphs = chars.map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: widths[index] ?? 0,
      font: { family: "方正小标宋简体", sizePx: 29.33, bold: false, italic: false },
      color: "#000000",
    };
    x += widths[index] ?? 0;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 1;
  line.glyphs = glyphs;
  line.rect.left = 98.27;
  line.rect.width = 600.93;
  line.rect.height = 42.67;
  line.baseline = 34.13;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 120,
    contentRect: { left: 98.27, top: 24, width: 600.93, height: 80 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-edu001-quoted-cover-title",
    documentText: text,
    layoutDocument: {
      getPapxAt: () => ({
        alignMode: 1,
        textAlign: 0,
        lineSpacing: { rule: "exact", value: 640 },
      }),
    },
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    rect: { left: 178.74, right: 618.69 },
  });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({ text: "“", x: 0 });
});

test("exportGeometrySnapshotFromPages normalizes centered bold small-song cover title width", () => {
  const text = "不动产抵押登记申请表\r";
  const chars = [...text.replace(/\r/g, "")];
  const glyphs = chars.map((char, index) => ({
    position: index,
    char,
    x: 154.9666666666667 + index * 25.6,
    width: 25.6,
    font: { family: "方正小标宋简体", sizePx: 23.333333333333332, bold: true, italic: false },
    color: "#000000",
  }));
  const line = makeLine(0, text.length, 87.27, text);
  line.alignment = 1;
  line.rect.left = 119.06666666666666;
  line.rect.width = 565.9333333333334;
  line.rect.height = 27.67916666666666;
  line.baseline = 22.24;
  line.glyphs = glyphs;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 794,
    pageHeight: 1123,
    contentRect: { left: 119.07, top: 80, width: 565.93, height: 900 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-small-song-cover-title",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 154.51, dispOffsetX: 0, widthSum: 256.91, charCount: 10, text: "不动产抵押登记申请表", fontFamily: "方正小标宋简体" },
    { x: 411.42, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r", fontFamily: undefined },
  ]);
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

test("exportGeometrySnapshotFromPages keeps non-table textbox object ranges on the raw text span", () => {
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
    range: { pos: 2, len: 3 },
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
    { x: 0, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "项目名", fontFamily: "Test" },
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
    { x: 0, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "项目名", fontFamily: "Test" },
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
    { x: 36, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "项目名", fontFamily: "Test" },
  ]);
});

test("exportGeometrySnapshotFromPages ignores tiny table-line left indents when exporting cell-relative glyph bands", () => {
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
    sampleId: "sample-table-line-tiny-left-indent-glyph-groups",
    layoutDocument: {
      getPapxAt() {
        return { leftIndentAbs: 11 };
      },
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 24, charCount: 3, text: "项目名", fontFamily: "Test" },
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

test("exportGeometrySnapshotFromPages widens interior Song enumeration commas before the next CJK group", () => {
  const line = makeLine(0, 8, 24, "甲乙丙、丁戊\r");
  line.isTableLine = true;
  line.glyphs = [
    { position: 0, char: "甲", x: 0, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "乙", x: 12, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "丙", x: 24, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "、", x: 36, width: 6, renderWidth: 12, lineTailWidth: 6, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 4, char: "丁", x: 42, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 5, char: "戊", x: 54, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 6, char: "\r", x: 66, width: 0, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 68;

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
    sampleId: "sample-interior-song-enum-comma",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 36, charCount: 3, text: "甲乙丙", fontFamily: "华文宋体" },
    { x: 36, dispOffsetX: 0, widthSum: 9.96, charCount: 1, text: "、", fontFamily: "华文宋体" },
    { x: 45.96, dispOffsetX: 0, widthSum: 24, charCount: 2, text: "丁戊", fontFamily: "华文宋体" },
    { x: 69.96, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r", fontFamily: "华文宋体" },
  ]);
});

test("exportGeometrySnapshotFromPages keeps trailing table punctuation on its advance width", () => {
  const line = makeLine(0, 3, 24, "甲乙、");
  line.isTableLine = true;
  line.glyphs = [
    { position: 0, char: "甲", x: 0, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "乙", x: 12, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "、", x: 24, width: 6, renderWidth: 12, lineTailWidth: 6, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 30;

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
    sampleId: "sample-trailing-song-enum-comma",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 24, charCount: 2, text: "甲乙", fontFamily: "华文宋体" },
    { x: 24, dispOffsetX: 0, widthSum: 6, charCount: 1, text: "、", fontFamily: "华文宋体" },
  ]);
});

test("exportGeometrySnapshotFromPages widens wrapped Song table terminal enum commas", () => {
  const line = makeLine(0, 6, 24, "甲乙，丙、");
  line.isTableLine = true;
  line.isParaLast = false;
  line.glyphs = [
    { position: 0, char: "甲", x: 0, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "乙", x: 12, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "，", x: 24, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "丙", x: 36, width: 12, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 4, char: "、", x: 48, width: 6, renderWidth: 12, lineTailWidth: 6, font: { family: "宋体", sizePx: 12, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 54;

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
    sampleId: "sample-wrapped-trailing-song-enum-comma",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 24, charCount: 2, text: "甲乙", fontFamily: "华文宋体" },
    { x: 24, dispOffsetX: 0, widthSum: 12, charCount: 1, text: "，", fontFamily: "华文宋体" },
    { x: 36, dispOffsetX: 0, widthSum: 12, charCount: 1, text: "丙", fontFamily: "华文宋体" },
    { x: 48, dispOffsetX: 0, widthSum: 12, charCount: 1, text: "、", fontFamily: "华文宋体" },
  ]);
});

test("exportGeometrySnapshotFromPages widens terminal Song table periods past clipped line bands", () => {
  const line = makeLine(0, 3, 24, "甲乙。");
  line.isTableLine = true;
  line.glyphs = [
    { position: 0, char: "甲", x: 0, width: 14, font: { family: "宋体", sizePx: 14, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "乙", x: 14, width: 14, font: { family: "宋体", sizePx: 14, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "。", x: 28, width: 11.77, renderWidth: 14, lineTailWidth: 11.77, font: { family: "宋体", sizePx: 14, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 39.77;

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
    sampleId: "sample-terminal-song-table-period",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 28, charCount: 2, text: "甲乙", fontFamily: "华文宋体" },
    { x: 28, dispOffsetX: 0, widthSum: 14, charCount: 1, text: "。", fontFamily: "华文宋体" },
  ]);
});

test("exportGeometrySnapshotFromPages keeps trailing non-table punctuation on its advance width", () => {
  const line = makeLine(0, 4, 24, "甲乙，\r");
  line.glyphs = [
    { position: 0, char: "甲", x: 0, width: 12, font: { family: "汉仪仿宋KW", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "乙", x: 12, width: 12, font: { family: "汉仪仿宋KW", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "，", x: 24, width: 6, renderWidth: 12, lineTailWidth: 6, font: { family: "汉仪仿宋KW", sizePx: 12, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "\r", x: 30, width: 0, font: { family: "Times New Roman", sizePx: 12, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 40;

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
    sampleId: "sample-trailing-non-table-punct",
    documentText: "甲乙，\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 24, charCount: 2, text: "甲乙" },
    { x: 24, dispOffsetX: 0, widthSum: 6, charCount: 1, text: "，" },
    { x: 30, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages uses nominal widths for pure justified FangSong body cjk groups", () => {
  const text = "执法监督机构，供各地区、";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "，") return 21.333333333333332;
    if (char === "、") return 10.666666666666666;
    return 21.333333333333332;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "汉仪仿宋KW", 21.333333333333332);

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 120, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-pure-fangsong-body-line",
    documentText: text,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[0]).toMatchObject({ text: "执法监督机构", widthSum: 128 });
  expect(glyphGroups?.[1]).toMatchObject({ text: "，", widthSum: 21.33 });
  expect(glyphGroups?.[2]).toMatchObject({ text: "供各地区", widthSum: 85.33 });
  expect(glyphGroups?.[3]).toMatchObject({ text: "、", widthSum: 21.2 });
});

test("exportGeometrySnapshotFromPages keeps pure justified FangSong terminal periods near full render width", () => {
  const text = "可以申请回避。";
  const chars = [...text];
  const widths = chars.map((char) => char === "。" ? 10.666666666666666 : 21.333333333333332);
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "汉仪仿宋KW", 21.333333333333332);

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 120, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-pure-fangsong-terminal-period",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.at(-1)).toMatchObject({
    text: "。",
    widthSum: 20.4,
  });
});

test("exportGeometrySnapshotFromPages uses font-size nominal widths for isolated pure FangSong body groups", () => {
  const text = "本，供、";
  const line = makeLine(0, text.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = makeGlyphsFromWidths(
    0,
    [...text],
    [21.72, 21.333333333333332, 21.72, 10.666666666666666],
    "汉仪仿宋KW",
    21.333333333333332,
  );

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 120, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-pure-fangsong-isolated-cjk",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 2, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "本", fontFamily: "汉仪仿宋KW" },
    { x: 23.33, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "，", fontFamily: "汉仪仿宋KW" },
    { x: 44.66, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "供", fontFamily: "汉仪仿宋KW" },
    { x: 65.99, dispOffsetX: 0, widthSum: 21.2, charCount: 1, text: "、", fontFamily: "汉仪仿宋KW" },
  ]);
});

test("exportGeometrySnapshotFromPages keeps lead-enumeration FangSong punctuation on the WPS full-width band", () => {
  const text = "一、客观全面。";
  const line = makeLine(0, text.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = makeGlyphsFromWidths(
    0,
    [...text],
    [21.75, 21.75, 21.333333333333332, 21.333333333333332, 21.333333333333332, 21.333333333333332, 10.666666666666666],
    "汉仪仿宋KW",
    21.333333333333332,
  );

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 120, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-pure-fangsong-lead-enum",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 2, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "一", fontFamily: "汉仪仿宋KW" },
    { x: 23.33, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "、", fontFamily: "汉仪仿宋KW" },
    { x: 44.66, dispOffsetX: 0, widthSum: 85.33, charCount: 4, text: "客观全面", fontFamily: "汉仪仿宋KW" },
    { x: 129.99, dispOffsetX: 0, widthSum: 21.2, charCount: 1, text: "。", fontFamily: "汉仪仿宋KW" },
  ]);
});

test("exportGeometrySnapshotFromPages widens paragraph-final pure FangSong terminal periods", () => {
  const text = "证件等违反规定实施行政检查的情形，有权拒绝接受检查。\r";
  const chars = [...text];
  const line = makeLine(0, text.length, 24, text);
  line.alignment = 3;
  line.isParaLast = true;
  line.rect.width = 600;
  line.glyphs = makeGlyphsFromWidths(
    0,
    chars.slice(0, -1),
    chars.slice(0, -1).map(() => 21.333333333333332),
    "汉仪仿宋KW",
    21.333333333333332,
  );

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 160, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-pure-fangsong-paragraph-period",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.at(-2)).toMatchObject({
    text: "。",
    widthSum: 20.4,
  });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.at(-1)).toMatchObject({
    text: "\r",
    x: 555.73,
  });
});

test("exportGeometrySnapshotFromPages keeps pure FangSong terminal enum commas on the full WPS band after earlier sentence periods", () => {
  const text = "简称。引用法规、";
  const line = makeLine(0, text.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = makeGlyphsFromWidths(
    0,
    [...text],
    [21.333333333333332, 21.333333333333332, 15.93, 21.333333333333332, 21.333333333333332, 21.333333333333332, 21.333333333333332, 10.666666666666666],
    "汉仪仿宋KW",
    21.333333333333332,
  );

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 180, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-pure-fangsong-terminal-enum-comma",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.at(-1)).toMatchObject({
    text: "、",
    widthSum: 21.2,
  });
});

test("exportGeometrySnapshotFromPages narrows dense justified FangSong body interior punctuation groups", () => {
  const text = "盖章。经受送达人同意，行政执法主体可以采用传真、电子邮件、";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "。") return 10.666666666666666;
    if (char === "，") return 10.666666666666666;
    if (char === "、") return 10.666666666666666;
    return 21.333333333333332;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "汉仪仿宋KW", 21.333333333333332);

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 200, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-dense-fangsong-punct-line",
    documentText: text,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  const punctGroups = glyphGroups?.filter((group) => ["。", "，", "、"].includes(group.text));
  expect(punctGroups).toMatchObject([
    { text: "。", widthSum: 17.73 },
    { text: "，", widthSum: 17.73 },
    { text: "、", widthSum: 17.73 },
    { text: "、", widthSum: 21.2 },
  ]);
});

test("exportGeometrySnapshotFromPages keeps dense justified FangSong trailing enum commas on the full WPS band", () => {
  const text = "盖章。经受送达人同意，行政执法主体可以采用传真、电子邮件、";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "。") return 10.666666666666666;
    if (char === "，") return 10.666666666666666;
    if (char === "、") return 10.666666666666666;
    return 21.333333333333332;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "汉仪仿宋KW", 21.333333333333332);

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 140,
    contentRect: { left: 10, top: 12, width: 200, height: 110 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-dense-fangsong-trailing-cjk",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.at(-2)).toMatchObject({
    text: "电子邮件",
    widthSum: 85.33,
  });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.at(-1)).toMatchObject({
    text: "、",
    widthSum: 21.2,
  });
});

test("exportGeometrySnapshotFromPages uses full render width for interior FangSong body punctuation groups", () => {
  const line = makeLine(0, 5, 24, "甲乙，丙\r");
  line.glyphs = [
    { position: 0, char: "甲", x: 0, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "乙", x: 21.333333333333332, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "，", x: 42.666666666666664, width: 11.98, renderWidth: 21.333333333333332, lineTailWidth: 10.666666666666666, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "丙", x: 54.64666666666666, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 4, char: "\r", x: 75.97999999999999, width: 0, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 120;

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
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-interior-fangsong-punct",
    documentText: "甲乙，丙\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 42.67, charCount: 2, text: "甲乙", fontFamily: "汉仪仿宋KW" },
    { x: 42.67, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "，", fontFamily: "汉仪仿宋KW" },
    { x: 64, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "丙", fontFamily: "汉仪仿宋KW" },
    { x: 85.33, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r", fontFamily: "Times New Roman" },
  ]);
});

test("exportGeometrySnapshotFromPages normalizes Kaiti instruction CJK groups and wrapped terminal commas", () => {
  const text = "1.同意或者驳回回避申请的决定，可以口头告知并作记录，";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const isDigit = /^[0-9]$/.test(char);
    const isDot = char === ".";
    const isFinalComma = char === "，" && index === chars.length - 1;
    const width = isDigit
      ? 10
      : isDot
        ? 5.56
        : isFinalComma
          ? 10
          : 20;
    const glyph = {
      position: index,
      char,
      x,
      width,
      renderWidth: isDigit ? 10 : isDot ? 5.89 : char === "，" ? 20.33 : 20.33,
      lineTailWidth: char === "，" ? 10 : width,
      font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = glyphs;
  line.rect.left = 120;
  line.rect.width = x;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-kaiti-instruction",
    documentText: `${text}\r`,
    layoutDocument: {
      getChpxRunIndexAt(pos: number) {
        if (pos < 2) return pos;
        if (pos < 4) return 2;
        if (pos < 6) return 3;
        if (pos < 10) return 4;
        if (pos < 13) return 5;
        if (pos < 15) return 6;
        if (pos === 15) return 7;
        if (pos < 20) return 8;
        if (pos < 22) return 9;
        if (pos < 26) return 10;
        return 11;
      },
    },
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[2]).toMatchObject({ x: 15.56, widthSum: 40, text: "同意" });
  expect(glyphGroups?.[7]).toMatchObject({ x: 275.56, widthSum: 20, text: "，" });
  expect(glyphGroups?.[11]).toMatchObject({ x: 495.56, widthSum: 18.17, text: "，" });
});

test("exportGeometrySnapshotFromPages narrows Kaiti inline-cue opening parens only when the cue closes directly into a comma", () => {
  const text = "1.检查（勘验），过程同步音像记录的相关音像资料应当一";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = /^[0-9]$/.test(char)
      ? 10
      : char === "."
        ? 5.56
        : 20;
    const glyph = {
      position: index,
      char,
      x,
      width,
      renderWidth: char === "." ? 5.56 : 20,
      lineTailWidth: ["）", "，"].includes(char) ? 10 : width,
      font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = glyphs;
  line.rect.left = 120;
  line.rect.width = x;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-kaiti-inline-cue",
    documentText: `${text}\r`,
    layoutDocument: {
      getChpxRunIndexAt(pos: number) {
        if (pos <= 1) return pos;
        if (pos <= 3) return 2;
        if (pos === 4) return 3;
        if (pos <= 6) return 4;
        if (pos === 7) return 5;
        if (pos === 8) return 6;
        if (pos <= 16) return 7;
        if (pos <= 24) return 8;
        return 9;
      },
    },
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[2]).toMatchObject({ x: 15.56, widthSum: 39.39, text: "检查" });
  expect(glyphGroups?.[3]).toMatchObject({ x: 54.95, widthSum: 19.39, text: "（" });
});

test("exportGeometrySnapshotFromPages narrows the Kaiti lead group before inline parens on enumerated instruction lines", () => {
  const text = "1.检查（勘验）过程同步音像记录的，相关音像资料应当一";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = /^[0-9]$/.test(char)
      ? 10
      : char === "."
        ? 5.56
        : 20;
    const glyph = {
      position: index,
      char,
      x,
      width,
      renderWidth: char === "." ? 5.56 : 20,
      lineTailWidth: ["）", "，"].includes(char) ? 10 : width,
      font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = glyphs;
  line.rect.left = 120;
  line.rect.width = x;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-kaiti-inline-cue-lead",
    documentText: `${text}\r`,
    layoutDocument: {
      getChpxRunIndexAt(pos: number) {
        if (pos <= 1) return pos;
        if (pos <= 3) return 2;
        if (pos === 4) return 3;
        if (pos <= 6) return 4;
        if (pos === 7) return 5;
        if (pos <= 16) return 6;
        if (pos === 17) return 7;
        if (pos <= 23) return 8;
        if (pos <= 25) return 9;
        return 10;
      },
    },
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[2]).toMatchObject({ x: 15.56, widthSum: 39.39, text: "检查" });
  expect(glyphGroups?.[3]).toMatchObject({ x: 54.95, widthSum: 20, text: "（" });
});

test("exportGeometrySnapshotFromPages narrows non-dense Kaiti instruction sentence punctuation to the refreshed WPS band", () => {
  const text = "1.凡检查必通知。实施行政检查前，应当出具行政检查通知";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = /^[0-9]$/.test(char)
      ? 10
      : char === "."
        ? 5.56
        : ["。", "，"].includes(char)
          ? 20
          : 20;
    const glyph = {
      position: index,
      char,
      x,
      width,
      renderWidth: char === "." ? 5.56 : 20,
      font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = glyphs;
  line.rect.left = 120;
  line.rect.width = x;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-kaiti-sentence-punct",
    documentText: `${text}\r`,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[3]).toMatchObject({ x: 135.56, widthSum: 19.09, text: "。" });
  expect(glyphGroups?.[5]).toMatchObject({ x: 294.65, widthSum: 19.09, text: "，" });
});

test("exportGeometrySnapshotFromPages narrows dense Kaiti instruction interior punctuation but keeps final commas full width", () => {
  const text = "2.检查结果能当场告知的，应当当场告知。不能当场告知的，";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = /^[0-9]$/.test(char)
      ? 10
      : char === "."
        ? 5.56
        : ["。", "，"].includes(char)
          ? 20
          : 20;
    const glyph = {
      position: index,
      char,
      x,
      width,
      renderWidth: char === "." ? 5.56 : 20,
      lineTailWidth: char === "，" ? 10 : width,
      font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = glyphs;
  line.rect.left = 120;
  line.rect.width = x;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-kaiti-dense-punct",
    documentText: `${text}\r`,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[3]).toMatchObject({ x: 215.56, widthSum: 14.09, text: "，" });
  expect(glyphGroups?.[5]).toMatchObject({ x: 349.65, widthSum: 14.09, text: "。" });
  expect(glyphGroups?.[7]).toMatchObject({ x: 503.74, widthSum: 20, text: "，" });
});

test("exportGeometrySnapshotFromPages narrows wrapped Kaiti continuation terminal periods", () => {
  const text = "样）。";
  const chars = [...text];
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaFirst = false;
  line.isParaLast = false;
  line.glyphs = [
    { position: 0, char: "样", x: 0, width: 20, font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "）", x: 20, width: 10.67, font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "。", x: 30.67, width: 20, font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "\r", x: 50.67, width: 0, font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 120;
  line.rect.width = 60;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 320,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 180, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-wrapped-kaiti-period",
    documentText: `${text}\r`,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[2]).toMatchObject({
    text: "。",
    x: 30.67,
    widthSum: 10,
  });
});

test("exportGeometrySnapshotFromPages rebases narrow split FangSong table labels to the cell origin", () => {
  const text = "检查事项";
  const line = makeLine(0, text.length, 24, text);
  line.isTableLine = true;
  line.glyphs = [
    { position: 0, char: "检", x: 3.3, width: 18.665, font: { family: "汉仪仿宋KW", sizePx: 18.665, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "查", x: 21.965, width: 18.665, font: { family: "汉仪仿宋KW", sizePx: 18.665, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "事", x: 40.63, width: 18.665, font: { family: "汉仪仿宋KW", sizePx: 18.665, bold: true, italic: false }, color: "#000000" },
    { position: 3, char: "项", x: 59.295, width: 18.665, font: { family: "汉仪仿宋KW", sizePx: 18.665, bold: true, italic: false }, color: "#000000" },
    { position: 4, char: "\r", x: 77.96, width: 0, font: { family: "Times New Roman", sizePx: 18.665, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 123.3;
  line.rect.width = 74.67;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 320,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 180, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-narrow-table-label",
    documentText: `${text}\r`,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toMatchObject([
    { text: "检查", x: 0, widthSum: 37.33 },
    { text: "事项", x: 37.33, widthSum: 37.33 },
    { text: "\r", x: 74.66, widthSum: 0 },
  ]);
});

test("exportGeometrySnapshotFromPages anchors gov-001 Kaiti instruction leads to the line rect origin", () => {
  const text = "2.检查事项根据实际情况填写。对检查事项有编码的，也可";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = /^[0-9]$/.test(char)
      ? 10
      : char === "."
        ? 5.56
        : ["。", "，"].includes(char)
          ? 20
          : 20;
    const glyph = {
      position: index,
      char,
      x,
      width,
      renderWidth: char === "." ? 5.56 : 20,
      font: { family: "汉仪楷体KW", sizePx: 20, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = glyphs;
  line.rect.left = 160;
  line.rect.width = x;
  line.firstLineIndentPx = 40;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-kaiti-lead-origin",
    documentText: `${text}\r`,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[0]).toMatchObject({ x: 0, widthSum: 10, text: "2" });
  expect(glyphGroups?.[2]).toMatchObject({ x: 15.56, widthSum: 240, text: "检查事项根据实际情况填写" });
});

test("exportGeometrySnapshotFromPages keeps template enumerated heading samples on the line rect origin", () => {
  const text = "（一）指导思想（二级标题）\r";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = char === "\r" ? 0 : 21.33;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.glyphs = glyphs;
  line.rect.left = 140.93;
  line.rect.width = 558.27;
  line.rect.height = 41.6;
  line.baseline = 30;
  line.firstLineIndentPx = 42.67;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 120,
    contentRect: { left: 98.27, top: 24, width: 600.93, height: 80 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-edu001-enumerated-heading-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt: () => ({
        firstLineIndentAbs: 640,
        lineSpacing: { rule: "atLeast", value: 560 },
      }),
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({ text: "（", x: 0 });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[3]).toMatchObject({ text: "指导思想", x: 63.99 });
});

test("exportGeometrySnapshotFromPages keeps first-level template heading samples on the line rect origin", () => {
  const text = "一、总体战略（一级标题）\r";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = char === "\r" ? 0 : 21.33;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "冬青黑体简体中文", sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.glyphs = glyphs;
  line.rect.left = 140.93;
  line.rect.width = 558.27;
  line.rect.height = 41.6;
  line.baseline = 30;
  line.firstLineIndentPx = 42.67;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 120,
    contentRect: { left: 98.27, top: 24, width: 600.93, height: 80 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-edu001-first-level-heading-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt: () => ({
        firstLineIndentAbs: 640,
        lineSpacing: { rule: "atLeast", value: 560 },
      }),
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({ text: "一", x: 0 });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[2]).toMatchObject({ text: "总体战略", x: 42.66 });
});

test("exportGeometrySnapshotFromPages keeps real outline item headings on the page-content origin", () => {
  const text = "（1）坚持XXX高质量发展（四级标题）\r";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = char === "\r"
      ? 0
      : char === "1"
        ? 10.67
        : char === "X"
          ? 15.41
          : 21.33;
    const family = /[1X]/.test(char) ? "Times New Roman" : "汉仪仿宋KW";
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family, sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.glyphs = glyphs;
  line.rect.left = 140.93;
  line.rect.width = 558.27;
  line.rect.height = 41.6;
  line.baseline = 30;
  line.firstLineIndentPx = 42.67;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 120,
    contentRect: { left: 98.27, top: 24, width: 600.93, height: 80 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-edu001-outline-item-heading-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt: () => ({
        firstLineIndentAbs: 640,
        lineSpacing: { rule: "atLeast", value: 560 },
      }),
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({ text: "（", x: 42.66 });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[3]).toMatchObject({ text: "坚持", x: 95.99 });
});

test("exportGeometrySnapshotFromPages keeps short lead-band headings on the page-content origin", () => {
  const text = "（二）基本原则 \r";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = char === "\r" ? 0 : char === " " ? 10.67 : 21.33;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.glyphs = glyphs;
  line.rect.left = 140.93;
  line.rect.width = 160.01;
  line.rect.height = 41.6;
  line.baseline = 30;
  line.firstLineIndentPx = 42.67;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 120,
    contentRect: { left: 98.27, top: 24, width: 600.93, height: 80 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-edu001-short-lead-band-heading",
    documentText: text,
    layoutDocument: {
      getPapxAt: () => ({
        firstLineIndentAbs: 640,
        lineSpacing: { rule: "atLeast", value: 560 },
      }),
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({ text: "（", x: 42.66 });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[3]).toMatchObject({ text: "基本原则", x: 106.65 });
});

test("exportGeometrySnapshotFromPages keeps punctuated FangSong body leads on the line rect origin", () => {
  const text = "坚持新发展理念，科学分析学院发展面临的新形势，准确把";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = 21.33;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = glyphs;
  line.rect.left = 140.93;
  line.rect.width = 558.27;
  line.rect.height = 41.6;
  line.baseline = 30;
  line.firstLineIndentPx = 42.67;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 120,
    contentRect: { left: 98.27, top: 24, width: 600.93, height: 80 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-edu001-punctuated-fangsong-lead-origin",
    documentText: `${text}\r`,
    layoutDocument: {
      getPapxAt: () => ({
        firstLineIndentAbs: 640,
        lineSpacing: { rule: "atLeast", value: 560 },
      }),
    },
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({ text: "坚持新发展理念", x: 0 });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[1]).toMatchObject({ text: "，" });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[1]?.x).toBeCloseTo(149.31, 2);
});

test("exportGeometrySnapshotFromPages anchors gov-001 FangSong lead notices to the line rect origin", () => {
  const text = "行政执法人员：现依法就（被检查人、具体事由）进行";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = char === "：" || char === "、" || char === "）"
      ? 21.1
      : 21.33;
    const glyph = {
      position: index,
      char,
      x,
      width,
      renderWidth: width,
      font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 0;
  line.isParaLast = false;
  line.glyphs = glyphs;
  line.rect.left = 162.67;
  line.rect.width = x;
  line.firstLineIndentPx = 42.67;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-fangsong-lead-origin",
    documentText: `${text}\r`,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[0]).toMatchObject({ x: 0, text: "行政执法人员" });
  expect(glyphGroups?.[0]?.widthSum).toBeCloseTo(127.98, 2);
  expect(glyphGroups?.[1]).toMatchObject({ text: "：" });
  expect(glyphGroups?.[1]?.x).toBeCloseTo(127.98, 2);
  expect(glyphGroups?.[1]?.widthSum).toBeCloseTo(21.1, 2);
});

test("exportGeometrySnapshotFromPages anchors short exact label lines to their visible glyph band", () => {
  const text = "页边距设置：\r";
  const chars = [...text];
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const width = char === "\r" ? 0 : 21.33;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.glyphs = glyphs;
  line.rect.left = 126.27;
  line.rect.width = 572.93;
  line.rect.height = 42.67;
  line.baseline = 30;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 120,
    contentRect: { left: 98.27, top: 24, width: 600.93, height: 80 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-edu001-short-exact-label",
    documentText: text,
    layoutDocument: {
      getPapxAt: () => ({
        lineSpacing: { rule: "exact", value: 640 },
      }),
    },
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    rect: { left: 126.27, right: 254.25 },
  });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({ text: "页边距设置", x: 0 });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[1]).toMatchObject({ text: "：", x: 106.65 });
});

test("exportGeometrySnapshotFromPages narrows standalone body multiplication signs to WPS western advances", () => {
  const line = makeLine(0, 6, 24, "于20××年\r");
  line.glyphs = [
    { position: 0, char: "于", x: 0, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "2", x: 21.333333333333332, width: 10.45, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "0", x: 31.78333333333333, width: 11.65, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "×", x: 43.43333333333333, width: 13.65, font: { family: "汉仪楷体KW", sizePx: 21.333333333333332, bold: true, italic: false }, color: "#000000" },
    { position: 4, char: "×", x: 57.08333333333333, width: 13.65, font: { family: "汉仪楷体KW", sizePx: 21.333333333333332, bold: true, italic: false }, color: "#000000" },
    { position: 5, char: "年", x: 70.73333333333333, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 6, char: "\r", x: 92.06666666666666, width: 0, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 160;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 200,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-body-multiplication-sign",
    documentText: "于20××年\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "于" },
    { x: 21.33, dispOffsetX: 0, widthSum: 21.33, charCount: 2, text: "20" },
    { x: 42.66, dispOffsetX: 0, widthSum: 12.16, charCount: 1, text: "×" },
    { x: 54.82, dispOffsetX: 0, widthSum: 12.16, charCount: 1, text: "×" },
    { x: 66.98, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "年" },
    { x: 88.32, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages narrows standalone body digit groups before western multiplication placeholders", () => {
  const line = makeLine(0, 6, 24, "于20×年\r");
  line.glyphs = [
    { position: 0, char: "于", x: 0, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "2", x: 21.333333333333332, width: 10.45, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "0", x: 31.78333333333333, width: 11.65, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "×", x: 43.43333333333333, width: 13.65, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 4, char: "年", x: 57.08333333333333, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 5, char: "\r", x: 78.41666666666666, width: 0, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 160;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 200,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-body-digit-placeholder",
    documentText: "于20×年\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "于" },
    { x: 21.33, dispOffsetX: 0, widthSum: 21.33, charCount: 2, text: "20" },
    { x: 42.66, dispOffsetX: 0, widthSum: 12.03, charCount: 1, text: "×" },
    { x: 54.69, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "年" },
    { x: 76.03, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages redistributes placeholder slack across non-last justified FangSong body groups", () => {
  const line = makeLine(0, 4, 24, "甲×乙\r");
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = [
    { position: 0, char: "甲", x: 0, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "×", x: 21.333333333333332, width: 13.653333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "乙", x: 34.986666666666665, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "\r", x: 56.31999999999999, width: 0, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 56.31999999999999;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 200,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-body-justify-slack-redistribution",
    documentText: "甲×乙\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 22.15, charCount: 1, text: "甲" },
    { x: 22.15, dispOffsetX: 0, widthSum: 12.03, charCount: 1, text: "×" },
    { x: 34.17, dispOffsetX: 0, widthSum: 22.14, charCount: 1, text: "乙" },
    { x: 56.32, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages narrows alias-label FangSong form punctuation", () => {
  const text = "检查（勘验）时间： 年 月 日（ 时 分）至  年 月 日（ 时 \r";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "\r") return 0;
    if (char === " " || char === "（" || char === "：") return 10.666666666666666;
    return 21.333333333333332;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "汉仪仿宋KW", 21.333333333333332);
  line.rect.left = 120;
  line.rect.width = 564.4;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 560, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-form-punct",
    documentText: text,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[0]).toMatchObject({ x: 0, widthSum: 42.67, text: "检查" });
  expect(glyphGroups?.[1]).toMatchObject({ x: 42.67, widthSum: 17.62, text: "（" });
  expect(glyphGroups?.[2]).toMatchObject({ x: 60.29, widthSum: 42.67, text: "勘验" });
  expect(glyphGroups?.[3]).toMatchObject({ x: 102.95, widthSum: 17.62, text: "）" });
  expect(glyphGroups?.[4]).toMatchObject({ x: 120.57, widthSum: 42.67, text: "时间" });
  expect(glyphGroups?.[5]).toMatchObject({ x: 163.24, widthSum: 17.62, text: "：" });
  expect(glyphGroups?.at(-1)).toMatchObject({
    x: 564.39,
    widthSum: 0,
    text: "\r",
  });
});

test("exportGeometrySnapshotFromPages redistributes justified FangSong time-placeholder slack across visible form groups", () => {
  const text = "时间：   年   月   日（  时   分）至   年   月   \r";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "\r") return 0;
    if (char === " ") return 10.666666666666666;
    return 21.333333333333332;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "汉仪仿宋KW", 21.333333333333332);
  line.rect.left = 162.67;
  line.rect.width = 532.4;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-time-placeholder",
    documentText: text,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[0]).toMatchObject({ x: 42.67, widthSum: 44.48, text: "时间" });
  expect(glyphGroups?.[1]).toMatchObject({ x: 87.15, widthSum: 22.24, text: "：" });
  expect(glyphGroups?.[5]).toMatchObject({ x: 144.13, widthSum: 22.24, text: "年" });
  expect(glyphGroups?.[13]).toMatchObject({ x: 258.09, widthSum: 22.24, text: "日" });
  expect(glyphGroups?.[22]).toMatchObject({ x: 404.95, widthSum: 22.24, text: "）" });
  expect(glyphGroups?.[23]).toMatchObject({ x: 427.19, widthSum: 22.24, text: "至" });
  expect(glyphGroups?.[31]).toMatchObject({ x: 541.15, widthSum: 21.6, text: "月" });
  expect(glyphGroups?.at(-1)).toMatchObject({
    x: 595.57,
    widthSum: 0,
    text: "\r",
  });
});

test("exportGeometrySnapshotFromPages rebases wide single-label placeholder groups and lowers their baseline", () => {
  const text = "编号：                            \r";
  const chars = [...text];
  const widths = chars.map((char, index) => {
    if (char === "\r") return 0;
    if (index < 3) return 21.333333333333332;
    return index < 12 ? 10.666666666666666 : 14.666666666666666;
  });
  let x = 42.666666666666664;
  const glyphs = chars.map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: widths[index] ?? 0,
      font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false },
      color: "#000000",
    };
    x += widths[index] ?? 0;
    return glyph;
  });
  const line = makeLine(0, chars.length, 96, text);
  line.glyphs = glyphs;
  line.rect.left = 162.67;
  line.rect.width = 511.06;
  line.rect.height = 41.6;
  line.baseline = 30;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-single-label-placeholder",
    documentText: text,
  });

  expect(snapshot.pages[0]?.lines[0]?.baseline).toBe(124.47);
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 42.67, charCount: 2, text: "编号" },
    { x: 42.67, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "：" },
    { x: 64, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 74.67, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 85.33, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 96, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 106.67, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 117.33, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 128, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 138.67, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 149.33, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
    { x: 160, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 174.67, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 189.33, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 204, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 218.67, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 233.33, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 248, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 262.67, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 277.33, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 292, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 306.67, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 321.33, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 336, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 350.67, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 365.33, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 380, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 394.67, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 409.33, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 424, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " " },
    { x: 438.67, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages keeps exact-600 single-label placeholder baselines on their layout band", () => {
  const text = "编号：         \r";
  const chars = [...text];
  const line = makeLine(0, chars.length, 96, text);
  line.glyphs = makeGlyphsFromWidths(
    0,
    chars,
    chars.map((char, index) => {
      if (char === "\r") return 0;
      if (index < 3) return 21.333333333333332;
      return 10.666666666666666;
    }),
    "汉仪仿宋KW",
    21.333333333333332,
  );
  line.rect.left = 120;
  line.rect.width = 553.7333333333333;
  line.rect.height = 40;
  line.baseline = 32;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-exact-single-label-placeholder",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          lineSpacing: {
            rule: "exact",
            value: 600,
          },
        };
      },
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.baseline).toBe(128);
});

test("exportGeometrySnapshotFromPages keeps indented single-label placeholder lines aligned with the preceding paragraph context", () => {
  const previousText = "前文\r";
  const currentText = "地点：                                               \r";
  const previousLine = makeLine(0, previousText.length, 24, previousText);
  previousLine.glyphs = makeGlyphsFromWidths(0, [...previousText], [21.333333333333332, 21.333333333333332, 0], "汉仪仿宋KW", 21.333333333333332)
    .map((glyph) => ({ ...glyph, x: glyph.x + 42.666666666666664 }));
  previousLine.rect.left = 162.67;
  previousLine.rect.width = 511.06;
  previousLine.baseline = 30;

  const chars = [...currentText];
  const widths = chars.map((char) => {
    if (char === "\r") return 0;
    if (char === " ") return 10.666666666666666;
    return 21.333333333333332;
  });
  const currentLine = makeLine(previousText.length, previousText.length + chars.length, 64, currentText);
  currentLine.glyphs = makeGlyphsFromWidths(previousText.length, chars, widths, "汉仪仿宋KW", 21.333333333333332)
    .map((glyph) => ({ ...glyph, x: glyph.x + 42.666666666666664 }));
  currentLine.rect.left = 162.67;
  currentLine.rect.width = 511.06;
  currentLine.baseline = 30;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 200,
    contentRect: { left: 120, top: 24, width: 600, height: 160 },
    lines: [previousLine, currentLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-single-label-indented-context",
    documentText: `${previousText}${currentText}`,
  });

  expect(snapshot.pages[0]?.lines[1]?.baseline).toBe(94);
  expect(snapshot.pages[0]?.lines[1]?.glyphGroups?.[0]).toMatchObject({
    x: 85.34,
    widthSum: 42.67,
    text: "地点",
  });
});

test("exportGeometrySnapshotFromPages keeps large-indented Song placeholder groups on the paragraph origin", () => {
  const text = "项目名称：                        \r";
  const chars = [...text];
  const widths = chars.map((char, index) => {
    if (char === "\r") return 0;
    if (index < 5) return 24;
    return 12;
  });
  const line = makeLine(0, chars.length, 96, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 24);
  line.rect.left = 177.47;
  line.rect.width = 510.8;
  line.rect.height = 41.6;
  line.firstLineIndentPx = 72;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 200,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 160 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-placeholder-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 1080,
          lineSpacing: { rule: "auto", value: 360 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 72,
    widthSum: 96,
    text: "项目名称",
  });
});

test("exportGeometrySnapshotFromPages keeps numbered 480tw Song first-line indents on the paragraph origin", () => {
  const text = "1. 采购人信息\r";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "\r") return 0;
    if (char === "1") return 7.5;
    if (char === ".") return 3.5;
    if (char === " ") return 8;
    return 16;
  });
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.rect.left = 137.47;
  line.rect.width = 550.8;
  line.rect.height = 24;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-480tw-indent-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 480,
          lineSpacing: { rule: "auto", value: 240 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 32,
    widthSum: 7.5,
    text: "1",
  });
});

test("exportGeometrySnapshotFromPages keeps plain Song contact labels on the line rect origin", () => {
  const text = "项目联系人（询问）：唐先生\r";
  const chars = [...text];
  const widths = chars.map((char) => char === "\r" ? 0 : 16);
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.rect.left = 137.47;
  line.rect.width = 550.8;
  line.rect.height = 24;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-480tw-contact-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 480,
          lineSpacing: { rule: "auto", value: 240 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 0,
    widthSum: 80,
    text: "项目联系人",
  });
});

test("exportGeometrySnapshotFromPages keeps ordinary 480tw Song body lines on the line rect origin", () => {
  const text = "招标文件中有标注▲号的，为必备服务内容或实质性响应条款，必须满足，如";
  const chars = [...text];
  const widths = chars.map((char) => char === "如" ? 16.02 : 16.21);
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.glyphs.forEach((glyph) => {
    glyph.font.bold = true;
    glyph.bold = true;
  });
  line.rect.left = 137.47;
  line.rect.width = 550.8;
  line.rect.height = 24;
  line.alignment = 3;
  line.isParaLast = false;
  line.firstLineIndentPx = 32;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-480tw-body-line-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 480,
          lineSpacing: { rule: "auto", value: 279 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[0]).toMatchObject({
    x: 0,
    text: "招标文件中有标注",
  });
  expect(glyphGroups?.at(-1)).toMatchObject({
    text: "如",
  });
  expect(glyphGroups?.at(-1)?.x).toBeCloseTo(534.93, 2);
});

test("exportGeometrySnapshotFromPages keeps Chinese Song section headings on the line rect origin", () => {
  const text = "一、项目基本情况\r";
  const chars = [...text];
  const widths = chars.map((char) => char === "\r" ? 0 : 16.02);
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.glyphs.forEach((glyph) => {
    if (glyph.char !== "\r") {
      glyph.font.bold = true;
      glyph.bold = true;
    }
  });
  line.rect.left = 137.47;
  line.rect.width = 550.8;
  line.rect.height = 31.2;
  line.alignment = 3;
  line.firstLineIndentPx = 32;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-chinese-heading-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 480,
          lineSpacing: { rule: "auto", value: 360 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 0,
    text: "一",
  });
});

test("exportGeometrySnapshotFromPages keeps embedded underline placeholders on the line rect origin", () => {
  const text = "本授权书声明：注册于___________（投标人住址）的___________（投标人名称）\r";
  const chars = [...text];
  const widths = chars.map((char) => char === "\r" ? 0 : char === "_" ? 8 : 16);
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.rect.left = 137.47;
  line.rect.width = 550.8;
  line.rect.height = 31.2;
  line.alignment = 3;
  line.isParaLast = false;
  line.firstLineIndentPx = 32;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-inline-underscore-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 480,
          lineSpacing: { rule: "auto", value: 360 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 0,
    text: "本授权书声明",
  });
});

test("exportGeometrySnapshotFromPages keeps bold dense numeric warnings on the line rect origin", () => {
  const text = "12.3▲发生下列情况之一的响应文件将拒收：\r";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "\r") return 0;
    if (/^\d$/.test(char)) return 7.5;
    if (char === ".") return 3.5;
    return 16;
  });
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.glyphs.forEach((glyph) => {
    if (glyph.char !== "\r") {
      glyph.font.bold = true;
      glyph.bold = true;
    }
  });
  line.rect.left = 137.47;
  line.rect.width = 550.8;
  line.rect.height = 31.2;
  line.alignment = 3;
  line.firstLineIndentPx = 32;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-bold-dense-number-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 480,
          lineSpacing: { rule: "auto", value: 360 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 0,
    text: "12",
  });
});

test("exportGeometrySnapshotFromPages keeps indented Song date placeholders on the paragraph origin", () => {
  const text = "日期：                                 \r";
  const chars = [...text];
  const widths = chars.map((char) => char === "\r" ? 0 : 16);
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.rect.left = 137.47;
  line.rect.width = 550.8;
  line.rect.height = 24;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-date-placeholder-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 480,
          lineSpacing: { rule: "auto", value: 240 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 32,
    widthSum: 32,
    text: "日期",
  });
  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[1]).toMatchObject({
    x: 64,
    widthSum: 16,
    text: "：",
  });
});

test("exportGeometrySnapshotFromPages carries large Song signature indents from the paragraph origin", () => {
  const text = "投标人全称（盖章）：\r";
  const chars = [...text];
  const widths = chars.map((char) => char === "\r" ? 0 : 16);
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.rect.left = 425.47;
  line.rect.width = 262.8;
  line.rect.height = 24;
  line.firstLineIndentPx = 320;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-large-signature-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 4800,
          lineSpacing: { rule: "auto", value: 360 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 320,
    widthSum: 80,
    text: "投标人全称",
  });
});

test("exportGeometrySnapshotFromPages carries large spaced-date indents from the paragraph origin", () => {
  const text = "日  期：        年      月      日\r";
  const chars = [...text];
  const widths = chars.map((char) => char === "\r" ? 0 : char === " " ? 12 : 24);
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 24);
  line.rect.left = 177.47;
  line.rect.width = 510.8;
  line.rect.height = 41.6;
  line.firstLineIndentPx = 72;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-large-spaced-date-origin",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          firstLineIndentAbs: 1080,
          lineSpacing: { rule: "auto", value: 360 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 72,
    widthSum: 24,
    text: "日",
  });
});

test("exportGeometrySnapshotFromPages advances Song groups after compressed closing punctuation", () => {
  const text = "系统提交）。\r";
  const chars = [...text];
  const widths = chars.map((char) => char === "\r" ? 0 : char === "）" ? 8 : 16);
  const line = makeLine(0, chars.length, 72, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "华文宋体", 16);
  line.glyphs[4]!.renderWidth = 16;
  line.rect.left = 137.47;
  line.rect.width = 180;
  line.rect.height = 24;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 180,
    contentRect: { left: 105.47, top: 24, width: 582.8, height: 130 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-bid002-song-compressed-closing-punct-advance",
    documentText: text,
    layoutDocument: {
      getPapxAt() {
        return {
          lineSpacing: { rule: "auto", value: 360 },
        };
      },
      getChpxRunIndexAt: () => 0,
    } as unknown as LayoutDocument,
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups?.slice(0, 4)).toMatchObject([
    { x: 32, widthSum: 64, text: "系统提交" },
    { x: 96, widthSum: 16, text: "）" },
    { x: 112, widthSum: 16, text: "。" },
    { x: 128, widthSum: 0, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages respects preserved chpx run boundaries for dual-label placeholder lines", () => {
  const text = "行政执法人员：        行政执法证号：                \r";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "\r") return 0;
    if (char === " ") return 10.666666666666666;
    return 21.333333333333332;
  });
  let x = 42.666666666666664;
  const glyphs = chars.map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: widths[index] ?? 0,
      font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false },
      color: "#000000",
    };
    x += widths[index] ?? 0;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.glyphs = glyphs;
  line.rect.left = 162.67;
  line.rect.width = 554.66;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };
  const secondLabelPos = text.indexOf("行政执法证号");
  const colonPos = secondLabelPos + "行政执法证号".length;

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-dual-label-preserved-runs",
    documentText: text,
    layoutDocument: {
      getChpxRunIndexAt(pos: number) {
        if (pos >= secondLabelPos && pos < secondLabelPos + 2) {
          return 1;
        }
        if (pos >= secondLabelPos + 2 && pos < colonPos) {
          return 2;
        }
        if (pos === colonPos) {
          return 3;
        }
        return 0;
      },
    } as any,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[0]).toMatchObject({ x: 85.34, widthSum: 128, text: "行政执法人员" });
  expect(glyphGroups?.[1]).toMatchObject({ x: 213.34, widthSum: 21.33, text: "：" });
  expect(glyphGroups?.[10]).toMatchObject({ x: 320, widthSum: 42.67, text: "行政" });
  expect(glyphGroups?.[11]).toMatchObject({ x: 362.67, widthSum: 85.33, text: "执法证号" });
  expect(glyphGroups?.[12]).toMatchObject({ x: 448, widthSum: 21.33, text: "：" });
  expect(glyphGroups?.at(-1)).toMatchObject({
    x: 640,
    widthSum: 0,
    text: "\r",
  });
});

test("exportGeometrySnapshotFromPages does not force-split dual-label placeholder lines without preserved run boundaries", () => {
  const text = "行政执法人员：             行政执法证号：               \r";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "\r") return 0;
    if (char === " ") return 10.666666666666666;
    return 21.333333333333332;
  });
  let x = 0;
  const glyphs = chars.map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: widths[index] ?? 0,
      font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false },
      color: "#000000",
    };
    x += widths[index] ?? 0;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.glyphs = glyphs;
  line.rect.left = 162.67;
  line.rect.width = 597.33;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-dual-label-unsplit",
    documentText: text,
    layoutDocument: {
      getChpxRunIndexAt(pos: number) {
        const secondLabelPos = text.indexOf("行政执法证号");
        const colonPos = secondLabelPos + "行政执法证号".length;
        if (pos >= secondLabelPos && pos < colonPos) {
          return 1;
        }
        if (pos === colonPos) {
          return 2;
        }
        return 0;
      },
    } as any,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.some((group) => group.text === "行政")).toBe(false);
  expect(glyphGroups?.some((group) => group.text === "执法证号")).toBe(false);
  expect(glyphGroups?.find((group) => group.text === "行政执法证号")).toMatchObject({
    x: 330.67,
    widthSum: 128,
    text: "行政执法证号",
  });
});

test("exportGeometrySnapshotFromPages narrows FangSong closing parens before following punctuation to their render width", () => {
  const text = "根据（法律依据名称），现\r";
  const chars = [...text];
  let x = 42.666666666666664;
  const glyphs = chars.map((char, index) => {
    const width = char === "\r" ? 0 : 21.333333333333332;
    const glyph = {
      position: index,
      char,
      x,
      width,
      renderWidth: char === "）" ? 11.04 : width,
      font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.alignment = 3;
  line.isParaLast = false;
  line.glyphs = glyphs as LayoutLine["glyphs"];
  line.rect.left = 162.67;
  line.rect.width = 320;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 120, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-fangsong-closing-paren",
    documentText: text,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.find((group) => group.text === "）")).toMatchObject({
    widthSum: 11.04,
    text: "）",
  });
  expect(glyphGroups?.find((group) => group.text === "，")).toMatchObject({
    x: 288.38,
    widthSum: 21.33,
    text: "，",
  });
});

test("exportGeometrySnapshotFromPages widens TOC leader page numbers to WPS advances", () => {
  const text = "五、现场检查（勘验）笔录…………………………………11\r";
  const chars = [...text];
  const widths = chars.map((char) => {
    if (char === "\r") return 0;
    if (/[0-9]/.test(char)) return 10.666666666666666;
    return 21.333333333333332;
  });
  const line = makeLine(0, chars.length, 24, text);
  line.glyphs = makeGlyphsFromWidths(0, chars, widths, "Arial Unicode MS", 21.333333333333332);
  line.rect.left = 98.27;
  line.rect.width = 557.06;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 160,
    contentRect: { left: 98.27, top: 24, width: 600, height: 120 },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-gov001-toc-leader",
    documentText: text,
  });

  const glyphGroups = snapshot.pages[0]?.lines[0]?.glyphGroups;
  expect(glyphGroups?.[0]).toMatchObject({ x: 0, widthSum: 21.33, text: "五" });
  expect(glyphGroups?.[2]).toMatchObject({ x: 42.67, widthSum: 85.33, text: "现场检查" });
  expect(glyphGroups?.[20]).toMatchObject({ x: 533.33, widthSum: 23.72, text: "11" });
  expect(glyphGroups?.at(-1)).toMatchObject({
    x: 557.05,
    widthSum: 0,
    text: "\r",
  });
});

test("exportGeometrySnapshotFromPages narrows explanatory FangSong parens around quoted CJK labels", () => {
  const line = makeLine(0, 24, 24, "半角双引号（英文格式）“……”要替换成全角双引号（中文\r");
  line.glyphs = [
    { position: 0, char: "半", x: 0, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "角", x: 21.333333333333332, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "双", x: 42.666666666666664, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "引", x: 64, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 4, char: "号", x: 85.33333333333333, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 5, char: "（", x: 106.66666666666666, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 6, char: "英", x: 128, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 7, char: "文", x: 149.33333333333334, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 8, char: "格", x: 170.66666666666669, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 9, char: "式", x: 192.00000000000003, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 10, char: "）", x: 213.33333333333337, width: 10.666666666666666, renderWidth: 21.333333333333332, lineTailWidth: 10.666666666666666, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 11, char: "“", x: 224.00000000000003, width: 9.46875, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 12, char: "…", x: 233.46875, width: 21.333333333333332, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 13, char: "…", x: 254.80208333333337, width: 21.333333333333332, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 14, char: "”", x: 276.1354166666667, width: 9.46875, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 15, char: "要", x: 285.6041666666667, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 16, char: "替", x: 306.9375, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 17, char: "换", x: 328.2708333333333, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 18, char: "成", x: 349.60416666666663, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 19, char: "全", x: 370.93749999999994, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 20, char: "角", x: 392.27083333333326, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 21, char: "双", x: 413.6041666666666, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 22, char: "引", x: 434.9374999999999, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 23, char: "号", x: 456.2708333333332, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 24, char: "（", x: 477.6041666666665, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 25, char: "中", x: 498.93749999999983, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 26, char: "文", x: 520.2708333333331, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 27, char: "\r", x: 541.6041666666664, width: 0, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 560;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 600,
    pageHeight: 140,
    contentRect: {
      left: 10,
      top: 12,
      width: 580,
      height: 110,
    },
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-explanatory-fangsong-parens",
    documentText: "半角双引号（英文格式）“……”要替换成全角双引号（中文\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 106.67, charCount: 5, text: "半角双引号" },
    { x: 106.67, dispOffsetX: 0, widthSum: 18.89, charCount: 1, text: "（" },
    { x: 125.56, dispOffsetX: 0, widthSum: 85.33, charCount: 4, text: "英文格式" },
    { x: 210.89, dispOffsetX: 0, widthSum: 18.89, charCount: 1, text: "）" },
    { x: 229.78, dispOffsetX: 0, widthSum: 9.47, charCount: 1, text: "“" },
    { x: 239.25, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "…" },
    { x: 260.58, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "…" },
    { x: 281.91, dispOffsetX: 0, widthSum: 9.47, charCount: 1, text: "”" },
    { x: 291.38, dispOffsetX: 0, widthSum: 192, charCount: 9, text: "要替换成全角双引号" },
    { x: 483.38, dispOffsetX: 0, widthSum: 18.89, charCount: 1, text: "（" },
    { x: 502.27, dispOffsetX: 0, widthSum: 42.67, charCount: 2, text: "中文" },
    { x: 544.94, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages keeps short quoted FangSong labels on their default paren widths", () => {
  const line = makeLine(0, 5, 24, "“（一）”\r");
  line.glyphs = [
    { position: 0, char: "“", x: 0, width: 8.789333333333333, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 1, char: "（", x: 8.789333333333333, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 2, char: "一", x: 30.122666666666667, width: 21.333333333333332, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 3, char: "）", x: 51.456, width: 10.666666666666666, renderWidth: 21.333333333333332, lineTailWidth: 10.666666666666666, font: { family: "汉仪仿宋KW", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 4, char: "”", x: 62.12266666666667, width: 8.789333333333333, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
    { position: 5, char: "\r", x: 70.912, width: 0, font: { family: "Times New Roman", sizePx: 21.333333333333332, bold: false, italic: false }, color: "#000000" },
  ];
  line.rect.left = 10;
  line.rect.width = 120;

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
    lines: [line],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-short-quoted-fangsong-label",
    documentText: "“（一）”\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 0, dispOffsetX: 0, widthSum: 8.79, charCount: 1, text: "“" },
    { x: 8.79, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "（" },
    { x: 30.12, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "一" },
    { x: 51.46, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: "）" },
    { x: 62.12, dispOffsetX: 0, widthSum: 8.79, charCount: 1, text: "”" },
    { x: 70.91, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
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

test("exportGeometrySnapshotFromPages includes decorative footer floating objects that intersect footer line ranges", () => {
  const mainLine = makeLine(100, 110, 30, "MainFlow");
  const footerSpacerLine = makeLine(700, 701, 120, "");
  const footerPageNumberLine = makeLine(800, 807, 126, "— 1 —");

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
    footerLines: [footerSpacerLine, footerPageNumberLine],
    floatingShapes: [{
      x: 30,
      y: 126,
      width: 40,
      height: 20,
      range: { pos: 800, len: 7 },
      anchorRange: { pos: 750, len: 1 },
      wrapMode: 3,
      zOrder: 2,
      behindText: false,
    }],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-footer-decorative-object",
  });

  expect(snapshot.pages[0]?.objects).toHaveLength(1);
  expect(snapshot.pages[0]?.objects[0]?.objectId).toMatch(/^obj:0:floating-shape:text:/);
  expect(snapshot.objects).toHaveLength(1);
  expect(snapshot.objects[0]).toMatchObject({
    kind: "floating-shape",
    rect: { left: 12, top: 126, right: 52, bottom: 136 },
    textDigest: expect.any(String),
  });
  expect(snapshot.objects[0]?.range).toBeUndefined();
  expect(snapshot.objects[0]?.anchorRange).toBeUndefined();
});

test("exportGeometrySnapshotFromPages synthesizes decorative footer objects from textbox footer lines when floating shapes are absent", () => {
  const mainLine = makeLine(100, 110, 30, "MainFlow");
  const footerSpacerLine = makeLine(700, 701, 120, "");
  const footerPageNumberLine = makeLine(800, 807, 126, "— 1 —");
  footerPageNumberLine.decorativeTextboxRange = { pos: 800, len: 7 };
  footerPageNumberLine.decorativeTextboxAnchorRange = { pos: 750, len: 1 };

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
    footerLines: [footerSpacerLine, footerPageNumberLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-footer-synthetic-decorative-object",
  });

  expect(snapshot.pages[0]?.objects).toHaveLength(1);
  expect(snapshot.pages[0]?.objects[0]?.objectId).toMatch(/^obj:0:floating-shape:text:/);
  expect(snapshot.objects).toHaveLength(1);
  expect(snapshot.objects[0]).toMatchObject({
    kind: "floating-shape",
    rect: { left: 12, top: 126, right: 52, bottom: 136 },
    textDigest: expect.any(String),
  });
  expect(snapshot.objects[0]?.range).toBeUndefined();
  expect(snapshot.objects[0]?.anchorRange).toBeUndefined();
});

test("exportGeometrySnapshotFromPages uses glyph content bounds for decorative footer floating objects", () => {
  const footerPageNumberLine = makeLine(800, 807, 126, "— 1 —");
  footerPageNumberLine.measureAscent = 5;
  footerPageNumberLine.measureDescent = 2;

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
    footerLines: [footerPageNumberLine],
  };

  footerPageNumberLine.decorativeTextboxRange = { pos: 800, len: 7 };
  footerPageNumberLine.decorativeTextboxAnchorRange = { pos: 750, len: 1 };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-footer-content-bounds",
  });

  expect(snapshot.objects[0]).toMatchObject({
    rect: { left: 12, top: 128, right: 52, bottom: 135 },
  });
});

test("exportGeometrySnapshotFromPages uses renderBaselineOverride in decorative footer floating object bounds", () => {
  const footerPageNumberLine = makeLine(800, 807, 126, "—1—");
  footerPageNumberLine.baseline = 10;
  footerPageNumberLine.renderBaselineOverride = 8.5;
  footerPageNumberLine.measureAscent = 5.5;
  footerPageNumberLine.measureDescent = 2.5;
  footerPageNumberLine.glyphs.forEach((glyph) => {
    glyph.measureAscent = 5.5;
    glyph.measureDescent = 2.5;
  });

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
    footerLines: [footerPageNumberLine],
  };

  footerPageNumberLine.decorativeTextboxRange = { pos: 800, len: 7 };
  footerPageNumberLine.decorativeTextboxAnchorRange = { pos: 750, len: 1 };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-footer-render-baseline-bounds",
  });

  expect(snapshot.objects[0]).toMatchObject({
    rect: { left: 12, top: 129, right: 36, bottom: 137 },
  });
});

test("exportGeometrySnapshotFromPages uses renderBaselineOverride for regular table-line baselines", () => {
  const tableLine = makeLine(100, 109, 30, "是/否（   ）");
  tableLine.isTableLine = true;
  tableLine.baseline = 9.33;
  tableLine.renderBaselineOverride = 15.16;
  tableLine.rect.height = 18.67;
  tableLine.ascent = 13.3;
  tableLine.descent = 4.9;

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
    sampleId: "sample-table-line-render-baseline",
  });

  expect(snapshot.pages[0]?.lines[0]?.baseline).toBeCloseTo(45.16, 2);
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

test("exportGeometrySnapshotFromPages keeps non-table textbox host ranges on the raw text span", () => {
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
    { objectId: "obj:0:textbox-shape:range:200:3" },
  ]);
  expect(snapshot.objects[0]?.range).toEqual({ pos: 200, len: 3 });
  expect(snapshot.pages[0]?.lines[0]?.range).toEqual({ pos: 200, len: 3 });
  expect(snapshot.pages[0]?.lines[0]?.hostPath).toBe("obj:0:textbox-shape:range:200:3");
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

test("exportGeometrySnapshotFromPages keeps single-line textbox TextLine ranges on the raw text span", () => {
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

  expect(snapshot.pages[0]?.lines[0]?.range).toEqual({ pos: 200, len: 3 });
  expect(snapshot.pages[0]?.lines[0]?.lineId).toContain(":200:3:TextLine:");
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

test("exportGeometrySnapshotFromPages trims narrow boundary-only auto259 table placeholders without shrinking the full cell band", () => {
  const tableLine = makeLine(20, 21, 30, "");
  tableLine.isTableLine = true;
  tableLine.rect = { left: 100, top: 30, width: 168, height: 21.9977333333 };
  tableLine.baseline = 16.5157962667;
  tableLine.ascent = 15.2248096;
  tableLine.descent = 5.1591904;
  tableLine.measureAscent = 12.8728096;
  tableLine.measureDescent = 2.8071904;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 300,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 280,
      height: 120,
    },
    lines: [tableLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-boundary-only-auto259-table-line",
    documentText: "\r".padStart(21, "X"),
    layoutDocument: {
      getPapxAt: () => ({ lineSpacing: { rule: "auto", value: 259 } }),
      getChpxAt: () => ({ fontSizeNormal: 210 }),
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.rect).toEqual({
    left: 100,
    top: 29.37,
    right: 268,
    bottom: 48.82,
  });
});

test("exportGeometrySnapshotFromPages bottom-anchors wide justified boundary-only auto259 table placeholders", () => {
  const tableLine = makeLine(20, 21, 30, "");
  tableLine.isTableLine = true;
  tableLine.rect = { left: 100, top: 30, width: 442, height: 21.9977333333 };
  tableLine.baseline = 16.5157962667;
  tableLine.ascent = 15.2248096;
  tableLine.descent = 5.1591904;
  tableLine.measureAscent = 12.8728096;
  tableLine.measureDescent = 2.8071904;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 520,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 500,
      height: 120,
    },
    lines: [tableLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-wide-boundary-only-auto259-table-line",
    documentText: "\r".padStart(21, "X"),
    layoutDocument: {
      getPapxAt: () => ({ alignMode: 3, lineSpacing: { rule: "auto", value: 259 } }),
      getChpxAt: () => ({ fontSizeNormal: 210 }),
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.rect).toEqual({
    left: 100,
    top: 32.54,
    right: 542,
    bottom: 52,
  });
});

test("exportGeometrySnapshotFromPages compacts narrow auto259 space-only placeholder runs without leaving inter-line gaps", () => {
  const first = makeLine(20, 22, 30, " ");
  const second = makeLine(22, 24, 52, " ");
  for (const line of [first, second]) {
    line.isTableLine = true;
    line.rect = {
      left: 100,
      top: line === first ? 30 : 52,
      width: 168,
      height: 21.9977333333,
    };
    line.baseline = 16.5157962667;
    line.ascent = 15.2248096;
    line.descent = 5.1591904;
    line.measureAscent = 12.8728096;
    line.measureDescent = 2.8071904;
  }

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 300,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 280,
      height: 120,
    },
    lines: [first, second],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-space-only-auto259-table-lines",
    documentText: `${"X".repeat(20)} \r \r`,
    layoutDocument: {
      getPapxAt: () => ({ lineSpacing: { rule: "auto", value: 259 } }),
      getChpxAt: () => ({ fontSizeNormal: 210 }),
    } as any,
  });

  expect(snapshot.pages[0]?.lines.map((line) => line.rect)).toEqual([
    {
      left: 100,
      top: 31.27,
      right: 108,
      bottom: 50.73,
    },
    {
      left: 100,
      top: 50.73,
      right: 108,
      bottom: 70.19,
    },
  ]);
});

test("exportGeometrySnapshotFromPages lowers large boundary-only auto259 table placeholders onto the WPS inset band", () => {
  const tableLine = makeLine(20, 21, 30, "");
  tableLine.isTableLine = true;
  tableLine.glyphs = [];
  tableLine.rect = { left: 100, top: 30, width: 175.87, height: 41.1522222222 };
  tableLine.baseline = 32.0124444444;
  tableLine.ascent = 15.2248096;
  tableLine.descent = 5.1591904;
  tableLine.measureAscent = 12.8728096;
  tableLine.measureDescent = 2.8071904;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 320,
    pageHeight: 180,
    contentRect: {
      left: 10,
      top: 12,
      width: 300,
      height: 140,
    },
    lines: [tableLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-large-boundary-only-auto259-table-line",
    documentText: "\r".padStart(21, "X"),
    layoutDocument: {
      getPapxAt: () => ({ alignMode: 0, lineSpacing: { rule: "auto", value: 259 } }),
      getChpxAt: () => ({ fontSizeNormal: 440 }),
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.rect).toEqual({
    left: 100,
    top: 31.07,
    right: 275.87,
    bottom: 72.22,
  });
});

test("exportGeometrySnapshotFromPages lowers large space-only auto259 table placeholders onto the WPS inset band", () => {
  const tableLine = makeLine(20, 22, 30, " ");
  tableLine.isTableLine = true;
  tableLine.rect = { left: 100, top: 30, width: 507.13, height: 41.1522222222 };
  tableLine.baseline = 32.0124444444;
  tableLine.ascent = 15.2248096;
  tableLine.descent = 5.1591904;
  tableLine.measureAscent = 12.8728096;
  tableLine.measureDescent = 2.8071904;
  tableLine.glyphs[0]!.x = 0;
  tableLine.glyphs[0]!.width = 3.5;

  const page: LayoutPage = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 620,
    pageHeight: 180,
    contentRect: {
      left: 10,
      top: 12,
      width: 600,
      height: 140,
    },
    lines: [tableLine],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-large-space-only-auto259-table-line",
    documentText: `${"X".repeat(20)} \r`,
    layoutDocument: {
      getPapxAt: () => ({ alignMode: 0, lineSpacing: { rule: "auto", value: 259 } }),
      getChpxAt: () => ({ fontSizeNormal: 440 }),
    } as any,
  });

  expect(snapshot.pages[0]?.lines[0]?.rect).toEqual({
    left: 100,
    top: 31.07,
    right: 103.5,
    bottom: 72.22,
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

test("exportGeometrySnapshotFromPages reports WPS restart-band geometry for deeply centered transposed groups", () => {
  const first = makeLine(0, 3, 65.17, "不动产");
  first.isTableLine = true;
  first.rect = { left: 0.33, top: 65.17, width: 49.8, height: 18.2 };
  first.baseline = 13.3;
  first.ascent = 13.3;
  first.descent = 4.9;
  first.glyphs.forEach((glyph, index) => {
    glyph.x = 3.9 + index * 14;
    glyph.width = 14;
  });
  first.cellTransform = {
    type: "tbRl",
    mode: "transpose",
    cellX: 95.2,
    cellY: 592.72,
    cellW: 106.8,
    cellH: 166.07,
  };

  const second = makeLine(3, 6, 83.37, "情况");
  second.isTableLine = true;
  second.rect = { left: 0.33, top: 83.37, width: 49.8, height: 18.2 };
  second.baseline = 13.3;
  second.ascent = 13.3;
  second.descent = 4.9;
  second.glyphs[0]!.x = 10.9;
  second.glyphs[0]!.width = 14;
  second.glyphs[1]!.x = 24.9;
  second.glyphs[1]!.width = 14;
  second.cellTransform = first.cellTransform;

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
    lines: [first, second],
  };

  const snapshot = exportGeometrySnapshotFromPages([page], {
    sampleId: "sample-transpose-restart-band",
  });

  expect(snapshot.pages[0]?.lines[0]).toMatchObject({
    range: { pos: 0, len: 6 },
    rect: {
      left: 99.43,
      top: 592.97,
      right: 169.43,
      bottom: 611.17,
    },
    baseline: 606.27,
    layoutType: "TableLine",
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
      left: 93.8,
      top: 203.34,
      right: 121.8,
      bottom: 219.64,
    },
    baseline: 215.54,
  });
});

test("exportGeometrySnapshotFromPages uses the WPS paragraph band top for single transpose-char lines with before-space", () => {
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
      left: 58.52,
      top: 192.94,
      right: 86.53,
      bottom: 209.24,
    },
    baseline: 205.14,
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

test("exportGeometrySnapshotFromPages normalizes simple field-result lines into WPS control groups", () => {
  const footerLine = makeLine(0, 28, 90, "1");
  footerLine.glyphs = [
    {
      position: 24,
      char: "1",
      x: 297.46666666666664,
      width: 6,
      font: { family: "Times New Roman", sizePx: 12, bold: false, italic: false },
      color: "#000000",
    },
    {
      position: 27,
      char: "\r",
      x: 303.46666666666664,
      width: 0,
      font: { family: "Times New Roman", sizePx: 12, bold: false, italic: false },
      color: "#000000",
    },
  ];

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
    sampleId: "sample-field-control-groups",
    documentText: "\x03\x13PAGE   \\* MERGEFORMAT\x141\x15\x04\r",
  });

  expect(snapshot.pages[0]?.lines[0]?.glyphGroups).toEqual([
    { x: 299.47, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\x03" },
    { x: 299.47, dispOffsetX: 0, widthSum: 6, charCount: 1, text: "\x13" },
    { x: 305.47, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\x04" },
    { x: 305.47, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  ]);
});

test("exportGeometrySnapshotFromPages remaps empty footer page-field control lines by section index", () => {
  const makeFooterControlLine = (begin: number): LayoutLine => {
    const line = makeLine(begin, begin + 1, 90, "");
    line.glyphs = [];
    return line;
  };

  const pages: LayoutPage[] = [0, 1, 2, 3, 4].map((sectionIndex) => ({
    pageIndex: sectionIndex,
    sectionIndex,
    pageWidth: 120,
    pageHeight: 160,
    contentRect: {
      left: 10,
      top: 12,
      width: 100,
      height: 120,
    },
    lines: [],
    footerLines: [makeFooterControlLine(8 - sectionIndex * 2)],
  }));

  const snapshot = exportGeometrySnapshotFromPages(pages, {
    sampleId: "sample-footer-page-field-control-range",
    documentText: "\r\b\r\b\r\b\r\b\r\b\r\r— \x13 PAGE  \\* MERGEFORMAT \x141\x15 —\r",
  });

  expect(snapshot.pages.map((page) => page.lines[0]?.range)).toEqual([
    { pos: 2, len: 1 },
    { pos: 4, len: 1 },
    { pos: 6, len: 1 },
    { pos: 8, len: 1 },
    { pos: 10, len: 1 },
  ]);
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
