import { expect, test } from "bun:test";

import { createNodeZipReader } from "../../ooxml/opc/node-zip-reader";
import { importDocxFromZip } from "../../ooxml/import/document-importer";
import { convertDocumentIRToWps } from "../../ooxml/wps/convert";
import { createXmldomXmlParser } from "../../ooxml/xml/xmldom-parser";
import { createLayoutDocument, type LayoutDocument } from "../document/layout-document";
import { PropertyResolver } from "../document/property-resolver";
import { EstimationFontMeasurer } from "../measurement/canvas-measurer";
import { twipsToPixels, type FontMeasurer, type ResolvedFont } from "../types";
import { getTableLeft, layoutTableRow, renderRowBorders, scanTable } from "./table-layouter";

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

let samplePromise: Promise<{ doc: LayoutDocument; table: Table; tableLeft: number; startY: number }> | null = null;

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

test("layoutTableRow applies center and bottom cell vertical alignment", () => {
  const doc = createStubTableDocument(
    [[
      { text: "A", tcPr: { vertAlign: 1 } },
      { text: "B", tcPr: { vertAlign: 2 } },
    ]],
    {
      gridColumnsTwip: [1200, 1200],
    },
  );
  const table = scanTable(doc, 0, doc.text.length, 0)!;
  table.rows[0]!.trPr.height = { val: 600, hRule: "exact" };

  layoutTableRow(table.rows[0]!, table, doc, createStubResolver(), createStubMeasurer(), 0, 0, 0);

  const centerCell = table.rows[0]!.cells[0]!;
  const bottomCell = table.rows[0]!.cells[1]!;
  const remainingGap = table.rows[0]!.heightPx - centerCell.contentHeight;

  expect(centerCell.contentHeight).toBeCloseTo(bottomCell.contentHeight, 4);
  expect(bottomCell.lines[0]!.rect.top - centerCell.lines[0]!.rect.top).toBeCloseTo(remainingGap / 2, 4);
  expect(bottomCell.lines[0]!.rect.top).toBeGreaterThan(centerCell.lines[0]!.rect.top);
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
