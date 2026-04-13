/**
 * Table layout — matches WPS TableLine rendering.
 *
 * WPS table structure in text stream:
 *   Each cell's last paragraph has papx.tableRow = { tblPr, trPr, tcPr }
 *   Cell text ends with \x07 (cell mark), row ends with \r
 *
 * Layout approach:
 *   1. Detect table regions (consecutive paragraphs with tableRow)
 *   2. Build grid structure (rows × columns)
 *   3. Compute column widths from tcPr.width
 *   4. Layout text in each cell
 *   5. Compute row heights from cell content
 *   6. Position cells on page
 */

import type { LayoutDocument } from "../document/layout-document";
import type { PropertyResolver } from "../document/property-resolver";
import type { FontMeasurer, LayoutLine } from "../types";
import { twipsToPixels } from "../types";
import { LineBreaker } from "./line-breaker";
import { applyAlignment } from "./alignment";
import { applyMirrorIndents } from "./mirror-indents";
import { resolveLineHeight, getBaselineAlign, calcBaselinePos } from "./line-spacing";
import { getPageBottomAdjBottom } from "./page-bottom";
import type { WpsTableProperties, WpsTableRowProperties, WpsTableCellProperties, WpsCellBorder } from "../../ooxml/wps/table-mapper";
import { resolveShading, generateShadingPatternSvg } from "../../ooxml/wps/shading-texture";

// ---------------------------------------------------------------------------
// Table data structures
// ---------------------------------------------------------------------------

export interface TableCell {
  startPos: number;
  endPos: number;
  tcPr: WpsTableCellProperties;
  widthPx: number;
  lines: LayoutLine[];
  contentHeight: number;
  /** Column index in the grid. */
  colIndex: number;
  /** Number of grid columns this cell spans. */
  gridSpan: number;
  /** Number of rows this cell spans (for vertMerge restart). 1 = no merge. */
  rowSpan: number;
  /** True if this is a merge-continue cell (hidden, content from restart cell). */
  isMergeContinue: boolean;
  /** SVG shading elements from nested tables (behind text, WPS cell-shd layer). */
  nestedShadings?: string[];
  /** SVG border elements from nested tables (above text, WPS table-border layer). */
  nestedBorders?: string[];
}

export interface TableRow {
  cells: TableCell[];
  trPr: WpsTableRowProperties;
  heightPx: number;
  topPx: number;
}

export interface Table {
  tblPr: WpsTableProperties;
  rows: TableRow[];
  startPos: number;
  endPos: number;
  totalWidthPx: number;
  leftOffsetPx: number;
  columnWidthsPx: number[];
}

const DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP = 108;
const DEFAULT_CELL_VERTICAL_MARGIN_TWIP = 0;
const DEFAULT_AUTO_TABLE_WIDTH_TWIP = 8522;

function getCellGridSpan(tcPr: WpsTableCellProperties): number {
  return Math.max(tcPr.gridSpan ?? 1, 1);
}

function sumNumbers(values: number[]): number {
  let total = 0;
  for (const value of values) total += value;
  return total;
}

function sumColumnWidths(columnWidthsPx: number[], start: number, span: number): number {
  let total = 0;
  for (let idx = start; idx < start + span && idx < columnWidthsPx.length; idx++) {
    total += columnWidthsPx[idx] ?? 0;
  }
  return total;
}

function getCellColumnEnd(cell: TableCell): number {
  return cell.colIndex + Math.max(cell.gridSpan, 1);
}

function isFirstTableColumn(cell: TableCell): boolean {
  return cell.colIndex === 0;
}

function isLastTableColumn(table: Table, cell: TableCell): boolean {
  return getCellColumnEnd(cell) >= table.columnWidthsPx.length;
}

function getCellBottomRowIndex(table: Table, rowIndex: number, cell: TableCell): number {
  return Math.min(table.rows.length - 1, rowIndex + Math.max(cell.rowSpan, 1) - 1);
}

function getGridColumnX(table: Table, tableLeft: number, columnIndex: number): number {
  const cellSpacingPx = twipsToPixels(table.tblPr.cellSpacing ?? 0);
  return tableLeft + sumColumnWidths(table.columnWidthsPx, 0, columnIndex) + cellSpacingPx * columnIndex;
}

function getOverlappingCells(row: TableRow | undefined, startCol: number, endCol: number): TableCell[] {
  if (!row) {
    return [];
  }
  return row.cells
    .filter((candidate) => candidate.colIndex < endCol && getCellColumnEnd(candidate) > startCol)
    .sort((left, right) => left.colIndex - right.colIndex);
}

function resolvePreferredTableWidthPx(
  tblPr: WpsTableProperties,
  contentWidthPx: number | undefined,
  fallbackGridWidthPx: number,
): number {
  const tblWidth = tblPr.width;
  if (tblWidth && tblWidth.width > 0) {
    if (tblWidth.type === 1) {
      return twipsToPixels(tblWidth.width);
    }
    if (tblWidth.type === 2) {
      const refWidth = contentWidthPx ?? fallbackGridWidthPx;
      if (refWidth > 0) {
        return (tblWidth.width / 5000) * refWidth;
      }
    }
  }
  if (fallbackGridWidthPx > 0) {
    return fallbackGridWidthPx;
  }
  if (contentWidthPx && contentWidthPx > 0) {
    return contentWidthPx;
  }
  // WPS makeRgdxa fallback: equal columns over an 8522 twip table width.
  return twipsToPixels(DEFAULT_AUTO_TABLE_WIDTH_TWIP);
}

function resolvePreferredCellWidthPx(
  tcPr: WpsTableCellProperties,
  preferredTableWidthPx: number,
  fallbackWidthPx: number,
): number | undefined {
  const width = tcPr.width;
  if (!width || width.width <= 0) return undefined;
  if (width.type === 1) {
    return twipsToPixels(width.width);
  }
  if (width.type === 2) {
    const refWidth = preferredTableWidthPx > 0 ? preferredTableWidthPx : fallbackWidthPx;
    if (refWidth > 0) {
      return (width.width / 5000) * refWidth;
    }
  }
  return undefined;
}

function getCellPaddingPx(table: Table, cell: TableCell): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  return {
    top: twipsToPixels(cell.tcPr.marginTop ?? table.tblPr.cellMarginTop ?? DEFAULT_CELL_VERTICAL_MARGIN_TWIP),
    right: twipsToPixels(cell.tcPr.marginRight ?? table.tblPr.cellMarginRight ?? DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP),
    bottom: twipsToPixels(cell.tcPr.marginBottom ?? table.tblPr.cellMarginBottom ?? DEFAULT_CELL_VERTICAL_MARGIN_TWIP),
    left: twipsToPixels(cell.tcPr.marginLeft ?? table.tblPr.cellMarginLeft ?? DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP),
  };
}

function applyRowHeightRule(
  row: TableRow,
  contentHeightPx: number,
  topInsetPx = 0,
  bottomInsetPx = 0,
): number {
  const spec = row.trPr.height;
  if (!spec || spec.val <= 0) {
    return contentHeightPx;
  }

  const outerInsetsPx = Math.max(0, topInsetPx) + Math.max(0, bottomInsetPx);
  const innerContentHeightPx = Math.max(0, contentHeightPx - outerInsetsPx);
  const specHeightPx = twipsToPixels(spec.val);
  if (spec.hRule === "exact") {
    return specHeightPx + outerInsetsPx;
  }
  // WPS treats every non-exact row height as a minimum height, even when the
  // source row omits w:hRule and lands in our "auto" bucket.
  return Math.max(innerContentHeightPx, specHeightPx) + outerInsetsPx;
}

function getRowInsets(
  table: Table,
  row: TableRow,
  rowIndex: number,
): { top: number; bottom: number } {
  let top = 0;
  let bottom = 0;
  for (let cellIndex = 0; cellIndex < row.cells.length; cellIndex += 1) {
    const cell = row.cells[cellIndex]!;
    if (cell.isMergeContinue) continue;
    const insets = getCellContentInsets(table, row, rowIndex, cell, cellIndex);
    top = Math.max(top, insets.top);
    bottom = Math.max(bottom, insets.bottom);
  }
  return { top, bottom };
}

function getRowHeightBaselinePx(
  table: Table,
  row: TableRow,
  rowIndex: number,
): number {
  if (row.heightPx > 0) {
    return row.heightPx;
  }

  const spec = row.trPr.height;
  if (spec && spec.val > 0 && spec.hRule !== "auto") {
    const rowInsets = getRowInsets(table, row, rowIndex);
    return applyRowHeightRule(row, rowInsets.top + rowInsets.bottom, rowInsets.top, rowInsets.bottom);
  }

  return 20;
}

function estimateMergedContinuationHeightPx(
  table: Table,
  rows: TableRow[],
  rowIndex: number,
  rowSpan: number,
): number {
  let total = 0;
  for (let nextIndex = rowIndex + 1; nextIndex < rowIndex + rowSpan && nextIndex < rows.length; nextIndex++) {
    total += getRowHeightBaselinePx(table, rows[nextIndex]!, nextIndex);
  }
  return total;
}

// ---------------------------------------------------------------------------
// Table region detection
// ---------------------------------------------------------------------------

/**
 * Detect if position is inside a table.
 * Returns the tableRow data if found.
 */
export function getTableRowAt(doc: LayoutDocument, pos: number): {
  tblPr: WpsTableProperties;
  trPr: WpsTableRowProperties;
  tcPr: WpsTableCellProperties;
} | null {
  const papx = doc.getPapxAt(pos);
  const tr = papx.tableRow as {
    tblPr?: WpsTableProperties;
    trPr?: WpsTableRowProperties;
    tcPr?: WpsTableCellProperties;
  } | undefined;
  if (!tr) return null;
  return {
    tblPr: tr.tblPr ?? {},
    trPr: tr.trPr ?? {},
    tcPr: tr.tcPr ?? {},
  };
}

/**
 * Look ahead from `pos` for a \x07 or \r whose papx has tableRow.
 * Returns the tableRow data if a table is found, or null.
 *
 * All papx in a table cell have tableRow set (with isCellEnd only on the last).
 * This function is a fallback for getTableRowAt() — it scans forward for \x07
 * (cell-end mark) which definitively signals a table.
 */
export function lookAheadForTable(
  doc: LayoutDocument,
  pos: number,
  endPos: number,
): { tblPr: WpsTableProperties; trPr: WpsTableRowProperties; tcPr: WpsTableCellProperties } | null {
  const text = doc.text;
  // Scan forward for \x07 (cell-end mark) — this always means we're in a table
  for (let p = pos; p < endPos; p++) {
    const ch = text[p];
    if (ch === "\x07") {
      const papx = doc.getPapxAt(p);
      const tr = papx.tableRow as { tblPr?: WpsTableProperties; trPr?: WpsTableRowProperties; tcPr?: WpsTableCellProperties } | undefined;
      if (tr) return { tblPr: tr.tblPr ?? {}, trPr: tr.trPr ?? {}, tcPr: tr.tcPr ?? {} };
    }
    if (ch === "\r") {
      const papx = doc.getPapxAt(p);
      const tr = papx.tableRow as { tblPr?: WpsTableProperties; trPr?: WpsTableRowProperties; tcPr?: WpsTableCellProperties } | undefined;
      if (tr) return { tblPr: tr.tblPr ?? {}, trPr: tr.trPr ?? {}, tcPr: tr.tcPr ?? {} };
      // \r without tableRow = regular paragraph, not in a table
      return null;
    }
  }
  return null;
}

/**
 * Segment types within a cell: text content or nested table.
 */
interface CellSegment {
  type: "text" | "nestedTable";
  startPos: number;
  endPos: number;
}

function isSameTable(
  a: WpsTableProperties | undefined,
  b: WpsTableProperties | undefined,
): boolean {
  if (a === b) return true;
  return a?.tableId !== undefined && b?.tableId !== undefined && a.tableId === b.tableId;
}

/**
 * Split a cell range into segments of text content and nested tables.
 * Nested tables are identified by \x07 marks (cell-end) with tableRow data
 * followed by \r marks (row-end) with tableRow data. The outer cell's own
 * end mark at (endPos-1) is excluded.
 */
function splitCellSegments(
  doc: LayoutDocument,
  startPos: number,
  endPos: number,
  outerTblPr: WpsTableProperties,
): CellSegment[] {
  const text = doc.text;

  // Find all nested \x07 and \r marks with isCellEnd that belong to a
  // different table than the outer cell (excluding outer cell's end mark).
  // All papx in table cells have tableRow, but only cell-end marks have isCellEnd.
  // Nested table marks have isCellEnd AND a different tblPr reference.
  const nestedMarks: number[] = [];
  for (let p = startPos; p < endPos - 1; p++) {
    const ch = text[p];
    if (ch === "\x07" || ch === "\r") {
      const papx = doc.getPapxAt(p);
      const tr = papx.tableRow as { tblPr?: WpsTableProperties; isCellEnd?: boolean } | undefined;
      if (tr && tr.isCellEnd) {
        // This is a cell/row boundary — check if from a nested table
        if (!isSameTable(tr.tblPr, outerTblPr)) {
          nestedMarks.push(p);
        }
      }
    }
  }

  if (nestedMarks.length === 0) {
    return [{ type: "text", startPos, endPos }];
  }

  // Group consecutive nested marks into table regions.
  // A gap between marks (non-table text) splits them into separate tables.
  const segments: CellSegment[] = [];
  let regionStart = -1;
  let regionEnd = -1;
  let textStart = startPos;

  for (const markPos of nestedMarks) {
    if (regionStart < 0) {
      // Starting a new nested table region
      // Find where it begins: walk back from markPos to find start of first cell
      // A \r that belongs to the outer table (same tblPr) marks the boundary
      regionStart = textStart;
      for (let p = markPos - 1; p >= textStart; p--) {
        if (text[p] === "\r") {
          const papx = doc.getPapxAt(p);
          const tr = papx.tableRow as { tblPr?: WpsTableProperties; isCellEnd?: boolean } | undefined;
          // If this \r is an outer-table cell end or has no tableRow, it's a boundary
          if (!tr || isSameTable(tr.tblPr, outerTblPr)) {
            regionStart = p + 1;
            break;
          }
        }
      }
      regionEnd = markPos + 1;
    } else {
      // Check if this mark is contiguous with the current region
      // (no outer-table boundary between regionEnd and markPos)
      let hasOuterBreak = false;
      for (let p = regionEnd; p < markPos; p++) {
        if (text[p] === "\r") {
          const papx = doc.getPapxAt(p);
          const tr = papx.tableRow as { tblPr?: WpsTableProperties } | undefined;
          if (!tr || isSameTable(tr.tblPr, outerTblPr)) {
            hasOuterBreak = true;
            break;
          }
        }
      }

      if (hasOuterBreak) {
        // Emit text before previous region and the region itself
        if (regionStart > textStart) {
          segments.push({ type: "text", startPos: textStart, endPos: regionStart });
        }
        segments.push({ type: "nestedTable", startPos: regionStart, endPos: regionEnd });
        textStart = regionEnd;

        // Start a new region at this mark
        regionStart = textStart;
        for (let p = markPos - 1; p >= textStart; p--) {
          if (text[p] === "\r") {
            const papx = doc.getPapxAt(p);
            const tr = papx.tableRow as { tblPr?: WpsTableProperties } | undefined;
            if (!tr || isSameTable(tr.tblPr, outerTblPr)) {
              regionStart = p + 1;
              break;
            }
          }
        }
        regionEnd = markPos + 1;
      } else {
        // Extend current region
        regionEnd = markPos + 1;
      }
    }
  }

  // Emit final region
  if (regionStart >= 0) {
    if (regionStart > textStart) {
      segments.push({ type: "text", startPos: textStart, endPos: regionStart });
    }
    segments.push({ type: "nestedTable", startPos: regionStart, endPos: regionEnd });
    if (regionEnd < endPos) {
      segments.push({ type: "text", startPos: regionEnd, endPos });
    }
  }

  return segments;
}

function isHiddenTrailingTableRangeMarker(doc: LayoutDocument, pos: number): boolean {
  if (doc.text[pos] !== "\b") {
    return false;
  }

  const floatingAnchor = typeof (doc as LayoutDocument & {
    getFloatingAnchorAt?: (pos: number) => unknown;
  }).getFloatingAnchorAt === "function"
    ? doc.getFloatingAnchorAt(pos)
    : undefined;
  if (floatingAnchor) {
    return false;
  }

  const vanish = doc.getChpxAt(pos).vanish;
  return vanish === true || vanish === 1;
}

/**
 * Scan forward to find the extent of a table (consecutive paragraphs with tableRow).
 * Returns the table structure with cell boundaries.
 */
export function scanTable(
  doc: LayoutDocument,
  startPos: number,
  endPos: number,
  contentWidthPx?: number,
): Table | null {
  const text = doc.text;

  // Find all cell boundaries within this table
  const cells: { start: number; end: number; tblPr: WpsTableProperties; trPr: WpsTableRowProperties; tcPr: WpsTableCellProperties }[] = [];
  let pos = startPos;
  let cellStart = startPos;

  while (pos < endPos) {
    const ch = text[pos];

    if (ch === "\x07") {
      // Cell end mark — always a cell boundary for non-last cells in a row
      const papx = doc.getPapxAt(pos);
      const tr = papx.tableRow as {
        tblPr?: WpsTableProperties;
        trPr?: WpsTableRowProperties;
        tcPr?: WpsTableCellProperties;
      } | undefined;

      if (tr) {
        cells.push({
          start: cellStart,
          end: pos + 1,
          tblPr: tr.tblPr ?? {},
          trPr: tr.trPr ?? {},
          tcPr: tr.tcPr ?? {},
        });
        cellStart = pos + 1;
      } else {
        // Not a table paragraph anymore
        break;
      }
      pos++;
      continue;
    }

    if (ch === "\r") {
      const papx = doc.getPapxAt(pos);
      const tr = papx.tableRow as {
        tblPr?: WpsTableProperties;
        trPr?: WpsTableRowProperties;
        tcPr?: WpsTableCellProperties;
        isCellEnd?: boolean;
      } | undefined;

      if (tr && tr.isCellEnd) {
        // This \r is a row-end mark (last cell in row, marked with isCellEnd)
        cells.push({
          start: cellStart,
          end: pos + 1,
          tblPr: tr.tblPr ?? {},
          trPr: tr.trPr ?? {},
          tcPr: tr.tcPr ?? {},
        });
        cellStart = pos + 1;
        while (cellStart < endPos && isHiddenTrailingTableRangeMarker(doc, cellStart)) {
          cellStart += 1;
        }
        pos = cellStart;

        // Check if next paragraph is still in a table
        if (cellStart < endPos) {
          const nextTr = getTableRowAt(doc, cellStart);
          if (!nextTr) break; // Table ended
        }
        continue;
      }
      // \r without isCellEnd = intra-cell paragraph end, continue scanning
    }

    pos++;
  }

  if (cells.length === 0) return null;

  // Group cells into rows, tracking grid-column positions before resolving widths.
  const scannedRows: Array<{
    cells: Array<{
      start: number;
      end: number;
      tcPr: WpsTableCellProperties;
      colIndex: number;
      gridSpan: number;
    }>;
    trPr: WpsTableRowProperties;
  }> = [];
  let currentRow: Array<{
    start: number;
    end: number;
    tcPr: WpsTableCellProperties;
    colIndex: number;
    gridSpan: number;
  }> = [];
  let currentTrPr: WpsTableRowProperties = {};
  let colIdx = 0;
  for (const cell of cells) {
    const span = getCellGridSpan(cell.tcPr);
    currentRow.push({
      start: cell.start,
      end: cell.end,
      tcPr: cell.tcPr,
      colIndex: colIdx,
      gridSpan: span,
    });
    colIdx += span;
    currentTrPr = cell.trPr;

    // Check if this is the last cell in the row
    // WPS: row ends when the cell's last char is '\r' (row-end paragraph mark)
    // '\x07' is just a cell-end marker within the same row
    const endChar = text[cell.end - 1];
    if (endChar === "\r") {
      scannedRows.push({
        cells: currentRow,
        trPr: currentTrPr,
      });
      currentRow = [];
      colIdx = 0;
    }
  }

  // Push any remaining cells
  if (currentRow.length > 0) {
    scannedRows.push({
      cells: currentRow,
      trPr: currentTrPr,
    });
  }

  const tblPr = cells[0]?.tblPr ?? {};
  const cellSpacingPx = tblPr.cellSpacing ? twipsToPixels(tblPr.cellSpacing) : 0;
  const gridColsPx = (tblPr.gridColumnsTwip ?? []).map((widthTwip) => twipsToPixels(widthTwip));
  let columnCount = gridColsPx.length;
  for (const row of scannedRows) {
    let rowGridCount = 0;
    for (const cell of row.cells) rowGridCount += cell.gridSpan;
    if (rowGridCount > columnCount) columnCount = rowGridCount;
  }

  const columnWidthsPx = new Array<number>(columnCount).fill(0);
  for (let idx = 0; idx < gridColsPx.length; idx++) {
    columnWidthsPx[idx] = gridColsPx[idx] ?? 0;
  }

  const preferredTableWidthPx = resolvePreferredTableWidthPx(
    tblPr,
    contentWidthPx,
    sumNumbers(columnWidthsPx),
  );

  for (const row of scannedRows) {
    for (const cell of row.cells) {
      const preferredCellWidthPx = resolvePreferredCellWidthPx(
        cell.tcPr,
        preferredTableWidthPx,
        sumNumbers(columnWidthsPx) || contentWidthPx || 0,
      );
      if (!preferredCellWidthPx || preferredCellWidthPx <= 0) continue;

      const currentWidthPx = sumColumnWidths(columnWidthsPx, cell.colIndex, cell.gridSpan);
      if (currentWidthPx <= 0) {
        const widthPerColumnPx = preferredCellWidthPx / cell.gridSpan;
        for (let idx = cell.colIndex; idx < cell.colIndex + cell.gridSpan && idx < columnWidthsPx.length; idx++) {
          columnWidthsPx[idx] = Math.max(columnWidthsPx[idx] ?? 0, widthPerColumnPx);
        }
        continue;
      }

      const shouldScaleRange = gridColsPx.length === 0 || preferredCellWidthPx > currentWidthPx;
      if (!shouldScaleRange) continue;

      const scale = preferredCellWidthPx / currentWidthPx;
      for (let idx = cell.colIndex; idx < cell.colIndex + cell.gridSpan && idx < columnWidthsPx.length; idx++) {
        columnWidthsPx[idx] = (columnWidthsPx[idx] ?? 0) * scale;
      }
    }
  }

  const zeroColumnIndices = columnWidthsPx.reduce<number[]>((acc, widthPx, idx) => {
    if (widthPx <= 0) acc.push(idx);
    return acc;
  }, []);
  if (zeroColumnIndices.length > 0) {
    const knownWidthPx = sumNumbers(columnWidthsPx);
    const remainingWidthPx = preferredTableWidthPx > knownWidthPx
      ? preferredTableWidthPx - knownWidthPx
      : 0;
    const fillWidthPx = remainingWidthPx > 0
      ? remainingWidthPx / zeroColumnIndices.length
      : (knownWidthPx > 0 ? knownWidthPx / (columnCount - zeroColumnIndices.length || 1) : 100);
    for (const idx of zeroColumnIndices) {
      columnWidthsPx[idx] = fillWidthPx;
    }
  }

  const totalColumnWidthPx = sumNumbers(columnWidthsPx);
  if (preferredTableWidthPx > 0 && totalColumnWidthPx > 0 && Math.abs(preferredTableWidthPx - totalColumnWidthPx) > 0.01) {
    const scale = preferredTableWidthPx / totalColumnWidthPx;
    for (let idx = 0; idx < columnWidthsPx.length; idx++) {
      columnWidthsPx[idx] = (columnWidthsPx[idx] ?? 0) * scale;
    }
  }

  const rows: TableRow[] = scannedRows.map((row) => ({
    cells: row.cells.map((cell) => {
      const vertMerge = cell.tcPr.vertMerge ?? 0;
      const widthPx = sumColumnWidths(columnWidthsPx, cell.colIndex, cell.gridSpan)
        + cellSpacingPx * Math.max(0, cell.gridSpan - 1);
      return {
        startPos: cell.start,
        endPos: cell.end,
        tcPr: cell.tcPr,
        widthPx: widthPx > 0 ? widthPx : 100,
        lines: [],
        contentHeight: 0,
        colIndex: cell.colIndex,
        gridSpan: cell.gridSpan,
        rowSpan: 1,
        isMergeContinue: vertMerge === 2,
      };
    }),
    trPr: row.trPr,
    heightPx: 0,
    topPx: 0,
  }));

  // Resolve vertical merge spans: count how many rows each restart cell spans
  for (let ri = 0; ri < rows.length; ri++) {
    for (const cell of rows[ri]!.cells) {
      if (cell.tcPr.vertMerge === 1) { // restart
        let span = 1;
        for (let nextRi = ri + 1; nextRi < rows.length; nextRi++) {
          const nextCell = rows[nextRi]!.cells.find((candidate) =>
            candidate.colIndex === cell.colIndex &&
            candidate.gridSpan === cell.gridSpan,
          );
          if (nextCell && nextCell.tcPr.vertMerge === 2) {
            span++;
          } else {
            break;
          }
        }
        cell.rowSpan = span;
      }
    }
  }

  const lastCell = cells[cells.length - 1];
  let tableEndPos = lastCell ? lastCell.end : startPos;
  while (tableEndPos < endPos && isHiddenTrailingTableRangeMarker(doc, tableEndPos)) {
    tableEndPos += 1;
  }

  // Calculate total width and left offset
  const totalWidthPx = sumNumbers(columnWidthsPx) + cellSpacingPx * (columnWidthsPx.length + 1);

  const indentPx = tblPr.indent ? twipsToPixels(tblPr.indent) : 0;

  return {
    tblPr,
    rows,
    startPos,
    endPos: tableEndPos,
    totalWidthPx,
    leftOffsetPx: indentPx,
    columnWidthsPx,
  };
}

// ---------------------------------------------------------------------------
// Table layout
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Table left position helper (justification)
// ---------------------------------------------------------------------------

export function getTableLeft(table: Table, pageLeft: number, contentWidth: number): number {
  let tableLeft = pageLeft + table.leftOffsetPx;
  const jc = table.tblPr.jc ?? 0; // 0=left, 1=center, 2=right
  if (jc === 1 && table.totalWidthPx < contentWidth) {
    tableLeft = pageLeft + (contentWidth - table.totalWidthPx) / 2;
  } else if (jc === 2 && table.totalWidthPx < contentWidth) {
    tableLeft = pageLeft + contentWidth - table.totalWidthPx;
  }
  return tableLeft;
}

// ---------------------------------------------------------------------------
// Single-row layout (content + height computation)
// ---------------------------------------------------------------------------

/**
 * Check if a cell's text direction is transposed (vertical text).
 * WPS textDirection: 0=lrTb(normal), 1=tbRl(rotated CW), 2=btLr(rotated CCW)
 * Our table-mapper maps tbRl→1, btLr→2.
 */
function isTransposedCell(tcPr: WpsTableCellProperties): boolean {
  const td = tcPr.textDirection ?? 0;
  return td === 1 || td === 2 || td === 4 || td === 5; // tbRl, btLr, tbRlV, tbLrV
}

function hasVisibleLineContent(line: LayoutLine): boolean {
  return line.glyphs.some((glyph) => glyph.isInlineObject || glyph.char.trim().length > 0);
}

interface CellContentInsets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function resolveCellContentInsetsForAxis(
  startPadding: number,
  endPadding: number,
  startBorderWidth: number,
  endBorderWidth: number,
  separatedBorders: boolean,
): { start: number; end: number } {
  if (separatedBorders) {
    return {
      start: startPadding + startBorderWidth,
      end: endPadding + endBorderWidth,
    };
  }

  const start = Math.max(startPadding, startBorderWidth * 0.5);
  const total = Math.max(startPadding + endPadding, (startBorderWidth + endBorderWidth) * 0.5);
  return {
    start,
    end: Math.max(0, total - start),
  };
}

function getCellContentInsets(
  table: Table,
  row: TableRow,
  rowIndex: number,
  cell: TableCell,
  cellIndex: number,
): CellContentInsets {
  const cellPadding = getCellPaddingPx(table, cell);
  const isFirstCol = isFirstTableColumn(cell);
  const isLastCol = isLastTableColumn(table, cell);
  const isFirstRow = rowIndex === 0;
  const isLastRow = getCellBottomRowIndex(table, rowIndex, cell) === table.rows.length - 1;
  const separatedBorders = !!(table.tblPr.cellSpacing && table.tblPr.cellSpacing > 0);

  const leftBorder = resolveCellBorder(
    cell.tcPr.borderLeft,
    isFirstCol ? table.tblPr.borderLeft : table.tblPr.borderInsideV,
  );
  const rightBorder = resolveCellBorder(
    cell.tcPr.borderRight,
    isLastCol ? table.tblPr.borderRight : table.tblPr.borderInsideV,
  );
  const topBorder = resolveCellBorder(
    cell.tcPr.borderTop,
    isFirstRow ? table.tblPr.borderTop : table.tblPr.borderInsideH,
  );
  const bottomBorder = resolveCellBorder(
    cell.tcPr.borderBottom,
    isLastRow ? table.tblPr.borderBottom : table.tblPr.borderInsideH,
  );

  const horizontal = resolveCellContentInsetsForAxis(
    cellPadding.left,
    cellPadding.right,
    leftBorder?.widthPx ?? 0,
    rightBorder?.widthPx ?? 0,
    separatedBorders,
  );
  const vertical = resolveCellContentInsetsForAxis(
    cellPadding.top,
    cellPadding.bottom,
    topBorder?.widthPx ?? 0,
    bottomBorder?.widthPx ?? 0,
    separatedBorders,
  );

  return {
    left: horizontal.start,
    right: horizontal.end,
    top: vertical.start,
    bottom: vertical.end,
  };
}

function resolveCurrentTopBorder(
  table: Table,
  rowIndex: number,
  cell: TableCell,
  isFirstVisible: boolean,
): ResolvedTableBorder | null {
  return resolveCellBorder(
    cell.tcPr.borderTop,
    (rowIndex === 0 || isFirstVisible) ? table.tblPr.borderTop : table.tblPr.borderInsideH,
  );
}

function resolveCurrentBottomBorder(
  table: Table,
  rowIndex: number,
  cell: TableCell,
  isLastVisible: boolean,
): ResolvedTableBorder | null {
  const bottomRowIndex = getCellBottomRowIndex(table, rowIndex, cell);
  return resolveCellBorder(
    cell.tcPr.borderBottom,
    (bottomRowIndex === table.rows.length - 1 || isLastVisible) ? table.tblPr.borderBottom : table.tblPr.borderInsideH,
  );
}

function resolveAdjacentTopBorder(
  table: Table,
  rowIndex: number,
  cell: TableCell,
): ResolvedTableBorder | null {
  if (cell.isMergeContinue) {
    return null;
  }
  return resolveCellBorder(
    cell.tcPr.borderTop,
    rowIndex === 0 ? table.tblPr.borderTop : table.tblPr.borderInsideH,
  );
}

function resolveAdjacentBottomBorder(
  table: Table,
  rowIndex: number,
  cell: TableCell,
): ResolvedTableBorder | null {
  if (cell.isMergeContinue || getCellBottomRowIndex(table, rowIndex, cell) !== rowIndex) {
    return null;
  }
  return resolveCellBorder(
    cell.tcPr.borderBottom,
    rowIndex === table.rows.length - 1 ? table.tblPr.borderBottom : table.tblPr.borderInsideH,
  );
}

function pushHorizontalBorderSegment(
  borderLines: string[],
  table: Table,
  tableLeft: number,
  startCol: number,
  endCol: number,
  y: number,
  border: ResolvedTableBorder,
): void {
  if (endCol <= startCol) {
    return;
  }
  const startX = getGridColumnX(table, tableLeft, startCol);
  const endX = getGridColumnX(table, tableLeft, endCol);
  if (endX - startX <= 0.01) {
    return;
  }
  pushBorderLine(borderLines, startX, y, endX, y, border);
}

function pushSharedHorizontalBorderSegments(
  borderLines: string[],
  table: Table,
  tableLeft: number,
  cell: TableCell,
  y: number,
  border: ResolvedTableBorder | null,
  adjacentRow: TableRow | undefined,
  adjacentRowIndex: number,
  adjacentResolver: (table: Table, rowIndex: number, cell: TableCell) => ResolvedTableBorder | null,
): void {
  if (!border) {
    return;
  }

  const startCol = cell.colIndex;
  const endCol = getCellColumnEnd(cell);
  const overlaps = getOverlappingCells(adjacentRow, startCol, endCol);
  if (overlaps.length === 0) {
    pushHorizontalBorderSegment(borderLines, table, tableLeft, startCol, endCol, y, border);
    return;
  }

  let cursorCol = startCol;
  for (const adjacentCell of overlaps) {
    const overlapStart = Math.max(startCol, adjacentCell.colIndex);
    const overlapEnd = Math.min(endCol, getCellColumnEnd(adjacentCell));
    if (overlapStart > cursorCol) {
      pushHorizontalBorderSegment(borderLines, table, tableLeft, cursorCol, overlapStart, y, border);
    }

    const adjacentBorder = adjacentResolver(table, adjacentRowIndex, adjacentCell);
    if (resolveSharedBorder(border, adjacentBorder) === border) {
      pushHorizontalBorderSegment(borderLines, table, tableLeft, overlapStart, overlapEnd, y, border);
    }
    cursorCol = Math.max(cursorCol, overlapEnd);
  }

  if (cursorCol < endCol) {
    pushHorizontalBorderSegment(borderLines, table, tableLeft, cursorCol, endCol, y, border);
  }
}

/**
 * Layout cell content with the line-breaker. Returns content height.
 * Handles nested tables by splitting cell range into text/nested-table segments.
 */
function layoutCellContent(
  cell: TableCell,
  table: Table,
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
  cellLeftPx: number,
  cellTopPx: number,
  cellWidthPx: number,
  topInsetPx: number,
  bottomInsetPx: number,
  pageIndex: number,
): number {
  const availableWidthPx = Math.max(1, cellWidthPx);

  cell.lines = [];
  cell.contentHeight = 0;
  let contentBottomPx = 0;

  // Set auto-color context for cell shading (WPS typoContext.outShd)
  const prevOuterShading = resolver.autoColorContext.outerShadingColor;
  const prevOuterShadingFill = resolver.autoColorContext.outerShadingFillColor;
  const prevOuterShadingTexture = resolver.autoColorContext.outerShadingTexture;
  if (cell.tcPr.shading) {
    resolver.autoColorContext.outerShadingColor = cell.tcPr.shading;
  }
  resolver.autoColorContext.outerShadingFillColor = cell.tcPr.shadingFillColor;
  resolver.autoColorContext.outerShadingTexture = cell.tcPr.shadingTexture;

  // Split cell content into text segments and nested tables
  const segments = splitCellSegments(doc, cell.startPos, cell.endPos, table.tblPr);

  let cellY = 0;

  for (const seg of segments) {
    if (seg.type === "nestedTable") {
      // Layout nested table
      const nestedTable = scanTable(doc, seg.startPos, seg.endPos, cellWidthPx);
      if (nestedTable) {
        const nestedTableLeft = getTableLeft(nestedTable, cellLeftPx, cellWidthPx);
        for (let ri = 0; ri < nestedTable.rows.length; ri++) {
          const nRow = nestedTable.rows[ri]!;
          layoutTableRow(
            nRow,
            nestedTable,
            doc,
            resolver,
            measurer,
            nestedTableLeft,
            cellTopPx + cellY,
            0,
            pageIndex,
          );
          for (const nCell of nRow.cells) {
            cell.lines.push(...nCell.lines);
            if (nCell.nestedShadings && nCell.nestedShadings.length > 0) {
              if (!cell.nestedShadings) cell.nestedShadings = [];
              cell.nestedShadings.push(...nCell.nestedShadings);
            }
            if (nCell.nestedBorders && nCell.nestedBorders.length > 0) {
              if (!cell.nestedBorders) cell.nestedBorders = [];
              cell.nestedBorders.push(...nCell.nestedBorders);
            }
          }
          const rowResult = renderRowBorders(
            nRow, ri, nestedTable, nestedTableLeft,
            ri === 0, ri === nestedTable.rows.length - 1,
          );
          if (rowResult.shadings.length > 0) {
            if (!cell.nestedShadings) cell.nestedShadings = [];
            cell.nestedShadings.push(...rowResult.shadings);
          }
          if (rowResult.borders.length > 0) {
            if (!cell.nestedBorders) cell.nestedBorders = [];
            cell.nestedBorders.push(...rowResult.borders);
          }
          cellY += nRow.heightPx;
          contentBottomPx = Math.max(contentBottomPx, cellY);
        }
      }
      continue;
    }

    // Text segment — run line-breaker
    const lineBreaker = new LineBreaker(doc, resolver, measurer);
    let segPos = seg.startPos;
    let isFirstLine = true;

    while (segPos < seg.endPos) {
      const ch = doc.text[segPos];
      if (ch === "\x07" || ch === "\x0C" || ch === "\b") { segPos++; continue; }

      const papx = applyMirrorIndents(resolver.resolvePapx(segPos), doc.settings, pageIndex);
      const result = lineBreaker.breakLine(
        segPos, seg.endPos, availableWidthPx,
        cellTopPx + cellY, cellLeftPx,
        isFirstLine, papx,
      );

      const line = result.line;
      const naturalHeight = line.ascent + line.descent;
      const preserveNaturalHeight = papx.lineSpacing?.rule === "exact"
        && papx.lineSpacing.value < 600
        && !hasVisibleLineContent(line);
      const targetHeight = resolveLineHeight(
        preserveNaturalHeight ? undefined : papx.lineSpacing,
        naturalHeight,
      );
      line.rect.height = targetHeight;

      // Clip when exact spacing < natural content height (WPS isNeedClip)
      if (papx.lineSpacing?.rule === "exact" && targetHeight < naturalHeight) {
        line.clipHeight = targetHeight;
      }

      const baseAlign = getBaselineAlign(papx.lineSpacing, papx.textAlign);
      line.baseline = calcBaselinePos(baseAlign, targetHeight, line.ascent, line.descent);

      line.rect.top = cellTopPx + cellY;
      applyAlignment(line);

      cell.lines.push(line);
      cellY += targetHeight;
      contentBottomPx = Math.max(contentBottomPx, getPageBottomAdjBottom(line) - cellTopPx);
      segPos = result.nextPos;
      isFirstLine = result.isParaEnd;

      if (segPos === result.line.range.begin && !result.isParaEnd) { segPos++; }
    }
  }

  // Restore auto-color context after cell layout (WPS typoContext.outShd = prevOutShd)
  resolver.autoColorContext.outerShadingColor = prevOuterShading;
  resolver.autoColorContext.outerShadingFillColor = prevOuterShadingFill;
  resolver.autoColorContext.outerShadingTexture = prevOuterShadingTexture;

  cell.contentHeight = topInsetPx + Math.max(cellY, contentBottomPx) + bottomInsetPx;
  return cell.contentHeight;
}

/**
 * Layout a single table row: compute cell content and row height.
 * Populates cell.lines, cell.contentHeight, and row.heightPx/topPx.
 * Does NOT render borders/shading — call renderRowBorders() separately.
 *
 * Two-pass approach for transposed cells (tbRl/btLr):
 *   Pass 1: layout non-transposed cells → preliminary row height
 *   Pass 2: layout transposed cells with row height as text width
 */
export function layoutTableRow(
  row: TableRow,
  table: Table,
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
  tableLeft: number,
  currentY: number,     // absolute Y position for this row
  rowIndex = table.rows.indexOf(row),
  pageIndex = 0,
): void {
  const hasTransposed = row.cells.some(c => !c.isMergeContinue && isTransposedCell(c.tcPr));

  // Cell spacing: adds gap between cells (separated borders model)
  const cellSpacingPx = table.tblPr.cellSpacing ? twipsToPixels(table.tblPr.cellSpacing) : 0;
  const cellInsets = row.cells.map((cell, cellIndex) => (
    cell.isMergeContinue ? null : getCellContentInsets(table, row, rowIndex, cell, cellIndex)
  ));
  const rowTopInset = cellInsets.reduce((maxInset, insets) => Math.max(maxInset, insets?.top ?? 0), 0);
  const rowBottomInset = cellInsets.reduce((maxInset, insets) => Math.max(maxInset, insets?.bottom ?? 0), 0);

  // Pass 1: layout non-transposed cells (and all cells if no transposed cells)
  let colX = tableLeft + cellSpacingPx;  // left edge spacing
  let maxRowHeight = 0;

  for (let cellIndex = 0; cellIndex < row.cells.length; cellIndex += 1) {
    const cell = row.cells[cellIndex]!;
    if (cell.isMergeContinue) { colX += cell.widthPx + cellSpacingPx; continue; }

    if (hasTransposed && isTransposedCell(cell.tcPr)) {
      // Skip transposed cells in pass 1
      colX += cell.widthPx + cellSpacingPx;
      continue;
    }

    const insets = cellInsets[cellIndex]!;
    const cellLeft = colX + insets.left;
    const cellWidth = Math.max(1, cell.widthPx - insets.left - insets.right);
    const cellTop = currentY + cellSpacingPx + rowTopInset;

    const h = layoutCellContent(
      cell,
      table,
      doc,
      resolver,
      measurer,
      cellLeft,
      cellTop,
      cellWidth,
      rowTopInset,
      rowBottomInset,
      pageIndex,
    );
    let rowHeightContribution = h;
    if (cell.rowSpan > 1) {
      const continuationHeightPx = estimateMergedContinuationHeightPx(table, table.rows, rowIndex, cell.rowSpan);
      rowHeightContribution = Math.max(0, h - continuationHeightPx);
    }
    if (rowHeightContribution > maxRowHeight) maxRowHeight = rowHeightContribution;
    colX += cell.widthPx + cellSpacingPx;
  }

  if (
    maxRowHeight <= 0
    && (hasTransposed || row.cells.some((cell) => cell.isMergeContinue || cell.rowSpan > 1))
  ) {
    maxRowHeight = getRowHeightBaselinePx(table, row, rowIndex);
  }

  // Apply specified row height constraints (preliminary for transposed cells)
  let rowHeight = applyRowHeightRule(row, maxRowHeight, rowTopInset, rowBottomInset);

  // Pass 2: layout transposed cells using rowHeight as available text width
  if (hasTransposed) {
    colX = tableLeft + cellSpacingPx;
    for (let cellIndex = 0; cellIndex < row.cells.length; cellIndex += 1) {
      const cell = row.cells[cellIndex]!;
      if (cell.isMergeContinue) { colX += cell.widthPx + cellSpacingPx; continue; }

      if (!isTransposedCell(cell.tcPr)) {
        colX += cell.widthPx + cellSpacingPx;
        continue;
      }

      const insets = cellInsets[cellIndex]!;

      // For transposed cells: text width = row height, line stacking space = cell width
      // Layout at LOCAL coordinates (0, 0) so SVG transform can place them
      const textWidth = Math.max(1, rowHeight - rowTopInset - rowBottomInset);
      layoutCellContent(
        cell,
        table,
        doc,
        resolver,
        measurer,
        insets.left,
        rowTopInset,
        textWidth,
        rowTopInset,
        rowBottomInset,
        pageIndex,
      );

      // The cell's "height need" in physical space = longest line width (what becomes vertical extent)
      let maxLineWidth = 0;
      for (const line of cell.lines) {
        const lw = line.rect.left + line.rect.width - insets.left;
        if (lw > maxLineWidth) maxLineWidth = lw;
      }
      // contentHeight in physical space = text stacking height → becomes cell width need
      // maxLineWidth → becomes row height contribution
      const transposedRowContrib = maxLineWidth + rowTopInset + rowBottomInset;
      if (transposedRowContrib > rowHeight) rowHeight = transposedRowContrib;

      // Mark all lines with cellTransform
      const td = cell.tcPr.textDirection ?? 1;
      const transformType = (td === 2 || td === 5) ? "btLr" as const : "tbRl" as const;
      for (const line of cell.lines) {
        line.cellTransform = {
          type: transformType,
          cellX: colX,
          cellY: currentY,
          cellW: cell.widthPx,
          cellH: rowHeight, // will be updated below if row height changes
        };
      }

      colX += cell.widthPx + cellSpacingPx;
    }

    // Recalculate row height with transposed cells
    rowHeight = applyRowHeightRule(row, rowHeight, rowTopInset, rowBottomInset);

    // Update cellTransform.cellH with final row height
    for (const cell of row.cells) {
      for (const line of cell.lines) {
        if (line.cellTransform) {
          line.cellTransform.cellH = rowHeight;
        }
      }
    }
  }

  row.heightPx = rowHeight + cellSpacingPx * 2;  // top + bottom spacing
  row.topPx = currentY;

  // Apply cell vertical alignment (non-transposed cells only)
  for (const cell of row.cells) {
    if (cell.isMergeContinue) continue;
    if (isTransposedCell(cell.tcPr)) continue;
    const vertAlign = cell.tcPr.vertAlign ?? 0;
    const availableHeight = cell.rowSpan > 1
      ? getMergedHeight(table.rows, row, cell.rowSpan) - cellSpacingPx * 2
      : rowHeight;
    if (vertAlign > 0 && cell.contentHeight < availableHeight) {
      const gap = availableHeight - cell.contentHeight;
      const offset = vertAlign === 1 ? gap / 2 : gap;
      for (const line of cell.lines) {
        line.rect.top += offset;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Row border/shading rendering
// ---------------------------------------------------------------------------

/**
 * Render borders and shading for a single row.
 * `rowIndex` is the row's position in the full table (for edge border resolution).
 * `isFirstVisible` / `isLastVisible` indicate if this is the first/last row
 * visible on the current page (for correct top/bottom border selection).
 */
export function renderRowBorders(
  row: TableRow,
  rowIndex: number,
  table: Table,
  tableLeft: number,
  isFirstVisible: boolean,
  isLastVisible: boolean,
): { shadings: string[]; borders: string[] } {
  const shadings: string[] = [];
  const borderLines: string[] = [];
  const currentY = row.topPx;
  const rowHeight = row.heightPx;
  const isFirstRow = rowIndex === 0;

  let colX = tableLeft;
  for (let ci = 0; ci < row.cells.length; ci++) {
    const cell = row.cells[ci]!;
    const isFirstCol = isFirstTableColumn(cell);
    const isLastCol = isLastTableColumn(table, cell);

    if (cell.isMergeContinue) {
      const lb = resolveCellBorder(cell.tcPr.borderLeft, isFirstCol ? table.tblPr.borderLeft : table.tblPr.borderInsideV);
      const rb = resolveCellBorder(cell.tcPr.borderRight, isLastCol ? table.tblPr.borderRight : table.tblPr.borderInsideV);
      if (lb) pushBorderLine(borderLines, colX, currentY, colX, currentY + rowHeight, lb);
      if (rb) pushBorderLine(borderLines, colX + cell.widthPx, currentY, colX + cell.widthPx, currentY + rowHeight, rb);
      colX += cell.widthPx;
      continue;
    }

    // Cell shading (with texture pattern support)
    if (cell.tcPr.shading || cell.tcPr.shadingTexture !== undefined) {
      const shadingHeight = cell.rowSpan > 1
        ? getMergedHeight(table.rows, table.rows[rowIndex]!, cell.rowSpan)
        : rowHeight;
      const shd = resolveShading(
        cell.tcPr.shading,
        cell.tcPr.shadingFillColor,
        cell.tcPr.shadingTexture,
        false,
      );
      if (shd) {
        if (shd.isPattern) {
          const pat = generateShadingPatternSvg(shd.texture, shd.patternBack, shd.patternFill);
          if (pat) {
            shadings.push(`<defs>${pat.defsSvg}</defs>`);
            shadings.push(
              `<rect x="${colX.toFixed(2)}" y="${currentY.toFixed(2)}" ` +
              `width="${cell.widthPx.toFixed(2)}" height="${shadingHeight.toFixed(2)}" ` +
              `fill="url(#${pat.patternId})"/>`
            );
          }
        } else if (shd.color) {
          shadings.push(
            `<rect x="${colX.toFixed(2)}" y="${currentY.toFixed(2)}" ` +
            `width="${cell.widthPx.toFixed(2)}" height="${shadingHeight.toFixed(2)}" ` +
            `fill="${shd.color}"/>`
          );
        }
      }
    }

    const cellBottomY = cell.rowSpan > 1
      ? currentY + getMergedHeight(table.rows, table.rows[rowIndex]!, cell.rowSpan)
      : currentY + rowHeight;
    const lastCellRowIndex = getCellBottomRowIndex(table, rowIndex, cell);
    const isLastCellRow = lastCellRowIndex === table.rows.length - 1;

    // Use isFirstVisible/isLastVisible for page-level edge borders,
    // isFirstRow/isLastRow for table-level edge vs inside-H selection
    const tb = resolveCurrentTopBorder(table, rowIndex, cell, isFirstVisible);
    const bb = resolveCurrentBottomBorder(table, rowIndex, cell, isLastVisible);
    const lb = resolveCellBorder(cell.tcPr.borderLeft,
      isFirstCol ? table.tblPr.borderLeft : table.tblPr.borderInsideV);
    const rb = resolveCellBorder(cell.tcPr.borderRight,
      isLastCol ? table.tblPr.borderRight : table.tblPr.borderInsideV);

    // WPS border conflict resolution at shared edges (isNeedReplace line 4822):
    // Internal vertical edges: resolve left cell's right vs right cell's left — only draw winner
    // For left border of non-first cell, compare with previous cell's right border
    let drawLb = lb;
    if (!isFirstCol && ci > 0) {
      const prevCell = row.cells[ci - 1]!;
      const prevRb = resolveCellBorder(prevCell.tcPr.borderRight, table.tblPr.borderInsideV);
      const winner = resolveSharedBorder(prevRb, lb);
      drawLb = winner === lb ? lb : null;
    }
    // For right border of non-last cell, compare with next cell's left border
    let drawRb = rb;
    if (!isLastCol && ci + 1 < row.cells.length) {
      const nextCell = row.cells[ci + 1]!;
      const nextLb = resolveCellBorder(nextCell.tcPr.borderLeft, table.tblPr.borderInsideV);
      const winner = resolveSharedBorder(rb, nextLb);
      drawRb = winner === rb ? rb : null; // Only draw if this cell's right border wins
    }

    if (isFirstRow || isFirstVisible || rowIndex === 0) {
      if (tb) {
        pushBorderLine(borderLines, colX, currentY, colX + cell.widthPx, currentY, tb);
      }
    } else {
      pushSharedHorizontalBorderSegments(
        borderLines,
        table,
        tableLeft,
        cell,
        currentY,
        tb,
        table.rows[rowIndex - 1],
        rowIndex - 1,
        resolveAdjacentBottomBorder,
      );
    }

    if (isLastCellRow || isLastVisible || lastCellRowIndex >= table.rows.length - 1) {
      if (bb) {
        pushBorderLine(borderLines, colX, cellBottomY, colX + cell.widthPx, cellBottomY, bb);
      }
    } else {
      pushSharedHorizontalBorderSegments(
        borderLines,
        table,
        tableLeft,
        cell,
        cellBottomY,
        bb,
        table.rows[lastCellRowIndex + 1],
        lastCellRowIndex + 1,
        resolveAdjacentTopBorder,
      );
    }
    if (drawLb) pushBorderLine(borderLines, colX, currentY, colX, cellBottomY, drawLb);
    if (drawRb) pushBorderLine(borderLines, colX + cell.widthPx, currentY, colX + cell.widthPx, cellBottomY, drawRb);

    const tl2Br = resolveExplicitCellBorder(cell.tcPr.borderTl2Br);
    if (tl2Br) {
      pushBorderLine(borderLines, colX, currentY, colX + cell.widthPx, cellBottomY, tl2Br);
    }
    const tr2Bl = resolveExplicitCellBorder(cell.tcPr.borderTr2Bl);
    if (tr2Bl) {
      pushBorderLine(borderLines, colX + cell.widthPx, currentY, colX, cellBottomY, tr2Bl);
    }

    colX += cell.widthPx;
  }

  return { shadings, borders: borderLines };
}

// ---------------------------------------------------------------------------
// Row split control (matches WPS getUsableHeightOfPack)
// ---------------------------------------------------------------------------

/**
 * WPS getUsableHeightOfPack#7: determines if a row can be split.
 * Returns true if the row must be kept together (cannot split mid-row).
 */
export function isRowUnsplittable(row: TableRow): boolean {
  // cantSplit → no split (WPS: unless layer != 1 or compatMode >= 15, but we simplify)
  if (row.trPr.cantSplit) return true;
  // Exact row height → no split
  if (row.trPr.height && row.trPr.height.hRule === "exact") return true;
  // Header rows → no split
  if (row.trPr.isHeader) return true;
  return false;
}

/**
 * Get indices of header rows (for repetition on new pages).
 * WPS: consecutive header rows from the top of the table.
 */
export function getHeaderRowIndices(table: Table): number[] {
  const indices: number[] = [];
  for (let i = 0; i < table.rows.length; i++) {
    if (table.rows[i]!.trPr.isHeader) {
      indices.push(i);
    } else {
      break; // Header rows must be consecutive from the top
    }
  }
  return indices;
}

// ---------------------------------------------------------------------------
// Full table layout (convenience wrapper for simple cases)
// ---------------------------------------------------------------------------

/**
 * Layout a table: compute cell content, row heights, and absolute positions.
 * Returns layout lines for all cells plus border lines.
 */
export function layoutTable(
  table: Table,
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
  pageLeft: number,    // content left in CSS px
  pageTop: number,     // current Y position in CSS px
  contentWidth: number,
): { lines: LayoutLine[]; shadings: string[]; borderLines: string[]; totalHeight: number } {
  const allLines: LayoutLine[] = [];
  const allShadings: string[] = [];
  const borderLines: string[] = [];
  const tableLeft = getTableLeft(table, pageLeft, contentWidth);
  let currentY = pageTop;

  for (let ri = 0; ri < table.rows.length; ri++) {
    const row = table.rows[ri]!;
    layoutTableRow(row, table, doc, resolver, measurer, tableLeft, currentY);

    for (const cell of row.cells) {
      allLines.push(...cell.lines);
    }

    const isLastRow = ri === table.rows.length - 1;
    const rowResult = renderRowBorders(row, ri, table, tableLeft, ri === 0, isLastRow);
    allShadings.push(...rowResult.shadings);
    borderLines.push(...rowResult.borders);

    currentY += row.heightPx;
  }

  return {
    lines: allLines,
    shadings: allShadings,
    borderLines,
    totalHeight: currentY - pageTop,
  };
}

/**
 * Compute total height of `span` consecutive rows starting from `startRow`.
 */
function getMergedHeight(rows: TableRow[], startRow: TableRow, span: number): number {
  const startIdx = rows.indexOf(startRow);
  let h = 0;
  for (let i = startIdx; i < startIdx + span && i < rows.length; i++) {
    h += rows[i]!.heightPx;
  }
  return h;
}

/** Default border when no cell or table border is specified. */
const DEFAULT_BORDER = { type: 1, size: 4, color: "#000000", space: 0 };

/** Resolved border with style info for SVG rendering. */
interface ResolvedTableBorder {
  widthPx: number;
  color: string;
  style: number;   // original border type (1=single, 2=thick, 3=double, 4=dotted, 5=dashed, etc.)
}

/**
 * Resolve a cell border: cell-level → table-level fallback → default.
 * Returns null if the border type is "none" (type 0).
 */
function resolveCellBorder(
  cellBorder: WpsCellBorder | undefined,
  tableBorder: WpsCellBorder | undefined,
): ResolvedTableBorder | null {
  const b = cellBorder ?? tableBorder ?? DEFAULT_BORDER;
  if (b.type === 0) return null;
  // Border size in eighths of a point → CSS px
  const widthPx = Math.max((b.size / 8) * (96 / 72), 0.5);
  return { widthPx, color: b.color, style: b.type };
}

function resolveExplicitCellBorder(
  border: WpsCellBorder | undefined,
): ResolvedTableBorder | null {
  if (!border || border.type === 0) return null;
  const widthPx = Math.max((border.size / 8) * (96 / 72), 0.5);
  return { widthPx, color: border.color, style: border.type };
}

/**
 * WPS table border conflict resolution (doc_canvas_manager isNeedReplace line 4822).
 * At shared edges between adjacent cells, the wider border wins.
 * For equal widths, the darker color (lower RGB luminance) wins.
 * Returns the winning border, or null if both are null.
 */
function resolveSharedBorder(
  a: ResolvedTableBorder | null,
  b: ResolvedTableBorder | null,
): ResolvedTableBorder | null {
  if (!a) return b;
  if (!b) return a;
  if (a.widthPx > b.widthPx) return a;
  if (b.widthPx > a.widthPx) return b;
  // Equal width: darker color wins (lower RGB sum).
  // WPS isNeedReplace (line 4822-4842): compare RGB sum, then individual channels as tiebreaker.
  const [aR, aG, aB] = parseColorRGB(a.color);
  const [bR, bG, bB] = parseColorRGB(b.color);
  const sumA = aR + aG + aB;
  const sumB = bR + bG + bB;
  if (sumA < sumB) return a; // a is darker
  if (sumA > sumB) return b; // b is darker
  // Equal sum: WPS tiebreaker per-channel (existing=a, candidate=b)
  // existing wins if aR > bR; else new wins if aG < bG; else existing wins if aB > bB; else new wins if aB < bB
  if (aR > bR) return a;
  if (aG < bG) return b;
  if (aB > bB) return a;
  if (aB < bB) return b;
  return a; // truly equal — keep existing
}

/** Parse hex color to [R, G, B] values. */
function parseColorRGB(color: string): [number, number, number] {
  const hex = color.startsWith("#") ? color.slice(1) : color;
  if (hex.length < 6) return [0, 0, 0];
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

/**
 * Map border style to SVG stroke-dasharray.
 * Matches WPS border rendering (same pattern as paragraph borders in svg-borders.ts).
 */
// WPS Dn() dash patterns (doc_canvas_manager line 2970-3054)
function borderDashArray(style: number, widthPx: number): string | undefined {
  const w = widthPx;
  switch (style) {
    case 3:  // dotted — WPS [3, 1] × lineWidth
      return `${(w * 3).toFixed(2)},${w.toFixed(2)}`;
    case 4:  // dashed — WPS [4, 4] × lineWidth
      return `${(w * 4).toFixed(2)},${(w * 4).toFixed(2)}`;
    case 5:  // dotDash — WPS [7, 3, 3, 3] × lineWidth
      return `${(w * 7).toFixed(2)},${(w * 3).toFixed(2)},${(w * 3).toFixed(2)},${(w * 3).toFixed(2)}`;
    case 6:  // dotDotDash — WPS [6, 2, 2, 2, 2, 2] × lineWidth
      return `${(w * 6).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)}`;
    case 20: // dashSmallGap
      return `${(w * 4).toFixed(2)},${w.toFixed(2)}`;
    default:
      return undefined; // solid line
  }
}

/** Number of sub-entries per multi-line border style (WPS en[] array). */
const TBL_SUB_COUNT = [0, 1, 1, 1, 1, 1, 1, 3, 5, 3, 3, 5, 3, 3, 5, 3, 3, 5, 1, 1, 1, 3, 3, 1, 1, 1];

/** Which sub-positions draw lines (WPS tn[][] array). */
const TBL_DRAW_MASK: boolean[][] = [
  [true, false, false, false, false],  // 0
  [true, false, false, false, false],  // 1
  [true, false, false, false, false],  // 2
  [true, false, false, false, false],  // 3
  [true, false, false, false, false],  // 4
  [true, false, false, false, false],  // 5
  [true, false, false, false, false],  // 6
  [true, false, true, false, false],   // 7  double
  [true, false, true, false, true],    // 8  triple
  [true, false, true, false, false],   // 9  small-gap pair
  [true, false, true, false, false],   // 10 small-gap pair
  [true, false, true, false, true],    // 11 thinThickThinSmallGap
  [true, false, true, false, false],   // 12 medium-gap pair
  [true, false, true, false, false],   // 13 medium-gap pair
  [true, false, true, false, true],    // 14 thinThickThinMediumGap
  [true, false, true, false, false],   // 15 large-gap pair
  [true, false, true, false, false],   // 16 large-gap pair
  [true, false, true, false, true],    // 17 thinThickThinLargeGap
  [true, false, false, false, false],  // 18
  [true, false, false, false, false],  // 19
  [true, false, false, false, false],  // 20
  [true, true, true, false, false],    // 21 dashDotStroked
  [true, true, true, false, false],    // 22 threeDEmboss
  [true, false, false, false, false],  // 23
  [true, false, false, false, false],  // 24
  [true, false, false, false, false],  // 25
];

/** Compute sub-widths for multi-line table border styles (WPS dn()). */
function tblSubWidths(style: number, w: number): number[] {
  switch (style) {
    case 7: return [w, w, w, 0, 0];           // double
    case 8: return [w, w, w, w, w];           // triple
    case 9: return [w, 1, 1, 0, 0];           // WPS st.u
    case 10: return [1, 1, w, 0, 0];          // WPS st.r
    case 11: return [1, 1, w, 1, 1];          // thinThickThinSmallGap
    case 12: return [w, w / 2, w / 2, 0, 0];  // WPS st.t
    case 13: return [w / 2, w / 2, w, 0, 0];  // WPS st.q
    case 14: return [w / 2, w / 2, w, w / 2, w / 2]; // thinThickThinMediumGap
    case 15: return [2, w, 1, 0, 0];          // WPS st.s
    case 16: return [1, w, 2, 0, 0];          // WPS st.p
    case 17: return [1, w, 2, w, 1];          // thinThickThinLargeGap
    case 21: case 22: { const g = w >= 4 ? 2 : 1; return [g, w, g, 0, 0]; }
    default: return [w, 0, 0, 0, 0];
  }
}

/** Darken color by halving RGB (for 3D effects). */
function darkenBorderColor(color: string): string {
  const hex = color.startsWith("#") ? color.slice(1) : color;
  if (hex.length < 6) return color;
  const r = Math.floor(parseInt(hex.slice(0, 2), 16) / 2);
  const g = Math.floor(parseInt(hex.slice(2, 4), 16) / 2);
  const b = Math.floor(parseInt(hex.slice(4, 6), 16) / 2);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/** Lighten color (for 3D effects). */
function lightenBorderColor(color: string): string {
  const hex = color.startsWith("#") ? color.slice(1) : color;
  if (hex.length < 6) return color;
  const r = Math.min(255, Math.floor(parseInt(hex.slice(0, 2), 16) * 1.3 + 40));
  const g = Math.min(255, Math.floor(parseInt(hex.slice(2, 4), 16) * 1.3 + 40));
  const b = Math.min(255, Math.floor(parseInt(hex.slice(4, 6), 16) * 1.3 + 40));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function pushSimpleLine(parts: string[], x1: number, y1: number, x2: number, y2: number, w: number, color: string, dash?: string): void {
  let s = `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${color}" stroke-width="${w.toFixed(2)}"`;
  if (dash) s += ` stroke-dasharray="${dash}"`;
  s += "/>";
  parts.push(s);
}

function pushOffsetLine(
  parts: string[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  offset: number,
  width: number,
  color: string,
  dash?: string,
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  if (length < 1e-6) {
    pushSimpleLine(parts, x1, y1, x2, y2, width, color, dash);
    return;
  }
  const nx = -dy / length;
  const ny = dx / length;
  pushSimpleLine(
    parts,
    x1 + nx * offset,
    y1 + ny * offset,
    x2 + nx * offset,
    y2 + ny * offset,
    width,
    color,
    dash,
  );
}

/** Push a border SVG element into the parts array. */
function pushBorderLine(
  parts: string[],
  x1: number, y1: number, x2: number, y2: number,
  border: ResolvedTableBorder,
): void {
  const { style, widthPx: w, color } = border;
  const isHoriz = Math.abs(y2 - y1) < 0.01;
  const isVertical = Math.abs(x2 - x1) < 0.01;
  const isAxisAligned = isHoriz || isVertical;

  // Multi-line styles: 7(double)-17, 21-22
  if ((style >= 7 && style <= 17) || style === 21 || style === 22) {
    const subs = tblSubWidths(style, w);
    const count = TBL_SUB_COUNT[style] ?? 1;
    const mask = TBL_DRAW_MASK[style];
    let total = 0;
    for (let i = 0; i < count; i++) total += subs[i]!;
    let cursor = -total / 2;
    let lineIdx = 0;
    for (let i = 0; i < count; i++) {
      const sw = subs[i]!;
      if (mask && mask[i] && sw > 0) {
        let c = color;
        // WPS En(): threeDEmboss(22) sub0=dark sub2=light; dashDotStroked(21) sub0=light sub2=dark
        if (style === 22) c = lineIdx === 0 ? darkenBorderColor(color) : lineIdx === 2 ? lightenBorderColor(color) : color;
        else if (style === 21) c = lineIdx === 0 ? lightenBorderColor(color) : lineIdx === 2 ? darkenBorderColor(color) : color;
        pushOffsetLine(parts, x1, y1, x2, y2, cursor + sw / 2, sw, c);
        lineIdx++;
      }
      cursor += sw;
    }
    return;
  }

  // 3D single-line styles.
  // WPS Dn() st.m(23)/st.k(24): position-dependent darkening.
  // st.m: darken when isFirstRow/isFirstCol (top + left borders).
  // st.k: darken when NOT isFirstRow/isFirstCol (bottom + right + inner borders).
  // Simplified: darken all for st.m, normal for st.k (matches para border logic).
  if (style === 23) {
    pushSimpleLine(parts, x1, y1, x2, y2, w, darkenBorderColor(color));
    return;
  }
  if (style === 24) {
    pushSimpleLine(parts, x1, y1, x2, y2, w, color);
    return;
  }

  // Wave / doubleWave — approximate with wavy path
  if (style === 18 || style === 19) {
    if (!isAxisAligned) {
      pushSimpleLine(parts, x1, y1, x2, y2, w, color);
      return;
    }
    if (isHoriz) {
      const renderWave = (cy: number) => {
        let d = `M${Math.round(x1) + 1},${Math.round(cy) + 1} q1.5,2 3,0`;
        let remaining = (x2 - x1) - 3;
        while (remaining > 3) {
          d += " t3,0";
          remaining -= 3;
        }
        parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w.toFixed(2)}"/>`);
      };
      if (style === 19) {
        const off = Math.max(w * 2, 2);
        renderWave(y1 - off / 2);
        renderWave(y1 + off / 2);
      } else {
        renderWave(y1);
      }
    } else {
      const renderWave = (cx: number) => {
        let d = `M${Math.round(cx) + 1},${Math.round(y1) + 1} q2,1.5 0,3`;
        let remaining = (y2 - y1) - 3;
        while (remaining > 3) {
          d += " t0,3";
          remaining -= 3;
        }
        parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w.toFixed(2)}"/>`);
      };
      if (style === 19) {
        const off = Math.max(w * 2, 2);
        renderWave(x1 - off / 2);
        renderWave(x1 + off / 2);
      } else {
        renderWave(x1);
      }
    }
    return;
  }

  // Simple single-line styles (1, 3-6, 20) with optional dash
  const dash = borderDashArray(style, w);
  pushSimpleLine(parts, x1, y1, x2, y2, w, color, dash);
}
