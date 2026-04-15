import { expect, test } from "bun:test";

import type { LayoutFloatingImage, LayoutFloatingShape, LayoutFloatingTable, LayoutLine, LayoutPage } from "../types";
import { exportGeometrySnapshotFromPages } from "./export-geometry-snapshot";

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
