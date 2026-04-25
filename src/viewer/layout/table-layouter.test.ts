import { expect, test } from "bun:test";

import { createNodeZipReader } from "../../ooxml/opc/node-zip-reader";
import { importDocxFromZip } from "../../ooxml/import/document-importer";
import { convertDocumentIRToWps } from "../../ooxml/wps/convert";
import { createXmldomXmlParser } from "../../ooxml/xml/xmldom-parser";
import { createLayoutDocument, type LayoutDocument } from "../document/layout-document";
import { PropertyResolver } from "../document/property-resolver";
import { createNodeWpsFontMeasurer } from "../font/node-wps-font-measurer";
import { computeRenderGlyphGeometry } from "../line-md";
import { EstimationFontMeasurer } from "../measurement/canvas-measurer";
import { twipsToPixels, type FontMeasurer, type ResolvedFont } from "../types";
import {
  buildTableRowHost,
  buildProjectedCellSegmentStream,
  buildProjectedLogicalCellAnchorPlan,
  buildProjectedRowHeightContributionPlan,
  buildProjectedRowBlockTimeline,
  buildProjectedRawCellFlowPlan,
  getTableLeft,
  layoutTable,
  layoutProjectedCellContent,
  layoutProjectedRowBlockTimeline,
  layoutTableRow,
  renderRowBorders,
  resolveNestedPositionedInnerTableHeightPx,
  resolveProjectedRowWidthOverrides,
  scanTable,
  splitCellSegments,
} from "./table-layouter";

import type { Table } from "./table-layouter";
import type {
  WpsTableCellProperties,
  WpsTableProperties,
  WpsTableRowProperties,
} from "../../ooxml/wps/table-mapper";
import type {
  PropertyResolver as PropertyResolverType,
  ResolvedChpx,
  ResolvedPapx,
} from "../document/property-resolver";

const SAMPLE_DOCX = "raw/docx/phase1/corpus-edu-003-sysu-document-processing-form.docx";
const GOV005_DOCX = "raw/docx/phase1/corpus-gov-005-mortgage-registration-form.docx";
const BID002_DOCX = "raw/docx/phase1/corpus-bid-002-tax-bureau-canteen-procurement.docx";

let samplePromise: Promise<{ doc: LayoutDocument; table: Table; tableLeft: number; startY: number }> | null = null;
let gov005Promise: Promise<{ doc: LayoutDocument; table: Table }> | null = null;

const TEST_FONT: ResolvedFont = {
  family: "Test Serif",
  sizePx: 8,
  bold: false,
  italic: false,
};

const NO_BORDER = { type: 0, size: 0, color: "#000000", space: 0 } as const;

const TEST_CHPX: ResolvedChpx = {
  font: TEST_FONT,
  color: "#000000",
  underline: false,
  underlineType: 0,
  underlineColor: undefined,
  strike: false,
  doubleStrike: false,
  vanish: false,
  caps: false,
  smallCaps: false,
  scriptPos: 0,
  spacing: 0,
  characterScale: 100,
  position: 0,
  emphasisType: 0,
  eastAsiaLanguage: "zh-CN",
  highlightColor: undefined,
  shadingColor: undefined,
  shadingTexture: undefined,
  shadingBackColor: undefined,
  shadow: false,
  outLine: false,
  emboss: false,
  imprint: false,
  revisionType: null,
  revisionAuthor: null,
  borderType: 0,
  borderColor: null,
  borderSize: 0,
  combine: false,
  combineBrackets: 0,
};

const TEST_PAPX: ResolvedPapx = {
  alignMode: 0,
  paraMarginBefore: 0,
  paraMarginAfter: 0,
  paraMarginBeforeAuto: false,
  paraMarginAfterAuto: false,
  lineSpacing: undefined,
  leftIndent: 0,
  rightIndent: 0,
  firstLineIndent: 0,
  keepNext: false,
  keepLines: false,
  pageBreakBefore: false,
  widowControl: true,
  contextualSpacing: false,
  baseStyleId: undefined,
  borderTop: null,
  borderBottom: null,
  borderLeft: null,
  borderRight: null,
  borderBetween: null,
  shadingFillColor: undefined,
  shadingTexture: undefined,
  shadingBackColor: undefined,
  topLinePunct: false,
  dropCap: null,
  autoSpaceDE: false,
  autoSpaceDn: false,
  kinsoku: true,
  overflowPunct: true,
  wordWrap: false,
  textAlign: 0,
  paraLineUnitMarginBefore: 0,
  paraLineUnitMarginAfter: 0,
  bidi: false,
};

function createStubMeasurer(): FontMeasurer {
  return {
    measureChar() {
      return 6;
    },
    getFontMetrics() {
      return {
        ascent: 6,
        descent: 2,
      };
    },
  };
}

function createStubFangsongMeasurer(): FontMeasurer {
  return {
    measureChar(char) {
      return char === "/" ? 6.8 : 13.8;
    },
    getFontMetrics() {
      return {
        ascent: 11.2,
        descent: 2.8,
      };
    },
  };
}

function createStubResolver(): PropertyResolverType {
  return {
    autoColorContext: {
      outerShadingColor: undefined,
      outerShadingFillColor: undefined,
      outerShadingTexture: undefined,
    },
    resolveChpx() {
      return TEST_CHPX;
    },
    resolvePapx() {
      return TEST_PAPX;
    },
  } as unknown as PropertyResolverType;
}

function createStubLayoutDocument(text: string): LayoutDocument {
  return {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt() {
      return {};
    },
  } as unknown as LayoutDocument;
}

function createStubTableDocument(
  rows: Array<Array<{ text: string; tcPr?: WpsTableCellProperties; trPr?: WpsTableRowProperties }>>,
  tblPr: WpsTableProperties,
): LayoutDocument {
  let text = "";
  const marks: Array<{
    start: number;
    end: number;
    tableRow: {
      tblPr: WpsTableProperties;
      trPr: WpsTableRowProperties;
      tcPr: WpsTableCellProperties;
      isCellEnd: true;
    };
  }> = [];

  for (const row of rows) {
    for (let cellIndex = 0; cellIndex < row.length; cellIndex++) {
      const cell = row[cellIndex]!;
      const start = text.length;
      const endMark = cellIndex === row.length - 1 ? "\r" : "\x07";
      text += cell.text + endMark;
      const end = text.length;
      marks.push({
        start,
        end,
        tableRow: {
          tblPr,
          trPr: cell.trPr ?? {},
          tcPr: cell.tcPr ?? {},
          isCellEnd: true,
        },
      });
    }
  }

  return {
    text,
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      const mark = marks.find((entry) => pos >= entry.start && pos < entry.end);
      return mark ? { tableRow: mark.tableRow } : {};
    },
  } as unknown as LayoutDocument;
}

function createNestedTableCloneTestDocument(
  originalOuterTblPr: WpsTableProperties,
  providedInnerTblPr?: WpsTableProperties,
): LayoutDocument {
  const innerTblPr: WpsTableProperties = providedInnerTblPr ?? {
    tableId: 2,
    gridColumnsTwip: [2400, 2400],
  };

  return {
    text: "P\rI1\x07I2\rS\r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 0 && pos <= 1) {
        return {
          tableRow: {
            tblPr: originalOuterTblPr,
            trPr: {},
            tcPr: {},
            isCellEnd: false,
          },
        };
      }
      if (pos >= 2 && pos <= 4) {
        return {
          tableRow: {
            tblPr: innerTblPr,
            trPr: {},
            tcPr: {},
            isCellEnd: pos === 4,
          },
        };
      }
      if (pos >= 5 && pos <= 7) {
        return {
          tableRow: {
            tblPr: innerTblPr,
            trPr: {},
            tcPr: {},
            isCellEnd: pos === 7,
          },
        };
      }
      if (pos >= 8 && pos <= 9) {
        return {
          tableRow: {
            tblPr: originalOuterTblPr,
            trPr: {},
            tcPr: {},
            isCellEnd: pos === 9,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
}

function createNestedPositionedShadowSliceStubDocument(): LayoutDocument {
  const outerTableRow = {
    tblPr: {
      tableId: 1,
      gridColumnsTwip: [4800],
    },
    trPr: {},
    tcPr: {},
    isCellEnd: true,
  };
  const positionedTableRow = {
    tblPr: {
      tableId: 2,
      positioning: {
        tblpX: -170,
        tblpY: -725,
        horzAnchor: "page",
        vertAnchor: "text",
        leftFromText: 180,
        rightFromText: 180,
      },
    },
    trPr: {},
    tcPr: {},
    isCellEnd: true,
    wrapInfo: {
      mode: 0,
      horiAnchor: 1,
      vertAnchor: 2,
    },
  };

  return {
    text: "AAAAAAAAAAAAAAPOS\x07XTXT\x07TXT\r\b\bTAIL\x07OUTER\r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 30 || pos === 31) {
        return { vanish: true };
      }
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 14 && pos <= 29) {
        return {
          tableRow: outerTableRow,
          positionedTableRow,
        };
      }
      if (pos >= 30 && pos <= 36) {
        return {
          tableRow: outerTableRow,
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
}

async function loadSampleTable() {
  if (!samplePromise) {
    samplePromise = (async () => {
      const xmlParser = await createXmldomXmlParser();
      const reader = createNodeZipReader(SAMPLE_DOCX);
      const imported = await importDocxFromZip(reader, { xmlParser });
      const { wpsOutput } = convertDocumentIRToWps(imported.document);
      const doc = createLayoutDocument(wpsOutput);

      let startPos = -1;
      for (let pos = 0; pos < doc.text.length; pos++) {
        if (doc.getPapxAt(pos).tableRow) {
          startPos = pos;
          break;
        }
      }

      if (startPos < 0) {
        throw new Error("Sample document does not contain a table.");
      }

      const section = doc.getSectionGeometry(0);
      const table = scanTable(doc, startPos, doc.getMainTextEnd(), twipsToPixels(section.contentWidth));
      if (!table) {
        throw new Error("Failed to scan the sample table.");
      }

      return {
        doc,
        table,
        tableLeft: getTableLeft(table, twipsToPixels(section.marginLeft), twipsToPixels(section.contentWidth)),
        startY: twipsToPixels(section.marginTop),
      };
    })();
  }

  const loaded = await samplePromise;
  const clonedTable = structuredClone(loaded.table);
  return {
    doc: loaded.doc,
    table: clonedTable,
    tableLeft: loaded.tableLeft,
    startY: loaded.startY,
  };
}

async function loadGov005Table() {
  if (!gov005Promise) {
    gov005Promise = (async () => {
      const xmlParser = await createXmldomXmlParser();
      const reader = createNodeZipReader(GOV005_DOCX);
      const imported = await importDocxFromZip(reader, { xmlParser });
      const { wpsOutput } = convertDocumentIRToWps(imported.document);
      const doc = createLayoutDocument(wpsOutput);
      const table = scanTable(doc, 0, doc.getMainTextEnd(), 0);
      if (!table) {
        throw new Error("Failed to scan gov-005 main table.");
      }
      return { doc, table };
    })();
  }

  const loaded = await gov005Promise;
  return {
    doc: loaded.doc,
    table: structuredClone(loaded.table),
  };
}

test("scanTable advances column indices by each cell's gridSpan", async () => {
  const { table } = await loadSampleTable();

  expect(table.rows[0]?.cells.map((cell) => cell.colIndex)).toEqual([0, 2]);
  expect(table.rows[1]?.cells.map((cell) => cell.colIndex)).toEqual([0, 2]);
  expect(table.rows[2]?.cells.map((cell) => cell.colIndex)).toEqual([0, 1, 3, 4]);
});

test("scanTable scales tblGrid widths to tblW and preserves spanned cell spacing", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
      ],
      [
        { text: "AB", tcPr: { gridSpan: 2 } },
      ],
    ],
    {
      width: { type: 1, width: 7200 },
      gridColumnsTwip: [2400, 2400],
      cellSpacing: 120,
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 0);

  expect(table).not.toBeNull();
  expect(table?.columnWidthsPx[0]).toBeCloseTo(240, 4);
  expect(table?.columnWidthsPx[1]).toBeCloseTo(240, 4);
  expect(table?.rows[0]?.cells[0]?.widthPx).toBeCloseTo(240, 4);
  expect(table?.rows[0]?.cells[1]?.widthPx).toBeCloseTo(240, 4);
  expect(table?.rows[1]?.cells[0]?.widthPx).toBeCloseTo(488, 4);
  expect(table?.totalWidthPx).toBeCloseTo(504, 4);
});

test("scanTable uses the available content width for auto-width tables with no explicit grid", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A", tcPr: { width: { type: 0, width: 0 } } },
        { text: "B", tcPr: { width: { type: 0, width: 0 } } },
      ],
    ],
    {
      width: { type: 0, width: 0 },
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 480);

  expect(table).not.toBeNull();
  expect(table?.columnWidthsPx).toEqual([240, 240]);
  expect(table?.totalWidthPx).toBeCloseTo(480, 4);
});

test("scanTable attaches a post-scan nested positioned shadow slice for gov-005 page 0 without rewriting cells", async () => {
  const { table } = await loadGov005Table();
  const row = table.rows[0]!;

  expect(row.cells.map((cell) => [cell.startPos, cell.endPos])).toEqual([
    [0, 19],
    [19, 20],
    [20, 29],
    [29, 30],
    [30, 38],
    [38, 95],
  ]);

  expect(row.nestedPositionedSlices).toHaveLength(1);
  const slice = row.nestedPositionedSlices?.[0];
  expect(slice).toBeDefined();
  expect(slice?.startPos).toBe(14);
  expect(slice?.endPos).toBe(33);
  expect(slice?.rowIndex).toBe(0);
  expect(slice?.cellStartIndex).toBe(0);
  expect(slice?.cellEndIndex).toBe(4);
  expect(slice?.positionedTableRow.tblPr?.tableId).toBe(2);
  expect(slice?.wrapInfo.mode).toBe(0);
  expect(row.cells.slice(0, 5).every((cell) => cell.nestedPositionedSliceRef === slice)).toBe(true);
  expect(row.cells[5]!.nestedPositionedSliceRef).toBeUndefined();
});

test("scanTable projects the gov-005 nested host row back to two logical OOXML cells without rewriting scanned cells", async () => {
  const { table } = await loadGov005Table();
  const row = table.rows[0]!;

  expect(row.logicalCellProjection).toEqual({
    kind: "host-projected-row",
    logicalCells: [
      {
        startPos: 14,
        endPos: 38,
        widthPx: expect.any(Number),
        rawCellIndices: [0, 1, 2, 3, 4],
        fragments: [
          { rawCellIndex: 0, startPos: 14, endPos: 19 },
          { rawCellIndex: 1, startPos: 19, endPos: 20 },
          { rawCellIndex: 2, startPos: 20, endPos: 29 },
          { rawCellIndex: 3, startPos: 29, endPos: 30 },
          { rawCellIndex: 4, startPos: 30, endPos: 38 },
        ],
      },
      {
        startPos: 0,
        endPos: 95,
        widthPx: expect.any(Number),
        rawCellIndices: [0, 5],
        fragments: [
          { rawCellIndex: 0, startPos: 0, endPos: 14 },
          { rawCellIndex: 5, startPos: 38, endPos: 95 },
        ],
      },
    ],
    sourceSliceRef: {
      startPos: 14,
      endPos: 33,
    },
  });
  expect(row.logicalCellProjection?.logicalCells[0]?.widthPx).toBeCloseTo(twipsToPixels(2167), 4);
  expect(row.logicalCellProjection?.logicalCells[1]?.widthPx).toBeCloseTo(twipsToPixels(7433), 4);
});

test("scanTable keeps a one-to-one logical cell projection for regular rows without nested host slices", () => {
  const doc = createStubTableDocument(
    [
      [{ text: "A" }, { text: "B" }],
    ],
    {
      tableId: 1,
      gridColumnsTwip: [2400, 2400],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const row = table.rows[0]!;

  expect(row.logicalCellProjection).toEqual({
    kind: "original-ooxml-row",
    logicalCells: [
      {
        startPos: 0,
        endPos: 2,
        widthPx: expect.any(Number),
        rawCellIndices: [0],
        fragments: [{ rawCellIndex: 0, startPos: 0, endPos: 2 }],
      },
      {
        startPos: 2,
        endPos: 4,
        widthPx: expect.any(Number),
        rawCellIndices: [1],
        fragments: [{ rawCellIndex: 1, startPos: 2, endPos: 4 }],
      },
    ],
  });
  expect(row.logicalCellProjection?.logicalCells[0]?.widthPx).toBeCloseTo(row.cells[0]!.widthPx, 4);
  expect(row.logicalCellProjection?.logicalCells[1]?.widthPx).toBeCloseTo(row.cells[1]!.widthPx, 4);
});

test("scanTable does not attach a shadow slice when scanning inside a top-level positioned table context", async () => {
  const { doc } = await loadGov005Table();
  const table = scanTable(doc, 0, doc.getMainTextEnd(), 0, { inTopLevelPositionedTable: true })!;

  expect(table.rows.every((row) => !row.nestedPositionedSlices || row.nestedPositionedSlices.length === 0)).toBe(true);
  expect(table.rows.every((row) => row.cells.every((cell) => cell.nestedPositionedSliceRef === undefined))).toBe(true);
});

test("scanTable does not attach a shadow slice when scanning inside a textbox host context", async () => {
  const { doc } = await loadGov005Table();
  const table = scanTable(doc, 0, doc.getMainTextEnd(), 0, { inTextboxHost: true })!;

  expect(table.rows.every((row) => !row.nestedPositionedSlices || row.nestedPositionedSlices.length === 0)).toBe(true);
  expect(table.rows.every((row) => row.cells.every((cell) => cell.nestedPositionedSliceRef === undefined))).toBe(true);
});

test("scanTable does not attach a shadow slice for a regular nested table", () => {
  const doc = createNestedTableCloneTestDocument({
    tableId: 1,
    gridColumnsTwip: [4800],
  });
  const table = scanTable(doc, 0, doc.text.length, 0)!;

  expect(table.rows.every((row) => !row.nestedPositionedSlices || row.nestedPositionedSlices.length === 0)).toBe(true);
  expect(table.rows.every((row) => row.cells.every((cell) => cell.nestedPositionedSliceRef === undefined))).toBe(true);
});

test("splitCellSegments emits text + nestedPositionedHost + text for the gov-005 shadow slice span", async () => {
  const { table, doc } = await loadGov005Table();
  const row = table.rows[0]!;
  const slice = row.nestedPositionedSlices?.[0];

  expect(slice).toBeDefined();
  const segments = splitCellSegments(doc, row.cells[0]!.startPos, row.cells[4]!.endPos, table.tblPr, slice);

  expect(segments).toEqual([
    { type: "text", startPos: 0, endPos: 14 },
    {
      type: "nestedPositionedHost",
      startPos: 14,
      endPos: 33,
      nestedPositionedSliceRef: slice,
    },
    { type: "text", startPos: 33, endPos: 38 },
  ]);
});

test("splitCellSegments clips boundaries by overlap when the shadow slice only partially covers a cell", async () => {
  const { table, doc } = await loadGov005Table();
  const row = table.rows[0]!;
  const slice = row.nestedPositionedSlices?.[0];

  expect(slice).toBeDefined();
  const segments = splitCellSegments(doc, row.cells[4]!.startPos, row.cells[4]!.endPos, table.tblPr, slice);

  expect(segments).toEqual([
    {
      type: "nestedPositionedHost",
      startPos: 30,
      endPos: 33,
      nestedPositionedSliceRef: slice,
    },
    { type: "text", startPos: 33, endPos: 38 },
  ]);
});

test("splitCellSegments stays structurally identical when no shadow slice ref is provided", () => {
  const doc = createNestedTableCloneTestDocument({
    tableId: 1,
    gridColumnsTwip: [4800],
  });
  const segments = splitCellSegments(doc, 0, doc.text.length, { tableId: 1, gridColumnsTwip: [4800] });

  expect(segments).toEqual([
    { type: "text", startPos: 0, endPos: 2 },
    { type: "nestedTable", startPos: 2, endPos: 8 },
    { type: "text", startPos: 8, endPos: 10 },
  ]);
});

test("layoutTableRow records nested positioned host sidecars for the gov-005 page 0 outer row without changing segment behavior", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  layoutTableRow(row, table, doc, resolver, measurer, 0, 0, 0);

  expect(row.cells[0]!.nestedPositionedHostSidecars).toEqual([
    {
      sliceRef: row.nestedPositionedSlices?.[0],
      startPos: 14,
      endPos: 19,
      innerTableId: 2,
      wrapInfo: row.nestedPositionedSlices?.[0]!.wrapInfo,
      cellIndex: 0,
      rowIndex: 0,
    },
  ]);
  expect(row.cells[1]!.nestedPositionedHostSidecars).toEqual([
    {
      sliceRef: row.nestedPositionedSlices?.[0],
      startPos: 19,
      endPos: 20,
      innerTableId: 2,
      wrapInfo: row.nestedPositionedSlices?.[0]!.wrapInfo,
      cellIndex: 1,
      rowIndex: 0,
    },
  ]);
  expect(row.cells[2]!.nestedPositionedHostSidecars).toEqual([
    {
      sliceRef: row.nestedPositionedSlices?.[0],
      startPos: 20,
      endPos: 29,
      innerTableId: 2,
      wrapInfo: row.nestedPositionedSlices?.[0]!.wrapInfo,
      cellIndex: 2,
      rowIndex: 0,
    },
  ]);
  expect(row.cells[3]!.nestedPositionedHostSidecars).toEqual([
    {
      sliceRef: row.nestedPositionedSlices?.[0],
      startPos: 29,
      endPos: 30,
      innerTableId: 2,
      wrapInfo: row.nestedPositionedSlices?.[0]!.wrapInfo,
      cellIndex: 3,
      rowIndex: 0,
    },
  ]);
  expect(row.cells[4]!.nestedPositionedHostSidecars).toEqual([
    {
      sliceRef: row.nestedPositionedSlices?.[0],
      startPos: 30,
      endPos: 33,
      innerTableId: 2,
      wrapInfo: row.nestedPositionedSlices?.[0]!.wrapInfo,
      cellIndex: 4,
      rowIndex: 0,
    },
  ]);
  expect(row.cells[5]!.nestedPositionedHostSidecars).toBeUndefined();
  expect(row.nestedPositionedHostSidecars?.map((sidecar) => [sidecar.startPos, sidecar.endPos, sidecar.cellIndex, sidecar.rowIndex])).toEqual([
    [14, 19, 0, 0],
    [19, 20, 1, 0],
    [20, 29, 2, 0],
    [29, 30, 3, 0],
    [30, 33, 4, 0],
  ]);
});

test("layoutTableRow expands tall auto-grid table lines to whole grid bands when measured text exceeds one band", () => {
  const resolver = createStubResolver({
    lineSpacing: { rule: "auto", value: 360 },
    snapToGrid: true,
  });
  const measurer: FontMeasurer = {
    measureChar() {
      return 12;
    },
    getFontMetrics() {
      return {
        ascent: 22.65536,
        descent: 6.46464,
      };
    },
  };
  const doc = createStubTableDocument(
    "约定管辖和诉讼保全\r",
    [
      {
        tblPr: { gridColumnsTwip: [4800] },
        trPr: {},
        tcPr: {
          width: { type: 1, width: 4800 },
          borderTop: NO_BORDER,
          borderBottom: NO_BORDER,
          borderLeft: NO_BORDER,
          borderRight: NO_BORDER,
        },
      },
    ],
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const row = table.rows[0]!;

  layoutTableRow(row, table, doc, resolver, measurer, 0, 0, 0, 0, {
    gridHeightTw: 312,
    gridSnapMode: 2,
    gridCharWidthPx: 0,
  });

  expect(row.cells[0]!.lines[0]!.rect.height).toBeCloseTo(41.6, 4);
});

test("layoutTableRow tags lines that originate from nested positioned host segments", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;

  layoutTableRow(row, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  for (let cellIndex = 0; cellIndex < 5; cellIndex += 1) {
    const cell = row.cells[cellIndex]!;
    const sidecar = cell.nestedPositionedHostSidecars?.[0];
    expect(sidecar).toBeDefined();
    const taggedLine = cell.lines.find((line) => (line as { isNestedPositionedHost?: boolean }).isNestedPositionedHost === true);
    expect(taggedLine).toBeDefined();
    expect((taggedLine as { nestedPositionedHostSidecarRef?: unknown }).nestedPositionedHostSidecarRef).toBe(sidecar);
  }
});

test("layoutTableRow leaves nested positioned host sidecars empty when the cell has no shadow slice ref", () => {
  const doc = createStubTableDocument(
    [
      [{ text: "A" }],
    ],
    {
      tableId: 1,
      gridColumnsTwip: [4800],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const row = table.rows[0]!;

  layoutTableRow(row, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(row.cells[0]!.nestedPositionedHostSidecars ?? []).toEqual([]);
  expect(row.nestedPositionedHostSidecars ?? []).toEqual([]);
});

test("layoutTableRow keeps ordinary text lines untagged when there is no nested positioned host slice", () => {
  const doc = createStubTableDocument(
    [
      [{ text: "A" }],
    ],
    {
      tableId: 1,
      gridColumnsTwip: [4800],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const row = table.rows[0]!;

  layoutTableRow(row, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(row.cells[0]!.lines.every((line) => (line as { isNestedPositionedHost?: boolean }).isNestedPositionedHost !== true)).toBe(true);
});

test("layoutTable aggregates nested positioned host sidecars without changing layout outputs", async () => {
  const { doc, table } = await loadGov005Table();
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  const laidOut = layoutTable(table, doc, resolver, measurer, 0, 0, 0);

  expect(laidOut.nestedPositionedHostSidecars.map((sidecar) => [sidecar.startPos, sidecar.endPos, sidecar.cellIndex, sidecar.rowIndex, sidecar.innerTableId])).toEqual([
    [14, 19, 0, 0, 2],
    [19, 20, 1, 0, 2],
    [20, 29, 2, 0, 2],
    [29, 30, 3, 0, 2],
    [30, 33, 4, 0, 2],
  ]);
});

test("layoutTable exposes row hosts with per-cell pages and tags child lines", () => {
  const doc = createStubTableDocument(
    [[{ text: "甲" }, { text: "乙" }]],
    {
      tableId: 1,
      gridColumnsTwip: [2400, 2400],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  const laidOut = layoutTable(table, doc, resolver, measurer, 10, 20, 200);

  expect(laidOut.tableHosts).toHaveLength(1);
  expect(laidOut.tableHosts[0]!.cells).toHaveLength(2);
  expect(laidOut.tableHosts[0]!.rect.left).toBeCloseTo(table.leftOffsetPx + 10, 4);
  expect(laidOut.tableHosts[0]!.rect.top).toBeCloseTo(20, 4);
  expect(laidOut.tableHosts[0]!.cells.map((cell) => cell.lines.length)).toEqual([1, 1]);
  expect(laidOut.tableHosts[0]!.cells[0]!.lines[0]!.tableHostId).toBe(laidOut.tableHosts[0]!.id);
  expect(laidOut.tableHosts[0]!.cells[1]!.lines[0]!.tableHostId).toBe(laidOut.tableHosts[0]!.id);
});

test("layoutTable expands vertically merged host cells to the merged row height", () => {
  const exactRow = { val: 600, hRule: "exact" as const };
  const doc = createStubTableDocument(
    [
      [
        { text: "委", tcPr: { vertMerge: 1 }, trPr: exactRow },
        { text: "甲", trPr: exactRow },
      ],
      [
        { text: "", tcPr: { vertMerge: 2 }, trPr: exactRow },
        { text: "乙", trPr: exactRow },
      ],
    ],
    {
      tableId: 1,
      gridColumnsTwip: [1200, 1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  const laidOut = layoutTable(table, doc, resolver, measurer, 10, 20, 200);
  const mergedCell = laidOut.tableHosts[0]!.cells[0]!;

  expect(table.rows[0]!.cells[0]!.rowSpan).toBe(2);
  expect(mergedCell.rect.height).toBeCloseTo(table.rows[0]!.heightPx + table.rows[1]!.heightPx, 4);
  expect(mergedCell.clipRect?.height).toBeCloseTo(table.rows[0]!.heightPx + table.rows[1]!.heightPx, 4);
});

test("buildTableRowHost projects the gov-005 host row into logical cells with projected host height", async () => {
  const { doc, table } = await loadGov005Table();
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();
  const section = doc.getSectionGeometry(0);
  const tableLeft = getTableLeft(table, twipsToPixels(section.marginLeft), twipsToPixels(section.contentWidth));
  const row = table.rows[0]!;

  layoutTableRow(row, table, doc, resolver, measurer, tableLeft, twipsToPixels(section.marginTop), 0, 0, undefined, new Map());
  const host = buildTableRowHost(table, row, 0, tableLeft);

  expect(row.heightPx).toBeCloseTo(80.4667, 3);
  expect(row.projectedHostLayout).toBeDefined();
  expect(host.rect.height).toBeCloseTo(66.3333, 3);
  expect(host.cells).toHaveLength(2);
  expect(host.cells.map((cell) => cell.rect.width)).toEqual([
    expect.closeTo(twipsToPixels(2167), 4),
    expect.closeTo(twipsToPixels(7433), 4),
  ]);
  expect(host.cells[0]!.lines.map((line) => [line.range.begin, line.range.end])).toEqual([[33, 38]]);
  expect(host.cells[1]!.lines.map((line) => [line.range.begin, line.range.end])).toEqual([
    [38, 71],
    [71, 90],
    [90, 95],
  ]);
  expect(host.cells[1]!.lines[0]!.rect.left).toBeCloseTo(host.cells[1]!.rect.left, 4);
  expect(host.cells[0]!.lines[0]!.rect.left).toBeLessThan(host.cells[1]!.rect.left);
});

test("buildTableRowHost extends split fragments to the retained line bottom and bottom border band", () => {
  const row = {
    topPx: 910.4,
    heightPx: 93.93,
    trPr: {},
    cells: [
      {
        startPos: 0,
        endPos: 20,
        tcPr: {},
        widthPx: 182.27,
        lines: [
          { rect: { left: 114.93, top: 910.73, width: 168, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 0, end: 4 } },
          { rect: { left: 114.93, top: 931.53, width: 168, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 4, end: 8 } },
          { rect: { left: 114.93, top: 952.33, width: 168, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 8, end: 12 } },
          { rect: { left: 114.93, top: 973.13, width: 168, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 12, end: 16 } },
          { rect: { left: 114.93, top: 993.93, width: 168, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 16, end: 20 } },
        ],
        contentHeight: 104.33,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
      {
        startPos: 20,
        endPos: 36,
        tcPr: {},
        widthPx: 413.53,
        lines: [
          { rect: { left: 297.2, top: 910.73, width: 336, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 20, end: 24 } },
          { rect: { left: 297.2, top: 931.53, width: 336, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 24, end: 28 } },
          { rect: { left: 297.2, top: 952.33, width: 336, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 28, end: 32 } },
          { rect: { left: 297.2, top: 973.13, width: 336, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 32, end: 36 } },
        ],
        contentHeight: 83.53,
        colIndex: 1,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
    ],
  } as any;
  const table = {
    startPos: 0,
    endPos: 36,
    totalWidthPx: 595.8,
    columnWidthsPx: [182.27, 413.53],
    tblPr: {
      borderInsideH: { type: 1, size: 4, color: "#000000" },
      borderBottom: { type: 1, size: 4, color: "#000000" },
    },
    rows: [row],
  } as any;

  const host = buildTableRowHost(
    table,
    row,
    0,
    107.73,
    {
      isLastVisible: true,
      borders: [
        '<line x1="0.00" y1="93.93" x2="595.80" y2="93.93" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="0.00" y1="0.00" x2="0.00" y2="93.93" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="182.27" y1="0.00" x2="182.27" y2="93.93" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="595.80" y1="0.00" x2="595.80" y2="93.93" stroke="#000000" stroke-width="0.67"/>',
      ],
    },
  );

  expect(host.rect.height).toBeCloseTo(104.66, 1);
  expect(host.cells[0]!.rect.height).toBeCloseTo(104.66, 1);
  expect(host.borders).toContain(
    '<line x1="0.00" y1="104.66" x2="595.80" y2="104.66" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(host.borders).toContain(
    '<line x1="182.27" y1="0.00" x2="182.27" y2="104.66" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("buildTableRowHost extends split fragments to the retained line-box bottom when text bottom is shallower", () => {
  const row = {
    topPx: 910.4,
    heightPx: 103.0,
    trPr: {},
    cells: [
      {
        startPos: 0,
        endPos: 4,
        tcPr: {},
        widthPx: 182.27,
        lines: [
          { rect: { left: 114.93, top: 910.73, width: 168, height: 31.2 }, baseline: 24.03, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 0, end: 1 }, glyphs: [] },
          { rect: { left: 114.93, top: 941.93, width: 168, height: 31.2 }, baseline: 24.03, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 1, end: 2 }, glyphs: [] },
          { rect: { left: 114.93, top: 973.13, width: 168, height: 31.2 }, baseline: 24.03, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 2, end: 3 }, glyphs: [] },
        ],
        contentHeight: 103.0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
      {
        startPos: 4,
        endPos: 24,
        tcPr: {},
        widthPx: 413.53,
        lines: [
          { rect: { left: 297.2, top: 910.73, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 4, end: 8 }, glyphs: [] },
          { rect: { left: 297.2, top: 931.53, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 8, end: 12 }, glyphs: [] },
          { rect: { left: 297.2, top: 952.33, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 12, end: 16 }, glyphs: [] },
          { rect: { left: 297.2, top: 973.13, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 16, end: 20 }, glyphs: [] },
          { rect: { left: 297.2, top: 993.93, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 20, end: 24 }, glyphs: [] },
        ],
        contentHeight: 103.0,
        colIndex: 1,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
    ],
  } as any;
  const table = {
    startPos: 0,
    endPos: 24,
    totalWidthPx: 595.8,
    columnWidthsPx: [182.27, 413.53],
    tblPr: {
      borderInsideH: { type: 1, size: 4, color: "#000000" },
      borderBottom: { type: 1, size: 4, color: "#000000" },
    },
    rows: [row],
  } as any;

  const host = buildTableRowHost(
    table,
    row,
    0,
    107.73,
    {
      borders: [
        '<line x1="0.00" y1="103.00" x2="595.80" y2="103.00" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="0.00" y1="0.00" x2="0.00" y2="103.00" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="182.27" y1="0.00" x2="182.27" y2="103.00" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="595.80" y1="0.00" x2="595.80" y2="103.00" stroke="#000000" stroke-width="0.67"/>',
      ],
    },
  );

  expect(host.rect.height).toBeCloseTo(104.66, 1);
  expect(host.cells[1]!.rect.height).toBeCloseTo(104.66, 1);
  expect(host.borders).toContain(
    '<line x1="0.00" y1="104.66" x2="595.80" y2="104.66" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(host.borders).toContain(
    '<line x1="182.27" y1="0.00" x2="182.27" y2="104.66" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("buildTableRowHost does not extend non-terminal split fragments into the next row band", () => {
  const row = {
    topPx: 910.4,
    heightPx: 40.67,
    trPr: {},
    cells: [
      {
        startPos: 0,
        endPos: 5,
        tcPr: {},
        widthPx: 95.67,
        lines: [
          { rect: { left: 120, top: 977.67, width: 74.67, height: 26.67 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 0, end: 5 }, glyphs: [] },
        ],
        contentHeight: 40.67,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
      {
        startPos: 5,
        endPos: 18,
        tcPr: {},
        widthPx: 472.13,
        lines: [
          { rect: { left: 215.67, top: 911.07, width: 198.99, height: 40 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 5, end: 18 }, glyphs: [] },
        ],
        contentHeight: 40.67,
        colIndex: 1,
        gridSpan: 3,
        rowSpan: 1,
        isMergeContinue: false,
      },
    ],
  } as any;
  const table = {
    startPos: 0,
    endPos: 40,
    totalWidthPx: 568.13,
    columnWidthsPx: [95.67, 184.73, 154.67, 133.06],
    tblPr: {
      borderInsideH: { type: 1, size: 4, color: "#000000" },
      borderBottom: { type: 1, size: 4, color: "#000000" },
    },
    rows: [
      row,
      {
        topPx: 951.07,
        heightPx: 120.66,
        trPr: {},
        cells: [],
      },
    ],
  } as any;

  const host = buildTableRowHost(
    table,
    row,
    0,
    112.8,
    {
      borders: [
        '<line x1="95.67" y1="40.67" x2="568.13" y2="40.67" stroke="#000000" stroke-width="0.67"/>',
      ],
    },
  );

  expect(host.rect.height).toBeCloseTo(40.67, 2);
  expect(host.cells[0]!.rect.height).toBeCloseTo(40.67, 2);
  expect(host.borders).toContain(
    '<line x1="95.67" y1="40.67" x2="568.13" y2="40.67" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("buildTableRowHost extends non-terminal split fragments when the retained line crosses the row band", () => {
  const row = {
    topPx: 910.4,
    heightPx: 93.93,
    trPr: {},
    cells: [
      {
        startPos: 0,
        endPos: 20,
        tcPr: {},
        widthPx: 182.27,
        lines: [
          { rect: { left: 114.93, top: 973.13, width: 168, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 0, end: 4 }, glyphs: [] },
          { rect: { left: 114.93, top: 993.93, width: 168, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 4, end: 8 }, glyphs: [] },
        ],
        contentHeight: 104.33,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
      {
        startPos: 20,
        endPos: 36,
        tcPr: {},
        widthPx: 413.53,
        lines: [],
        contentHeight: 0,
        colIndex: 1,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
    ],
  } as any;
  const table = {
    startPos: 0,
    endPos: 36,
    totalWidthPx: 595.8,
    columnWidthsPx: [182.27, 413.53],
    tblPr: {
      borderInsideH: { type: 1, size: 4, color: "#000000" },
      borderBottom: { type: 1, size: 4, color: "#000000" },
    },
    rows: [
      row,
      {
        topPx: 1004.33,
        heightPx: 125.47,
        trPr: {},
        cells: [],
      },
    ],
  } as any;

  const host = buildTableRowHost(
    table,
    row,
    0,
    107.73,
    {
      isLastVisible: true,
      borders: [
        '<line x1="0.00" y1="93.93" x2="595.80" y2="93.93" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="0.00" y1="0.00" x2="0.00" y2="93.93" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="182.27" y1="0.00" x2="182.27" y2="93.93" stroke="#000000" stroke-width="0.67"/>',
        '<line x1="595.80" y1="0.00" x2="595.80" y2="93.93" stroke="#000000" stroke-width="0.67"/>',
      ],
    },
  );

  expect(host.rect.height).toBeCloseTo(104.66, 1);
  expect(host.borders).toContain(
    '<line x1="0.00" y1="104.66" x2="595.80" y2="104.66" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("layoutTableRow records inner positioned table height on nested host sidecars in CSS px", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();
  const heightCache = new Map<number, number | undefined>();

  layoutTableRow(row, table, doc, resolver, measurer, 0, 0, 0, 0, undefined, heightCache);

  const directHeight = resolveNestedPositionedInnerTableHeightPx(
    doc,
    row.cells[0]!,
    row.nestedPositionedSlices?.[0]!,
    measurer,
    0,
    undefined,
    new Map<number, number | undefined>(),
  );

  expect(directHeight).toBeDefined();
  expect(directHeight).toBeGreaterThan(0);
  expect(row.nestedPositionedHostSidecars).toBeDefined();
  expect(row.nestedPositionedHostSidecars?.every((sidecar) => sidecar.innerTableHeight === directHeight)).toBe(true);
});

test("layoutTable propagates the same inner positioned table height to every shared nested host sidecar", async () => {
  const { doc, table } = await loadGov005Table();
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  const laidOut = layoutTable(table, doc, resolver, measurer, 0, 0, 0);

  const heights = laidOut.nestedPositionedHostSidecars.map((sidecar) => sidecar.innerTableHeight);
  expect(heights.every((height) => typeof height === "number" && height > 0)).toBe(true);
  expect(new Set(heights).size).toBe(1);
});

test("layoutTable propagates shared hostInnerRowGeometry for the gov-005 nested positioned host", async () => {
  const { doc, table } = await loadGov005Table();
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  const laidOut = layoutTable(table, doc, resolver, measurer, 0, 0, 0);

  const firstSidecar = laidOut.nestedPositionedHostSidecars[0]!;
  const hostInnerRows = firstSidecar.hostInnerRowGeometry;

  expect(hostInnerRows).toBeDefined();
  expect(laidOut.nestedPositionedHostSidecars.every((sidecar) => sidecar.hostInnerRowGeometry === hostInnerRows)).toBe(true);
  expect(hostInnerRows?.map((row) => row.docStartPos)).toEqual([14, 19, 20, 22, 24, 29]);
  expect(hostInnerRows?.map((row) => row.glyphCount)).toEqual([4, 0, 2, 1, 4, 0]);
  expect(hostInnerRows?.[0]?.widthPx).toBeCloseTo(69, 2);
  expect(hostInnerRows?.[1]?.widthPx).toBeCloseTo(138.93, 2);
  expect(hostInnerRows?.[2]?.widthPx).toBeCloseTo(38.87, 2);
  expect(hostInnerRows?.[3]?.widthPx).toBeCloseTo(38.87, 2);
  expect(hostInnerRows?.[4]?.widthPx).toBeCloseTo(69, 2);
  expect(hostInnerRows?.[5]?.widthPx).toBeCloseTo(138.93, 2);
});

test("buildProjectedCellSegmentStream stays bit-wise equivalent for original rows and follows fragment-level projection for host rows", async () => {
  const regularDoc = createStubTableDocument(
    [
      [{ text: "A" }, { text: "BC" }],
    ],
    {
      tableId: 1,
      gridColumnsTwip: [2400, 2400],
    },
  );
  const regularTable = scanTable(regularDoc, 0, regularDoc.text.length, 0)!;
  const regularRow = regularTable.rows[0]!;
  const regularLogicalCell = regularRow.logicalCellProjection!.logicalCells[0]!;
  const regularStream = buildProjectedCellSegmentStream(regularDoc, regularTable, regularRow, regularLogicalCell);

  expect(regularStream).toEqual({
    segments: splitCellSegments(
      regularDoc,
      regularRow.cells[0]!.startPos,
      regularRow.cells[0]!.endPos,
      regularTable.tblPr,
      regularRow.cells[0]!.nestedPositionedSliceRef,
    ),
    startPos: regularLogicalCell.startPos,
    endPos: regularLogicalCell.endPos,
    glyphCount: 1,
    rawIndicesCovered: [0],
  });

  const { doc, table } = await loadGov005Table();
  const projectedRow = table.rows[0]!;
  const projectedHostLogicalCell = projectedRow.logicalCellProjection!.logicalCells[0]!;
  const projectedHostStream = buildProjectedCellSegmentStream(doc, table, projectedRow, projectedHostLogicalCell);
  const projectedLogicalCell = projectedRow.logicalCellProjection!.logicalCells[1]!;
  const projectedStream = buildProjectedCellSegmentStream(doc, table, projectedRow, projectedLogicalCell);

  expect(projectedHostStream).toEqual({
    segments: [
      ...splitCellSegments(
        doc,
        14,
        projectedRow.cells[0]!.endPos,
        table.tblPr,
        projectedRow.cells[0]!.nestedPositionedSliceRef,
      ),
      ...splitCellSegments(
        doc,
        projectedRow.cells[1]!.startPos,
        projectedRow.cells[1]!.endPos,
        table.tblPr,
        projectedRow.cells[1]!.nestedPositionedSliceRef,
      ),
      ...splitCellSegments(
        doc,
        projectedRow.cells[2]!.startPos,
        projectedRow.cells[2]!.endPos,
        table.tblPr,
        projectedRow.cells[2]!.nestedPositionedSliceRef,
      ),
      ...splitCellSegments(
        doc,
        projectedRow.cells[3]!.startPos,
        projectedRow.cells[3]!.endPos,
        table.tblPr,
        projectedRow.cells[3]!.nestedPositionedSliceRef,
      ),
      ...splitCellSegments(
        doc,
        projectedRow.cells[4]!.startPos,
        projectedRow.cells[4]!.endPos,
        table.tblPr,
        projectedRow.cells[4]!.nestedPositionedSliceRef,
      ),
    ],
    startPos: projectedHostLogicalCell.startPos,
    endPos: projectedHostLogicalCell.endPos,
    glyphCount: expect.any(Number),
    rawIndicesCovered: [0, 1, 2, 3, 4],
  });
  expect(projectedHostStream.glyphCount).toBeGreaterThan(0);

  expect(projectedStream).toEqual({
    segments: [
      ...splitCellSegments(
        doc,
        0,
        14,
        table.tblPr,
        projectedRow.cells[0]!.nestedPositionedSliceRef,
      ),
      ...splitCellSegments(
        doc,
        projectedRow.cells[5]!.startPos,
        projectedRow.cells[5]!.endPos,
        table.tblPr,
        projectedRow.cells[5]!.nestedPositionedSliceRef,
      ),
    ],
    startPos: projectedLogicalCell.startPos,
    endPos: projectedLogicalCell.endPos,
    glyphCount: expect.any(Number),
    rawIndicesCovered: [0, 5],
  });
  expect(projectedStream.glyphCount).toBeGreaterThan(0);
});

test("layoutProjectedCellContent keeps projected text and host runs split without emitting outer-flow host lines", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const logicalCell = row.logicalCellProjection!.logicalCells[0]!;
  const stream = buildProjectedCellSegmentStream(doc, table, row, logicalCell);
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  expect(stream.segments.map((segment) => [segment.type, segment.startPos, segment.endPos])).toEqual([
    ["nestedPositionedHost", 14, 19],
    ["nestedPositionedHost", 19, 20],
    ["nestedPositionedHost", 20, 29],
    ["nestedPositionedHost", 29, 30],
    ["nestedPositionedHost", 30, 33],
    ["text", 33, 38],
  ]);

  const result = layoutProjectedCellContent(
    row.cells[0]!,
    table,
    stream,
    doc,
    resolver,
    measurer,
    0,
    0,
    logicalCell.widthPx,
    0,
    0,
    0,
    undefined,
    0,
    0,
    new Map(),
  );

  expect(result.lines.map((line) => [line.range.begin, line.range.end])).toEqual([[33, 38]]);
  expect(result.lines.every((line) => (line as { isNestedPositionedHost?: boolean }).isNestedPositionedHost !== true)).toBe(true);
  expect(result.nestedPositionedHostSidecars.map((sidecar) => [sidecar.startPos, sidecar.endPos, sidecar.innerTableId])).toEqual([
    [14, 19, 2],
    [19, 20, 2],
    [20, 29, 2],
    [29, 30, 2],
    [30, 33, 2],
  ]);
  expect(result.nestedPositionedHostSidecars.every((sidecar) => typeof sidecar.innerTableHeight === "number" && sidecar.innerTableHeight > 0)).toBe(true);
  expect(result.hostAdvancePx).toBeGreaterThan(0);
  expect(result.hostAdvancePx).toBeCloseTo(result.nestedPositionedHostSidecars[0]!.innerTableHeight!, 4);
});

test("layoutProjectedCellContent keeps hostAdvancePx at zero for projected logical cells without host segments", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const logicalCell = row.logicalCellProjection!.logicalCells[1]!;
  const stream = buildProjectedCellSegmentStream(doc, table, row, logicalCell);
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  const result = layoutProjectedCellContent(
    row.cells[logicalCell.rawCellIndices[0]]!,
    table,
    stream,
    doc,
    resolver,
    measurer,
    0,
    0,
    logicalCell.widthPx,
    0,
    0,
    0,
    undefined,
    0,
    logicalCell.rawCellIndices[0]!,
    new Map(),
  );

  expect(result.lines.map((line) => [line.range.begin, line.range.end])).toEqual([
    [0, 11],
    [12, 13],
    [13, 14],
    [38, 71],
    [71, 90],
    [90, 95],
  ]);
  expect(result.hostAdvancePx).toBe(0);
  expect(result.nestedPositionedHostSidecars).toEqual([]);
});

test("buildProjectedRowBlockTimeline keeps original rows as one identity block and splits gov-005 row0 into pre/post host blocks", async () => {
  const regularDoc = createStubTableDocument(
    [
      [{ text: "A" }, { text: "BC" }],
    ],
    {
      tableId: 1,
      gridColumnsTwip: [2400, 2400],
    },
  );
  const regularTable = scanTable(regularDoc, 0, regularDoc.text.length, 0)!;
  const regularRow = regularTable.rows[0]!;
  const measurer = new EstimationFontMeasurer();
  const regularTimeline = buildProjectedRowBlockTimeline(
    regularDoc,
    regularTable,
    regularRow,
    measurer,
  );

  expect(regularTimeline).toEqual([
    {
      kind: "identity",
      startPos: 0,
      endPos: regularDoc.text.length,
      cellStreams: [
        {
          logicalCellIndex: 0,
          startPos: regularRow.cells[0]!.startPos,
          endPos: regularRow.cells[0]!.endPos,
          glyphCount: 1,
          rawIndicesCovered: [0],
          hostAdvancePx: 0,
          segments: splitCellSegments(
            regularDoc,
            regularRow.cells[0]!.startPos,
            regularRow.cells[0]!.endPos,
            regularTable.tblPr,
            regularRow.cells[0]!.nestedPositionedSliceRef,
          ),
        },
        {
          logicalCellIndex: 1,
          startPos: regularRow.cells[1]!.startPos,
          endPos: regularRow.cells[1]!.endPos,
          glyphCount: 2,
          rawIndicesCovered: [1],
          hostAdvancePx: 0,
          segments: splitCellSegments(
            regularDoc,
            regularRow.cells[1]!.startPos,
            regularRow.cells[1]!.endPos,
            regularTable.tblPr,
            regularRow.cells[1]!.nestedPositionedSliceRef,
          ),
        },
      ],
    },
  ]);

  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const timeline = buildProjectedRowBlockTimeline(
    doc,
    table,
    row,
    new EstimationFontMeasurer(),
  );

  expect(timeline).toHaveLength(2);
  expect(timeline[0]).toEqual({
    kind: "pre-host",
    startPos: 0,
    endPos: 14,
    cellStreams: [
      {
        logicalCellIndex: 1,
        startPos: 0,
        endPos: 14,
        glyphCount: expect.any(Number),
        rawIndicesCovered: [0, 5],
        hostAdvancePx: 0,
        segments: [
          {
            type: "text",
            startPos: 0,
            endPos: 14,
          },
        ],
      },
    ],
  });
  expect(timeline[0]!.cellStreams[0]!.glyphCount).toBeGreaterThan(0);

  const sliceRef = row.nestedPositionedSlices![0]!;
  expect(timeline[1]).toEqual({
    kind: "post-host",
    startPos: 14,
    endPos: 95,
    cellStreams: [
      {
        logicalCellIndex: 0,
        startPos: 14,
        endPos: 38,
        glyphCount: expect.any(Number),
        rawIndicesCovered: [0, 1, 2, 3, 4],
        hostAdvancePx: expect.any(Number),
        segments: [
          { type: "nestedPositionedHost", startPos: 14, endPos: 19, nestedPositionedSliceRef: sliceRef },
          { type: "nestedPositionedHost", startPos: 19, endPos: 20, nestedPositionedSliceRef: sliceRef },
          { type: "nestedPositionedHost", startPos: 20, endPos: 29, nestedPositionedSliceRef: sliceRef },
          { type: "nestedPositionedHost", startPos: 29, endPos: 30, nestedPositionedSliceRef: sliceRef },
          { type: "nestedPositionedHost", startPos: 30, endPos: 33, nestedPositionedSliceRef: sliceRef },
          { type: "text", startPos: 33, endPos: 38 },
        ],
      },
      {
        logicalCellIndex: 1,
        startPos: 38,
        endPos: 95,
        glyphCount: expect.any(Number),
        rawIndicesCovered: [0, 5],
        hostAdvancePx: 0,
        segments: [
          { type: "text", startPos: 38, endPos: 95 },
        ],
      },
    ],
  });
  expect(timeline[1]!.cellStreams[0]!.glyphCount).toBeGreaterThan(0);
  expect(timeline[1]!.cellStreams[0]!.hostAdvancePx).toBeCloseTo(66.3333, 3);
  expect(timeline[1]!.cellStreams[1]!.glyphCount).toBeGreaterThan(0);
});

test("layoutProjectedRowBlockTimeline dry-runs gov-005 row0 with pre-host wide text first and narrow trailing text after the wide post-host block", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();
  const timeline = buildProjectedRowBlockTimeline(doc, table, row, measurer);
  const result = layoutProjectedRowBlockTimeline(
    row,
    table,
    timeline,
    doc,
    resolver,
    measurer,
    0,
    undefined,
    new Map(),
  );

  expect(result.blocks.map((block) => block.kind)).toEqual(["pre-host", "post-host"]);
  expect(result.blocks[0]!.cellResults.map((cellResult) => cellResult.lines.map((line) => [line.range.begin, line.range.end]))).toEqual([
    [
      [0, 11],
      [12, 13],
      [13, 14],
    ],
  ]);
  expect(result.blocks[1]!.cellResults.map((cellResult) => ({
    logicalCellIndex: cellResult.logicalCellIndex,
    ranges: cellResult.lines.map((line) => [line.range.begin, line.range.end]),
    hostAdvancePx: cellResult.hostAdvancePx,
  }))).toEqual([
    {
      logicalCellIndex: 0,
      ranges: [[33, 38]],
      hostAdvancePx: expect.any(Number),
    },
    {
      logicalCellIndex: 1,
      ranges: [
        [38, 71],
        [71, 90],
        [90, 95],
      ],
      hostAdvancePx: 0,
    },
  ]);

  const flatRanges = result.lines.map((line) => [line.range.begin, line.range.end]);
  expect(flatRanges).toEqual([
    [0, 11],
    [12, 13],
    [13, 14],
    [38, 71],
    [71, 90],
    [90, 95],
    [33, 38],
  ]);

  const postHostNarrowCell = result.blocks[1]!.cellResults[0]!;
  const postHostWideCell = result.blocks[1]!.cellResults[1]!;
  expect(postHostNarrowCell.hostAdvancePx).toBeCloseTo(66.3333, 3);
  expect(postHostNarrowCell.lines[0]!.rect.top).toBeGreaterThan(postHostWideCell.lines[2]!.rect.top);
  expect(result.nestedPositionedHostSidecars).toHaveLength(5);
});

test("buildProjectedRawCellFlowPlan assigns projected lines back to raw cells with hostAdvance staying on raw cell 0", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();
  const timeline = buildProjectedRowBlockTimeline(doc, table, row, measurer);
  const projectedLayout = layoutProjectedRowBlockTimeline(
    row,
    table,
    timeline,
    doc,
    resolver,
    measurer,
    0,
    undefined,
    new Map(),
  );

  const plan = buildProjectedRawCellFlowPlan(row, projectedLayout);
  expect(plan).toEqual([
    {
      rawCellIndex: 0,
      lineRanges: [
        { startPos: 0, endPos: 11 },
        { startPos: 12, endPos: 13 },
        { startPos: 13, endPos: 14 },
      ],
      hostAdvancePx: expect.any(Number),
    },
    {
      rawCellIndex: 4,
      lineRanges: [
        { startPos: 33, endPos: 38 },
      ],
      hostAdvancePx: 0,
    },
    {
      rawCellIndex: 5,
      lineRanges: [
        { startPos: 38, endPos: 71 },
        { startPos: 71, endPos: 90 },
        { startPos: 90, endPos: 95 },
      ],
      hostAdvancePx: 0,
    },
  ]);
  expect(plan[0]!.hostAdvancePx).toBeCloseTo(66.3333, 3);
});

test("buildProjectedLogicalCellAnchorPlan keeps the spanning host cell anchored on raw cell 0 and the wide logical cell on raw cell 5", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();
  const timeline = buildProjectedRowBlockTimeline(doc, table, row, measurer);
  const projectedLayout = layoutProjectedRowBlockTimeline(
    row,
    table,
    timeline,
    doc,
    resolver,
    measurer,
    0,
    undefined,
    new Map(),
  );

  const plan = buildProjectedLogicalCellAnchorPlan(row, projectedLayout);
  expect(plan).toEqual([
    {
      logicalCellIndex: 0,
      anchorRawCellIndex: 0,
      lineRanges: [
        { startPos: 33, endPos: 38 },
      ],
      hostAdvancePx: expect.any(Number),
    },
    {
      logicalCellIndex: 1,
      anchorRawCellIndex: 5,
      lineRanges: [
        { startPos: 0, endPos: 11 },
        { startPos: 12, endPos: 13 },
        { startPos: 13, endPos: 14 },
        { startPos: 38, endPos: 71 },
        { startPos: 71, endPos: 90 },
        { startPos: 90, endPos: 95 },
      ],
      hostAdvancePx: 0,
    },
  ]);
  expect(plan[0]!.hostAdvancePx).toBeCloseTo(66.3333, 3);
});

test("buildProjectedRowHeightContributionPlan uses hostAdvance for the host block instead of the full narrow-cell content height", async () => {
  const { doc, table } = await loadGov005Table();
  const row = table.rows[0]!;
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();
  const timeline = buildProjectedRowBlockTimeline(doc, table, row, measurer);
  const projectedLayout = layoutProjectedRowBlockTimeline(
    row,
    table,
    timeline,
    doc,
    resolver,
    measurer,
    0,
    undefined,
    new Map(),
  );

  const plan = buildProjectedRowHeightContributionPlan(row, projectedLayout);
  expect(plan.blocks).toEqual([
    {
      kind: "pre-host",
      contributionPx: expect.any(Number),
      cellEntries: [
        {
          logicalCellIndex: 1,
          mode: "contentHeight",
          contributionPx: expect.any(Number),
        },
      ],
    },
    {
      kind: "post-host",
      contributionPx: expect.any(Number),
      cellEntries: [
        {
          logicalCellIndex: 0,
          mode: "hostAdvance",
          contributionPx: expect.any(Number),
        },
        {
          logicalCellIndex: 1,
          mode: "contentHeight",
          contributionPx: expect.any(Number),
        },
      ],
    },
  ]);

  expect(plan.blocks[0]!.cellEntries[0]!.contributionPx).toBeCloseTo(64.4792, 3);
  expect(plan.blocks[1]!.cellEntries[0]!.contributionPx).toBeCloseTo(66.3333, 3);
  expect(plan.blocks[1]!.cellEntries[1]!.contributionPx).toBeCloseTo(55.2704, 3);
  expect(plan.blocks[1]!.contributionPx).toBeCloseTo(66.3333, 3);
  expect(plan.totalContributionPx).toBeCloseTo(130.8125, 3);
});

test("resolveProjectedRowWidthOverrides returns the original outer 2-column widths for the gov-005 host-projected row", async () => {
  const { doc, table } = await loadGov005Table();

  const overrides = resolveProjectedRowWidthOverrides(table, table.rows[0]!, doc, 0);

  expect(overrides).toEqual([
    twipsToPixels(2167),
    twipsToPixels(7433),
  ]);
});

test("resolveProjectedRowWidthOverrides reuses the original outer 2-column widths for the merge-continue row under a host-projected row", async () => {
  const { doc, table } = await loadGov005Table();

  const overrides = resolveProjectedRowWidthOverrides(table, table.rows[1]!, doc, 1);

  expect(overrides).toEqual([
    twipsToPixels(2167),
    twipsToPixels(7433),
  ]);
});

test("layoutTableRow uses the projected outer width for the gov-005 merge-continue row", async () => {
  const { doc, table } = await loadGov005Table();
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();
  const section = doc.getSectionGeometry(0);
  const tableLeft = getTableLeft(table, twipsToPixels(section.marginLeft), twipsToPixels(section.contentWidth));
  const firstRow = table.rows[0]!;
  const secondRow = table.rows[1]!;

  layoutTableRow(firstRow, table, doc, resolver, measurer, tableLeft, twipsToPixels(section.marginTop), 0, 0, undefined, new Map());
  layoutTableRow(
    secondRow,
    table,
    doc,
    resolver,
    measurer,
    tableLeft,
    twipsToPixels(section.marginTop) + firstRow.heightPx,
    1,
    0,
    undefined,
    new Map(),
  );
  const host = buildTableRowHost(table, secondRow, 1, tableLeft);

  expect(secondRow.effectiveCellWidthsPx).toEqual([
    expect.closeTo(twipsToPixels(2167), 4),
    expect.closeTo(twipsToPixels(7433), 4),
  ]);
  expect(secondRow.cells[1]!.lines.map((line) => [line.range.begin, line.range.end])).toEqual([[96, 127]]);
  expect(host.cells).toHaveLength(2);
  expect(host.cells[1]!.rect.left).toBeCloseTo(tableLeft + twipsToPixels(2167), 4);
  expect(host.cells[1]!.rect.width).toBeCloseTo(twipsToPixels(7433), 4);
});

test("layoutTable keeps gov-005 projected header row borders on the logical cell band", async () => {
  const { doc, table } = await loadGov005Table();
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();
  const section = doc.getSectionGeometry(0);
  const pageLeft = twipsToPixels(section.marginLeft);
  const contentWidth = twipsToPixels(section.contentWidth);
  const laidOut = layoutTable(
    table,
    doc,
    resolver,
    measurer,
    pageLeft,
    twipsToPixels(section.marginTop),
    contentWidth,
  );

  const row0Host = laidOut.tableHosts[0]!;
  const row1Host = laidOut.tableHosts[1]!;

  expect(row0Host.borders).toContain(
    '<line x1="94.20" y1="82.60" x2="238.67" y2="82.60" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(row0Host.borders).toContain(
    '<line x1="238.67" y1="82.60" x2="734.20" y2="82.60" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(row1Host.borders).toContain(
    '<line x1="238.67" y1="148.94" x2="734.20" y2="148.94" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(row1Host.borders).toContain(
    '<line x1="94.20" y1="186.27" x2="238.67" y2="186.27" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(row1Host.borders).toContain(
    '<line x1="238.67" y1="186.27" x2="734.20" y2="186.27" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(row1Host.borders).not.toContain(
    '<line x1="153.13" y1="148.94" x2="355.27" y2="148.94" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("resolveProjectedRowWidthOverrides returns undefined for ordinary sample rows", async () => {
  const { doc, table } = await loadSampleTable();

  const overrides = resolveProjectedRowWidthOverrides(table, table.rows[0]!, doc, 0);

  expect(overrides).toBeUndefined();
});

test("scanTable keeps canonical WPS pct grids unscaled and applies the auto rgdxa offset", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
      ],
    ],
    {
      width: { type: 2, width: 5000 },
      gridColumnsTwip: [2400, 2400, 3722],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 320);

  expect(table).not.toBeNull();
  expect(table?.columnWidthsPx[0]).toBeCloseTo(twipsToPixels(2400), 4);
  expect(table?.columnWidthsPx[1]).toBeCloseTo(twipsToPixels(2400), 4);
  expect(table?.columnWidthsPx[2]).toBeCloseTo(twipsToPixels(3722), 4);
  expect(table?.totalWidthPx).toBeCloseTo(twipsToPixels(8522), 4);
  expect(table?.leftOffsetPx).toBeCloseTo(-twipsToPixels(108), 4);
});

test("scanTable keeps near-full-width fixed-layout pct grids unscaled and applies the auto rgdxa offset", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
        { text: "D" },
        { text: "E" },
        { text: "F" },
      ],
    ],
    {
      width: { type: 2, width: 4997 },
      layout: 1,
      gridColumnsTwip: [517, 702, 5132, 482, 944, 1176],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 320);

  expect(table).not.toBeNull();
  expect(table?.preserveWpsPctGridLayout).toBe(true);
  expect(table?.columnWidthsPx).toEqual([
    twipsToPixels(517),
    twipsToPixels(702),
    twipsToPixels(5132),
    twipsToPixels(482),
    twipsToPixels(944),
    twipsToPixels(1176),
  ]);
  expect(table?.totalWidthPx).toBeCloseTo(twipsToPixels(517 + 702 + 5132 + 482 + 944 + 1176), 4);
  expect(table?.leftOffsetPx).toBeCloseTo(-twipsToPixels(108), 4);
});

test("scanTable keeps centered near-full-width pct grids on their explicit tblGrid when wider than the content area", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
        { text: "D" },
      ],
    ],
    {
      width: { type: 2, width: 4999 },
      layout: 0,
      jc: 1,
      gridColumnsTwip: [457, 1021, 1183, 6295],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 572);

  expect(table).not.toBeNull();
  expect(table?.preserveWpsPctGridLayout).toBe(true);
  expect(table?.columnWidthsPx).toEqual([
    twipsToPixels(457),
    twipsToPixels(1021),
    twipsToPixels(1183),
    twipsToPixels(6295),
  ]);
  expect(table?.totalWidthPx).toBeCloseTo(twipsToPixels(457 + 1021 + 1183 + 6295), 4);
  expect(table?.leftOffsetPx).toBeCloseTo(-twipsToPixels(108), 4);
});

test("scanTable still scales left-aligned auto-layout pct grids to the preferred table width", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
        { text: "D" },
      ],
    ],
    {
      width: { type: 2, width: 4999 },
      layout: 0,
      jc: 0,
      gridColumnsTwip: [457, 1021, 1183, 6295],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 572);

  expect(table).not.toBeNull();
  expect(table?.preserveWpsPctGridLayout).toBe(false);
  expect(table?.totalWidthPx).toBeCloseTo(572 * 4999 / 5000, 4);
  expect(table?.leftOffsetPx).toBeCloseTo(0, 4);
});

test("scanTable keeps left-aligned near-full-width pct grids when raw tblGrid includes default cell margins", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
        { text: "D" },
      ],
    ],
    {
      width: { type: 2, width: 4997 },
      layout: 0,
      jc: 0,
      cellMarginLeft: 108,
      cellMarginRight: 108,
      gridColumnsTwip: [888, 4739, 2287, 1039],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 582.8);

  expect(table).not.toBeNull();
  expect(table?.preserveWpsPctGridLayout).toBe(true);
  expect(table?.columnWidthsPx).toEqual([
    twipsToPixels(888),
    twipsToPixels(4739),
    twipsToPixels(2287),
    twipsToPixels(1039),
  ]);
  expect(table?.totalWidthPx).toBeCloseTo(twipsToPixels(888 + 4739 + 2287 + 1039), 4);
  expect(table?.leftOffsetPx).toBeCloseTo(-twipsToPixels(108), 4);
});

test("scanTable offsets preserved pct grids by their actual left cell margin", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
        { text: "D" },
        { text: "E" },
      ],
    ],
    {
      width: { type: 2, width: 4997 },
      layout: 0,
      jc: 0,
      cellMarginLeft: 15,
      cellMarginRight: 15,
      gridColumnsTwip: [531, 1065, 5582, 575, 1028],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 582.8);

  expect(table).not.toBeNull();
  expect(table?.preserveWpsPctGridLayout).toBe(true);
  expect(table?.totalWidthPx).toBeCloseTo(twipsToPixels(531 + 1065 + 5582 + 575 + 1028), 4);
  expect(table?.leftOffsetPx).toBeCloseTo(-twipsToPixels(15), 4);
});

test("scanTable keeps centered auto-width tables on their explicit tblGrid widths", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A", tcPr: { width: { type: 1, width: 1522 } } },
        { text: "B", tcPr: { width: { type: 1, width: 3005 } } },
        { text: "C", tcPr: { width: { type: 1, width: 2488 } } },
        { text: "D", tcPr: { width: { type: 1, width: 2159 } } },
      ],
      [
        { text: "E", tcPr: { width: { type: 1, width: 1522 }, verticalMerge: 2 } },
        { text: "F", tcPr: { width: { type: 1, width: 7652 }, gridSpan: 3 } },
      ],
    ],
    {
      width: { type: 0, width: 0 },
      jc: 1,
      gridColumnsTwip: [1435, 2771, 2320, 1996],
      cellMarginLeft: 108,
      cellMarginRight: 108,
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 572);

  expect(table).not.toBeNull();
  expect(table?.columnWidthsPx).toEqual([
    twipsToPixels(1435),
    twipsToPixels(2771),
    twipsToPixels(2320),
    twipsToPixels(1996),
  ]);
  expect(table?.rows[1]?.cells[1]?.widthPx).toBeCloseTo(
    twipsToPixels(2771 + 2320 + 1996),
    4,
  );
});

test("scanTable applies the extra auto rgdxa offset for dxa form tables with negative tblInd", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
        { text: "D" },
        { text: "E" },
      ],
    ],
    {
      width: { type: 1, width: 8580 },
      indent: -108,
      cellMarginLeft: 108,
      cellMarginRight: 61,
      gridColumnsTwip: [804, 1142, 2556, 1271, 2807],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 572);

  expect(table).not.toBeNull();
  expect(table?.preserveWpsPctGridLayout).toBe(false);
  expect(table?.leftOffsetPx).toBeCloseTo(-twipsToPixels(216), 4);
});

test("scanTable applies the extra auto rgdxa offset for fixed-width form tables with mildly negative tblInd", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
      ],
    ],
    {
      width: { type: 1, width: 8937 },
      indent: -76,
      cellMarginLeft: 108,
      cellMarginRight: 108,
      gridColumnsTwip: [2734, 11, 6192],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 572);

  expect(table).not.toBeNull();
  expect(table?.preserveWpsPctGridLayout).toBe(false);
  expect(table?.leftOffsetPx).toBeCloseTo(-twipsToPixels(184), 4);
});

test("scanTable applies the auto rgdxa offset for left-aligned auto-width tables without explicit cell margins", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B" },
        { text: "C" },
      ],
    ],
    {
      width: { type: 0, width: 0 },
      gridColumnsTwip: [1980, 2265, 4815],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 572);

  expect(table).not.toBeNull();
  expect(table?.preserveWpsPctGridLayout).toBe(false);
  expect(table?.leftOffsetPx).toBeCloseTo(-twipsToPixels(108), 4);
});

test("getTableLeft keeps WPS center alignment even when the table is wider than the content area", () => {
  const table: Table = {
    tblPr: { jc: 1 },
    rows: [],
    startPos: 0,
    endPos: 0,
    totalWidthPx: 589.3333333333333,
    leftOffsetPx: 0,
    columnWidthsPx: [],
  };

  expect(getTableLeft(table, 120, 553.7333333333333)).toBeCloseTo(102.2, 4);
});

test("scanTable keeps hidden positioned-table row-end markers inside the table range", () => {
  const tblPr: WpsTableProperties = {
    positioning: {
      tblpY: 0,
      vertAnchor: "page",
    },
  };
  const doc = {
    text: "A\rB\r\b\b",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getFloatingAnchorAt() {
      return undefined;
    },
    getChpxAt(pos: number) {
      if (pos >= 4) {
        return { vanish: 1 };
      }
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 0 && pos < 2) {
        return {
          tableRow: {
            tblPr,
            trPr: {},
            tcPr: {},
            isCellEnd: true,
          },
        };
      }
      if (pos >= 2 && pos < 4) {
        return {
          tableRow: {
            tblPr,
            trPr: {},
            tcPr: {},
            isCellEnd: true,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;

  const table = scanTable(doc, 0, doc.text.length, 0);

  expect(table).not.toBeNull();
  expect(table?.rows).toHaveLength(2);
  expect(table?.rows[0]?.cells[0]?.endPos).toBe(2);
  expect(table?.rows[1]?.cells[0]?.endPos).toBe(4);
  expect(table?.endPos).toBe(6);
});

test("layoutTableRow keeps exact and non-exact row heights below the old 20px floor", () => {
  const doc = createStubLayoutDocument("A\r");
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  const exactRow: Table["rows"][number] = {
    cells: [{
      startPos: 0,
      endPos: 2,
      tcPr: {
        borderTop: NO_BORDER,
        borderBottom: NO_BORDER,
        borderLeft: NO_BORDER,
        borderRight: NO_BORDER,
      },
      widthPx: 80,
      lines: [],
      contentHeight: 0,
      colIndex: 0,
      gridSpan: 1,
      rowSpan: 1,
      isMergeContinue: false,
    }],
    trPr: { height: { val: 120, hRule: "exact" } },
    heightPx: 0,
    topPx: 0,
  };
  const exactTable: Table = {
    tblPr: {},
    rows: [exactRow],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  layoutTableRow(exactRow, exactTable, doc, resolver, measurer, 0, 0, 0);
  expect(exactRow.heightPx).toBeCloseTo(twipsToPixels(120), 4);

  const atLeastRow: Table["rows"][number] = {
    cells: [{
      startPos: 0,
      endPos: 2,
      tcPr: {
        borderTop: NO_BORDER,
        borderBottom: NO_BORDER,
        borderLeft: NO_BORDER,
        borderRight: NO_BORDER,
      },
      widthPx: 80,
      lines: [],
      contentHeight: 0,
      colIndex: 0,
      gridSpan: 1,
      rowSpan: 1,
      isMergeContinue: false,
    }],
    trPr: { height: { val: 180, hRule: "atLeast" } },
    heightPx: 0,
    topPx: 0,
  };
  const atLeastTable: Table = {
    tblPr: {},
    rows: [atLeastRow],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  layoutTableRow(atLeastRow, atLeastTable, doc, resolver, measurer, 0, 0, 0);
  expect(atLeastRow.heightPx).toBeCloseTo(twipsToPixels(180), 4);

  const autoRow: Table["rows"][number] = {
    cells: [{
      startPos: 0,
      endPos: 2,
      tcPr: {
        borderTop: NO_BORDER,
        borderBottom: NO_BORDER,
        borderLeft: NO_BORDER,
        borderRight: NO_BORDER,
      },
      widthPx: 80,
      lines: [],
      contentHeight: 0,
      colIndex: 0,
      gridSpan: 1,
      rowSpan: 1,
      isMergeContinue: false,
    }],
    trPr: { height: { val: 180, hRule: "auto" } },
    heightPx: 0,
    topPx: 0,
  };
  const autoTable: Table = {
    tblPr: {},
    rows: [autoRow],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  layoutTableRow(autoRow, autoTable, doc, resolver, measurer, 0, 0, 0);
  expect(autoRow.heightPx).toBeCloseTo(twipsToPixels(180), 4);
});

test("layoutTableRow keeps exact spacing for empty cell paragraphs", () => {
  const doc = createStubTableDocument(
    [[{
      text: "",
      tcPr: {
        borderTop: NO_BORDER,
        borderBottom: NO_BORDER,
        borderLeft: NO_BORDER,
        borderRight: NO_BORDER,
      },
    }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "exact" as const,
          value: 600,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table = scanTable(doc, 0, doc.text.length, 0)!;
  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(twipsToPixels(600), 4);
});

test("layoutTableRow snaps auto-spaced cell paragraphs to the section grid", () => {
  const doc = createStubTableDocument(
    [[{ text: "A" }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        snapToGrid: true,
        lineSpacing: {
          rule: "auto" as const,
          value: 240,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table = scanTable(doc, 0, doc.text.length, 0)!;
  layoutTableRow(
    table.rows[0]!,
    table,
    doc,
    resolver,
    createStubMeasurer(),
    0,
    0,
    0,
    0,
    {
      gridHeightTw: 312,
      gridSnapMode: 1,
      gridCharWidthPx: 0,
    },
  );

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(twipsToPixels(312), 4);
});

test("layoutTableRow advances cell paragraphs by their after-space", () => {
  const doc = {
    text: "A\rB\r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 0 && pos < 4) {
        return {
          tableRow: {
            tblPr: { gridColumnsTwip: [1200] },
            trPr: {},
            tcPr: {},
            isCellEnd: pos === 3,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 240,
        },
        paraMarginAfter: 55,
      };
    },
  } as unknown as PropertyResolverType;

  const table: Table = {
    tblPr: { gridColumnsTwip: [1200] },
    rows: [{
      cells: [{
        startPos: 0,
        endPos: doc.text.length,
        tcPr: {},
        widthPx: 80,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: doc.text.length,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };
  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubMeasurer(), 0, 0, 0);

  const [firstLine, secondLine] = table.rows[0]!.cells[0]!.lines;
  expect(secondLine).toBeDefined();
  expect(secondLine!.rect.top - firstLine!.rect.top).toBeCloseTo(
    firstLine!.rect.height + twipsToPixels(55),
    4,
  );
});

test("layoutTableRow uses para-mark bottom bands for whitespace-only table lines", () => {
  const doc = {
    text: " \r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 0 && pos < 2) {
        return {
          tableRow: {
            tblPr: { gridColumnsTwip: [1200] },
            trPr: {},
            tcPr: {},
            isCellEnd: pos === 1,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    ...createStubResolver(),
    resolveChpx(pos: number) {
      return {
        ...TEST_CHPX,
        font: {
          family: "Test Serif",
          sizePx: pos === 0 ? 1 : 20,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 259,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table: Table = {
    tblPr: { gridColumnsTwip: [1200] },
    rows: [{
      cells: [{
        startPos: 0,
        endPos: 2,
        tcPr: {},
        widthPx: 80,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };
  layoutTableRow(table.rows[0]!, table, doc, resolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics(font) {
      return {
        ascent: font.sizePx,
        descent: font.sizePx / 2,
      };
    },
    getDetailedFontMetrics(font) {
      if (font.sizePx === 20) {
        return {
          ascent: 32,
          descent: 11,
          height: 43,
          measureAscent: 27,
          measureDescent: 6,
          external: 5,
        };
      }
      return undefined;
    },
  }, 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(41.0083, 3);
  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(29.4067, 3);
});

test("layoutTableRow uses para-mark bottom bands for pure empty table lines", () => {
  const doc = {
    text: "\r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      if (pos === 0) {
        return {
          tableRow: {
            tblPr: { gridColumnsTwip: [1200] },
            trPr: {},
            tcPr: {},
            isCellEnd: true,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "Test Serif",
          sizePx: 20,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 259,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table: Table = {
    tblPr: { gridColumnsTwip: [1200] },
    rows: [{
      cells: [{
        startPos: 0,
        endPos: 1,
        tcPr: {},
        widthPx: 80,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 1,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };
  layoutTableRow(table.rows[0]!, table, doc, resolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics(font) {
      return {
        ascent: font.sizePx,
        descent: font.sizePx / 2,
      };
    },
    getDetailedFontMetrics() {
      return {
        ascent: 32,
        descent: 11,
        height: 43,
        measureAscent: 27,
        measureDescent: 6,
        external: 5,
      };
    },
  }, 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.glyphs).toHaveLength(0);
  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(41.0083, 3);
  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(29.4067, 3);
});

test("layoutTableRow uses measured-ascent bands for auto-360 short CJK labels", () => {
  const doc = {
    text: "拟稿人\r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 0 && pos < 4) {
        return {
          tableRow: {
            tblPr: { gridColumnsTwip: [1200] },
            trPr: {},
            tcPr: { vertAlign: 1 },
            isCellEnd: pos === 3,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "Test Serif",
          sizePx: 14,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 360,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table: Table = {
    tblPr: { gridColumnsTwip: [1200] },
    rows: [{
      cells: [{
        startPos: 0,
        endPos: 4,
        tcPr: { vertAlign: 1 },
        widthPx: 80,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 4,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };
  layoutTableRow(table.rows[0]!, table, doc, resolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics() {
      return {
        ascent: 15,
        descent: 5,
      };
    },
    getDetailedFontMetrics() {
      return {
        ascent: 15,
        descent: 5,
        height: 20,
        measureAscent: 12,
        measureDescent: 2,
        external: 3,
      };
    },
  }, 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(25.5, 3);
});

test("layoutTableRow uses the section grid band for regular Song auto-240 table text", () => {
  const doc = createStubTableDocument(
    [[{ text: "普通宋体" }]],
    { gridColumnsTwip: [2400] },
  );
  const table = scanTable(doc, 0, doc.text.length, 240)!;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "宋体",
          sizePx: 16,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 240,
        },
        snapToGrid: false,
      };
    },
  } as unknown as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, {
    measureChar() {
      return 16;
    },
    getFontMetrics() {
      return {
        ascent: 18,
        descent: 5,
      };
    },
  }, 0, 0, 0, 0, {
    gridHeightTw: 312,
    gridSnapMode: 2,
    gridCharWidthPx: 0,
  });

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(twipsToPixels(312), 4);
});

test("layoutTableRow keeps small regular Song auto-240 table baselines on natural metrics", () => {
  const doc = createStubTableDocument(
    [[{ text: "小号宋体" }]],
    { gridColumnsTwip: [2400] },
  );
  const table = scanTable(doc, 0, doc.text.length, 240)!;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "宋体",
          sizePx: 12,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 240,
        },
      };
    },
  } as unknown as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, {
    measureChar() {
      return 12;
    },
    getFontMetrics() {
      return {
        ascent: 13,
        descent: 4,
      };
    },
  }, 0, 0, 0, 0, {
    gridHeightTw: 312,
    gridSnapMode: 2,
    gridCharWidthPx: 0,
  });

  const line = table.rows[0]!.cells[0]!.lines[0]!;
  expect(line.rect.height).toBeCloseTo(twipsToPixels(312), 4);
  expect(line.baseline).toBeCloseTo(13 + (twipsToPixels(312) - 17) / 2, 4);
});

test("layoutTableRow uses fixed-middle measured-ascent bands for auto-360 mask/date labels", () => {
  const doc = {
    text: "**\x072019-10-12\r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 0 && pos < 3) {
        return {
          tableRow: {
            tblPr: { gridColumnsTwip: [1200, 2400] },
            trPr: {},
            tcPr: { vertAlign: 1 },
            isCellEnd: pos === 2,
          },
        };
      }
      if (pos >= 3 && pos < 14) {
        return {
          tableRow: {
            tblPr: { gridColumnsTwip: [1200, 2400] },
            trPr: {},
            tcPr: { vertAlign: 1 },
            isCellEnd: pos === 13,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "Test Serif",
          sizePx: 14,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 360,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table: Table = {
    tblPr: { gridColumnsTwip: [1200, 2400] },
    rows: [{
      cells: [
        {
          startPos: 0,
          endPos: 3,
          tcPr: { vertAlign: 1 },
          widthPx: 80,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: false,
        },
        {
          startPos: 3,
          endPos: 14,
          tcPr: { vertAlign: 1 },
          widthPx: 160,
          lines: [],
          contentHeight: 0,
          colIndex: 1,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: false,
        },
      ],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 14,
    totalWidthPx: 240,
    leftOffsetPx: 0,
    columnWidthsPx: [80, 160],
  };
  layoutTableRow(table.rows[0]!, table, doc, resolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics() {
      return {
        ascent: 15,
        descent: 5,
      };
    },
    getDetailedFontMetrics() {
      return {
        ascent: 15,
        descent: 5,
        height: 20,
        measureAscent: 12,
        measureDescent: 2,
        external: 3,
      };
    },
  }, 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(25.5, 3);
  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(12.75, 3);
  expect(table.rows[0]!.cells[1]!.lines[0]!.rect.height).toBeCloseTo(25.5, 3);
  expect(table.rows[0]!.cells[1]!.lines[0]!.baseline).toBeCloseTo(12.75, 3);
});

test("layoutTableRow uses measured-ascent bands for auto-259 short CJK labels", () => {
  const doc = {
    text: "文件编号\r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 0 && pos < 5) {
        return {
          tableRow: {
            tblPr: { gridColumnsTwip: [2400] },
            trPr: {},
            tcPr: { vertAlign: 1 },
            isCellEnd: pos === 4,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "Test Serif",
          sizePx: 14,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 259,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table: Table = {
    tblPr: { gridColumnsTwip: [2400] },
    rows: [{
      cells: [{
        startPos: 0,
        endPos: 5,
        tcPr: { vertAlign: 1 },
        widthPx: 160,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 5,
    totalWidthPx: 160,
    leftOffsetPx: 0,
    columnWidthsPx: [160],
  };
  layoutTableRow(table.rows[0]!, table, doc, resolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics() {
      return {
        ascent: 15,
        descent: 5,
      };
    },
    getDetailedFontMetrics() {
      return {
        ascent: 15,
        descent: 5,
        height: 20,
        measureAscent: 12,
        measureDescent: 2,
        external: 3,
      };
    },
  }, 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(18.3458, 3);
});

test("layoutTableRow uses measured-ascent bands for auto-317 single CJK labels", () => {
  const doc = {
    text: "负\r",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt() {
      return {};
    },
    getPapxAt(pos: number) {
      if (pos >= 0 && pos < 2) {
        return {
          tableRow: {
            tblPr: { gridColumnsTwip: [1200] },
            trPr: {},
            tcPr: { vertAlign: 1 },
            isCellEnd: pos === 1,
          },
        };
      }
      return {};
    },
  } as unknown as LayoutDocument;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "Test Serif",
          sizePx: 14,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 317,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table: Table = {
    tblPr: { gridColumnsTwip: [1200] },
    rows: [{
      cells: [{
        startPos: 0,
        endPos: 2,
        tcPr: { vertAlign: 1 },
        widthPx: 80,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };
  layoutTableRow(table.rows[0]!, table, doc, resolver, {
    measureChar() {
      return 10;
    },
    getFontMetrics() {
      return {
        ascent: 15,
        descent: 5,
      };
    },
    getDetailedFontMetrics() {
      return {
        ascent: 15,
        descent: 5,
        height: 20,
        measureAscent: 12,
        measureDescent: 2,
        external: 3,
      };
    },
  }, 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(22.4542, 3);
});

test("layoutTableRow emits placeholder TableLine entries for empty non-last cells", () => {
  const doc = createStubTableDocument(
    [[
      { text: "" },
      { text: "A" },
    ]],
    {
      gridColumnsTwip: [1200, 1200],
    },
  );

  const table = scanTable(doc, 0, doc.text.length, 0)!;
  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines).toHaveLength(1);
  expect(table.rows[0]!.cells[0]!.lines[0]).toMatchObject({
    range: { begin: 0, end: 1 },
    isTableLine: true,
  });
  expect(table.rows[0]!.cells[0]!.lines[0]!.glyphs).toHaveLength(0);
  expect(table.rows[0]!.cells[1]!.lines[0]!.isTableLine).toBe(true);
});

test("layoutTableRow preserves natural height for empty exact single-spacing cell paragraphs", () => {
  const doc = createStubTableDocument(
    [[{
      text: "",
      tcPr: {
        borderTop: NO_BORDER,
        borderBottom: NO_BORDER,
        borderLeft: NO_BORDER,
        borderRight: NO_BORDER,
      },
    }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "exact" as const,
          value: 240,
        },
      };
    },
  } as unknown as PropertyResolverType;

  const table = scanTable(doc, 0, doc.text.length, 0)!;
  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(8, 4);
});

test("layoutTableRow keeps cell top and bottom margins outside exact and atLeast row heights", () => {
  const exactDoc = createStubTableDocument(
    [[{
      text: "A",
      tcPr: {
        borderTop: NO_BORDER,
        borderBottom: NO_BORDER,
        borderLeft: NO_BORDER,
        borderRight: NO_BORDER,
        marginTop: 120,
        marginBottom: 180,
      },
      trPr: { height: { val: 240, hRule: "exact" } },
    }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const exactTable = scanTable(exactDoc, 0, exactDoc.text.length, 0)!;

  layoutTableRow(exactTable.rows[0]!, exactTable, exactDoc, createStubResolver(), createStubMeasurer(), 0, 0, 0);
  expect(exactTable.rows[0]!.heightPx).toBeCloseTo(twipsToPixels(240 + 120 + 180), 4);

  const atLeastDoc = createStubTableDocument(
    [[{
      text: "A",
      tcPr: {
        borderTop: NO_BORDER,
        borderBottom: NO_BORDER,
        borderLeft: NO_BORDER,
        borderRight: NO_BORDER,
        marginTop: 120,
        marginBottom: 180,
      },
      trPr: { height: { val: 240, hRule: "atLeast" } },
    }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const atLeastTable = scanTable(atLeastDoc, 0, atLeastDoc.text.length, 0)!;

  layoutTableRow(atLeastTable.rows[0]!, atLeastTable, atLeastDoc, createStubResolver(), createStubMeasurer(), 0, 0, 0);
  expect(atLeastTable.rows[0]!.heightPx).toBeCloseTo(twipsToPixels(240 + 120 + 180), 4);
});

test("layoutTableRow uses one collapsed border band for zero-margin centered atLeast rows", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID002_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const doc = createLayoutDocument(wpsOutput);
  const resolver = new PropertyResolver(doc);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => doc.getFontMetricsByName(name),
  });
  const section = doc.getSectionGeometry(0);
  const table = scanTable(doc, 50411, 51386, twipsToPixels(section.contentWidth))!;
  const tableLeft = getTableLeft(table, twipsToPixels(section.marginLeft), twipsToPixels(section.contentWidth));

  layoutTableRow(table.rows[1]!, table, doc, resolver, measurer, tableLeft, 0, 1, 80, {
    gridHeightTw: section.gridHeightTw,
    gridSnapMode: section.gridSnapMode,
    gridCharWidthPx: twipsToPixels(section.gridCharWidthTw),
  }, new Map());

  expect(table.rows[1]!.heightPx).toBeCloseTo(twipsToPixels(322), 4);
});

test("layoutTableRow accounts for WPS page-bottom text height inside tight auto-spaced cells", () => {
  const doc = createStubLayoutDocument("A\r");
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 200,
        },
      };
    },
  } as unknown as PropertyResolverType;
  const measurer = createStubMeasurer();

  const row: Table["rows"][number] = {
    cells: [{
      startPos: 0,
      endPos: 2,
      tcPr: {},
      widthPx: 80,
      lines: [],
      contentHeight: 0,
      colIndex: 0,
      gridSpan: 1,
      rowSpan: 1,
      isMergeContinue: false,
    }],
    trPr: {},
    heightPx: 0,
    topPx: 0,
  };
  const table: Table = {
    tblPr: {},
    rows: [row],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  layoutTableRow(row, table, doc, resolver, measurer, 0, 0, 0);

  expect(row.cells[0]?.contentHeight).toBeCloseTo(8, 4);
  expect(row.heightPx).toBeCloseTo(8, 4);
});

test("layoutTableRow clamps centered auto-216 table lines to their line box height", () => {
  const doc = createStubLayoutDocument("A\r");
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: {
          rule: "auto" as const,
          value: 216,
        },
        textAlign: 2,
      };
    },
  } as unknown as PropertyResolverType;
  const measurer = createStubMeasurer();

  const row: Table["rows"][number] = {
    cells: [{
      startPos: 0,
      endPos: 2,
      tcPr: {},
      widthPx: 80,
      lines: [],
      contentHeight: 0,
      colIndex: 0,
      gridSpan: 1,
      rowSpan: 1,
      isMergeContinue: false,
    }],
    trPr: {},
    heightPx: 0,
    topPx: 0,
  };
  const table: Table = {
    tblPr: {},
    rows: [row],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  layoutTableRow(row, table, doc, resolver, measurer, 0, 0, 0);

  expect(row.cells[0]?.contentHeight).toBeCloseTo(7.8666666667, 4);
  expect(row.heightPx).toBeCloseTo(7.8666666667, 4);
});

test("layoutTableRow rebalances top-aligned auto-261 Fangsong CJK table baselines before calcBaseLinePos", () => {
  const doc = createStubTableDocument(
    [[{ text: "询问抵押人", tcPr: { vertAlign: 0 } }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "方正仿宋_GB2312",
          sizePx: 14,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        alignMode: 3,
        lineSpacing: { rule: "auto", value: 261 },
      };
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubFangsongMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(19.7925, 4);
  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(13.72007, 4);
  expect(table.rows[0]!.cells[0]!.lines[0]!.renderBaselineOverride).toBeCloseTo(14.66007, 4);
});

test("layoutTableRow rebalances top-aligned auto-261 HanYi Fangsong CJK table baselines before calcBaseLinePos", () => {
  const doc = createStubTableDocument(
    [[{ text: "询问抵押人", tcPr: { vertAlign: 0 } }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "汉仪仿宋KW",
          sizePx: 14,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        alignMode: 3,
        lineSpacing: { rule: "auto", value: 261 },
      };
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubFangsongMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(19.7925, 4);
  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(13.72007, 4);
  expect(table.rows[0]!.cells[0]!.lines[0]!.renderBaselineOverride).toBeCloseTo(14.66007, 4);
});

test("layoutTableRow promotes slash-only auto-261 Fangsong table lines to the WPS CJK-font line band", () => {
  const doc = createStubTableDocument(
    [[{ text: "/", tcPr: { vertAlign: 1 } }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "方正仿宋_GB2312",
          sizePx: 14,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: { rule: "auto", value: 261 },
      };
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubFangsongMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(19.7925, 4);
  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(13.72007, 4);
  expect(table.rows[0]!.cells[0]!.lines[0]!.renderBaselineOverride).toBeCloseTo(14.76007, 4);
});

test("layoutTableRow rebalances empty top-aligned auto-261 Fangsong table lines before calcBaseLinePos", () => {
  const doc = createStubTableDocument(
    [[{ text: "", tcPr: { vertAlign: 0 } }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: {
          family: "方正仿宋_GB2312",
          sizePx: 14,
          bold: false,
          italic: false,
        },
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        lineSpacing: { rule: "auto", value: 261 },
      };
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubFangsongMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.glyphs).toHaveLength(0);
  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.height).toBeCloseTo(19.7925, 4);
  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(13.72007, 4);
});

test("layoutTableRow reduces usable width by collapsed border widths before breaking text", () => {
  const doc = createStubLayoutDocument("AAAA\r");
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  const row: Table["rows"][number] = {
    cells: [{
      startPos: 0,
      endPos: 5,
      tcPr: {
        marginLeft: 0,
        marginRight: 0,
        borderLeft: { type: 1, size: 8, color: "#000000", space: 0 },
        borderRight: { type: 1, size: 8, color: "#000000", space: 0 },
      },
      widthPx: 24,
      lines: [],
      contentHeight: 0,
      colIndex: 0,
      gridSpan: 1,
      rowSpan: 1,
      isMergeContinue: false,
    }],
    trPr: {},
    heightPx: 0,
    topPx: 0,
  };
  const table: Table = {
    tblPr: {},
    rows: [row],
    startPos: 0,
    endPos: 5,
    totalWidthPx: 24,
    leftOffsetPx: 0,
    columnWidthsPx: [24],
  };

  layoutTableRow(row, table, doc, resolver, measurer, 0, 0, 0);

  expect(row.cells[0]?.lines[0]?.rect.left).toBeCloseTo((8 / 8) * (96 / 72) * 0.5, 4);
  expect(row.cells[0]?.lines[0]?.range).toEqual({ begin: 0, end: 3 });
});

test("scanTable skips hidden row separators between inline table rows", () => {
  const marks = [
    { start: 0, end: 2, tableRow: { tblPr: {}, trPr: {}, tcPr: {}, isCellEnd: true } },
    { start: 3, end: 5, tableRow: { tblPr: {}, trPr: {}, tcPr: {}, isCellEnd: true } },
  ];
  const doc = {
    text: "A\r\bB\r\b",
    settings: {},
    getInlineAnchorsInRange() {
      return [];
    },
    getChpxAt(pos: number) {
      if (pos === 2 || pos === 5) {
        return { vanish: 1 };
      }
      return {};
    },
    getPapxAt(pos: number) {
      const mark = marks.find((entry) => pos >= entry.start && pos < entry.end);
      return mark ? { tableRow: mark.tableRow } : {};
    },
  } as unknown as LayoutDocument;

  const table = scanTable(doc, 0, doc.text.length, 0)!;

  expect(table.rows).toHaveLength(2);
  expect(table.rows[0]?.cells[0]?.startPos).toBe(0);
  expect(table.rows[1]?.cells[0]?.startPos).toBe(3);
  expect(table.endPos).toBe(6);
});

test("layoutTableRow aligns cell text to the row's maximum top inset", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A", tcPr: { marginTop: 0 } },
        { text: "B", tcPr: { marginTop: 120 } },
      ],
    ],
    {
      gridColumnsTwip: [1200, 1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  layoutTableRow(table.rows[0]!, table, doc, resolver, measurer, 0, 0, 0);

  const firstTop = table.rows[0]!.cells[0]!.lines[0]!.rect.top;
  const secondTop = table.rows[0]!.cells[1]!.lines[0]!.rect.top;

  expect(firstTop).toBeCloseTo(twipsToPixels(120), 4);
  expect(secondTop).toBeCloseTo(twipsToPixels(120), 4);
});

test("layoutTableRow applies raw paragraph before-space inside table cells", () => {
  const baseDoc = createStubTableDocument(
    [[{ text: "A" }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const baseTable = scanTable(baseDoc, 0, baseDoc.text.length, 0)!;
  layoutTableRow(baseTable.rows[0]!, baseTable, baseDoc, createStubResolver(), createStubMeasurer(), 0, 0, 0);
  const baseLine = baseTable.rows[0]!.cells[0]!.lines[0]!;

  const doc = createStubTableDocument(
    [[{ text: "A" }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        paraMarginBefore: 120,
      };
    },
  } as unknown as PropertyResolverType;
  const table = scanTable(doc, 0, doc.text.length, 0)!;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubMeasurer(), 0, 0, 0);

  const line = table.rows[0]!.cells[0]!.lines[0]!;
  expect(line.beforeSpace).toBeCloseTo(twipsToPixels(120), 4);
  expect(line.rect.top - baseLine.rect.top).toBeCloseTo(twipsToPixels(120), 4);
  expect(table.rows[0]!.cells[0]!.contentHeight - baseTable.rows[0]!.cells[0]!.contentHeight).toBeCloseTo(twipsToPixels(120), 4);
  expect(table.rows[0]!.heightPx - baseTable.rows[0]!.heightPx).toBeCloseTo(twipsToPixels(120), 4);
});

test("layoutTableRow keeps table-level horizontal cell margins for full-row auto-wrap cells", () => {
  const doc = createStubTableDocument(
    [[{ text: "A" }]],
    {
      gridColumnsTwip: [1200],
      cellMarginLeft: 108,
      cellMarginRight: 108,
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.left).toBeCloseTo(twipsToPixels(108), 4);
});

test("layoutTableRow keeps table-level horizontal cell margins for non-full-row cells", () => {
  const doc = createStubTableDocument(
    [[{ text: "A" }, { text: "B" }]],
    {
      gridColumnsTwip: [1200, 1200],
      cellMarginLeft: 108,
      cellMarginRight: 108,
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.left).toBeCloseTo(twipsToPixels(108), 4);
});

test("layoutTableRow ignores table-level horizontal cell margins for non-canonical noWrap cells", () => {
  const baseDoc = createStubTableDocument(
    [[{ text: "A", tcPr: { autoWrap: false } }, { text: "B" }]],
    {
      gridColumnsTwip: [1200, 1200],
    },
  );
  const baseTable = scanTable(baseDoc, 0, baseDoc.text.length, 0)!;
  layoutTableRow(baseTable.rows[0]!, baseTable, baseDoc, createStubResolver(), createStubMeasurer(), 0, 0, 0);
  const baseLeft = baseTable.rows[0]!.cells[0]!.lines[0]!.rect.left;

  const doc = createStubTableDocument(
    [[{ text: "A", tcPr: { autoWrap: false } }, { text: "B" }]],
    {
      gridColumnsTwip: [1200, 1200],
      cellMarginLeft: 108,
      cellMarginRight: 108,
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.left).toBeCloseTo(baseLeft, 4);
});

test("layoutTableRow keeps table-level horizontal cell margins for canonical WPS pct-grid tables", () => {
  const doc = createStubTableDocument(
    [[{ text: "A", tcPr: { autoWrap: false } }, { text: "B" }, { text: "C" }]],
    {
      width: { type: 2, width: 5000 },
      gridColumnsTwip: [2400, 2400, 3722],
      cellMarginLeft: 108,
      cellMarginRight: 108,
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 320)!;

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.canonicalWpsPctGrid).toBe(true);
  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.left).toBeCloseTo(twipsToPixels(108), 4);
});

test("layoutTableRow keeps table-level horizontal cell margins for preserved fixed-layout pct-grid tables", () => {
  const doc = createStubTableDocument(
    [[
      { text: "A" },
      { text: "B" },
      { text: "C" },
      { text: "D" },
      { text: "E" },
      { text: "F" },
    ]],
    {
      width: { type: 2, width: 4997 },
      layout: 1,
      gridColumnsTwip: [517, 702, 5132, 482, 944, 1176],
      cellMarginLeft: 108,
      cellMarginRight: 108,
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 320)!;

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.preserveWpsPctGridLayout).toBe(true);
  expect(table.rows[0]!.cells[2]!.lines[0]!.rect.left).toBeCloseTo(
    twipsToPixels(517 + 702 + 108),
    4,
  );
});

test("layoutTableRow still honors per-cell horizontal margins from tcPr", () => {
  const doc = createStubTableDocument(
    [[{ text: "A", tcPr: { marginLeft: 108, marginRight: 108 } }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.left).toBeCloseTo(twipsToPixels(108), 4);
});

test("layoutTableRow expands small collapsed top cell margins to the WPS visual band", () => {
  const doc = createStubTableDocument(
    [[{ text: "A" }]],
    {
      gridColumnsTwip: [1200],
      cellMarginTop: 15,
      cellMarginBottom: 15,
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 120)!;

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.heightPx).toBeCloseTo(11.4, 6);
  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.top).toBeCloseTo(2, 6);
});

test("layoutTableRow adds explicit top border width to small collapsed top margins", () => {
  const singleBorder = { type: 1, size: 6, color: "#000000", space: 0 } as const;
  const doc = createStubTableDocument(
    [[{
      text: "A",
      tcPr: {
        marginTop: 22,
        marginBottom: 22,
        borderTop: singleBorder,
        borderBottom: singleBorder,
      },
    }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 120)!;

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.heightPx).toBeCloseTo(12.333333, 6);
  expect(table.rows[0]!.cells[0]!.lines[0]!.rect.top).toBeCloseTo(2.466667, 6);
});

test("layoutTableRow keeps explicit table paragraph textAlignment on the alphabetic web baseline path", () => {
  const doc = createStubTableDocument(
    [[{ text: "A" }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        textAlign: 2,
        lineSpacing: { rule: "auto", value: 240 },
      };
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(6, 4);
});

test("layoutTableRow keeps visible CJK table text on the fixed-middle auto-240 baseline path", () => {
  const doc = createStubTableDocument(
    [[{ text: "中" }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        textAlign: 2,
        lineSpacing: { rule: "auto", value: 240 },
      };
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(5.2, 4);
});

test("layoutTableRow uses WPS SVG baseline for vertically aligned Fangsong auto-240 labels", () => {
  const doc = createStubTableDocument(
    [[{
      text: "受理意见",
      tcPr: {
        rawVerticalAlign: "center",
        width: { type: 1, width: 3289 },
        gridSpan: 2,
      },
      trPr: { height: { val: 468, hRule: "atLeast" } },
    }]],
    {
      gridColumnsTwip: [1644, 1645],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = {
    ...createStubResolver(),
    resolveChpx() {
      return {
        ...TEST_CHPX,
        font: { family: "汉仪仿宋KW", sizePx: 14, bold: false, italic: false },
        position: 25,
      };
    },
    resolvePapx() {
      return {
        ...TEST_PAPX,
        textAlign: 2,
        lineSpacing: { rule: "auto", value: 240 },
      };
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubFangsongMeasurer(), 0, 0, 0, 0, {
    gridHeightTw: 456,
    gridSnapMode: 1,
    gridCharWidthPx: 0,
  });

  const line = table.rows[0]!.cells[0]!.lines[0]!;
  expect(line.renderBaselineOverride).toBeCloseTo(line.ascent + 2.1, 4);
  expect(line.renderBaselineOverride).toBeLessThan(line.baseline);
});

test("layoutTableRow keeps empty explicit textAlignment table paragraphs on the web auto baseline path", () => {
  const doc = createStubTableDocument(
    [[{ text: "" }]],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        textAlign: 2,
        lineSpacing: { rule: "auto", value: 240 },
      };
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubMeasurer(), 0, 0, 0);

  expect(table.rows[0]!.cells[0]!.lines[0]!.glyphs).toHaveLength(0);
  expect(table.rows[0]!.cells[0]!.lines[0]!.baseline).toBeCloseTo(6, 4);
});

test("layoutTableRow retries an indented table-cell first line without the indent when it otherwise leaves a one-char tail at the cell mark", () => {
  const doc = createStubTableDocument(
    [[
      { text: "年       月     日 " },
      { text: "X" },
    ]],
    {
      gridColumnsTwip: [1800, 1800],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const firstCellEnd = table.rows[0]!.cells[0]!.endPos;
  const resolver = {
    ...createStubResolver(),
    resolvePapx(pos: number) {
      if (pos < firstCellEnd) {
        return {
          ...TEST_PAPX,
          alignMode: 3,
          textAlign: 2,
          firstLineIndent: 900,
          lineSpacing: { rule: "auto", value: 218 },
        };
      }
      return TEST_PAPX;
    },
  } as PropertyResolverType;

  layoutTableRow(table.rows[0]!, table, doc, resolver, createStubMeasurer(), 0, 0, 0);

  const firstCell = table.rows[0]!.cells[0]!;
  expect(firstCell.lines).toHaveLength(1);
  expect(firstCell.lines[0]!.range.begin).toBe(firstCell.startPos);
  expect(firstCell.lines[0]!.range.end).toBe(firstCell.endPos);
  expect(firstCell.lines[0]!.firstLineIndentPx).toBeCloseTo(50, 4);
  expect(firstCell.lines[0]!.rect.left).toBeCloseTo(57.2, 4);
});

test("layoutTableRow uses WPS table-cell vertical alignment enum semantics", () => {
  const doc = createStubTableDocument(
    [[
      { text: "A", tcPr: { vertAlign: 1 } },
      { text: "B", tcPr: { vertAlign: 2 } },
      { text: "C", tcPr: { vertAlign: 3 } },
    ]],
    {
      gridColumnsTwip: [1200, 1200, 1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  table.rows[0]!.trPr.height = { val: 600, hRule: "exact" };

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  const topCell = table.rows[0]!.cells[0]!;
  const centerCell = table.rows[0]!.cells[1]!;
  const bottomCell = table.rows[0]!.cells[2]!;
  const remainingGap = table.rows[0]!.heightPx - centerCell.contentHeight;

  expect(topCell.contentHeight).toBeCloseTo(centerCell.contentHeight, 4);
  expect(centerCell.contentHeight).toBeCloseTo(bottomCell.contentHeight, 4);
  expect(topCell.lines[0]!.rect.top).toBeCloseTo(1 / 3, 4);
  expect(centerCell.lines[0]!.rect.top - topCell.lines[0]!.rect.top).toBeCloseTo(remainingGap / 2, 4);
  expect(bottomCell.lines[0]!.rect.top - topCell.lines[0]!.rect.top).toBeCloseTo(remainingGap, 4);
});

test("layoutTableRow honors OOXML raw vertical alignment when WPS import code is ambiguous", () => {
  const doc = createStubTableDocument(
    [[
      { text: "A", tcPr: { vertAlign: 1 } },
      { text: "B", tcPr: { rawVerticalAlign: "center", vertAlign: 1 } },
      { text: "C", tcPr: { rawVerticalAlign: "bottom", vertAlign: 1 } },
    ]],
    {
      gridColumnsTwip: [1200, 1200, 1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  table.rows[0]!.trPr.height = { val: 600, hRule: "exact" };

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  const topCell = table.rows[0]!.cells[0]!;
  const centerCell = table.rows[0]!.cells[1]!;
  const bottomCell = table.rows[0]!.cells[2]!;
  const remainingGap = table.rows[0]!.heightPx - centerCell.contentHeight;

  expect(topCell.contentHeight).toBeCloseTo(centerCell.contentHeight, 4);
  expect(centerCell.contentHeight).toBeCloseTo(bottomCell.contentHeight, 4);
  expect(centerCell.lines[0]!.rect.top - topCell.lines[0]!.rect.top).toBeCloseTo(remainingGap / 2, 4);
  expect(bottomCell.lines[0]!.rect.top - topCell.lines[0]!.rect.top).toBeCloseTo(remainingGap, 4);
});

test("layoutTable preserves raw vertical alignment for vertically merged cells", () => {
  const exactRow = { val: 600, hRule: "exact" as const };
  const doc = createStubTableDocument(
    [
      [
        { text: "A", tcPr: { rawVerticalAlign: "center", vertAlign: 1, vertMerge: 1 }, trPr: exactRow },
        { text: "B", trPr: exactRow },
      ],
      [
        { text: "", tcPr: { vertMerge: 2 }, trPr: exactRow },
        { text: "C", trPr: exactRow },
      ],
    ],
    {
      gridColumnsTwip: [1200, 1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  const laidOut = layoutTable(table, doc, resolver, measurer, 0, 0, 240);
  const mergedCell = table.rows[0]!.cells[0]!;
  const peerCell = table.rows[0]!.cells[1]!;
  const availableHeight = table.rows[0]!.heightPx + table.rows[1]!.heightPx;
  const remainingGap = availableHeight - mergedCell.contentHeight;

  expect(laidOut.tableHosts[0]!.cells[0]!.rect.height).toBeCloseTo(availableHeight, 4);
  expect(remainingGap).toBeGreaterThan(0);
  expect(mergedCell.lines[0]!.rect.top - peerCell.lines[0]!.rect.top).toBeCloseTo(remainingGap / 2, 4);
});

test("layoutTable keeps tall merged restart labels top aligned like WPS", () => {
  const tallRow = { val: 3600, hRule: "exact" as const };
  const doc = createStubTableDocument(
    [
      [
        { text: "A", tcPr: { rawVerticalAlign: "center", vertAlign: 1, vertMerge: 1 }, trPr: tallRow },
        { text: "B", trPr: tallRow },
      ],
      [
        { text: "", tcPr: { vertMerge: 2 } },
        { text: "C" },
      ],
    ],
    {
      gridColumnsTwip: [1200, 1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  table.rows[0]!.trPr.height = tallRow;
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  layoutTable(table, doc, resolver, measurer, 0, 0, 240);

  const mergedCell = table.rows[0]!.cells[0]!;
  const peerCell = table.rows[0]!.cells[1]!;

  expect(table.rows[0]!.heightPx).toBeGreaterThan(200);
  expect(mergedCell.rowSpan).toBe(2);
  expect(mergedCell.lines[0]!.rect.top).toBeCloseTo(peerCell.lines[0]!.rect.top, 4);
});

test("layoutTableRow keeps outer paragraphs around a nested table after cloning the outer table props", () => {
  const originalOuterTblPr: WpsTableProperties = {
    tableId: 1,
    gridColumnsTwip: [4800],
  };
  const doc = createNestedTableCloneTestDocument(originalOuterTblPr);
  const table: Table = {
    tblPr: structuredClone(originalOuterTblPr),
    rows: [{
      cells: [{
        startPos: 0,
        endPos: doc.text.length,
        tcPr: {},
        widthPx: 240,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: doc.text.length,
    totalWidthPx: 240,
    leftOffsetPx: 0,
    columnWidthsPx: [240],
  };

  const row = table.rows[0]!;
  layoutTableRow(row, table, doc, createStubResolver(), createStubMeasurer(), 0, 0);

  const texts = row.cells[0]!.lines.map((line) => line.glyphs.map((glyph) => glyph.char).join(""));
  expect(texts).toEqual(["P", "I1", "I2", "S"]);
});

test("layoutTableRow keeps nested table border fallback isolated from the outer table", () => {
  const outerTblPr: WpsTableProperties = {
    tableId: 1,
    gridColumnsTwip: [4800],
    borderLeft: { type: 1, size: 8, color: "#ff0000", space: 0 },
    borderRight: { type: 1, size: 8, color: "#ff0000", space: 0 },
    borderInsideV: { type: 1, size: 8, color: "#ff0000", space: 0 },
  };
  const innerTblPr: WpsTableProperties = {
    tableId: 2,
    gridColumnsTwip: [2400, 2400],
    borderLeft: { type: 1, size: 8, color: "#0000ff", space: 0 },
    borderRight: { type: 1, size: 8, color: "#0000ff", space: 0 },
    borderInsideV: { type: 1, size: 8, color: "#0000ff", space: 0 },
  };
  const doc = createNestedTableCloneTestDocument(outerTblPr, innerTblPr);
  const table: Table = {
    tblPr: structuredClone(outerTblPr),
    rows: [{
      cells: [{
        startPos: 0,
        endPos: doc.text.length,
        tcPr: {},
        widthPx: 240,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 0,
      topPx: 0,
    }],
    startPos: 0,
    endPos: doc.text.length,
    totalWidthPx: 240,
    leftOffsetPx: 0,
    columnWidthsPx: [240],
  };

  const row = table.rows[0]!;
  layoutTableRow(row, table, doc, createStubResolver(), createStubMeasurer(), 0, 0);

  const nestedBorders = row.cells[0]!.nestedBorders ?? [];
  expect(nestedBorders.some((border) => border.includes('stroke="#0000ff"'))).toBe(true);
  expect(nestedBorders.some((border) => border.includes('stroke="#ff0000"'))).toBe(false);
});

test("layoutTableRow keeps vertically merged content within the full rowspan region", async () => {
  const { doc, table, tableLeft, startY } = await loadSampleTable();
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  let currentY = startY;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, tableLeft, currentY, rowIndex);
    currentY += row.heightPx;
  }

  const mergedRow = table.rows[3]!;
  const mergedCell = mergedRow.cells[0]!;
  const lastMergedLine = mergedCell.lines[mergedCell.lines.length - 1]!;
  const mergedRegionBottom = table.rows[5]!.topPx + table.rows[5]!.heightPx;

  expect(mergedCell.rowSpan).toBe(3);
  expect(mergedCell.contentHeight).toBeLessThanOrEqual(mergedRegionBottom - mergedRow.topPx);
  expect(lastMergedLine.rect.top + lastMergedLine.rect.height).toBeLessThanOrEqual(mergedRegionBottom);
});

test("layoutTableRow lets edu-003 sibling cells drive merged restart row advance", async () => {
  const { doc, table, tableLeft, startY } = await loadSampleTable();
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  let currentY = startY;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, tableLeft, currentY, rowIndex);
    currentY += row.heightPx;
  }

  expect(table.rows[3]!.cells[0]!.rowSpan).toBe(3);
  expect(table.rows[3]!.cells[0]!.contentHeight).toBeGreaterThan(
    table.rows[3]!.heightPx * 2,
  );
  expect(table.rows[3]!.heightPx).toBeLessThan(50);
  expect(table.rows[4]!.topPx).toBeCloseTo(
    table.rows[3]!.topPx + table.rows[3]!.heightPx,
    4,
  );
});

test("layoutTableRow compresses edu-003 auto259 blank filler lines in large para-mark filler cells", async () => {
  const { doc, table, tableLeft, startY } = await loadSampleTable();
  const resolver = new PropertyResolver(doc);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => doc.getFontMetricsByName(name),
  });

  let currentY = startY;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, tableLeft, currentY, rowIndex);
    currentY += row.heightPx;
  }

  const isBlankLine = (line: NonNullable<(typeof table.rows)[number]>["cells"][number]["lines"][number]) =>
    line.glyphs.every((glyph) => !glyph.isInlineObject && glyph.char.trim().length === 0);

  const findBlankLine = (begin: number, end: number) =>
    table.rows
      .flatMap((row) => row.cells)
      .flatMap((cell) => cell.lines)
      .find((line) => isBlankLine(line) && line.range.begin === begin && line.range.end === end);

  expect(findBlankLine(43, 44)?.rect.height).toBeLessThan(42);
  expect(findBlankLine(48, 50)?.rect.height).toBeLessThan(42);

  const stampBlankLines = table.rows[5]!.cells[2]!.lines.filter(isBlankLine);
  expect(stampBlankLines).toHaveLength(4);
  for (const line of stampBlankLines.slice(0, 3)) {
    expect(line.rect.height).toBeLessThan(20);
  }
  expect(stampBlankLines[3]!.rect.height).toBeLessThan(42);

  const approvalBlankLines = table.rows[6]!.cells[1]!.lines.filter(isBlankLine);
  expect(approvalBlankLines).toHaveLength(2);
  for (const line of approvalBlankLines) {
    expect(line.rect.height).toBeLessThan(42);
  }
});

test("layoutTableRow uses ascent render baselines for edu-003 narrow centered auto360 labels", async () => {
  const { doc, table, tableLeft, startY } = await loadSampleTable();
  const resolver = new PropertyResolver(doc);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => doc.getFontMetricsByName(name),
  });

  let currentY = startY;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, tableLeft, currentY, rowIndex);
    currentY += row.heightPx;
  }

  const labelLines = [
    ...table.rows[4]!.cells[1]!.lines,
    ...table.rows[4]!.cells[3]!.lines,
  ];
  expect(labelLines).toHaveLength(4);
  for (const line of labelLines) {
    expect(line.renderBaselineOverride).toBeCloseTo(line.ascent, 4);
  }
});

test("layoutTableRow uses font-table metrics for edu-003 narrow Song auto259 labels and placeholders", async () => {
  const { doc, table, tableLeft, startY } = await loadSampleTable();
  const resolver = new PropertyResolver(doc);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => doc.getFontMetricsByName(name),
  });

  let currentY = startY;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, tableLeft, currentY, rowIndex);
    currentY += row.heightPx;
  }

  const mergedLabelLines = table.rows[3]!.cells[0]!.lines.filter((line) => {
    return line.glyphs.some((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0);
  });
  expect(mergedLabelLines.length).toBeGreaterThan(0);
  for (const line of mergedLabelLines) {
    expect(line.rect.height).toBeGreaterThan(19.55);
    expect(line.rect.height).toBeLessThan(19.75);
  }

  const narrowPlaceholder = table.rows[3]!.cells[4]!.lines[0];
  expect(narrowPlaceholder).toBeDefined();
  expect(narrowPlaceholder!.rect.height).toBeGreaterThan(19.55);
  expect(narrowPlaceholder!.rect.height).toBeLessThan(19.75);
});

test("layoutTableRow shifts edu-003 stamp and note labels onto the WPS render bands", async () => {
  const { doc, table, tableLeft, startY } = await loadSampleTable();
  const resolver = new PropertyResolver(doc);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => doc.getFontMetricsByName(name),
  });

  let currentY = startY;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, tableLeft, currentY, rowIndex);
    currentY += row.heightPx;
  }

  const stampLine = table.rows[5]!.cells
    .flatMap((cell) => cell.lines)
    .find((line) => line.glyphs.some((glyph) => !glyph.isInlineObject && glyph.char === "（"));
  expect(stampLine).toBeDefined();
  const stampFirstSpaceGlyph = stampLine!.glyphs.find((glyph) => !glyph.isInlineObject && glyph.char === " ");
  expect(stampFirstSpaceGlyph).toBeDefined();
  expect(stampLine!.renderBaselineOverride).toBeCloseTo(
    stampLine!.baseline + stampFirstSpaceGlyph!.width * 0.42,
    4,
  );

  const noteLine = table.rows[8]!.cells[0]!.lines[0];
  expect(noteLine).toBeDefined();
  const noteRenderedGlyphs = computeRenderGlyphGeometry(noteLine!).filter((_, index) => {
    const char = noteLine!.glyphs[index]!.char;
    return char !== "\r" && char !== " ";
  });
  expect(noteRenderedGlyphs).toHaveLength(2);
  expect(noteRenderedGlyphs[0]!.x).toBeCloseTo(119.9, 1);
});

test("layoutTableRow shifts edu-003 auto360 value cells and tall auto317 first labels onto the WPS render bands", async () => {
  const { doc, table, tableLeft, startY } = await loadSampleTable();
  const resolver = new PropertyResolver(doc);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => doc.getFontMetricsByName(name),
  });

  let currentY = startY;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, tableLeft, currentY, rowIndex);
    currentY += row.heightPx;
  }

  const auto360ValueLines = table.rows[4]!.cells[2]!.lines;
  expect(auto360ValueLines).toHaveLength(2);
  for (const line of auto360ValueLines) {
    expect(line.renderBaselineOverride).toBeCloseTo(line.baseline + 14 * 0.079, 4);
  }

  const tallAuto317FirstLine = table.rows[5]!.cells[1]!.lines[0];
  expect(tallAuto317FirstLine).toBeDefined();
  expect(tallAuto317FirstLine!.renderBaselineOverride).toBeCloseTo(
    tallAuto317FirstLine!.baseline - 14 * 0.078,
    4,
  );
});

test("layoutTableRow keeps gov-005 centered auto240 Fangsong lines on the web middle baseline", async () => {
  const { doc, table } = await loadGov005Table();
  const section = doc.getSectionGeometry(0);
  const tableLeft = getTableLeft(table, twipsToPixels(section.marginLeft), twipsToPixels(section.contentWidth));
  const startY = twipsToPixels(section.marginTop);
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  const row = table.rows[0]!;
  layoutTableRow(row, table, doc, resolver, measurer, tableLeft, startY, 0);

  const applicationCell = row.cells[5]!;
  const applicationLine = applicationCell.lines[0]!;

  expect(applicationCell.tcPr.rawVerticalAlign).toBe("center");
  expect(applicationLine.glyphs.some((glyph) => glyph.font.family === "方正仿宋_GB2312")).toBe(true);
  expect(applicationLine.baseline).toBeCloseTo(applicationLine.ascent, 4);
  expect(applicationLine.baseline).toBeGreaterThan(applicationLine.ascent - 0.25);
});

test("layoutTableRow keeps gov-005 transposed labels on one line even when the paragraph carries horizontal abs indents", async () => {
  const { doc } = await loadGov005Table();
  const table = scanTable(doc, 129, doc.getMainTextEnd(), 0)!;
  const section = doc.getSectionGeometry(0);
  const tableLeft = getTableLeft(table, twipsToPixels(section.marginLeft), twipsToPixels(section.contentWidth));
  const startY = twipsToPixels(section.marginTop);
  const resolver = new PropertyResolver(doc);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => doc.getFontMetricsByName(name),
  });

  const row = table.rows[0]!;
  layoutTableRow(row, table, doc, resolver, measurer, tableLeft, startY, 0);

  const transposedCell = row.cells[0]!;
  const resolvedPapx = resolver.resolvePapx(transposedCell.startPos);

  expect(transposedCell.tcPr.textDirection).toBe(4);
  expect(resolvedPapx.leftIndent).toBeGreaterThan(0);
  expect(resolvedPapx.rightIndent).toBeGreaterThan(0);
  expect(transposedCell.lines).toHaveLength(1);
  expect(transposedCell.lines[0]?.range).toEqual({ begin: 129, end: 134 });
  expect(
    transposedCell.lines[0]?.glyphs.filter((glyph) => !glyph.isInlineObject).map((glyph) => glyph.char).join(""),
  ).toBe("抵押情况");
});

test("layoutTable vertically centers gov-005 transposed merged labels across their merged cell height", async () => {
  const { doc } = await loadGov005Table();
  const table = scanTable(doc, 129, doc.getMainTextEnd(), 0)!;
  const section = doc.getSectionGeometry(0);
  const resolver = new PropertyResolver(doc);
  const measurer = new EstimationFontMeasurer();

  layoutTable(
    table,
    doc,
    resolver,
    measurer,
    twipsToPixels(section.marginLeft),
    twipsToPixels(section.marginTop),
    twipsToPixels(section.contentWidth),
    0,
  );

  const transposedCell = table.rows[0]!.cells[0]!;
  const mergedHeight = table.rows[0]!.heightPx + table.rows[1]!.heightPx;
  const line = transposedCell.lines[0]!;
  const topGap = line.rect.left;
  const bottomGap = mergedHeight - (line.rect.left + line.rect.width);

  expect(transposedCell.rowSpan).toBe(2);
  expect(line.cellTransform?.cellH).toBeCloseTo(mergedHeight, 4);
  expect(topGap).toBeGreaterThan(20);
  expect(Math.abs(topGap - bottomGap)).toBeLessThan(5);
});

test("layoutTableRow keeps vertically merged restart and continuation rows from collapsing to zero height", () => {
  const doc = createStubTableDocument(
    [
      [{ text: "A", tcPr: { vertMerge: 1 } }],
      [{ text: "B", tcPr: { vertMerge: 2 } }],
    ],
    {
      gridColumnsTwip: [1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 120)!;
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  let currentY = 0;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, 0, currentY, rowIndex);
    currentY += row.heightPx;
  }

  expect(table.rows[0]!.heightPx).toBeGreaterThan(0);
  expect(table.rows[1]!.heightPx).toBeGreaterThan(0);
  expect(table.rows[1]!.topPx).toBeCloseTo(table.rows[0]!.heightPx, 4);
});

test("layoutTableRow records downstream carry correction for transpose plus empty atLeast rows", () => {
  const doc = createStubTableDocument(
    [
      [
        {
          text: "附记",
          tcPr: { textDirection: 4, width: { type: 1, width: 1200 } },
          trPr: { height: { val: 729, hRule: "atLeast" } },
        },
        {
          text: "",
          tcPr: { width: { type: 1, width: 2400 } },
          trPr: { height: { val: 729, hRule: "atLeast" } },
        },
      ],
      [
        {
          text: "后续",
          tcPr: { width: { type: 1, width: 3600 } },
        },
      ],
    ],
    {
      gridColumnsTwip: [1200, 2400],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 240)!;
  const resolver = createStubResolver();
  const measurer = createStubMeasurer();

  let currentY = 0;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, 0, currentY, rowIndex);
    currentY += row.heightPx - (row.carryAdvanceCorrectionPx ?? 0);
  }

  expect(table.rows[0]!.carryAdvanceCorrectionPx).toBeCloseTo(2 / 6, 4);
  expect(table.rows[1]!.topPx).toBeCloseTo(
    table.rows[0]!.heightPx - (table.rows[0]!.carryAdvanceCorrectionPx ?? 0),
    4,
  );
});

test("layoutTableRow records downstream carry correction for merge-continue atLeast header rows", () => {
  const doc = createStubTableDocument(
    [
      [
        {
          text: "A",
          tcPr: { vertMerge: 1, width: { type: 1, width: 1200 } },
          trPr: { height: { val: 244, hRule: "atLeast" } },
        },
        {
          text: "B",
          tcPr: { width: { type: 1, width: 1200 } },
          trPr: { height: { val: 244, hRule: "atLeast" } },
        },
        {
          text: "C",
          tcPr: { width: { type: 1, width: 1200 } },
          trPr: { height: { val: 244, hRule: "atLeast" } },
        },
      ],
      [
        {
          text: "",
          tcPr: { vertMerge: 2, width: { type: 1, width: 1200 } },
          trPr: { height: { val: 244, hRule: "atLeast" } },
        },
        {
          text: "抵押人",
          tcPr: { width: { type: 1, width: 1200 } },
          trPr: { height: { val: 244, hRule: "atLeast" } },
        },
        {
          text: "抵押权人",
          tcPr: { width: { type: 1, width: 1200 } },
          trPr: { height: { val: 244, hRule: "atLeast" } },
        },
      ],
      [
        {
          text: "后续",
          tcPr: { width: { type: 1, width: 3600 } },
        },
      ],
    ],
    {
      gridColumnsTwip: [1200, 1200, 1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 240)!;
  const resolver = {
    ...createStubResolver(),
    resolvePapx() {
      return {
        ...TEST_PAPX,
        paraMarginBefore: 43,
        lineSpacing: { rule: "auto", value: 261 } as const,
        textAlign: 2,
      };
    },
  } as unknown as PropertyResolverType;
  const measurer = createStubMeasurer();

  let currentY = 0;
  for (const [rowIndex, row] of table.rows.entries()) {
    layoutTableRow(row, table, doc, resolver, measurer, 0, currentY, rowIndex);
    currentY += row.heightPx - (row.carryAdvanceCorrectionPx ?? 0);
  }

  expect(table.rows[1]!.carryAdvanceCorrectionPx).toBeCloseTo(2 / 6, 4);
  expect(table.rows[2]!.topPx).toBeCloseTo(
    table.rows[0]!.heightPx + table.rows[1]!.heightPx - (table.rows[1]!.carryAdvanceCorrectionPx ?? 0),
    4,
  );
});

test("renderRowBorders resolves collapsed horizontal borders per overlapping grid segment", () => {
  const table: Table = {
    tblPr: {
      borderInsideH: { type: 0, size: 0, color: "#000000", space: 0 },
    },
    rows: [
      {
        cells: [{
          startPos: 0,
          endPos: 1,
          tcPr: {
            borderBottom: { type: 1, size: 4, color: "#ff0000", space: 0 },
            gridSpan: 2,
          },
          widthPx: 100,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 2,
          rowSpan: 1,
          isMergeContinue: false,
        }],
        trPr: {},
        heightPx: 20,
        topPx: 0,
      },
      {
        cells: [
          {
            startPos: 1,
            endPos: 2,
            tcPr: {
              borderTop: { type: 1, size: 16, color: "#0000ff", space: 0 },
            },
            widthPx: 50,
            lines: [],
            contentHeight: 0,
            colIndex: 0,
            gridSpan: 1,
            rowSpan: 1,
            isMergeContinue: false,
          },
          {
            startPos: 2,
            endPos: 3,
            tcPr: {},
            widthPx: 50,
            lines: [],
            contentHeight: 0,
            colIndex: 1,
            gridSpan: 1,
            rowSpan: 1,
            isMergeContinue: false,
          },
        ],
        trPr: {},
        heightPx: 20,
        topPx: 20,
      },
    ],
    startPos: 0,
    endPos: 3,
    totalWidthPx: 100,
    leftOffsetPx: 0,
    columnWidthsPx: [50, 50],
  };

  const result = renderRowBorders(table.rows[0]!, 0, table, 0, true, false);

  expect(result.borders.some((border) => border.includes('x1="50.00"') && border.includes('x2="100.00"') && border.includes('y1="20.00"'))).toBe(true);
  expect(result.borders.some((border) => border.includes('x1="0.00"') && border.includes('x2="100.00"') && border.includes('y1="20.00"'))).toBe(false);
});

test("renderRowBorders extends split fragments to the retained line-box bottom when text bottom is shallower", () => {
  const row = {
    topPx: 910.4,
    heightPx: 103.0,
    trPr: {},
    cells: [
      {
        startPos: 0,
        endPos: 4,
        tcPr: {},
        widthPx: 182.27,
        lines: [
          { rect: { left: 114.93, top: 910.73, width: 168, height: 31.2 }, baseline: 24.03, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 0, end: 1 }, glyphs: [] },
          { rect: { left: 114.93, top: 941.93, width: 168, height: 31.2 }, baseline: 24.03, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 1, end: 2 }, glyphs: [] },
          { rect: { left: 114.93, top: 973.13, width: 168, height: 31.2 }, baseline: 24.03, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 2, end: 3 }, glyphs: [] },
        ],
        contentHeight: 103.0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
      {
        startPos: 4,
        endPos: 24,
        tcPr: {},
        widthPx: 413.53,
        lines: [
          { rect: { left: 297.2, top: 910.73, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 4, end: 8 }, glyphs: [] },
          { rect: { left: 297.2, top: 931.53, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 8, end: 12 }, glyphs: [] },
          { rect: { left: 297.2, top: 952.33, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 12, end: 16 }, glyphs: [] },
          { rect: { left: 297.2, top: 973.13, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 16, end: 20 }, glyphs: [] },
          { rect: { left: 297.2, top: 993.93, width: 399.1, height: 20.8 }, baseline: 14.71, ascent: 13.05, descent: 4.42, cellTransform: undefined, range: { begin: 20, end: 24 }, glyphs: [] },
        ],
        contentHeight: 103.0,
        colIndex: 1,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
    ],
  } as any;
  const table = {
    startPos: 0,
    endPos: 24,
    totalWidthPx: 595.8,
    columnWidthsPx: [182.27, 413.53],
    tblPr: {
      borderTop: { type: 1, size: 4, color: "#000000", space: 0 },
      borderLeft: { type: 1, size: 4, color: "#000000", space: 0 },
      borderRight: { type: 1, size: 4, color: "#000000", space: 0 },
      borderBottom: { type: 1, size: 4, color: "#000000", space: 0 },
      borderInsideH: { type: 1, size: 4, color: "#000000", space: 0 },
      borderInsideV: { type: 1, size: 4, color: "#000000", space: 0 },
    },
    rows: [row],
  } as any;

  const result = renderRowBorders(row, 0, table, 107.73, true, true);

  expect(result.borders).toContain(
    '<line x1="290.00" y1="1015.06" x2="703.53" y2="1015.06" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(result.borders).toContain(
    '<line x1="290.00" y1="910.40" x2="290.00" y2="1015.06" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("renderRowBorders keeps non-terminal split fragments on the row band bottom", () => {
  const row = {
    topPx: 910.4,
    heightPx: 40.67,
    trPr: {},
    cells: [
      {
        startPos: 0,
        endPos: 5,
        tcPr: {},
        widthPx: 95.67,
        lines: [
          { rect: { left: 120, top: 977.67, width: 74.67, height: 26.67 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 0, end: 5 }, glyphs: [] },
        ],
        contentHeight: 40.67,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
      {
        startPos: 5,
        endPos: 18,
        tcPr: {},
        widthPx: 472.13,
        lines: [
          { rect: { left: 215.67, top: 911.07, width: 198.99, height: 40 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 5, end: 18 }, glyphs: [] },
        ],
        contentHeight: 40.67,
        colIndex: 1,
        gridSpan: 3,
        rowSpan: 1,
        isMergeContinue: false,
      },
    ],
  } as any;
  const table = {
    startPos: 0,
    endPos: 40,
    totalWidthPx: 568.13,
    columnWidthsPx: [95.67, 184.73, 154.67, 133.06],
    tblPr: {
      borderTop: { type: 1, size: 4, color: "#000000", space: 0 },
      borderLeft: { type: 1, size: 4, color: "#000000", space: 0 },
      borderRight: { type: 1, size: 4, color: "#000000", space: 0 },
      borderBottom: { type: 1, size: 4, color: "#000000", space: 0 },
      borderInsideH: { type: 1, size: 4, color: "#000000", space: 0 },
      borderInsideV: { type: 1, size: 4, color: "#000000", space: 0 },
    },
    rows: [
      row,
      {
        topPx: 951.07,
        heightPx: 120.66,
        trPr: {},
        cells: [],
      },
    ],
  } as any;

  const result = renderRowBorders(row, 0, table, 112.8, true, false);

  expect(result.borders).toContain(
    '<line x1="208.47" y1="951.07" x2="680.93" y2="951.07" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(result.borders).not.toContain(
    '<line x1="208.47" y1="1004.67" x2="680.93" y2="1004.67" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("renderRowBorders can retain a split-head fragment without using page-bottom border semantics", () => {
  const row = {
    topPx: 910.4,
    heightPx: 93.93,
    trPr: {},
    cells: [
      {
        startPos: 0,
        endPos: 8,
        tcPr: {},
        widthPx: 182.27,
        lines: [
          { rect: { left: 114.93, top: 993.93, width: 168, height: 20.8 }, baseline: 14.8, ascent: 14, descent: 6, cellTransform: undefined, range: { begin: 0, end: 8 }, glyphs: [] },
        ],
        contentHeight: 104.33,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
      {
        startPos: 8,
        endPos: 16,
        tcPr: {},
        widthPx: 413.53,
        lines: [],
        contentHeight: 0,
        colIndex: 1,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      },
    ],
  } as any;
  const table = {
    startPos: 0,
    endPos: 16,
    totalWidthPx: 595.8,
    columnWidthsPx: [182.27, 413.53],
    tblPr: {
      borderTop: { type: 1, size: 4, color: "#000000", space: 0 },
      borderLeft: { type: 1, size: 4, color: "#000000", space: 0 },
      borderRight: { type: 1, size: 4, color: "#000000", space: 0 },
      borderBottom: { type: 1, size: 4, color: "#000000", space: 0 },
      borderInsideH: { type: 1, size: 4, color: "#000000", space: 0 },
      borderInsideV: { type: 1, size: 4, color: "#000000", space: 0 },
    },
    rows: [
      row,
      {
        topPx: 1004.33,
        heightPx: 125.47,
        trPr: {},
        cells: [],
      },
    ],
  } as any;

  const result = renderRowBorders(row, 0, table, 107.73, true, false, true);

  expect(result.borders).toContain(
    '<line x1="107.73" y1="1015.06" x2="290.00" y2="1015.06" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(result.borders).toContain(
    '<line x1="290.00" y1="1015.06" x2="703.53" y2="1015.06" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(result.borders).not.toContain(
    '<line x1="107.73" y1="1004.33" x2="703.53" y2="1004.33" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("renderRowBorders bridges a narrow spacer grid column inside spanning cells", () => {
  const doc = createStubTableDocument(
    [
      [
        { text: "A" },
        { text: "B", tcPr: { borderTop: { type: 1, size: 4, color: "#000000", space: 0 }, gridSpan: 5 } },
      ],
      [
        { text: "C" },
        { text: "D" },
        { text: "E", tcPr: { gridSpan: 2 } },
        { text: "F", tcPr: { gridSpan: 2 } },
      ],
      [
        { text: "G" },
        { text: "H", tcPr: { gridSpan: 2 } },
        { text: "I", tcPr: { gridSpan: 2 } },
        { text: "J" },
      ],
    ],
    {
      width: { type: 0, width: 0 },
      gridColumnsTwip: [1980, 2265, 95, 1325, 1035, 2360],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 572)!;

  expect(table.horizontalBorderGapColumns).toEqual([2]);

  table.rows[0]!.topPx = 0;
  table.rows[0]!.heightPx = 20;
  table.rows[1]!.topPx = 20;
  table.rows[1]!.heightPx = 20;
  table.rows[2]!.topPx = 40;
  table.rows[2]!.heightPx = 20;

  const result = renderRowBorders(table.rows[0]!, 0, table, 0, true, false);

  expect(result.borders.some((border) => border.includes('x1="132.00"') && border.includes('x2="604.00"') && border.includes('y1="0.00"'))).toBe(true);
  expect(result.borders.some((border) => border.includes('x1="132.00"') && border.includes('x2="283.00"') && border.includes('y1="0.00"'))).toBe(false);
  expect(result.borders.some((border) => border.includes('x1="289.33"') && border.includes('x2="604.00"') && border.includes('y1="0.00"'))).toBe(false);
});

test("renderRowBorders compares rowspan bottoms against the row after the merged region", () => {
  const table: Table = {
    tblPr: {
      borderInsideH: { type: 0, size: 0, color: "#000000", space: 0 },
    },
    rows: [
      {
        cells: [{
          startPos: 0,
          endPos: 1,
          tcPr: {
            borderBottom: { type: 1, size: 4, color: "#ff0000", space: 0 },
          },
          widthPx: 80,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 2,
          isMergeContinue: false,
        }],
        trPr: {},
        heightPx: 20,
        topPx: 0,
      },
      {
        cells: [{
          startPos: 1,
          endPos: 2,
          tcPr: {},
          widthPx: 80,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: true,
        }],
        trPr: {},
        heightPx: 20,
        topPx: 20,
      },
      {
        cells: [{
          startPos: 2,
          endPos: 3,
          tcPr: {
            borderTop: { type: 1, size: 16, color: "#0000ff", space: 0 },
          },
          widthPx: 80,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: false,
        }],
        trPr: {},
        heightPx: 20,
        topPx: 40,
      },
    ],
    startPos: 0,
    endPos: 3,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  const result = renderRowBorders(table.rows[0]!, 0, table, 0, true, false);

  expect(result.borders.some((border) => border.includes('y1="40.00"') && border.includes('y2="40.00"'))).toBe(false);
});

test("renderRowBorders does not add hidden top borders inside single-column vertical merges", () => {
  const table: Table = {
    tblPr: {
      borderInsideH: { type: 1, size: 4, color: "#000000", space: 0 },
    },
    rows: [
      {
        cells: [{
          startPos: 0,
          endPos: 1,
          tcPr: {},
          widthPx: 80,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 2,
          isMergeContinue: false,
        }],
        trPr: {},
        heightPx: 20,
        topPx: 0,
      },
      {
        cells: [{
          startPos: 1,
          endPos: 2,
          tcPr: {},
          widthPx: 80,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: true,
        }],
        trPr: {},
        heightPx: 20,
        topPx: 20,
      },
    ],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  const result = renderRowBorders(table.rows[1]!, 1, table, 0, false, true);

  expect(result.borders.some((border) =>
    border.includes('x1="0.00"')
    && border.includes('y1="20.00"')
    && border.includes('x2="80.00"')
    && border.includes('y2="20.00"')
  )).toBe(false);
});

test("renderRowBorders fragments vertical-merge side borders per row band", () => {
  const border = { type: 1, size: 4, color: "#000000", space: 0 };
  const table: Table = {
    tblPr: {
      borderLeft: border,
      borderRight: border,
      borderInsideV: border,
      borderInsideH: border,
    },
    rows: [
      {
        cells: [{
          startPos: 0,
          endPos: 1,
          tcPr: {},
          widthPx: 80,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 2,
          isMergeContinue: false,
        }],
        trPr: {},
        heightPx: 20,
        topPx: 0,
      },
      {
        cells: [{
          startPos: 1,
          endPos: 2,
          tcPr: {},
          widthPx: 80,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: true,
        }],
        trPr: {},
        heightPx: 20,
        topPx: 20,
      },
    ],
    startPos: 0,
    endPos: 2,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  const restart = renderRowBorders(table.rows[0]!, 0, table, 0, true, false);
  const continuation = renderRowBorders(table.rows[1]!, 1, table, 0, false, true);

  expect(restart.borders).toContain(
    '<line x1="0.00" y1="0.00" x2="0.00" y2="20.00" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(restart.borders).not.toContain(
    '<line x1="0.00" y1="0.00" x2="0.00" y2="40.00" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(continuation.borders).toContain(
    '<line x1="0.00" y1="20.00" x2="0.00" y2="40.00" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("renderRowBorders resolves shared vertical borders for merge continuations", () => {
  const border = { type: 1, size: 4, color: "#000000", space: 0 };
  const table = {
    tblPr: {
      borderRight: border,
      borderInsideV: border,
    },
    rows: [{
      cells: [
        {
          startPos: 0,
          endPos: 1,
          tcPr: {},
          widthPx: 70,
          lines: [],
          contentHeight: 0,
          colIndex: 0,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: false,
        },
        {
          startPos: 1,
          endPos: 2,
          tcPr: {},
          widthPx: 140,
          lines: [],
          contentHeight: 0,
          colIndex: 1,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: false,
        },
        {
          startPos: 2,
          endPos: 3,
          tcPr: {},
          widthPx: 50,
          lines: [],
          contentHeight: 0,
          colIndex: 2,
          gridSpan: 1,
          rowSpan: 1,
          isMergeContinue: true,
        },
      ],
      trPr: {},
      heightPx: 30,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 3,
    totalWidthPx: 260,
    leftOffsetPx: 0,
    columnWidthsPx: [70, 140, 50],
  } as any;

  const result = renderRowBorders(table.rows[0]!, 0, table, 0, true, true);
  const sharedEdge = '<line x1="210.00" y1="0.00" x2="210.00" y2="30.00" stroke="#000000" stroke-width="0.67"/>';

  expect(result.borders.filter((borderLine) => borderLine === sharedEdge)).toHaveLength(1);
});

test("renderRowBorders emits cell shading and lets explicit cell borders beat table defaults", () => {
  const table: Table = {
    tblPr: {
      borderLeft: { type: 1, size: 4, color: "#00ff00", space: 0 },
    },
    rows: [{
      cells: [{
        startPos: 0,
        endPos: 1,
        tcPr: {
          shading: "#ffeeaa",
          borderLeft: { type: 1, size: 16, color: "#ff0000", space: 0 },
        },
        widthPx: 80,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 20,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 1,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  const result = renderRowBorders(table.rows[0]!, 0, table, 0, true, false);

  expect(result.shadings.some((shading) =>
    shading.includes('x="0.00"') &&
    shading.includes('y="0.00"') &&
    shading.includes('width="80.00"') &&
    shading.includes('height="20.00"') &&
    shading.includes('fill="#ffeeaa"')
  )).toBe(true);
  expect(result.borders.some((border) => border.includes('stroke="#ff0000"'))).toBe(true);
  expect(result.borders.some((border) => border.includes('stroke="#00ff00"'))).toBe(false);
});

test("renderRowBorders does not emit diagonal borders when the cell has none", () => {
  const table: Table = {
    tblPr: {},
    rows: [{
      cells: [{
        startPos: 0,
        endPos: 1,
        tcPr: {},
        widthPx: 80,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 20,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 1,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  const result = renderRowBorders(table.rows[0]!, 0, table, 0, true, true);

  expect(result.borders.some((border) =>
    border.includes('x1="0.00"') &&
    border.includes('y1="0.00"') &&
    border.includes('x2="80.00"') &&
    border.includes('y2="20.00"')
  )).toBe(false);
  expect(result.borders.some((border) =>
    border.includes('x1="80.00"') &&
    border.includes('y1="0.00"') &&
    border.includes('x2="0.00"') &&
    border.includes('y2="20.00"')
  )).toBe(false);
});

test("renderRowBorders emits table cell diagonal borders", () => {
  const table: Table = {
    tblPr: {},
    rows: [{
      cells: [{
        startPos: 0,
        endPos: 1,
        tcPr: {
          borderTl2Br: { type: 1, size: 8, color: "#112233", space: 0 },
          borderTr2Bl: { type: 1, size: 8, color: "#445566", space: 0 },
        },
        widthPx: 80,
        lines: [],
        contentHeight: 0,
        colIndex: 0,
        gridSpan: 1,
        rowSpan: 1,
        isMergeContinue: false,
      }],
      trPr: {},
      heightPx: 20,
      topPx: 0,
    }],
    startPos: 0,
    endPos: 1,
    totalWidthPx: 80,
    leftOffsetPx: 0,
    columnWidthsPx: [80],
  };

  const result = renderRowBorders(table.rows[0]!, 0, table, 0, true, true);

  expect(result.borders.some((border) =>
    border.includes('x1="0.00"') &&
    border.includes('y1="0.00"') &&
    border.includes('x2="80.00"') &&
    border.includes('y2="20.00"') &&
    border.includes('stroke="#112233"')
  )).toBe(true);
  expect(result.borders.some((border) =>
    border.includes('x1="80.00"') &&
    border.includes('y1="0.00"') &&
    border.includes('x2="0.00"') &&
    border.includes('y2="20.00"') &&
    border.includes('stroke="#445566"')
  )).toBe(true);
});

test("renderRowBorders uses the WPS equal-width color tiebreak for shared vertical borders", () => {
  const table: Table = {
    tblPr: {},
    rows: [
      {
        topPx: 0,
        heightPx: 20,
        trPr: {},
        cells: [
          {
            startPos: 0,
            endPos: 2,
            widthPx: 50,
            colIndex: 0,
            gridSpan: 1,
            rowSpan: 1,
            isMergeContinue: false,
            lines: [],
            contentHeight: 0,
            tcPr: {
              borderRight: { type: 1, size: 8, color: "#00ff00", space: 0 },
            },
          },
          {
            startPos: 2,
            endPos: 4,
            widthPx: 50,
            colIndex: 1,
            gridSpan: 1,
            rowSpan: 1,
            isMergeContinue: false,
            lines: [],
            contentHeight: 0,
            tcPr: {
              borderLeft: { type: 1, size: 8, color: "#ff0000", space: 0 },
            },
          },
        ],
      },
    ],
    startPos: 0,
    endPos: 4,
    totalWidthPx: 100,
    leftOffsetPx: 0,
    columnWidthsPx: [50, 50],
  };

  const result = renderRowBorders(table.rows[0]!, 0, table, 0, true, true);
  const sharedEdgeBorders = result.borders.filter((border) => border.includes('x1="50.00"') && border.includes('x2="50.00"'));

  expect(sharedEdgeBorders).toHaveLength(1);
  expect(sharedEdgeBorders[0]).toContain('stroke="#00ff00"');
  expect(sharedEdgeBorders[0]).not.toContain('stroke="#ff0000"');
});
