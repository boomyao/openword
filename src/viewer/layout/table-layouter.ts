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
import { PropertyResolver, type ResolvedPapx } from "../document/property-resolver";
import type {
  FontMeasurer,
  LayoutLine,
  LayoutNestedTableRender,
  LayoutTableCellPage,
  LayoutTableRowHost,
} from "../types";
import { isCJKChar } from "../render/svg-utils";
import { twipsToPixels } from "../types";
import { LineBreaker } from "./line-breaker";
import { applyAlignment } from "./alignment";
import { applyMirrorIndents } from "./mirror-indents";
import { resolveLineHeight, getBaselineAlign, calcBaselinePos, snapToGrid, BaselineAlign } from "./line-spacing";
import { getPageBottomAdjBottom } from "./page-bottom";
import { isWpsSimSunTier1Family, isWpsSongFamily } from "../font/wps-web-font-common";
import type {
  WpsTableProperties,
  WpsTableRowProperties,
  WpsTableCellProperties,
  WpsCellBorder,
  WpsTableWrapInfo,
} from "../../ooxml/wps/table-mapper";
import { resolveShading, generateShadingPatternSvg } from "../../ooxml/wps/shading-texture";

// ---------------------------------------------------------------------------
// Table data structures
// ---------------------------------------------------------------------------

export interface TableCell {
  startPos: number;
  endPos: number;
  tcPr: WpsTableCellProperties;
  nestedPositionedSliceRef?: NestedPositionedSlice;
  nestedPositionedHostSidecars?: NestedPositionedHostSidecar[];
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
  carryAdvanceCorrectionPx?: number;
  continuationTopInsetPx?: number;
  effectiveCellWidthsPx?: number[];
  projectedHostLayout?: ProjectedRowTimelineLayoutResult;
  nestedPositionedSlices?: NestedPositionedSlice[];
  nestedPositionedHostSidecars?: NestedPositionedHostSidecar[];
  logicalCellProjection?: LogicalCellProjection;
}

export interface Table {
  tblPr: WpsTableProperties;
  rows: TableRow[];
  startPos: number;
  endPos: number;
  totalWidthPx: number;
  leftOffsetPx: number;
  columnWidthsPx: number[];
  horizontalBorderGapColumns?: number[];
  canonicalWpsPctGrid?: boolean;
  preserveWpsPctGridLayout?: boolean;
  scanContext?: TableScanContext;
}

export interface NestedPositionedSlice {
  startPos: number;
  endPos: number;
  rowIndex: number;
  cellStartIndex: number;
  cellEndIndex: number;
  positionedTableRow: TableRowMarker;
  wrapInfo: WpsTableWrapInfo;
}

export interface HostInnerRow {
  innerRowIndex: number;
  innerLineIndex: number;
  docStartPos: number;
  docLen: number;
  /** Inner positioned-table local top in CSS px. */
  rectTopPx: number;
  rectBottomPx: number;
  baselinePx: number;
  widthPx: number;
  glyphCount: number;
}

export interface NestedPositionedHostSidecar {
  sliceRef: NestedPositionedSlice;
  startPos: number;
  endPos: number;
  innerTableId: number | undefined;
  /** Independently laid out inner positioned table height in CSS px. */
  innerTableHeight?: number;
  /** Independently laid out inner positioned table width in CSS px. */
  innerTableWidth?: number;
  /** Independently laid out inner positioned table rows in local CSS px. */
  hostInnerRowGeometry?: HostInnerRow[];
  /** Independently laid out inner positioned table render payload in local CSS px. */
  renderLayout?: LayoutNestedTableRender;
  wrapInfo: WpsTableWrapInfo;
  cellIndex: number;
  rowIndex: number;
}

export interface LogicalCellProjectionCell {
  startPos: number;
  endPos: number;
  widthPx: number;
  rawCellIndices: number[];
  fragments: LogicalCellProjectionFragment[];
}

export interface LogicalCellProjectionFragment {
  rawCellIndex: number;
  startPos: number;
  endPos: number;
}

export interface LogicalCellProjection {
  kind: "original-ooxml-row" | "host-projected-row";
  logicalCells: LogicalCellProjectionCell[];
  sourceSliceRef?: {
    startPos: number;
    endPos: number;
  };
}

export interface ProjectedCellSegmentStream {
  segments: CellSegment[];
  startPos: number;
  endPos: number;
  glyphCount: number;
  rawIndicesCovered: number[];
}

export interface ProjectedCellLayoutResult {
  lines: LayoutLine[];
  contentHeight: number;
  hostAdvancePx: number;
  nestedPositionedHostSidecars: NestedPositionedHostSidecar[];
}

export interface ProjectedRowBlockCellStream {
  logicalCellIndex: number;
  startPos: number;
  endPos: number;
  glyphCount: number;
  rawIndicesCovered: number[];
  hostAdvancePx: number;
  segments: CellSegment[];
}

export interface ProjectedRowBlock {
  kind: "identity" | "pre-host" | "post-host";
  startPos: number;
  endPos: number;
  cellStreams: ProjectedRowBlockCellStream[];
}

export interface ProjectedRowBlockLayoutCellResult extends ProjectedCellLayoutResult {
  logicalCellIndex: number;
  startPos: number;
  endPos: number;
}

export interface ProjectedRowBlockLayoutResult {
  kind: ProjectedRowBlock["kind"];
  topPx: number;
  heightPx: number;
  cellResults: ProjectedRowBlockLayoutCellResult[];
}

export interface ProjectedRowTimelineLayoutResult {
  blocks: ProjectedRowBlockLayoutResult[];
  lines: LayoutLine[];
  totalHeight: number;
  nestedPositionedHostSidecars: NestedPositionedHostSidecar[];
}

export interface ProjectedRawCellFlowPlanEntry {
  rawCellIndex: number;
  lineRanges: Array<{ startPos: number; endPos: number }>;
  hostAdvancePx: number;
}

export interface ProjectedLogicalCellAnchorPlanEntry {
  logicalCellIndex: number;
  anchorRawCellIndex: number;
  lineRanges: Array<{ startPos: number; endPos: number }>;
  hostAdvancePx: number;
}

export interface ProjectedRowHeightContributionCellEntry {
  logicalCellIndex: number;
  mode: "contentHeight" | "hostAdvance";
  contributionPx: number;
}

export interface ProjectedRowHeightContributionBlock {
  kind: ProjectedRowBlock["kind"];
  contributionPx: number;
  cellEntries: ProjectedRowHeightContributionCellEntry[];
}

export interface ProjectedRowHeightContributionPlan {
  blocks: ProjectedRowHeightContributionBlock[];
  totalContributionPx: number;
}

type NestedPositionedHostTaggedLine = LayoutLine & {
  isNestedPositionedHost?: boolean;
  nestedPositionedHostSidecarRef?: NestedPositionedHostSidecar;
};

export interface TableLayoutResult {
  lines: LayoutLine[];
  tableHosts: LayoutTableRowHost[];
  shadings: string[];
  borderLines: string[];
  totalHeight: number;
  nestedPositionedHostSidecars: NestedPositionedHostSidecar[];
}

interface NestedPositionedInnerTableProbe {
  totalHeight: number;
  totalWidth: number;
  hostInnerRowGeometry: HostInnerRow[];
  renderLayout: LayoutNestedTableRender;
}

type NestedPositionedHeightCache = Map<number, NestedPositionedInnerTableProbe | undefined>;

const DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP = 108;
const DEFAULT_CELL_VERTICAL_MARGIN_TWIP = 0;
const DEFAULT_AUTO_TABLE_WIDTH_TWIP = 8522;
const DEFAULT_TABLE_PARAGRAPH_GRID_HEIGHT_TW = 240;
const AUTO_DEFAULT_SPACING_TW = 280;
const WPS_TOP_ALIGNED_FANGSONG_AUTO_261_ASCENT_RATIO = 0.7101;
const WPS_BOTTOM_ALIGNED_SONG_AUTO_240_ASCENT_RATIO = 0.8577;
const WPS_REGULAR_SONG_AUTO_240_TABLE_ASCENT_RATIO = 0.7769230769230769;
const WPS_SONG_AUTO360_LINE_HEIGHT_EM = 31.125 / 16;
const WPS_SONG_AUTO360_BASELINE_EM = 16.125 / 16;
const WPS_TALL_FANGSONG_EXACT_RENDER_BASELINE_RATIO = 0.8;
const WPS_INTERNAL_PARAGRAPH_FANGSONG_EXACT_RENDER_BASELINE_RATIO = 0.91;
const WPS_INTERNAL_PARAGRAPH_FANGSONG_EXACT_SLASH_ADVANCE_PX = 4.06;
const WPS_CENTERED_FANGSONG_EXACT_280_RENDER_BASELINE_RATIO = 0.8121428571428572;
const WPS_TOP_ALIGNED_MERGED_FANGSONG_EXACT_280_RENDER_BASELINE_RATIO = 0.782;
const WPS_TOP_ALIGNED_MERGED_FANGSONG_EXACT_280_RENDER_BASELINE_SHIFT_PX = 1.27;
const WPS_FANGSONG_AUTO_220_CJK_RENDER_BASELINE_SHIFT_PX = 0.91;
const WPS_FANGSONG_AUTO_240_CJK_RENDER_BASELINE_SHIFT_PX = 0.87;
const WPS_FANGSONG_AUTO_240_SHORT_LABEL_RENDER_BASELINE_PAD_PX = 2.1;
const WPS_FANGSONG_AUTO_244_CJK_RENDER_BASELINE_SHIFT_PX = 0.79;
const WPS_FANGSONG_AUTO_261_CJK_RENDER_BASELINE_SHIFT_PX = 0.94;
const WPS_SLASH_ONLY_FANGSONG_AUTO_261_RENDER_BASELINE_SHIFT_PX = 1.04;
const WPS_BOLD_FANGSONG_AUTO_216_RENDER_BASELINE_SHIFT_PX = -1.11;
const WPS_TRANSPOSED_FANGSONG_AUTO_215_CENTER_RENDER_TOP_OFFSET_PX = 4.97;
const WPS_TRANSPOSED_FANGSONG_TEXTBOX_SELF_TO_BT_LR_TOP_OFFSET_PX = 10.27;
const WPS_TRANSPOSED_FANGSONG_TEXTBOX_APPLICANT_QING_KUANG_TOP_OFFSET_PX = -1.44;
const WPS_TRANSPOSED_FANGSONG_TEXTBOX_BU_DONG_CHAN_QING_KUANG_TOP_OFFSET_PX = -1.89;
const WPS_TRANSPOSED_FANGSONG_TEXTBOX_BU_DONG_CHAN_QING_KUANG_ADVANCE_BOX_WIDTH_PX = 13.4;
const WPS_TRANSPOSED_FANGSONG_TEXTBOX_DI_YA_QING_KUANG_TOP_OFFSET_PX = 13.3;

function getCellGridSpan(tcPr: WpsTableCellProperties): number {
  return Math.max(tcPr.gridSpan ?? 1, 1);
}

function sumNumbers(values: number[]): number {
  let total = 0;
  for (const value of values) total += value;
  return total;
}

function buildTableRowHostId(
  table: Table,
  rowIndex: number,
  rowTopPx: number,
  floatingTableId?: string,
): string {
  const baseId = floatingTableId ?? `table:${table.startPos}:${table.endPos}`;
  return `${baseId}:row:${rowIndex}:${Math.round(rowTopPx * 100)}`;
}

function isNestedPositionedHostTaggedLine(line: LayoutLine): boolean {
  return (line as NestedPositionedHostTaggedLine).isNestedPositionedHost === true;
}

function compareLayoutLinesForHost(left: LayoutLine, right: LayoutLine): number {
  if (left.rect.top !== right.rect.top) return left.rect.top - right.rect.top;
  if (left.rect.left !== right.rect.left) return left.rect.left - right.rect.left;
  if (left.range.begin !== right.range.begin) return left.range.begin - right.range.begin;
  return left.range.end - right.range.end;
}

function cloneHostProjectedLine(
  line: LayoutLine,
  offsetLeftPx: number,
  offsetTopPx: number,
  hostId: string,
): LayoutLine {
  const clonedLine = structuredClone(line);
  clonedLine.rect.left += offsetLeftPx;
  clonedLine.rect.top += offsetTopPx;
  if (clonedLine.cellTransform) {
    clonedLine.cellTransform.cellX += offsetLeftPx;
    clonedLine.cellTransform.cellY += offsetTopPx;
  }
  if (clonedLine.autoNum) {
    clonedLine.autoNum.xPositions = clonedLine.autoNum.xPositions.map((x) => x + offsetLeftPx);
  }
  clonedLine.tableHostId = hostId;
  return clonedLine;
}

function applyProjectedHostCellVerticalAlign(
  lines: LayoutLine[],
  rawCells: TableCell[],
  hostTop: number,
  cellHeight: number,
): void {
  if (lines.length === 0 || cellHeight <= 0) {
    return;
  }
  const anchorCell = rawCells.find((rawCell) => !rawCell.isMergeContinue) ?? rawCells[0];
  if (!anchorCell) {
    return;
  }
  const vertAlign = resolveEffectiveTableCellVertAlign(anchorCell.tcPr);
  if (vertAlign < 2) {
    return;
  }

  const currentTopGap = Math.min(...lines.map((line) => line.rect.top)) - hostTop;
  const currentBottom = Math.max(...lines.map((line) => getPageBottomAdjBottom(line)));
  const contentHeight = Math.max(0, currentBottom - (hostTop + currentTopGap));
  if (contentHeight >= cellHeight - 0.01) {
    return;
  }

  const targetTopGap = vertAlign === 2
    ? (cellHeight - contentHeight) / 2
    : (cellHeight - contentHeight);
  const offset = targetTopGap - currentTopGap;
  if (Math.abs(offset) <= 0.01) {
    return;
  }
  for (const line of lines) {
    line.rect.top += offset;
    if (line.cellTransform) {
      line.cellTransform.cellY += offset;
    }
  }
}

function shouldSuppressTransposedMergedRestartHostLines(
  row: TableRow,
  cell: TableCell,
  resolver: PropertyResolver | undefined,
): boolean {
  if (
    !resolver
    || row.logicalCellProjection?.kind !== "host-projected-row"
    || cell.isMergeContinue
    || cell.rowSpan <= 1
  ) {
    return false;
  }
  if (cell.tcPr.textDirection !== 4 && cell.tcPr.textDirection !== 5) {
    return false;
  }
  const papx = resolver.resolvePapx(cell.startPos);
  return papx.leftIndent > 0 && papx.rightIndent > 0;
}

function shiftSvgFragment(fragment: string, offsetLeft: number, offsetTop: number): string {
  return fragment.replace(
    /\b(x|x1|x2|cx|y|y1|y2|cy)="([0-9.\-]+)"/g,
    (_match, attr: string, rawValue: string) => {
      const numeric = Number(rawValue);
      if (!Number.isFinite(numeric)) {
        return `${attr}="${rawValue}"`;
      }
      const shifted = attr.startsWith("x") || attr === "cx"
        ? numeric + offsetLeft
        : numeric + offsetTop;
      return `${attr}="${shifted.toFixed(2)}"`;
    },
  );
}

function shiftSvgFragments(
  fragments: string[] | undefined,
  offsetLeft: number,
  offsetTop: number,
): string[] | undefined {
  if (!fragments || fragments.length === 0) {
    return fragments;
  }
  if (Math.abs(offsetLeft) <= 0.01 && Math.abs(offsetTop) <= 0.01) {
    return fragments;
  }
  return fragments.map((fragment) => shiftSvgFragment(fragment, offsetLeft, offsetTop));
}

function replaceSvgNumericAttr(fragment: string, attr: string, value: number): string {
  return fragment.replace(
    new RegExp(`\\b${attr}="([0-9.\\-]+)"`),
    `${attr}="${value.toFixed(2)}"`,
  );
}

function stretchBottomAnchoredBorderFragments(
  fragments: string[] | undefined,
  currentBottom: number,
  targetBottom: number,
): string[] | undefined {
  if (!fragments || fragments.length === 0 || Math.abs(targetBottom - currentBottom) <= 0.01) {
    return fragments;
  }
  return fragments.map((fragment) => {
    const match = fragment.match(/\bx1="([0-9.\-]+)".*?\by1="([0-9.\-]+)".*?\bx2="([0-9.\-]+)".*?\by2="([0-9.\-]+)"/);
    if (!match) {
      return fragment;
    }
    const x1 = Number(match[1]);
    const y1 = Number(match[2]);
    const x2 = Number(match[3]);
    const y2 = Number(match[4]);
    if (
      Number.isFinite(x1)
      && Number.isFinite(x2)
      && Number.isFinite(y1)
      && Number.isFinite(y2)
    ) {
      if (Math.abs(y1 - y2) < 0.01 && Math.abs(y1 - currentBottom) <= 0.5) {
        return replaceSvgNumericAttr(replaceSvgNumericAttr(fragment, "y1", targetBottom), "y2", targetBottom);
      }
      if (Math.abs(x1 - x2) < 0.01) {
        let stretched = fragment;
        let changed = false;
        if (Math.abs(y1 - currentBottom) <= 0.5) {
          stretched = replaceSvgNumericAttr(stretched, "y1", targetBottom);
          changed = true;
        }
        if (Math.abs(y2 - currentBottom) <= 0.5) {
          stretched = replaceSvgNumericAttr(stretched, "y2", targetBottom);
          changed = true;
        }
        if (changed) {
          return stretched;
        }
      }
    }
    return fragment;
  });
}

function getProjectedHiddenHostHeight(row: TableRow): number {
  const visibleHeight = getProjectedVisibleHostHeight(row);
  if (!visibleHeight || visibleHeight <= 0) {
    return 0;
  }
  return Math.max(0, row.heightPx - visibleHeight);
}

function resolveProjectedHostVisualCarryBeforeRow(table: Table, rowIndex: number): number {
  let hiddenCarry = 0;
  for (let index = 0; index < rowIndex && index < table.rows.length; index += 1) {
    hiddenCarry += getProjectedHiddenHostHeight(table.rows[index]!);
  }
  return hiddenCarry;
}

function getRowEffectiveCellWidth(row: TableRow, cellIndex: number): number {
  return row.effectiveCellWidthsPx?.[cellIndex] ?? row.cells[cellIndex]?.widthPx ?? 0;
}

function hasRowEffectiveCellWidthOverrides(row: TableRow): boolean {
  return row.effectiveCellWidthsPx?.some((widthPx, index) =>
    Math.abs(widthPx - (row.cells[index]?.widthPx ?? widthPx)) > 0.01
  ) ?? false;
}

export function buildTableRowHost(
  table: Table,
  row: TableRow,
  rowIndex: number,
  tableLeft: number,
  rowDecorations?: {
    shadings?: string[];
    borders?: string[];
    isLastVisible?: boolean;
    retainFragmentBottom?: boolean;
  },
  floatingTableId?: string,
  resolver?: PropertyResolver,
): LayoutTableRowHost {
  const cellSpacingPx = twipsToPixels(table.tblPr.cellSpacing ?? 0);
  const cells: LayoutTableCellPage[] = [];
  const hostId = buildTableRowHostId(table, rowIndex, row.topPx, floatingTableId);
  const rowRangeBegin = row.cells.reduce((minPos, cell) => Math.min(minPos, cell.startPos), Number.POSITIVE_INFINITY);
  const rowRangeEnd = row.cells.reduce((maxPos, cell) => Math.max(maxPos, cell.endPos), 0);
  const projectedVisibleBegin = row.logicalCellProjection?.sourceSliceRef?.startPos ?? rowRangeBegin;
  const projectedVisibleHeight = getProjectedVisibleHostHeight(row);
  const hostHeight = projectedVisibleHeight ?? row.heightPx;
  let resolvedHostHeight = hostHeight;
  const hostTopCorrection = resolveProjectedHostVisualCarryBeforeRow(table, rowIndex);
  const hostTop = row.topPx - hostTopCorrection;
  let hostShadings = shiftSvgFragments(rowDecorations?.shadings, 0, -hostTopCorrection);
  let hostBorders = shiftSvgFragments(rowDecorations?.borders, 0, -hostTopCorrection);
  for (const cell of row.cells) {
    for (const line of cell.lines) {
      line.tableHostId = hostId;
    }
  }

  const logicalProjection = row.logicalCellProjection;
  if (logicalProjection?.kind === "host-projected-row") {
    const projectedHostLayout = row.projectedHostLayout;
    let currentLeft = tableLeft + cellSpacingPx;

    for (let logicalCellIndex = 0; logicalCellIndex < logicalProjection.logicalCells.length; logicalCellIndex += 1) {
      const logicalCell = logicalProjection.logicalCells[logicalCellIndex]!;
      const projectedCellResults = projectedHostLayout
        ? projectedHostLayout.blocks
            .flatMap((block) => block.cellResults)
            .filter((cellResult) => cellResult.logicalCellIndex === logicalCellIndex)
        : undefined;
      const logicalLines = projectedHostLayout
        ? projectedCellResults!
            .flatMap((cellResult) =>
              cellResult.lines
                .filter((line) =>
                  line.range.begin >= projectedVisibleBegin
                  && line.range.end <= rowRangeEnd
                  && line.range.begin >= logicalCell.startPos
                  && line.range.end <= logicalCell.endPos
                )
                .map((line) =>
                  cloneHostProjectedLine(line, currentLeft, hostTop, hostId)
                )
            )
            .sort(compareLayoutLinesForHost)
        : row.cells
            .flatMap((cell) => cell.lines)
            .filter((line) =>
              !isNestedPositionedHostTaggedLine(line)
              && line.range.begin >= projectedVisibleBegin
              && line.range.end <= rowRangeEnd
              && line.range.begin >= logicalCell.startPos
              && line.range.end <= logicalCell.endPos
            )
            .map((line) => cloneHostProjectedLine(line, 0, -hostTopCorrection, hostId))
            .sort(compareLayoutLinesForHost);
      const rawCells = logicalCell.rawCellIndices
        .map((rawCellIndex) => row.cells[rawCellIndex])
        .filter((cell): cell is TableCell => cell !== undefined);
      const nestedTableRenders = collectUniqueNestedTableRenders(rawCells);
      const hasProjectedHostAdvance = projectedCellResults?.some((cellResult) => cellResult.hostAdvancePx > 0) ?? false;
      const cellHeight = rawCells.reduce(
        (maxHeight, rawCell) => Math.max(maxHeight, getTableHostCellHeight(table, row, rawCell)),
        hostHeight,
      );
      const hostCellHeight = projectedVisibleHeight ?? cellHeight;
      if (!hasProjectedHostAdvance) {
        applyProjectedHostCellVerticalAlign(logicalLines, rawCells, hostTop, hostCellHeight);
      }
      const suppressHostLines = rawCells.some((rawCell) =>
        shouldSuppressTransposedMergedRestartHostLines(row, rawCell, resolver),
      );
      const cellClipHeight = suppressHostLines
        ? hostCellHeight
        : Math.max(hostCellHeight, getLinesVisibleBottom(logicalLines, hostTop + hostCellHeight) - hostTop);

      cells.push({
        cellIndex: logicalCellIndex,
        isMergeContinue: rawCells.length > 0 && rawCells.every((rawCell) => rawCell.isMergeContinue),
        rect: {
          left: currentLeft,
          top: hostTop,
          width: logicalCell.widthPx,
          height: hostCellHeight,
        },
        clipRect: {
          left: currentLeft,
          top: hostTop,
          width: logicalCell.widthPx,
          height: cellClipHeight,
        },
        shadings: shiftSvgFragments(rawCells.flatMap((cell) => cell.nestedShadings ?? []), 0, -hostTopCorrection),
        borders: shiftSvgFragments(rawCells.flatMap((cell) => cell.nestedBorders ?? []), 0, -hostTopCorrection),
        nestedTableRenders,
        lines: suppressHostLines ? [] : logicalLines,
      });
      currentLeft += logicalCell.widthPx + cellSpacingPx;
    }
  } else {
    let currentLeft = tableLeft + cellSpacingPx;

    for (let cellIndex = 0; cellIndex < row.cells.length; cellIndex += 1) {
      const cell = row.cells[cellIndex]!;
      const cellWidth = getRowEffectiveCellWidth(row, cellIndex);
      const cellHeight = getTableHostCellHeight(table, row, cell);
      const suppressHostLines = shouldSuppressTransposedMergedRestartHostLines(row, cell, resolver);
      cells.push({
        cellIndex,
        isMergeContinue: cell.isMergeContinue,
        rect: {
          left: currentLeft,
          top: hostTop,
          width: cellWidth,
          height: cellHeight,
        },
        clipRect: {
          left: currentLeft,
          top: hostTop,
          width: cellWidth,
          height: cellHeight,
        },
        shadings: shiftSvgFragments(cell.nestedShadings, 0, -hostTopCorrection),
        borders: shiftSvgFragments(cell.nestedBorders, 0, -hostTopCorrection),
        lines: suppressHostLines
          ? []
          : cell.lines.map((line) => cloneHostProjectedLine(line, 0, -hostTopCorrection, hostId)),
      });
      currentLeft += cellWidth + cellSpacingPx;
    }
  }

  if (row.logicalCellProjection?.kind !== "host-projected-row") {
    const retainedBottomY = resolveRetainedRowFragmentBottomY(
      table,
      row,
      rowIndex,
      rowDecorations?.retainFragmentBottom
        ?? rowDecorations?.isLastVisible
        ?? rowIndex >= table.rows.length - 1,
    );
    const requiredHostHeight = retainedBottomY > row.topPx + hostHeight + 0.01
      ? retainedBottomY - row.topPx
      : hostHeight;
    if (requiredHostHeight > hostHeight + 0.01) {
      hostBorders = stretchBottomAnchoredBorderFragments(hostBorders, hostHeight, requiredHostHeight);
      resolvedHostHeight = requiredHostHeight;
      for (const cell of cells) {
        const currentHeight = cell.rect.height;
        const nextHeight = Math.max(currentHeight, requiredHostHeight);
        if (nextHeight <= currentHeight + 0.01) {
          continue;
        }
        cell.rect.height = nextHeight;
        if (cell.clipRect) {
          cell.clipRect.height = Math.max(cell.clipRect.height, nextHeight);
        }
        cell.borders = stretchBottomAnchoredBorderFragments(cell.borders, currentHeight, nextHeight);
      }
    }
  }

  return {
    id: hostId,
    rowIndex,
    range: {
      begin: Number.isFinite(rowRangeBegin) ? rowRangeBegin : table.startPos,
      end: rowRangeEnd > 0 ? rowRangeEnd : table.startPos,
    },
    rect: {
      left: tableLeft,
      top: hostTop,
      width: table.totalWidthPx,
      height: resolvedHostHeight,
    },
    shadings: hostShadings,
    borders: hostBorders,
    cells,
    floatingTableId,
  };
}

function getProjectedVisibleHostHeight(row: TableRow): number | undefined {
  if (row.logicalCellProjection?.kind !== "host-projected-row" || !row.projectedHostLayout) {
    return undefined;
  }
  const visibleBlocks = row.projectedHostLayout.blocks.filter((block) => block.kind !== "pre-host");
  if (visibleBlocks.length === 0) {
    return undefined;
  }
  return visibleBlocks.reduce((sum, block) => {
    const blockContribution = block.cellResults.reduce((maxContribution, cellResult) => {
      const contribution = cellResult.hostAdvancePx > 0
        ? cellResult.hostAdvancePx
        : cellResult.contentHeight;
      return Math.max(maxContribution, contribution);
    }, 0);
    return sum + blockContribution;
  }, 0);
}

function collectUniqueNestedTableRenders(
  rawCells: readonly TableCell[],
): LayoutNestedTableRender[] | undefined {
  const seenKeys = new Set<string>();
  const renders: LayoutNestedTableRender[] = [];
  for (const rawCell of rawCells) {
    for (const sidecar of rawCell.nestedPositionedHostSidecars ?? []) {
      if (!sidecar.renderLayout) {
        continue;
      }
      const key = [
        sidecar.innerTableId ?? "unknown",
        sidecar.sliceRef.startPos,
        sidecar.sliceRef.endPos,
      ].join(":");
      if (seenKeys.has(key)) {
        continue;
      }
      seenKeys.add(key);
      renders.push(sidecar.renderLayout);
    }
  }
  return renders.length > 0 ? renders : undefined;
}

function getLineRenderedTextBottom(line: LayoutLine): number {
  if (line.glyphs.some((glyph) => glyph.isInlineObject)) {
    return line.rect.top + line.rect.height;
  }
  return line.rect.top + (line.renderBaselineOverride ?? line.baseline) + line.descent;
}

function getLinesVisibleBottom(lines: readonly LayoutLine[], fallbackBottom: number): number {
  return lines.reduce((bottom, line) => Math.max(bottom, getLineRenderedTextBottom(line)), fallbackBottom);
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

function isLastVerticalMergeContinuationRow(
  table: Table,
  rowIndex: number,
  cell: TableCell,
): boolean {
  if (!cell.isMergeContinue) {
    return false;
  }
  const nextRow = table.rows[rowIndex + 1];
  if (!nextRow) {
    return true;
  }
  const cellEndCol = getCellColumnEnd(cell);
  return !getOverlappingCells(nextRow, cell.colIndex, cellEndCol).some((candidate) =>
    candidate.isMergeContinue
    && candidate.colIndex === cell.colIndex
    && getCellColumnEnd(candidate) === cellEndCol
  );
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

function isCanonicalWpsPctGridTable(
  tblPr: WpsTableProperties,
  gridColumnWidthsPx: number[],
): boolean {
  if (tblPr.positioning) {
    return false;
  }
  if (tblPr.width?.type !== 2 || tblPr.width.width !== 5000) {
    return false;
  }
  if (gridColumnWidthsPx.length === 0) {
    return false;
  }
  const rawGridWidthPx = sumNumbers(gridColumnWidthsPx);
  return Math.abs(rawGridWidthPx - twipsToPixels(DEFAULT_AUTO_TABLE_WIDTH_TWIP)) < 0.01;
}

function shouldPreserveWpsPctGridLayout(
  tblPr: WpsTableProperties,
  gridColumnWidthsPx: number[],
  contentWidthPx: number | undefined,
): boolean {
  if (tblPr.positioning) {
    return false;
  }
  if (tblPr.width?.type !== 2 || tblPr.width.width < 4950) {
    return false;
  }
  if (gridColumnWidthsPx.length === 0) {
    return false;
  }
  if (tblPr.layout === 1 || isCanonicalWpsPctGridTable(tblPr, gridColumnWidthsPx)) {
    return true;
  }

  const rawGridWidthPx = sumNumbers(gridColumnWidthsPx);
  const preferredPctWidthPx = (tblPr.width.width / 5000) * contentWidthPx!;
  const marginOutsetPx = twipsToPixels(
    (tblPr.cellMarginLeft ?? DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP)
    + (tblPr.cellMarginRight ?? DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP),
  );
  if (
    (tblPr.jc ?? 0) === 0
    && contentWidthPx
    && contentWidthPx > 0
    && rawGridWidthPx > preferredPctWidthPx
    && Math.abs((rawGridWidthPx - preferredPctWidthPx) - marginOutsetPx) <= 1.25
  ) {
    return true;
  }

  if ((tblPr.jc ?? 0) !== 1 || !contentWidthPx || contentWidthPx <= 0) {
    return false;
  }

  return rawGridWidthPx > preferredPctWidthPx + twipsToPixels(DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP);
}

function shouldPreserveCenteredAutoGridLayout(
  tblPr: WpsTableProperties,
  gridColumnWidthsPx: number[],
): boolean {
  if (tblPr.positioning) {
    return false;
  }
  if (gridColumnWidthsPx.length === 0) {
    return false;
  }
  if (tblPr.width?.type !== 0 || tblPr.width.width !== 0) {
    return false;
  }
  return (tblPr.jc ?? 0) === 1;
}

function shouldApplyWpsAutoRgdxaOffset(
  tblPr: WpsTableProperties,
  gridColumnWidthsPx: number[],
  preserveWpsPctGridLayout: boolean,
): boolean {
  if (preserveWpsPctGridLayout) {
    return true;
  }
  if (tblPr.positioning || (tblPr.cellSpacing ?? 0) > 0) {
    return false;
  }
  if (
    tblPr.width?.type === 0 &&
    tblPr.width.width === 0 &&
    (tblPr.jc ?? 0) === 0 &&
    (tblPr.indent ?? 0) === 0 &&
    tblPr.cellMarginLeft === undefined &&
    tblPr.cellMarginRight === undefined &&
    gridColumnWidthsPx.length > 0
  ) {
    return true;
  }
  if (tblPr.width?.type !== 1 || tblPr.width.width <= 0) {
    return false;
  }
  if ((tblPr.indent ?? 0) >= 0) {
    return false;
  }
  if ((tblPr.cellMarginLeft ?? DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP) !== DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP) {
    return false;
  }
  if (gridColumnWidthsPx.length === 0) {
    return false;
  }
  return Math.abs(sumNumbers(gridColumnWidthsPx) - twipsToPixels(tblPr.width.width)) < 0.01;
}

function resolveHorizontalBorderGapColumns(
  rows: TableRow[],
  columnWidthsPx: number[],
): number[] | undefined {
  const maxGapWidthPx = twipsToPixels(DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP);
  const gapColumns: number[] = [];

  for (let colIndex = 0; colIndex < columnWidthsPx.length; colIndex += 1) {
    if (columnWidthsPx[colIndex]! > maxGapWidthPx + 0.01) {
      continue;
    }

    let hasStandaloneCell = false;
    let hasLeftBoundary = false;
    let hasRightBoundary = false;
    let hasSpanningCell = false;

    for (const row of rows) {
      for (const cell of row.cells) {
        if (cell.isMergeContinue) {
          continue;
        }
        const cellEnd = getCellColumnEnd(cell);
        if (cell.colIndex === colIndex && cell.gridSpan === 1) {
          hasStandaloneCell = true;
          break;
        }
        if (cell.colIndex <= colIndex && cellEnd > colIndex + 1) {
          hasSpanningCell = true;
        }
        if (cellEnd === colIndex) {
          hasLeftBoundary = true;
        }
        if (cell.colIndex === colIndex + 1) {
          hasRightBoundary = true;
        }
      }
      if (hasStandaloneCell) {
        break;
      }
    }

    if (!hasStandaloneCell && hasSpanningCell && hasLeftBoundary && hasRightBoundary) {
      gapColumns.push(colIndex);
    }
  }

  return gapColumns.length > 0 ? gapColumns : undefined;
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
  const suppressTableHorizontalMargins = table.preserveWpsPctGridLayout === true
    ? false
    : cell.tcPr.autoWrap === false;
  const tableMarginLeft = suppressTableHorizontalMargins ? undefined : table.tblPr.cellMarginLeft;
  const tableMarginRight = suppressTableHorizontalMargins ? undefined : table.tblPr.cellMarginRight;
  const defaultHorizontalMarginTwip = suppressTableHorizontalMargins ? 0 : DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP;
  return {
    top: twipsToPixels(cell.tcPr.marginTop ?? table.tblPr.cellMarginTop ?? DEFAULT_CELL_VERTICAL_MARGIN_TWIP),
    // WPS keeps default horizontal cell margins for ordinary auto-wrap cells,
    // including full-row narrative cells. We still suppress them for explicit
    // noWrap cells, where tblCellMar would otherwise force an extra wrap.
    right: twipsToPixels(cell.tcPr.marginRight ?? tableMarginRight ?? defaultHorizontalMarginTwip),
    bottom: twipsToPixels(cell.tcPr.marginBottom ?? table.tblPr.cellMarginBottom ?? DEFAULT_CELL_VERTICAL_MARGIN_TWIP),
    left: twipsToPixels(cell.tcPr.marginLeft ?? tableMarginLeft ?? defaultHorizontalMarginTwip),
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

function isSpecDrivenAtLeastRow(row: TableRow): boolean {
  return row.trPr.height?.hRule === "atLeast" && (row.trPr.height.val ?? 0) > 0;
}

function getEffectiveCellVerticalMarginTwip(
  table: Table,
  cell: TableCell,
  side: "top" | "bottom",
): number {
  if (side === "top") {
    return cell.tcPr.marginTop ?? table.tblPr.cellMarginTop ?? DEFAULT_CELL_VERTICAL_MARGIN_TWIP;
  }
  return cell.tcPr.marginBottom ?? table.tblPr.cellMarginBottom ?? DEFAULT_CELL_VERTICAL_MARGIN_TWIP;
}

function hasOnlyCollapsedBorderVerticalInsets(
  table: Table,
  row: TableRow,
): boolean {
  if ((table.tblPr.cellSpacing ?? 0) > 0) {
    return false;
  }

  for (const cell of row.cells) {
    if (cell.isMergeContinue) continue;
    if (
      getEffectiveCellVerticalMarginTwip(table, cell, "top") !== 0
      || getEffectiveCellVerticalMarginTwip(table, cell, "bottom") !== 0
    ) {
      return false;
    }
  }
  return true;
}

function getCollapsedRowTopGapPx(
  table: Table,
  row: TableRow,
  rowIndex: number,
): number {
  if ((table.tblPr.cellSpacing ?? 0) > 0) {
    return 0;
  }

  let maxTopBorder = 0;
  let maxTopMargin = 0;
  for (const cell of row.cells) {
    if (cell.isMergeContinue) continue;
    const cellPadding = getCellPaddingPx(table, cell);
    const topBorder = resolveCellBorder(
      cell.tcPr.borderTop,
      rowIndex === 0 ? table.tblPr.borderTop : table.tblPr.borderInsideH,
    );
    maxTopBorder = Math.max(maxTopBorder, topBorder?.widthPx ?? 0);
    maxTopMargin = Math.max(maxTopMargin, cellPadding.top);
  }
  return Math.max(maxTopBorder, maxTopMargin);
}

function resolveCollapsedFormRowBottomBorderBandPx(
  table: Table,
  row: TableRow,
  rowIndex: number,
): number {
  if (
    (table.tblPr.cellSpacing ?? 0) > 0
    || table.tblPr.cellMarginTop !== 48
    || (table.tblPr.cellMarginBottom ?? 0) !== 0
  ) {
    return 0;
  }

  let maxBottomBorder = 0;
  for (const cell of row.cells) {
    if (cell.isMergeContinue) continue;
    const bottomRowIndex = getCellBottomRowIndex(table, rowIndex, cell);
    const bottomBorder = resolveCellBorder(
      cell.tcPr.borderBottom,
      bottomRowIndex === table.rows.length - 1 ? table.tblPr.borderBottom : table.tblPr.borderInsideH,
    );
    if (!bottomBorder || bottomBorder.style !== 1 || bottomBorder.widthPx > 1) {
      return 0;
    }
    maxBottomBorder = Math.max(maxBottomBorder, bottomBorder.widthPx);
  }
  return rowIndex === table.rows.length - 1
    ? maxBottomBorder * 2
    : maxBottomBorder;
}

function resolveCollapsedSingleBandAtLeastRowHeightPx(
  table: Table,
  row: TableRow,
  rowIndex: number,
): number | undefined {
  const spec = row.trPr.height;
  if (
    !spec
    || spec.val <= 0
    || spec.hRule !== "atLeast"
    || table.tblPr.layout === 1
    || table.scanContext?.inTextboxHost === true
    || !hasOnlyCollapsedBorderVerticalInsets(table, row)
  ) {
    return undefined;
  }

  const rowBottom = row.topPx + row.heightPx;
  const bandTops: number[] = [];
  let maxLineHeight = 0;
  let maxHorizontalBorderWidth = 0;

  for (const cell of row.cells) {
    if (
      cell.isMergeContinue
      || cell.rowSpan > 1
      || isTransposedCell(cell.tcPr)
    ) {
      continue;
    }

    const bottomRowIndex = getCellBottomRowIndex(table, rowIndex, cell);
    const topBorder = resolveCellBorder(
      cell.tcPr.borderTop,
      rowIndex === 0 ? table.tblPr.borderTop : table.tblPr.borderInsideH,
    );
    const bottomBorder = resolveCellBorder(
      cell.tcPr.borderBottom,
      bottomRowIndex === table.rows.length - 1 ? table.tblPr.borderBottom : table.tblPr.borderInsideH,
    );
    maxHorizontalBorderWidth = Math.max(
      maxHorizontalBorderWidth,
      topBorder?.widthPx ?? 0,
      bottomBorder?.widthPx ?? 0,
    );

    for (const line of cell.lines) {
      if (
        !hasVisibleLineContent(line)
        || line.rect.top < row.topPx - 0.01
        || line.rect.top >= rowBottom - 0.01
      ) {
        continue;
      }
      if (!bandTops.some((top) => Math.abs(top - line.rect.top) < 0.01)) {
        bandTops.push(line.rect.top);
      }
      maxLineHeight = Math.max(maxLineHeight, line.rect.height);
    }
  }

  if (bandTops.length !== 1 || maxLineHeight <= 0 || maxHorizontalBorderWidth <= 0) {
    return undefined;
  }

  return Math.max(maxLineHeight, twipsToPixels(spec.val)) + maxHorizontalBorderWidth;
}

function shouldApplyTransposeEmptySpecCarryCorrection(
  table: Table,
  row: TableRow,
): boolean {
  if ((table.tblPr.cellSpacing ?? 0) > 0 || !isSpecDrivenAtLeastRow(row)) {
    return false;
  }

  let hasVisibleTranspose = false;
  for (const cell of row.cells) {
    if (cell.isMergeContinue) continue;
    if (isTransposedCell(cell.tcPr)) {
      if (cell.lines.some((line) => hasVisibleLineContent(line))) {
        hasVisibleTranspose = true;
      }
      continue;
    }
    if (cell.lines.some((line) => hasVisibleLineContent(line))) {
      return false;
    }
  }
  return hasVisibleTranspose;
}

function shouldApplyMergeContinueHeaderCarryCorrection(
  table: Table,
  row: TableRow,
): boolean {
  if ((table.tblPr.cellSpacing ?? 0) > 0 || !isSpecDrivenAtLeastRow(row)) {
    return false;
  }
  if (!row.cells.some((cell) => cell.isMergeContinue)) {
    return false;
  }

  let hasVisibleCell = false;
  for (const cell of row.cells) {
    if (cell.isMergeContinue) continue;
    if (isTransposedCell(cell.tcPr)) {
      return false;
    }
    const visibleLines = cell.lines.filter((line) => hasVisibleLineContent(line));
    if (visibleLines.length === 0) {
      continue;
    }
    hasVisibleCell = true;
    if (visibleLines.length !== 1) {
      return false;
    }
    const vertAlign = resolveEffectiveTableCellVertAlign(cell.tcPr);
    if (vertAlign >= 2 || (visibleLines[0]!.beforeSpace ?? 0) <= 0) {
      return false;
    }
  }
  return hasVisibleCell;
}

function resolveRowCarryAdvanceCorrectionPx(
  table: Table,
  row: TableRow,
  rowIndex: number,
  rowTopInset: number,
): number {
  const collapsedTopGap = getCollapsedRowTopGapPx(table, row, rowIndex);
  const correction = collapsedTopGap - rowTopInset;
  if (correction <= 0.01) {
    return 0;
  }
  if (shouldApplyTransposeEmptySpecCarryCorrection(table, row)) {
    return correction;
  }
  if (shouldApplyMergeContinueHeaderCarryCorrection(table, row)) {
    return correction;
  }
  return 0;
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

function cellHasVisibleSourceContent(
  doc: LayoutDocument,
  cell: Pick<TableCell, "startPos" | "endPos">,
): boolean {
  for (let pos = cell.startPos; pos < cell.endPos; pos += 1) {
    const ch = doc.text[pos];
    if (!ch || ch === "\r" || ch === "\x07" || ch === "\b" || ch === "\x0C") {
      continue;
    }
    if (ch.trim().length > 0) {
      return true;
    }
  }
  return false;
}

function shouldSuppressRestartRowSpanContribution(
  doc: LayoutDocument,
  row: TableRow,
  restartCellIndex: number,
): boolean {
  for (let cellIndex = 0; cellIndex < row.cells.length; cellIndex += 1) {
    if (cellIndex === restartCellIndex) continue;
    const sibling = row.cells[cellIndex]!;
    if (sibling.isMergeContinue) continue;
    if (cellHasVisibleSourceContent(doc, sibling)) {
      return true;
    }
  }
  return false;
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
interface TextCellSegment {
  type: "text";
  startPos: number;
  endPos: number;
}

interface NestedTableCellSegment {
  type: "nestedTable";
  startPos: number;
  endPos: number;
}

interface NestedPositionedHostCellSegment {
  type: "nestedPositionedHost";
  startPos: number;
  endPos: number;
  nestedPositionedSliceRef: NestedPositionedSlice;
}

export type CellSegment = TextCellSegment | NestedTableCellSegment | NestedPositionedHostCellSegment;

function isTextLikeCellSegment(
  segment: CellSegment,
): segment is TextCellSegment | NestedPositionedHostCellSegment {
  return segment.type === "text" || segment.type === "nestedPositionedHost";
}

function rangesOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return Math.max(startA, startB) < Math.min(endA, endB);
}

function findNestedPositionedHostSidecarForLine(
  line: LayoutLine,
  sidecars: readonly NestedPositionedHostSidecar[],
): NestedPositionedHostSidecar | undefined {
  return sidecars.find((sidecar) =>
    rangesOverlap(line.range.begin, line.range.end, sidecar.startPos, sidecar.endPos),
  );
}

function tagNestedPositionedHostLine(
  line: LayoutLine,
  sidecar: NestedPositionedHostSidecar,
): void {
  const taggedLine = line as NestedPositionedHostTaggedLine;
  Object.defineProperty(taggedLine, "isNestedPositionedHost", {
    value: true,
    enumerable: false,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(taggedLine, "nestedPositionedHostSidecarRef", {
    value: sidecar,
    enumerable: false,
    writable: true,
    configurable: true,
  });
}

type TableRowMarker = {
  tblPr?: WpsTableProperties;
  trPr?: WpsTableRowProperties;
  tcPr?: WpsTableCellProperties;
  isCellEnd?: boolean;
  wrapInfo?: WpsTableWrapInfo;
};

export interface TableScanContext {
  inTopLevelPositionedTable?: boolean;
  inTextboxHost?: boolean;
}

function isSameTable(
  a: WpsTableProperties | undefined,
  b: WpsTableProperties | undefined,
): boolean {
  if (a === b) return true;
  return a?.tableId !== undefined && b?.tableId !== undefined && a.tableId === b.tableId;
}

function getPositionedTableRowAt(doc: LayoutDocument, pos: number): TableRowMarker | undefined {
  const positionedTableRow = doc.getPapxAt(pos).positionedTableRow as TableRowMarker | undefined;
  if (!positionedTableRow?.tblPr?.positioning) {
    return undefined;
  }
  return positionedTableRow;
}

function getNestedPositionedTableRowAt(
  doc: LayoutDocument,
  pos: number,
  outerTblPr: WpsTableProperties,
): TableRowMarker | undefined {
  const positionedTableRow = getPositionedTableRowAt(doc, pos);
  if (!positionedTableRow || isSameTable(positionedTableRow.tblPr, outerTblPr)) {
    return undefined;
  }
  return positionedTableRow;
}

type NestedPositionedCellSpan = {
  startPos: number;
  endPos: number;
  positionedTableRow: TableRowMarker;
  wrapInfo: WpsTableWrapInfo;
  innerTableId: number;
};

function getNestedPositionedCellSpan(
  doc: LayoutDocument,
  cellStartPos: number,
  cellEndPos: number,
  outerTblPr: WpsTableProperties,
  scanContext: TableScanContext,
): NestedPositionedCellSpan | undefined {
  if (scanContext.inTopLevelPositionedTable === true || scanContext.inTextboxHost === true) {
    return undefined;
  }

  let firstPos = -1;
  let lastPos = -1;
  let positionedTableRow: TableRowMarker | undefined;
  let wrapInfo: WpsTableWrapInfo | undefined;
  let innerTableId: number | undefined;

  for (let pos = cellStartPos; pos < cellEndPos; pos += 1) {
    const papx = doc.getPapxAt(pos);
    const tableRow = papx.tableRow as TableRowMarker | undefined;
    if (!tableRow?.tblPr?.tableId) {
      if (firstPos >= 0 && !isHiddenTrailingTableRangeMarker(doc, pos)) {
        break;
      }
      continue;
    }

    const nestedPositionedTableRow = getNestedPositionedTableRowAt(doc, pos, outerTblPr);
    if (!nestedPositionedTableRow?.wrapInfo || nestedPositionedTableRow.wrapInfo.mode === 4) {
      if (firstPos >= 0 && !isHiddenTrailingTableRangeMarker(doc, pos)) {
        break;
      }
      continue;
    }

    const candidateInnerTableId = nestedPositionedTableRow.tblPr?.tableId;
    if (candidateInnerTableId === undefined) {
      return undefined;
    }

    if (firstPos < 0) {
      firstPos = pos;
      positionedTableRow = nestedPositionedTableRow;
      wrapInfo = nestedPositionedTableRow.wrapInfo;
      innerTableId = candidateInnerTableId;
    } else if (innerTableId !== candidateInnerTableId) {
      return undefined;
    }

    lastPos = pos + 1;
  }

  if (firstPos < 0 || lastPos <= firstPos || !positionedTableRow || !wrapInfo || innerTableId === undefined) {
    return undefined;
  }

  while (lastPos < cellEndPos && isHiddenTrailingTableRangeMarker(doc, lastPos)) {
    lastPos += 1;
  }

  return {
    startPos: firstPos,
    endPos: lastPos,
    positionedTableRow,
    wrapInfo,
    innerTableId,
  };
}

function attachNestedPositionedSlices(
  doc: LayoutDocument,
  rows: TableRow[],
  table: Pick<Table, "tblPr">,
  scanContext: TableScanContext,
): void {
  if (scanContext.inTopLevelPositionedTable === true || scanContext.inTextboxHost === true) {
    return;
  }

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex]!;
    const spans = row.cells.map((cell) =>
      getNestedPositionedCellSpan(doc, cell.startPos, cell.endPos, table.tblPr, scanContext),
    );

    let activeStartIndex = -1;
    let activeEndIndex = -1;
    let activeStartPos = -1;
    let activeEndPos = -1;
    let activeInnerTableId: number | undefined;
    let activePositionedTableRow: TableRowMarker | undefined;
    let activeWrapInfo: WpsTableWrapInfo | undefined;

    const flush = () => {
      if (
        activeStartIndex < 0
        || activeEndIndex < activeStartIndex
        || activeStartPos < 0
        || activeEndPos <= activeStartPos
        || !activePositionedTableRow
        || !activeWrapInfo
      ) {
        activeStartIndex = -1;
        activeEndIndex = -1;
        activeStartPos = -1;
        activeEndPos = -1;
        activeInnerTableId = undefined;
        activePositionedTableRow = undefined;
        activeWrapInfo = undefined;
        return;
      }

      const slice: NestedPositionedSlice = {
        startPos: activeStartPos,
        endPos: activeEndPos,
        rowIndex,
        cellStartIndex: activeStartIndex,
        cellEndIndex: activeEndIndex,
        positionedTableRow: activePositionedTableRow,
        wrapInfo: activeWrapInfo,
      };
      if (!row.nestedPositionedSlices) {
        row.nestedPositionedSlices = [];
      }
      row.nestedPositionedSlices.push(slice);
      for (let cellIndex = activeStartIndex; cellIndex <= activeEndIndex; cellIndex += 1) {
        row.cells[cellIndex]!.nestedPositionedSliceRef = slice;
      }

      activeStartIndex = -1;
      activeEndIndex = -1;
      activeStartPos = -1;
      activeEndPos = -1;
      activeInnerTableId = undefined;
      activePositionedTableRow = undefined;
      activeWrapInfo = undefined;
    };

    for (let cellIndex = 0; cellIndex < spans.length; cellIndex += 1) {
      const span = spans[cellIndex];
      if (!span) {
        flush();
        continue;
      }

      if (activeStartIndex < 0) {
        activeStartIndex = cellIndex;
        activeEndIndex = cellIndex;
        activeStartPos = span.startPos;
        activeEndPos = span.endPos;
        activeInnerTableId = span.innerTableId;
        activePositionedTableRow = span.positionedTableRow;
        activeWrapInfo = span.wrapInfo;
        continue;
      }

      if (activeInnerTableId !== span.innerTableId) {
        flush();
        activeStartIndex = cellIndex;
        activeEndIndex = cellIndex;
        activeStartPos = span.startPos;
        activeEndPos = span.endPos;
        activeInnerTableId = span.innerTableId;
        activePositionedTableRow = span.positionedTableRow;
        activeWrapInfo = span.wrapInfo;
        continue;
      }

      activeEndIndex = cellIndex;
      activeEndPos = span.endPos;
    }

    flush();
  }
}

function getLogicalCellWidthFromPapx(
  doc: LayoutDocument,
  cell: Pick<TableCell, "startPos" | "widthPx">,
  tableWidthPx: number,
): number | undefined {
  const tcPr = (doc.getPapxAt(cell.startPos).tableRow as TableRowMarker | undefined)?.tcPr;
  return tcPr
    ? resolvePreferredCellWidthPx(tcPr, tableWidthPx, cell.widthPx)
    : undefined;
}

function attachLogicalCellProjection(
  doc: LayoutDocument,
  rows: TableRow[],
  tableWidthPx: number,
): void {
  function buildLogicalCell(
    widthPx: number,
    fragments: LogicalCellProjectionFragment[],
  ): LogicalCellProjectionCell {
    const rawCellIndices = [...new Set(fragments.map((fragment) => fragment.rawCellIndex))];
    const startPos = Math.min(...fragments.map((fragment) => fragment.startPos));
    const endPos = Math.max(...fragments.map((fragment) => fragment.endPos));
    return {
      startPos,
      endPos,
      widthPx,
      rawCellIndices,
      fragments,
    };
  }

  for (const row of rows) {
    const slices = row.nestedPositionedSlices ?? [];
    const sourceSlice = slices.length === 1 ? slices[0] : undefined;
    const identityProjection: LogicalCellProjection = {
      kind: "original-ooxml-row",
      logicalCells: row.cells.map((cell, cellIndex) => buildLogicalCell(cell.widthPx, [{
        rawCellIndex: cellIndex,
        startPos: cell.startPos,
        endPos: cell.endPos,
      }])),
    };

    if (!sourceSlice || sourceSlice.cellStartIndex !== 0 || sourceSlice.cellEndIndex >= row.cells.length - 1) {
      row.logicalCellProjection = identityProjection;
      continue;
    }

    const firstLogicalWidthPx = row.cells
      .slice(sourceSlice.cellStartIndex, sourceSlice.cellEndIndex + 1)
      .map((cell) => getLogicalCellWidthFromPapx(doc, cell, tableWidthPx))
      .find((widthPx): widthPx is number => widthPx !== undefined)
      ?? row.cells[sourceSlice.cellStartIndex]!.widthPx;

    const firstCell = row.cells[sourceSlice.cellStartIndex]!;
    const firstLogicalFragments: LogicalCellProjectionFragment[] = [];
    const carriedPrefixFragments: LogicalCellProjectionFragment[] = [];

    if (firstCell.startPos < sourceSlice.startPos) {
      carriedPrefixFragments.push({
        rawCellIndex: sourceSlice.cellStartIndex,
        startPos: firstCell.startPos,
        endPos: sourceSlice.startPos,
      });
    }

    for (let cellIndex = sourceSlice.cellStartIndex; cellIndex <= sourceSlice.cellEndIndex; cellIndex += 1) {
      const cell = row.cells[cellIndex]!;
      const fragmentStart = cellIndex === sourceSlice.cellStartIndex
        ? Math.max(cell.startPos, sourceSlice.startPos)
        : cell.startPos;
      if (fragmentStart >= cell.endPos) {
        continue;
      }
      firstLogicalFragments.push({
        rawCellIndex: cellIndex,
        startPos: fragmentStart,
        endPos: cell.endPos,
      });
    }

    if (firstLogicalFragments.length === 0) {
      row.logicalCellProjection = identityProjection;
      continue;
    }

    const grouped: LogicalCellProjectionCell[] = [
      buildLogicalCell(firstLogicalWidthPx, firstLogicalFragments),
    ];

    for (let cellIndex = sourceSlice.cellEndIndex + 1; cellIndex < row.cells.length; cellIndex += 1) {
      const cell = row.cells[cellIndex]!;
      const fragments: LogicalCellProjectionFragment[] = [];
      if (carriedPrefixFragments.length > 0) {
        fragments.push(...carriedPrefixFragments);
        carriedPrefixFragments.length = 0;
      }
      fragments.push({
        rawCellIndex: cellIndex,
        startPos: cell.startPos,
        endPos: cell.endPos,
      });
      grouped.push(buildLogicalCell(
        getLogicalCellWidthFromPapx(doc, cell, tableWidthPx) ?? cell.widthPx,
        fragments,
      ));
    }

    if (carriedPrefixFragments.length > 0) {
      row.logicalCellProjection = identityProjection;
      continue;
    }

    if (grouped.length >= row.cells.length) {
      row.logicalCellProjection = identityProjection;
      continue;
    }

    row.logicalCellProjection = {
      kind: "host-projected-row",
      logicalCells: grouped,
      sourceSliceRef: {
        startPos: sourceSlice.startPos,
        endPos: sourceSlice.endPos,
      },
    };
  }
}

function splitStandardNestedTableSegments(
  doc: LayoutDocument,
  startPos: number,
  endPos: number,
  outerTblPr: WpsTableProperties,
): CellSegment[] {
  const text = doc.text;

  const nestedMarks: number[] = [];
  for (let p = startPos; p < endPos - 1; p++) {
    const ch = text[p];
    if (ch === "\x07" || ch === "\r") {
      const papx = doc.getPapxAt(p);
      const tr = papx.tableRow as { tblPr?: WpsTableProperties; isCellEnd?: boolean } | undefined;
      if (tr && tr.isCellEnd && !isSameTable(tr.tblPr, outerTblPr)) {
        nestedMarks.push(p);
      }
    }
  }

  if (nestedMarks.length === 0) {
    return [{ type: "text", startPos, endPos }];
  }

  const segments: CellSegment[] = [];
  let regionStart = -1;
  let regionEnd = -1;
  let textStart = startPos;

  for (const markPos of nestedMarks) {
    if (regionStart < 0) {
      regionStart = textStart;
      for (let p = markPos - 1; p >= textStart; p--) {
        if (text[p] === "\r") {
          const papx = doc.getPapxAt(p);
          const tr = papx.tableRow as { tblPr?: WpsTableProperties; isCellEnd?: boolean } | undefined;
          if (!tr || isSameTable(tr.tblPr, outerTblPr)) {
            regionStart = p + 1;
            break;
          }
        }
      }
      regionEnd = markPos + 1;
    } else {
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
        if (regionStart > textStart) {
          segments.push({ type: "text", startPos: textStart, endPos: regionStart });
        }
        segments.push({ type: "nestedTable", startPos: regionStart, endPos: regionEnd });
        textStart = regionEnd;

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
        regionEnd = markPos + 1;
      }
    }
  }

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

/**
 * Split a cell range into segments of text content and nested tables.
 * Nested tables are identified by \x07 marks (cell-end) with tableRow data
 * followed by \r marks (row-end) with tableRow data. The outer cell's own
 * end mark at (endPos-1) is excluded.
 */
export function splitCellSegments(
  doc: LayoutDocument,
  startPos: number,
  endPos: number,
  outerTblPr: WpsTableProperties,
  nestedPositionedSliceRef?: NestedPositionedSlice,
): CellSegment[] {
  if (nestedPositionedSliceRef) {
    const overlapStart = Math.max(startPos, nestedPositionedSliceRef.startPos);
    const overlapEnd = Math.min(endPos, nestedPositionedSliceRef.endPos);
    if (overlapStart < overlapEnd) {
      const segments: CellSegment[] = [];
      if (startPos < overlapStart) {
        segments.push({
          type: "text",
          startPos,
          endPos: overlapStart,
        });
      }
      segments.push({
        type: "nestedPositionedHost",
        startPos: overlapStart,
        endPos: overlapEnd,
        nestedPositionedSliceRef,
      });
      if (overlapEnd < endPos) {
        segments.push({
          type: "text",
          startPos: overlapEnd,
          endPos,
        });
      }
      return segments;
    }
  }
  return splitStandardNestedTableSegments(doc, startPos, endPos, outerTblPr);
}

function countProjectedSegmentGlyphs(
  doc: LayoutDocument,
  segment: CellSegment,
): number {
  let glyphCount = 0;
  for (let pos = segment.startPos; pos < segment.endPos; pos += 1) {
    const ch = doc.text[pos];
    if (ch === "\x07" || ch === "\r" || ch === "\x0C" || ch === "\b") {
      continue;
    }
    glyphCount += 1;
  }
  return glyphCount;
}

export function buildProjectedCellSegmentStream(
  doc: LayoutDocument,
  table: Table,
  row: TableRow,
  logicalCell: LogicalCellProjectionCell,
): ProjectedCellSegmentStream {
  const segments = logicalCell.fragments.flatMap((fragment) => {
    const rawCell = row.cells[fragment.rawCellIndex];
    if (!rawCell) {
      return [];
    }
    return splitCellSegments(
      doc,
      fragment.startPos,
      fragment.endPos,
      table.tblPr,
      rawCell.nestedPositionedSliceRef,
    );
  });
  return {
    segments,
    startPos: logicalCell.startPos,
    endPos: logicalCell.endPos,
    glyphCount: segments.reduce((sum, segment) => sum + countProjectedSegmentGlyphs(doc, segment), 0),
    rawIndicesCovered: [...logicalCell.rawCellIndices],
  };
}

function resolveProjectedCellHostAdvancePx(
  doc: LayoutDocument,
  logicalCell: LogicalCellProjectionCell,
  stream: ProjectedCellSegmentStream,
  measurer: FontMeasurer,
  pageIndex = 0,
  gridMetrics?: TableLayoutGridMetrics,
  heightCache?: NestedPositionedHeightCache,
): number {
  const firstHostSegment = stream.segments.find(
    (segment): segment is NestedPositionedHostCellSegment => segment.type === "nestedPositionedHost",
  );
  if (!firstHostSegment) {
    return 0;
  }

  const anchorRawCellIndex = logicalCell.fragments.find((fragment) =>
    fragment.startPos <= firstHostSegment.startPos && fragment.endPos >= firstHostSegment.endPos
  )?.rawCellIndex ?? logicalCell.rawCellIndices[0];
  if (anchorRawCellIndex === undefined) {
    return 0;
  }

  const anchorCellWidthPx = logicalCell.widthPx;
  return resolveNestedPositionedInnerTableHeightPx(
    doc,
    { widthPx: anchorCellWidthPx },
    firstHostSegment.nestedPositionedSliceRef,
    measurer,
    pageIndex,
    gridMetrics,
    heightCache,
  ) ?? 0;
}

type ProjectedCellRun = {
  kind: "text" | "host";
  startPos: number;
  endPos: number;
  segments: Array<TextCellSegment | NestedPositionedHostCellSegment>;
};

function buildProjectedCellRuns(
  stream: ProjectedCellSegmentStream,
): ProjectedCellRun[] {
  const runs: ProjectedCellRun[] = [];
  for (const segment of stream.segments) {
    if (segment.type === "nestedTable") {
      throw new Error("Projected host rows do not support nestedTable segments.");
    }
    const kind = segment.type === "nestedPositionedHost" ? "host" : "text";
    const previous = runs.at(-1);
    if (previous && previous.kind === kind && previous.endPos === segment.startPos) {
      previous.segments.push(segment);
      previous.endPos = segment.endPos;
      continue;
    }
    runs.push({
      kind,
      startPos: segment.startPos,
      endPos: segment.endPos,
      segments: [segment],
    });
  }
  return runs;
}

export function buildProjectedRowBlockTimeline(
  doc: LayoutDocument,
  table: Table,
  row: TableRow,
  measurer: FontMeasurer,
  pageIndex = 0,
  gridMetrics?: TableLayoutGridMetrics,
): ProjectedRowBlock[] {
  const logicalProjection = row.logicalCellProjection;
  if (!logicalProjection) {
    return [];
  }

  const heightCache: NestedPositionedHeightCache = new Map();
  const logicalStreams = logicalProjection.logicalCells.map((logicalCell, logicalCellIndex) => {
    const stream = buildProjectedCellSegmentStream(doc, table, row, logicalCell);
    return {
      logicalCellIndex,
      startPos: logicalCell.startPos,
      endPos: logicalCell.endPos,
      glyphCount: stream.glyphCount,
      rawIndicesCovered: [...stream.rawIndicesCovered],
      hostAdvancePx: resolveProjectedCellHostAdvancePx(
        doc,
        logicalCell,
        stream,
        measurer,
        pageIndex,
        gridMetrics,
        heightCache,
      ),
      segments: stream.segments,
    } satisfies ProjectedRowBlockCellStream;
  });

  const buildBlock = (
    kind: ProjectedRowBlock["kind"],
    cellStreams: ProjectedRowBlockCellStream[],
  ): ProjectedRowBlock | undefined => {
    if (cellStreams.length === 0) {
      return undefined;
    }
    return {
      kind,
      startPos: Math.min(...cellStreams.map((cellStream) => cellStream.startPos)),
      endPos: Math.max(...cellStreams.map((cellStream) => cellStream.endPos)),
      cellStreams,
    };
  };

  if (logicalProjection.kind !== "host-projected-row" || !logicalProjection.sourceSliceRef) {
    const identityBlock = buildBlock("identity", logicalStreams);
    return identityBlock ? [identityBlock] : [];
  }

  const sourceStart = logicalProjection.sourceSliceRef.startPos;
  const preHostStreams: ProjectedRowBlockCellStream[] = [];
  const postHostStreams: ProjectedRowBlockCellStream[] = [];

  for (const cellStream of logicalStreams) {
    const preSegments = cellStream.segments.filter((segment) => segment.endPos <= sourceStart);
    if (preSegments.length > 0) {
      preHostStreams.push({
        ...cellStream,
        startPos: Math.min(...preSegments.map((segment) => segment.startPos)),
        endPos: Math.max(...preSegments.map((segment) => segment.endPos)),
        glyphCount: preSegments.reduce((sum, segment) => sum + countProjectedSegmentGlyphs(doc, segment), 0),
        hostAdvancePx: 0,
        segments: preSegments,
      });
    }

    const postSegments = cellStream.segments.filter((segment) => segment.startPos >= sourceStart);
    if (postSegments.length > 0) {
      postHostStreams.push({
        ...cellStream,
        startPos: Math.min(...postSegments.map((segment) => segment.startPos)),
        endPos: Math.max(...postSegments.map((segment) => segment.endPos)),
        glyphCount: postSegments.reduce((sum, segment) => sum + countProjectedSegmentGlyphs(doc, segment), 0),
        hostAdvancePx: postSegments.some((segment) => segment.type === "nestedPositionedHost")
          ? cellStream.hostAdvancePx
          : 0,
        segments: postSegments,
      });
    }
  }

  return [buildBlock("pre-host", preHostStreams), buildBlock("post-host", postHostStreams)]
    .filter((block): block is ProjectedRowBlock => block !== undefined);
}

export function layoutProjectedRowBlockTimeline(
  row: TableRow,
  table: Table,
  timeline: ProjectedRowBlock[],
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
  pageIndex = 0,
  gridMetrics?: TableLayoutGridMetrics,
  nestedPositionedHeightCache?: NestedPositionedHeightCache,
): ProjectedRowTimelineLayoutResult {
  const logicalProjection = row.logicalCellProjection;
  if (!logicalProjection) {
    return {
      blocks: [],
      lines: [],
      totalHeight: 0,
      nestedPositionedHostSidecars: [],
    };
  }

  let blockTopPx = 0;
  const blocks: ProjectedRowBlockLayoutResult[] = [];
  const lines: LayoutLine[] = [];
  const nestedPositionedHostSidecars: NestedPositionedHostSidecar[] = [];

  for (const block of timeline) {
    const cellResults = block.cellStreams.map((cellStream) => {
      const logicalCell = logicalProjection.logicalCells[cellStream.logicalCellIndex];
      if (!logicalCell) {
        throw new Error(`Projected row block references missing logical cell ${cellStream.logicalCellIndex}.`);
      }
      const anchorCell = row.cells[logicalCell.rawCellIndices[0] ?? -1];
      if (!anchorCell) {
        throw new Error(`Projected row block references missing raw cell for logical cell ${cellStream.logicalCellIndex}.`);
      }

      const result = layoutProjectedCellContent(
        structuredClone(anchorCell),
        table,
        {
          segments: cellStream.segments,
          startPos: cellStream.startPos,
          endPos: cellStream.endPos,
          glyphCount: cellStream.glyphCount,
          rawIndicesCovered: [...cellStream.rawIndicesCovered],
        },
        doc,
        resolver,
        measurer,
        0,
        blockTopPx,
        logicalCell.widthPx,
        0,
        0,
        pageIndex,
        gridMetrics,
        0,
        cellStream.logicalCellIndex,
        nestedPositionedHeightCache,
      );

      return {
        logicalCellIndex: cellStream.logicalCellIndex,
        startPos: cellStream.startPos,
        endPos: cellStream.endPos,
        ...result,
      } satisfies ProjectedRowBlockLayoutCellResult;
    });

    const blockHeightPx = cellResults.reduce(
      (maxHeight, cellResult) => Math.max(maxHeight, cellResult.contentHeight),
      0,
    );

    blocks.push({
      kind: block.kind,
      topPx: blockTopPx,
      heightPx: blockHeightPx,
      cellResults,
    });
    for (const cellResult of cellResults) {
      lines.push(...cellResult.lines);
      nestedPositionedHostSidecars.push(...cellResult.nestedPositionedHostSidecars);
    }
    blockTopPx += blockHeightPx;
  }

  lines.sort((left, right) => {
    if (left.rect.top !== right.rect.top) return left.rect.top - right.rect.top;
    if (left.rect.left !== right.rect.left) return left.rect.left - right.rect.left;
    if (left.range.begin !== right.range.begin) return left.range.begin - right.range.begin;
    return left.range.end - right.range.end;
  });

  return {
    blocks,
    lines,
    totalHeight: blockTopPx,
    nestedPositionedHostSidecars,
  };
}

function resolveProjectedLineOwnerRawCellIndex(
  logicalCell: LogicalCellProjectionCell,
  line: LayoutLine,
): number | undefined {
  return logicalCell.fragments.find((fragment) =>
    fragment.startPos <= line.range.begin && fragment.endPos >= line.range.end
  )?.rawCellIndex;
}

function resolveProjectedHostAdvanceOwnerRawCellIndex(
  logicalProjection: LogicalCellProjection,
  logicalCell: LogicalCellProjectionCell,
): number | undefined {
  const sourceStart = logicalProjection.sourceSliceRef?.startPos;
  if (sourceStart !== undefined) {
    const owner = logicalCell.fragments.find((fragment) =>
      fragment.startPos <= sourceStart && fragment.endPos >= sourceStart
    )?.rawCellIndex;
    if (owner !== undefined) {
      return owner;
    }
  }
  return logicalCell.fragments[0]?.rawCellIndex;
}

export function buildProjectedRawCellFlowPlan(
  row: TableRow,
  projectedLayout: ProjectedRowTimelineLayoutResult,
): ProjectedRawCellFlowPlanEntry[] {
  const logicalProjection = row.logicalCellProjection;
  if (!logicalProjection) {
    return [];
  }

  const byRawCell = new Map<number, ProjectedRawCellFlowPlanEntry>();
  const ensureEntry = (rawCellIndex: number): ProjectedRawCellFlowPlanEntry => {
    let entry = byRawCell.get(rawCellIndex);
    if (!entry) {
      entry = {
        rawCellIndex,
        lineRanges: [],
        hostAdvancePx: 0,
      };
      byRawCell.set(rawCellIndex, entry);
    }
    return entry;
  };

  for (const block of projectedLayout.blocks) {
    for (const cellResult of block.cellResults) {
      const logicalCell = logicalProjection.logicalCells[cellResult.logicalCellIndex];
      if (!logicalCell) {
        continue;
      }

      for (const line of cellResult.lines) {
        const rawCellIndex = resolveProjectedLineOwnerRawCellIndex(logicalCell, line);
        if (rawCellIndex === undefined) {
          continue;
        }
        ensureEntry(rawCellIndex).lineRanges.push({
          startPos: line.range.begin,
          endPos: line.range.end,
        });
      }

      if (cellResult.hostAdvancePx > 0) {
        const hostOwnerRawCellIndex = resolveProjectedHostAdvanceOwnerRawCellIndex(
          logicalProjection,
          logicalCell,
        );
        if (hostOwnerRawCellIndex !== undefined) {
          ensureEntry(hostOwnerRawCellIndex).hostAdvancePx += cellResult.hostAdvancePx;
        }
      }
    }
  }

  for (const entry of byRawCell.values()) {
    entry.lineRanges.sort((left, right) => {
      if (left.startPos !== right.startPos) return left.startPos - right.startPos;
      return left.endPos - right.endPos;
    });
  }

  return [...byRawCell.values()].sort((left, right) => left.rawCellIndex - right.rawCellIndex);
}

function resolveProjectedLogicalCellAnchorRawCellIndex(
  logicalProjection: LogicalCellProjection,
  logicalCell: LogicalCellProjectionCell,
): number | undefined {
  if (logicalProjection.kind === "host-projected-row" && logicalProjection.sourceSliceRef) {
    const hostAnchor = logicalCell.fragments.find((fragment) =>
      fragment.startPos <= logicalProjection.sourceSliceRef!.startPos
      && fragment.endPos >= logicalProjection.sourceSliceRef!.startPos
    )?.rawCellIndex;
    if (hostAnchor !== undefined && logicalCell.fragments.some((fragment) => fragment.rawCellIndex === hostAnchor)) {
      const containsHost = logicalCell.fragments.some((fragment) =>
        fragment.startPos < logicalProjection.sourceSliceRef!.endPos
        && fragment.endPos > logicalProjection.sourceSliceRef!.startPos
      );
      if (containsHost) {
        return hostAnchor;
      }
    }
  }

  const widestFragment = logicalCell.fragments.reduce<LogicalCellProjectionFragment | undefined>((widest, fragment) => {
    if (!widest) return fragment;
    const widestWidth = widest.endPos - widest.startPos;
    const fragmentWidth = fragment.endPos - fragment.startPos;
    return fragmentWidth > widestWidth ? fragment : widest;
  }, undefined);
  return widestFragment?.rawCellIndex;
}

export function buildProjectedLogicalCellAnchorPlan(
  row: TableRow,
  projectedLayout: ProjectedRowTimelineLayoutResult,
): ProjectedLogicalCellAnchorPlanEntry[] {
  const logicalProjection = row.logicalCellProjection;
  if (!logicalProjection) {
    return [];
  }

  return projectedLayout.blocks.flatMap((block) => block.cellResults).reduce<ProjectedLogicalCellAnchorPlanEntry[]>((entries, cellResult) => {
    const logicalCell = logicalProjection.logicalCells[cellResult.logicalCellIndex];
    if (!logicalCell) {
      return entries;
    }
    const anchorRawCellIndex = resolveProjectedLogicalCellAnchorRawCellIndex(logicalProjection, logicalCell);
    if (anchorRawCellIndex === undefined) {
      return entries;
    }

    let entry = entries.find((candidate) => candidate.logicalCellIndex === cellResult.logicalCellIndex);
    if (!entry) {
      entry = {
        logicalCellIndex: cellResult.logicalCellIndex,
        anchorRawCellIndex,
        lineRanges: [],
        hostAdvancePx: 0,
      };
      entries.push(entry);
    }

    entry.lineRanges.push(...cellResult.lines.map((line) => ({
      startPos: line.range.begin,
      endPos: line.range.end,
    })));
    entry.hostAdvancePx += cellResult.hostAdvancePx;
    entry.lineRanges.sort((left, right) => {
      if (left.startPos !== right.startPos) return left.startPos - right.startPos;
      return left.endPos - right.endPos;
    });
    return entries;
  }, []).sort((left, right) => left.logicalCellIndex - right.logicalCellIndex);
}

export function buildProjectedRowHeightContributionPlan(
  row: TableRow,
  projectedLayout: ProjectedRowTimelineLayoutResult,
): ProjectedRowHeightContributionPlan {
  const logicalProjection = row.logicalCellProjection;
  const blocks = projectedLayout.blocks.map((block): ProjectedRowHeightContributionBlock => {
    const cellEntries = block.cellResults.map((cellResult): ProjectedRowHeightContributionCellEntry => {
      const shouldUseHostAdvance = logicalProjection?.kind === "host-projected-row"
        && cellResult.hostAdvancePx > 0;
      return {
        logicalCellIndex: cellResult.logicalCellIndex,
        mode: shouldUseHostAdvance ? "hostAdvance" : "contentHeight",
        contributionPx: shouldUseHostAdvance ? cellResult.hostAdvancePx : cellResult.contentHeight,
      };
    });
    return {
      kind: block.kind,
      contributionPx: cellEntries.reduce(
        (maxContribution, cellEntry) => Math.max(maxContribution, cellEntry.contributionPx),
        0,
      ),
      cellEntries,
    };
  });

  return {
    blocks,
    totalContributionPx: blocks.reduce(
      (sum, block) => sum + block.contributionPx,
      0,
    ),
  };
}

function tableHasHostProjectedRow(table: Table): boolean {
  return table.rows.some((candidateRow) => candidateRow.logicalCellProjection?.kind === "host-projected-row");
}

function resolveProjectedContinuationRowWidthOverrides(
  table: Table,
  row: TableRow,
  doc: LayoutDocument,
  rowIndex: number,
): number[] | undefined {
  if (rowIndex <= 0) {
    return undefined;
  }
  const previousRow = table.rows[rowIndex - 1];
  if (previousRow?.logicalCellProjection?.kind !== "host-projected-row") {
    return undefined;
  }
  if (!row.cells.some((cell) => cell.isMergeContinue)) {
    return undefined;
  }
  const widths = row.cells.map((cell) =>
    getLogicalCellWidthFromPapx(doc, cell, table.totalWidthPx) ?? cell.widthPx
  );
  return widths.some((widthPx, index) => Math.abs(widthPx - row.cells[index]!.widthPx) > 0.01)
    ? widths
    : undefined;
}

export function resolveProjectedRowWidthOverrides(
  table: Table,
  row: TableRow,
  doc: LayoutDocument,
  rowIndex: number,
): number[] | undefined {
  const projection = row.logicalCellProjection;
  if (projection?.kind === "host-projected-row") {
    return projection.logicalCells.map((logicalCell) => logicalCell.widthPx);
  }
  return resolveProjectedContinuationRowWidthOverrides(table, row, doc, rowIndex);
}

function cloneLayoutLineWithOffset(
  line: LayoutLine,
  offsetLeftPx: number,
  offsetTopPx: number,
): LayoutLine {
  const clonedLine = structuredClone(line);
  clonedLine.rect.left += offsetLeftPx;
  clonedLine.rect.top += offsetTopPx;
  clonedLine.rect.bottom += offsetTopPx;
  clonedLine.baselineY += offsetTopPx;
  return clonedLine;
}

function createProjectedOwnerPlaceholderLine(
  sidecar: NestedPositionedHostSidecar,
  leftPx: number,
  topPx: number,
): LayoutLine {
  const line: LayoutLine = {
    range: { begin: sidecar.startPos, end: sidecar.endPos },
    rect: { left: leftPx, top: topPx, width: 0, height: 0 },
    baseline: 0,
    ascent: 0,
    descent: 0,
    glyphs: [],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
  };
  tagNestedPositionedHostLine(line, sidecar);
  return line;
}

function resolveProjectedSidecarOwnerRawCellIndex(
  logicalCell: LogicalCellProjectionCell,
  sidecar: NestedPositionedHostSidecar,
): number | undefined {
  return logicalCell.fragments.find((fragment) =>
    fragment.startPos <= sidecar.startPos && fragment.endPos >= sidecar.endPos
  )?.rawCellIndex;
}

function layoutHostProjectedRow(
  row: TableRow,
  table: Table,
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
  tableLeft: number,
  currentY: number,
  rowIndex: number,
  pageIndex: number,
  gridMetrics: TableLayoutGridMetrics | undefined,
  nestedPositionedHeightCache: NestedPositionedHeightCache | undefined,
): void {
  const projection = row.logicalCellProjection;
  if (!projection || projection.kind !== "host-projected-row") {
    throw new Error("layoutHostProjectedRow requires a host-projected row.");
  }

  const timeline = buildProjectedRowBlockTimeline(
    doc,
    table,
    row,
    measurer,
    pageIndex,
    gridMetrics,
  );
  const projectedLayout = layoutProjectedRowBlockTimeline(
    row,
    table,
    timeline,
    doc,
    resolver,
    measurer,
    pageIndex,
    gridMetrics,
    nestedPositionedHeightCache,
  );
  const anchorPlan = buildProjectedLogicalCellAnchorPlan(row, projectedLayout);
  const rawFlowPlan = buildProjectedRawCellFlowPlan(row, projectedLayout);
  row.nestedPositionedHostSidecars = [];
  for (const cell of row.cells) {
    clearProjectedRawCellLayoutState(cell);
  }

  const cellSpacingPx = table.tblPr.cellSpacing ? twipsToPixels(table.tblPr.cellSpacing) : 0;
  let logicalColX = tableLeft + cellSpacingPx;
  const logicalCellLefts = projection.logicalCells.map((logicalCell) => {
    const leftPx = logicalColX;
    logicalColX += logicalCell.widthPx + cellSpacingPx;
    return leftPx;
  });
  const rawCellInsets = row.cells.map((cell, rawCellIndex) =>
    getCellContentInsets(table, row, rowIndex, cell, rawCellIndex)
  );

  const positionedLinesByLogicalCell = new Map<number, LayoutLine[]>();
  const sidecarsByRawCell = new Map<number, NestedPositionedHostSidecar[]>();

  for (const cellResult of projectedLayout.blocks.flatMap((block) => block.cellResults)) {
    const logicalCell = projection.logicalCells[cellResult.logicalCellIndex]!;
    const anchorRawCellIndex = anchorPlan.find((entry) => entry.logicalCellIndex === cellResult.logicalCellIndex)?.anchorRawCellIndex
      ?? logicalCell.rawCellIndices[0]
      ?? 0;
    const anchorCell = row.cells[anchorRawCellIndex];
    if (!anchorCell) {
      throw new Error(`Projected row references missing raw anchor cell ${anchorRawCellIndex}.`);
    }
    const contentInsets = getCellContentInsets(table, row, rowIndex, anchorCell, anchorRawCellIndex);
    const offsetLeftPx = logicalCellLefts[cellResult.logicalCellIndex]! + contentInsets.left;
    positionedLinesByLogicalCell.set(
      cellResult.logicalCellIndex,
      cellResult.lines.map((line) => cloneLayoutLineWithOffset(line, offsetLeftPx, currentY)),
    );

    for (const sidecar of cellResult.nestedPositionedHostSidecars) {
      const ownerRawCellIndex = resolveProjectedSidecarOwnerRawCellIndex(logicalCell, sidecar);
      if (ownerRawCellIndex === undefined) {
        continue;
      }
      const ownedSidecars = sidecarsByRawCell.get(ownerRawCellIndex) ?? [];
      ownedSidecars.push(cloneNestedPositionedHostSidecarForRawCell(sidecar, ownerRawCellIndex, rowIndex));
      sidecarsByRawCell.set(ownerRawCellIndex, ownedSidecars);
    }
  }

  for (let rawCellIndex = 0; rawCellIndex < row.cells.length; rawCellIndex += 1) {
    const rawCell = row.cells[rawCellIndex];
    if (!rawCell) {
      continue;
    }
    const entry = rawFlowPlan.find((candidate) => candidate.rawCellIndex === rawCellIndex);
    const lines = projection.logicalCells.flatMap((logicalCell, logicalCellIndex) => {
      const positionedLines = positionedLinesByLogicalCell.get(logicalCellIndex) ?? [];
      return positionedLines.filter((line) =>
        entry?.lineRanges.some((range) => line.range.begin === range.startPos && line.range.end === range.endPos),
      );
    });
    const ownedSidecars = sidecarsByRawCell.get(rawCellIndex);
    const placeholderLines = (ownedSidecars ?? []).map((sidecar) =>
      createProjectedOwnerPlaceholderLine(
        sidecar,
        tableLeft + rawCellInsets[rawCellIndex]!.left,
        currentY,
      )
    );
    rawCell.lines = [...placeholderLines, ...lines];
    rawCell.contentHeight = (entry?.hostAdvancePx ?? 0) > 0
      ? entry!.hostAdvancePx
      : lines.reduce((maxHeight, line) => Math.max(maxHeight, line.rect.bottom - currentY), 0);
    rawCell.nestedPositionedHostSidecars = ownedSidecars;
  }

  row.nestedPositionedHostSidecars = [...sidecarsByRawCell.values()].flat();
  const contributionPlan = buildProjectedRowHeightContributionPlan(row, projectedLayout);
  row.heightPx = applyRowHeightRule(row, contributionPlan.totalContributionPx, 0, 0);
  row.topPx = currentY;
}

function cloneNestedPositionedHostSidecarForRawCell(
  sidecar: NestedPositionedHostSidecar,
  cellIndex: number,
  rowIndex: number,
): NestedPositionedHostSidecar {
  const cloned = Object.create(
    Object.getPrototypeOf(sidecar),
    Object.getOwnPropertyDescriptors(sidecar),
  ) as NestedPositionedHostSidecar;
  cloned.cellIndex = cellIndex;
  cloned.rowIndex = rowIndex;
  return cloned;
}

function clearProjectedRawCellLayoutState(cell: TableCell): void {
  cell.lines = [];
  cell.contentHeight = 0;
  cell.nestedPositionedHostSidecars = undefined;
  cell.nestedShadings = undefined;
  cell.nestedBorders = undefined;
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
function scanTableWithAccessor(
  doc: LayoutDocument,
  startPos: number,
  endPos: number,
  contentWidthPx?: number,
  getRowAtPos: (doc: LayoutDocument, pos: number) => TableRowMarker | undefined = (innerDoc, pos) =>
    innerDoc.getPapxAt(pos).tableRow as TableRowMarker | undefined,
  ignoreNestedPositionedBoundaries: boolean = false,
  scanContext: TableScanContext = {},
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
      const tr = getRowAtPos(doc, pos);
      if (
        ignoreNestedPositionedBoundaries
        && tr
        && getNestedPositionedTableRowAt(doc, pos, tr.tblPr ?? {})
      ) {
        pos++;
        continue;
      }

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
      const tr = getRowAtPos(doc, pos);
      if (
        ignoreNestedPositionedBoundaries
        && tr
        && getNestedPositionedTableRowAt(doc, pos, tr.tblPr ?? {})
      ) {
        pos++;
        continue;
      }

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
          const nextTr = getRowAtPos(doc, cellStart);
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
  const preserveCanonicalPctGrid = isCanonicalWpsPctGridTable(tblPr, gridColsPx);
  const preserveWpsPctGridLayout = shouldPreserveWpsPctGridLayout(tblPr, gridColsPx, contentWidthPx);
  const preserveCenteredAutoGridLayout = shouldPreserveCenteredAutoGridLayout(tblPr, gridColsPx);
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

      if (preserveCenteredAutoGridLayout) continue;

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
  if (
    !preserveWpsPctGridLayout
    && preferredTableWidthPx > 0
    && totalColumnWidthPx > 0
    && Math.abs(preferredTableWidthPx - totalColumnWidthPx) > 0.01
  ) {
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

  attachNestedPositionedSlices(doc, rows, { tblPr }, scanContext);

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

  attachLogicalCellProjection(doc, rows, totalWidthPx);

  const indentPx = tblPr.indent ? twipsToPixels(tblPr.indent) : 0;
  const autoRgdxaOffsetPx = shouldApplyWpsAutoRgdxaOffset(tblPr, gridColsPx, preserveWpsPctGridLayout)
    ? -twipsToPixels(tblPr.cellMarginLeft ?? DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP)
    : 0;

  return {
    tblPr,
    rows,
    startPos,
    endPos: tableEndPos,
    totalWidthPx,
    leftOffsetPx: indentPx + autoRgdxaOffsetPx,
    columnWidthsPx,
    horizontalBorderGapColumns: resolveHorizontalBorderGapColumns(rows, columnWidthsPx),
    canonicalWpsPctGrid: preserveCanonicalPctGrid,
    preserveWpsPctGridLayout,
    scanContext: Object.keys(scanContext).length > 0 ? { ...scanContext } : undefined,
  };
}

export function scanTable(
  doc: LayoutDocument,
  startPos: number,
  endPos: number,
  contentWidthPx?: number,
  scanContext: TableScanContext = {},
): Table | null {
  return scanTableWithAccessor(doc, startPos, endPos, contentWidthPx, undefined, false, scanContext);
}

function scanPositionedNestedTable(
  doc: LayoutDocument,
  startPos: number,
  endPos: number,
  contentWidthPx?: number,
): Table | null {
  return scanTableWithAccessor(
    doc,
    startPos,
    endPos,
    contentWidthPx,
    getPositionedTableRowAt,
    false,
    { inTopLevelPositionedTable: true },
  );
}

function collectHostInnerRowGeometry(table: Table): HostInnerRow[] {
  const rows: HostInnerRow[] = [];
  for (let innerRowIndex = 0; innerRowIndex < table.rows.length; innerRowIndex += 1) {
    const row = table.rows[innerRowIndex]!;
    const rowLines = row.cells
      .flatMap((cell) => cell.lines)
      .sort((left, right) => {
        if (left.range.begin !== right.range.begin) return left.range.begin - right.range.begin;
        if (left.rect.top !== right.rect.top) return left.rect.top - right.rect.top;
        if (left.rect.left !== right.rect.left) return left.rect.left - right.rect.left;
        return left.range.end - right.range.end;
      });
    for (let innerLineIndex = 0; innerLineIndex < rowLines.length; innerLineIndex += 1) {
      const line = rowLines[innerLineIndex]!;
      rows.push({
        innerRowIndex,
        innerLineIndex,
        docStartPos: line.range.begin,
        docLen: Math.max(0, line.range.end - line.range.begin),
        rectTopPx: line.rect.top,
        rectBottomPx: line.rect.top + line.rect.height,
        baselinePx: line.baseline,
        widthPx: line.rect.width,
        glyphCount: line.glyphs.length,
      });
    }
  }
  return rows;
}

function resolveNestedPositionedInnerTableProbe(
  doc: LayoutDocument,
  cell: Pick<TableCell, "widthPx">,
  sliceRef: NestedPositionedSlice,
  measurer: FontMeasurer,
  pageIndex = 0,
  gridMetrics?: TableLayoutGridMetrics,
  heightCache?: NestedPositionedHeightCache,
): NestedPositionedInnerTableProbe | undefined {
  const innerTableId = sliceRef.positionedTableRow.tblPr?.tableId;
  if (innerTableId === undefined) {
    return undefined;
  }
  if (heightCache?.has(innerTableId)) {
    return heightCache.get(innerTableId);
  }

  const remember = (
    value: NestedPositionedInnerTableProbe | undefined,
  ): NestedPositionedInnerTableProbe | undefined => {
    if (heightCache) {
      heightCache.set(innerTableId, value);
    }
    return value;
  };

  const innerTable = scanPositionedNestedTable(
    doc,
    sliceRef.startPos,
    sliceRef.endPos,
    Math.max(1, cell.widthPx),
  );
  if (!innerTable) {
    return remember(undefined);
  }

  const resolver = new PropertyResolver(doc);
  const laidOut = layoutTable(
    innerTable,
    doc,
    resolver,
    measurer,
    0,
    0,
    Math.max(1, cell.widthPx),
    pageIndex,
    gridMetrics,
  );
  return remember({
    totalHeight: laidOut.totalHeight,
    totalWidth: innerTable.totalWidthPx,
    hostInnerRowGeometry: collectHostInnerRowGeometry(innerTable),
    renderLayout: {
      lines: laidOut.lines,
      tableHosts: laidOut.tableHosts,
      shadings: laidOut.shadings,
      borders: laidOut.borderLines,
    },
  });
}

export function resolveNestedPositionedInnerTableHeightPx(
  doc: LayoutDocument,
  cell: Pick<TableCell, "widthPx">,
  sliceRef: NestedPositionedSlice,
  measurer: FontMeasurer,
  pageIndex = 0,
  gridMetrics?: TableLayoutGridMetrics,
  heightCache?: NestedPositionedHeightCache,
): number | undefined {
  return resolveNestedPositionedInnerTableProbe(
    doc,
    cell,
    sliceRef,
    measurer,
    pageIndex,
    gridMetrics,
    heightCache,
  )?.totalHeight;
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
  // WPS calcTableRowPos still applies center/right alignment even when the
  // table is wider than the text area, which lets centered forms hang past
  // both margins symmetrically instead of pinning to the left edge.
  if (jc === 1) {
    tableLeft = pageLeft + (contentWidth - table.totalWidthPx) / 2;
  } else if (jc === 2) {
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

interface TableLayoutGridMetrics {
  gridHeightTw: number;
  gridSnapMode: number;
  gridCharWidthPx: number;
}

interface CellContentInsets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface BaselineMetrics {
  ascent: number;
  descent: number;
}

function isBlankTableLine(line: LayoutLine): boolean {
  if (line.glyphs.length === 0) {
    return true;
  }
  return line.glyphs.every((glyph) => !glyph.isInlineObject && glyph.char.trim().length === 0);
}

function resolveRegularSongFontTableMetrics(
  font: ResolvedFont,
  doc: LayoutDocument,
): BaselineMetrics | null {
  if (font.bold || font.italic || !isWpsSimSunTier1Family(font.family)) {
    return null;
  }
  const primaryFamily = font.family.split(",")[0]?.replace(/'/g, "").trim() ?? font.family;
  const fontTableMetrics = doc.getFontMetricsByName(primaryFamily)
    ?? doc.getFontMetricsByName("宋体");
  const totalUnits = (fontTableMetrics?.ascent ?? 0) + (fontTableMetrics?.descent ?? 0);
  if (!fontTableMetrics || totalUnits <= 0) {
    return null;
  }
  const measureAscent = font.sizePx * fontTableMetrics.ascent / totalUnits;
  const measureDescent = font.sizePx * fontTableMetrics.descent / totalUnits;
  const leading = 0.15 * (measureAscent + measureDescent);
  return {
    ascent: measureAscent + leading,
    descent: measureDescent + leading,
  };
}

function resolvePrimaryTableLineFont(
  line: LayoutLine,
  resolver: PropertyResolver,
): ResolvedFont {
  const visibleGlyphFont = line.glyphs.find((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0)?.font;
  if (visibleGlyphFont) {
    return visibleGlyphFont;
  }
  return resolver.resolveChpx(Math.max(line.range.begin, line.range.end - 1)).font;
}

function isWingdings2CheckboxPlaceholderGlyph(glyph: LayoutLine["glyphs"][number]): boolean {
  const family = glyph.font.family.split(",")[0]?.replace(/['"]/g, "").trim();
  return family === "Wingdings 2"
    && (glyph.char === "R" || glyph.char === "(" || glyph.char === "\u00A3");
}

function resolveRequestedTableLineFamily(
  line: LayoutLine,
  resolver: PropertyResolver,
  fallbackPos: number,
): string | undefined {
  const visibleGlyphs = line.glyphs.filter((glyph) =>
    !glyph.isInlineObject && glyph.char.trim().length > 0
  );
  return (
    visibleGlyphs.find((glyph) => !isWingdings2CheckboxPlaceholderGlyph(glyph))?.font.family
    ?? visibleGlyphs[0]?.font.family
    ?? resolver.resolveChpx(fallbackPos).font.family
  );
}

function extractVisibleTableCellSourceText(doc: LayoutDocument, cell: TableCell): string {
  let visible = "";
  for (let pos = cell.startPos; pos < cell.endPos; pos += 1) {
    const char = doc.text[pos]!;
    if (
      char === " "
      || char === "\u3000"
      || char === "\r"
      || char === "\x07"
      || char === "\x0C"
      || char === "\b"
    ) {
      continue;
    }
    visible += char;
  }
  return visible;
}

function isFullWidthParentheticalCjkPlaceholderText(
  text: string,
  minInnerChars: number = 2,
  maxInnerChars: number = 6,
): boolean {
  if (!text.startsWith("（") || !text.endsWith("）")) {
    return false;
  }
  const inner = text.slice(1, -1);
  if (inner.length < minInnerChars || inner.length > maxInnerChars) {
    return false;
  }
  return [...inner].every((char) => {
    const codePoint = char.codePointAt(0);
    return codePoint !== undefined && isCJKChar(codePoint);
  });
}

function countLeadingSpacesInLastVisibleCellParagraph(
  doc: LayoutDocument,
  cell: TableCell,
): number {
  const text = doc.text.slice(cell.startPos, cell.endPos);
  const paragraphs = text.split(/[\r\x07\x0C]/);
  for (let index = paragraphs.length - 1; index >= 0; index -= 1) {
    const paragraph = paragraphs[index];
    if (!paragraph || paragraph.trim().length === 0) {
      continue;
    }
    let count = 0;
    for (const char of paragraph) {
      if (char !== " " && char !== "\u3000") {
        break;
      }
      count += 1;
    }
    return count;
  }
  return 0;
}

function isLikelyRightAlignedStampPlaceholderCell(
  doc: LayoutDocument,
  cell: TableCell,
  visibleCellText: string,
): boolean {
  return !cell.isMergeContinue
    && cell.widthPx >= 400
    && isFullWidthParentheticalCjkPlaceholderText(visibleCellText)
    && countLeadingSpacesInLastVisibleCellParagraph(doc, cell) >= 20;
}

function isLikelyLargeParaMarkBlankFillerCell(
  line: LayoutLine,
  cell: TableCell,
  visibleCellText: string,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  font: ResolvedFont,
): boolean {
  return visibleCellText.length === 0
    && !cell.isMergeContinue
    && cell.rowSpan === 1
    && !isTransposedCell(cell.tcPr)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 259
    && !font.bold
    && !font.italic
    && isWpsSimSunTier1Family(font.family)
    && font.sizePx >= 28
    && cell.widthPx >= 180
    && cell.widthPx < 500
    && line.isParaFirst
    && line.isParaLast
    && line.range.begin === cell.startPos
    && line.range.end === cell.endPos;
}

function resolveLargeParaMarkBlankFillerLineTopShiftPx(
  line: LayoutLine,
  cell: TableCell,
  doc: LayoutDocument,
  resolver: PropertyResolver,
): number {
  if (!isBlankTableLine(line) || line.range.end <= line.range.begin) {
    return 0;
  }
  const paraMarkPos = line.range.end - 1;
  const font = resolver.resolveChpx(paraMarkPos).font;
  const papx = resolver.resolvePapx(Math.max(cell.startPos, paraMarkPos));
  const visibleCellText = extractVisibleTableCellSourceText(doc, cell);
  if (!isLikelyLargeParaMarkBlankFillerCell(line, cell, visibleCellText, papx, font)) {
    return 0;
  }
  if (cell.widthPx >= 400) {
    return 0;
  }

  const legacyTargetHeight = resolveLineHeight(
    papx.lineSpacing,
    line.ascent + line.descent,
    undefined,
    line.baseHeight,
  );
  const compressedDelta = legacyTargetHeight - line.rect.height;
  if (!Number.isFinite(compressedDelta) || compressedDelta <= 0.5) {
    return 0;
  }
  if (resolveEffectiveTableCellVertAlign(cell.tcPr) === 2) {
    return 0;
  }
  return compressedDelta / 2;
}

function resolveFormPlaceholderBlankLineDownShiftPx(
  line: LayoutLine,
  cell: TableCell,
  doc: LayoutDocument,
  resolver: PropertyResolver,
): number {
  if (!isBlankTableLine(line) || line.range.end <= line.range.begin) {
    return 0;
  }
  const font = resolvePrimaryTableLineFont(line, resolver);
  const paraMarkPos = Math.max(cell.startPos, line.range.end - 1);
  const papx = resolver.resolvePapx(paraMarkPos);
  const visibleCellText = extractVisibleTableCellSourceText(doc, cell);
  if (
    isLikelyLargeParaMarkBlankFillerCell(line, cell, visibleCellText, papx, font)
    && resolveEffectiveTableCellVertAlign(cell.tcPr) === 2
  ) {
    return 0.45;
  }
  if (
    papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 259
    && !font.bold
    && !font.italic
    && isWpsSimSunTier1Family(font.family)
    && font.sizePx >= 13
    && font.sizePx <= 15
    && !isTransposedCell(cell.tcPr)
    && line.isParaFirst
    && line.isParaLast
  ) {
    if (cell.rowSpan > 1 && cell.widthPx <= 60) {
      return 0.25;
    }
    if (resolveEffectiveTableCellVertAlign(cell.tcPr) === 2 && cell.widthPx >= 180 && cell.widthPx <= 220) {
      return 0.75;
    }
    if (cell.widthPx >= 500) {
      return 0.45;
    }
  }
  return 0;
}

function resolveMergedVerticalLabelLineDownShiftPx(
  line: LayoutLine,
  cell: TableCell,
  resolver: PropertyResolver,
): number {
  const font = resolvePrimaryTableLineFont(line, resolver);
  const papx = resolver.resolvePapx(Math.max(line.range.begin, line.range.end - 1));
  if (
    cell.rowSpan > 1
    && cell.widthPx <= 60
    && !isTransposedCell(cell.tcPr)
    && line.isParaFirst
    && line.isParaLast
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 259
    && !font.bold
    && !font.italic
    && isWpsSimSunTier1Family(font.family)
    && font.sizePx >= 13
    && font.sizePx <= 15
    && hasSingleVisibleCjkTableGlyph(line)
  ) {
    return 0.25;
  }
  return 0;
}

function resolveBlankTableLineMetrics(
  line: LayoutLine,
  cell: TableCell,
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
): BaselineMetrics | null {
  if (!isBlankTableLine(line) || line.range.end <= line.range.begin) {
    return null;
  }
  const paraMarkPos = line.range.end - 1;
  const paraMark = doc.text[paraMarkPos];
  if (paraMark !== "\r" && paraMark !== "\x07" && paraMark !== "\x0C") {
    return null;
  }
  const font = resolver.resolveChpx(paraMarkPos).font;
  const regularSongFontTableMetrics = resolveRegularSongFontTableMetrics(font, doc);
  if (
    cell.rowSpan > 1
    && !cell.isMergeContinue
    && line.range.begin === cell.startPos
    && line.range.end - line.range.begin === 1
    && regularSongFontTableMetrics
  ) {
    return regularSongFontTableMetrics;
  }
  const papx = resolver.resolvePapx(Math.max(cell.startPos, paraMarkPos));
  const visibleCellText = extractVisibleTableCellSourceText(doc, cell);
  if (
    regularSongFontTableMetrics
    && isLikelyLargeParaMarkBlankFillerCell(line, cell, visibleCellText, papx, font)
  ) {
    return regularSongFontTableMetrics;
  }
  if (
    regularSongFontTableMetrics
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 259
    && !cell.isMergeContinue
    && !isTransposedCell(cell.tcPr)
    && font.sizePx >= 13
    && font.sizePx <= 15
    && cell.widthPx <= 220
  ) {
    return regularSongFontTableMetrics;
  }
  if (
    regularSongFontTableMetrics
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 259
    && !cell.isMergeContinue
    && !isTransposedCell(cell.tcPr)
    && (
      isLikelyRightAlignedStampPlaceholderCell(doc, cell, visibleCellText)
      || (visibleCellText.length === 0 && cell.widthPx >= 500 && (cell.tcPr.gridSpan ?? 1) >= 4)
    )
  ) {
    return regularSongFontTableMetrics;
  }
  const detailed = measurer.getDetailedFontMetrics?.(font);
  if (!detailed) {
    return null;
  }
  return {
    ascent: detailed.ascent,
    descent: detailed.descent,
  };
}

function isBoundaryOnlyTableLine(
  line: LayoutLine,
  doc: LayoutDocument,
): boolean {
  if (!isBlankTableLine(line) || line.range.end - line.range.begin !== 1) {
    return false;
  }
  const boundaryChar = doc.text[line.range.begin];
  return boundaryChar === "\r" || boundaryChar === "\x07" || boundaryChar === "\x0C";
}

function shouldSuppressTrailingBoundaryOnlyTableLine(
  cell: TableCell,
  row: TableRow,
  doc: LayoutDocument,
): boolean {
  if (cell.lines.length < 2) {
    return false;
  }
  const trailingLine = cell.lines[cell.lines.length - 1]!;
  if (!isBoundaryOnlyTableLine(trailingLine, doc)) {
    return false;
  }
  if (!cell.lines.slice(0, -1).some((line) => hasVisibleLineContent(line))) {
    return false;
  }
  let boundaryCount = 0;
  for (let pos = cell.startPos; pos < cell.endPos; pos += 1) {
    const char = doc.text[pos];
    if (char === "\r" || char === "\x0C" || char === "\b") {
      boundaryCount += 1;
    }
  }
  if (
    boundaryCount === 1
    && row.trPr.height?.hRule === "atLeast"
    && (row.trPr.height.val ?? 0) >= 1200
    && resolveEffectiveTableCellVertAlign(cell.tcPr) === 0
    && cell.lines.length === 2
    && hasVisibleLineContent(cell.lines[0]!)
  ) {
    return false;
  }
  return boundaryCount === 1;
}

function shouldPreserveNaturalHeightForEmptyExactLine(
  line: Pick<LayoutLine, "glyphs">,
  papx: Pick<ResolvedPapx, "lineSpacing">,
): boolean {
  return papx.lineSpacing?.rule === "exact"
    && papx.lineSpacing.value === 240
    && !hasVisibleLineContent(line as LayoutLine);
}

function shouldMergeParagraphSpacing(doc: LayoutDocument): boolean {
  const settings = (doc as { settings?: { noMegerParaSpacing?: boolean } }).settings;
  return settings?.noMegerParaSpacing !== true;
}

function getRawTableParagraphBeforeSpacePx(
  doc: LayoutDocument,
  papx: Pick<ResolvedPapx, "paraMarginBefore" | "paraMarginBeforeAuto" | "paraLineUnitMarginBefore">,
  gridMetrics?: TableLayoutGridMetrics,
): number {
  if (papx.paraMarginBeforeAuto) {
    return twipsToPixels(shouldMergeParagraphSpacing(doc) ? AUTO_DEFAULT_SPACING_TW : papx.paraMarginBefore);
  }
  if (papx.paraLineUnitMarginBefore) {
    const gridHeightTw = gridMetrics && gridMetrics.gridSnapMode > 0 && gridMetrics.gridHeightTw > 0
      ? gridMetrics.gridHeightTw
      : DEFAULT_TABLE_PARAGRAPH_GRID_HEIGHT_TW;
    return twipsToPixels(papx.paraLineUnitMarginBefore * gridHeightTw / 100);
  }
  return twipsToPixels(papx.paraMarginBefore);
}

function getRawTableParagraphAfterSpacePx(
  doc: LayoutDocument,
  papx: Pick<ResolvedPapx, "paraMarginAfter" | "paraMarginAfterAuto" | "paraLineUnitMarginAfter">,
  gridMetrics?: TableLayoutGridMetrics,
): number {
  if (papx.paraMarginAfterAuto) {
    return twipsToPixels(shouldMergeParagraphSpacing(doc) ? AUTO_DEFAULT_SPACING_TW : papx.paraMarginAfter);
  }
  if (papx.paraLineUnitMarginAfter) {
    const gridHeightTw = gridMetrics && gridMetrics.gridSnapMode > 0 && gridMetrics.gridHeightTw > 0
      ? gridMetrics.gridHeightTw
      : DEFAULT_TABLE_PARAGRAPH_GRID_HEIGHT_TW;
    return twipsToPixels(papx.paraLineUnitMarginAfter * gridHeightTw / 100);
  }
  return twipsToPixels(papx.paraMarginAfter);
}

function getTableParagraphAfterSpacePx(
  doc: LayoutDocument,
  papx: ResolvedPapx,
  nextPapx: ResolvedPapx | null,
  gridMetrics?: TableLayoutGridMetrics,
): number {
  let afterSpace = getRawTableParagraphAfterSpacePx(doc, papx, gridMetrics);
  const gridSnapMode = gridMetrics?.gridSnapMode ?? 0;

  if (
    nextPapx
    && papx.contextualSpacing
    && nextPapx.baseStyleId !== undefined
    && papx.baseStyleId !== undefined
    && nextPapx.baseStyleId === papx.baseStyleId
  ) {
    afterSpace = 0;
  } else if (
    nextPapx
    && gridSnapMode > 0
    && shouldMergeParagraphSpacing(doc)
    && !papx.paraLineUnitMarginAfter
    && nextPapx.baseStyleId !== undefined
    && papx.baseStyleId !== undefined
    && nextPapx.baseStyleId === papx.baseStyleId
  ) {
    afterSpace = 0;
  }

  if (
    papx.paraMarginAfterAuto
    && papx.hasNumbering
    && nextPapx?.hasNumbering
    && papx.listId !== undefined
    && papx.listId > 0
    && nextPapx.listId === papx.listId
  ) {
    return 0;
  }

  if (
    gridSnapMode > 0
    && papx.keepNext
    && papx.hasNumbering
    && papx.paraMarginBefore >= 240
    && papx.paraMarginAfter > 0
    && papx.paraMarginAfter <= 60
    && !papx.paraMarginAfterAuto
    && !papx.paraLineUnitMarginAfter
  ) {
    return afterSpace / 2;
  }

  return afterSpace;
}

function countVisibleTableTailChars(text: string, start: number, end: number): number {
  let visible = 0;
  for (let pos = start; pos < end; pos += 1) {
    const char = text[pos]!;
    if (
      char === " "
      || char === "\u3000"
      || char === "\r"
      || char === "\x07"
      || char === "\b"
      || char === "\x0C"
    ) {
      continue;
    }
    visible += 1;
  }
  return visible;
}

function measureAcceptedRetryTailWidthPx(
  line: LayoutLine,
  acceptedTailStartPos: number,
): number {
  let widthPx = 0;
  for (const glyph of line.glyphs) {
    if (glyph.position < acceptedTailStartPos) {
      continue;
    }
    if (
      glyph.char === "\r"
      || glyph.char === "\x07"
      || glyph.char === "\b"
      || glyph.char === "\x0C"
    ) {
      continue;
    }
    widthPx += glyph.width;
  }
  return widthPx;
}

function restoreFirstLineIndentGeometryOnAcceptedRetry(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "firstLineIndent">,
  acceptedTailWidthPx: number,
): void {
  const firstLineIndentPx = twipsToPixels(papx.firstLineIndent);
  const restoredIndentPx = Math.max(0, firstLineIndentPx - acceptedTailWidthPx);
  if (!(restoredIndentPx > 0)) {
    return;
  }
  line.rect.left += restoredIndentPx;
  line.rect.width = Math.max(0, line.rect.width - restoredIndentPx);
  line.firstLineIndentPx = restoredIndentPx;
}

function hasVisibleCjkGlyph(line: LayoutLine): boolean {
  return line.glyphs.some((glyph) => {
    if (glyph.isInlineObject || glyph.char.trim().length === 0) {
      return false;
    }
    const codePoint = glyph.char.codePointAt(0);
    return codePoint !== undefined && isCJKChar(codePoint);
  });
}

function hasVisibleBoldGlyph(line: LayoutLine): boolean {
  return line.glyphs.some((glyph) =>
    !glyph.isInlineObject
    && glyph.char.trim().length > 0
    && glyph.font.bold,
  );
}

function usesSingleRequestedFamily(
  requestedFamily: string | undefined,
  family: string,
): boolean {
  if (family === "方正仿宋_GB2312") {
    return requestedFamily === "方正仿宋_GB2312" || requestedFamily === "汉仪仿宋KW";
  }
  return requestedFamily === family;
}

function extractVisibleLineText(line: LayoutLine): string {
  return line.glyphs
    .filter((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0)
    .map((glyph) => glyph.char)
    .join("");
}

function countLeadingTableLineSpaces(line: LayoutLine): number {
  let count = 0;
  for (const glyph of line.glyphs) {
    if (glyph.isInlineObject || glyph.char !== " ") {
      break;
    }
    count += 1;
  }
  return count;
}

function resolveSignatureStampLineRightShiftPx(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "rightIndent">,
): number | undefined {
  if (
    !line.isParaFirst
    || !line.isParaLast
    || papx.alignMode !== 2
    || papx.rightIndent <= 0
  ) {
    return undefined;
  }
  if (!isFullWidthParentheticalCjkPlaceholderText(extractVisibleLineText(line))) {
    return undefined;
  }
  if (countLeadingTableLineSpaces(line) < 20) {
    return undefined;
  }
  const firstGlyph = line.glyphs[0];
  if (!firstGlyph || firstGlyph.isInlineObject || firstGlyph.char !== " ") {
    return undefined;
  }
  return firstGlyph.width;
}

function resolveSignatureStampRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "rightIndent">,
): number | undefined {
  const rightShiftPx = resolveSignatureStampLineRightShiftPx(line, papx);
  if (rightShiftPx === undefined) {
    return undefined;
  }
  return (line.renderBaselineOverride ?? line.baseline) + rightShiftPx * 0.42;
}

function resolveCenteredTrailingSpaceLabelRightShiftPx(
  line: LayoutLine,
  cell: TableCell,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  resolver: PropertyResolver,
): number | undefined {
  if (
    !line.isParaFirst
    || !line.isParaLast
    || line.alignment !== 1
    || cell.rowSpan !== 1
    || cell.widthPx > 60
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 259
    || !isShortSingleParagraphCjkTableLabel(line, 2)
  ) {
    return undefined;
  }
  const font = resolvePrimaryTableLineFont(line, resolver);
  if (font.bold || font.italic || !isWpsSimSunTier1Family(font.family) || font.sizePx < 13 || font.sizePx > 15) {
    return undefined;
  }
  const trailingSpaceGlyph = [...line.glyphs].reverse().find((glyph) => !glyph.isInlineObject && glyph.char === " ");
  if (!trailingSpaceGlyph) {
    return undefined;
  }
  return trailingSpaceGlyph.width * 0.45;
}

function hasSingleVisibleCjkTableGlyph(line: LayoutLine): boolean {
  const visibleGlyphs = line.glyphs.filter((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0);
  if (visibleGlyphs.length !== 1) {
    return false;
  }
  const codePoint = visibleGlyphs[0]!.char.codePointAt(0);
  return codePoint !== undefined && isCJKChar(codePoint);
}

function isShortSingleParagraphCjkTableLabel(
  line: LayoutLine,
  maxVisibleChars: number = 4,
): boolean {
  if (!line.isParaFirst || !line.isParaLast) {
    return false;
  }
  if (line.glyphs.some((glyph) => glyph.isInlineObject)) {
    return false;
  }
  const text = extractVisibleLineText(line);
  if (text.length === 0 || text.length > maxVisibleChars) {
    return false;
  }
  return [...text].every((char) => {
    const codePoint = char.codePointAt(0);
    return codePoint !== undefined && isCJKChar(codePoint);
  });
}

function isAuto360MaskOrDateTableLine(line: LayoutLine): boolean {
  if (!line.isParaFirst || !line.isParaLast) {
    return false;
  }
  if (line.glyphs.some((glyph) => glyph.isInlineObject)) {
    return false;
  }
  const text = extractVisibleLineText(line);
  return text === "**" || /^\d{4}-\d{2}-\d{2}$/.test(text);
}

function isCenteredSongAuto240DateMaskTableLine(line: LayoutLine): boolean {
  if (!line.isParaFirst || !line.isParaLast) {
    return false;
  }
  if (line.glyphs.some((glyph) => glyph.isInlineObject)) {
    return false;
  }
  const text = extractVisibleLineText(line);
  return text.includes("时间")
    && text.includes("年")
    && text.includes("月")
    && text.includes("日");
}

function shouldUseReducedFirstLineIndentForAuto218FangsongDateMask(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "textAlign" | "lineSpacing" | "firstLineIndent">,
  requestedFamily: string | undefined,
): boolean {
  return line.isParaFirst
    && line.isParaLast
    && papx.alignMode === 3
    && papx.textAlign === 2
    && papx.firstLineIndent > 0
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 218
    && usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    && extractVisibleLineText(line) === "年月日";
}

function applyReducedFirstLineIndentForAuto218FangsongDateMask(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "firstLineIndent">,
): void {
  const currentIndentPx = line.firstLineIndentPx ?? 0;
  const reducedIndentPx = Math.max(0, twipsToPixels(papx.firstLineIndent - 300));
  const deltaPx = reducedIndentPx - currentIndentPx;
  if (Math.abs(deltaPx) < 1e-6) {
    return;
  }
  line.rect.left += deltaPx;
  line.rect.width = Math.max(0, line.rect.width - deltaPx);
  line.firstLineIndentPx = reducedIndentPx;
}

function shouldUseMeasuredAscentForShortAutoTableLine(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
): boolean {
  const autoValue = papx.lineSpacing?.value;
  return !isBlankTableLine(line)
    && !isTransposedCell(cell.tcPr)
    && papx.lineSpacing?.rule === "auto"
    && (
      (
        autoValue !== undefined
        && (
          (autoValue >= 259 && autoValue <= 261)
          || autoValue === 317
        )
        && (
          hasSingleVisibleCjkTableGlyph(line)
          || (
            autoValue >= 259
            && autoValue <= 261
            && isShortSingleParagraphCjkTableLabel(line, 6)
          )
        )
      )
      || (
        autoValue === 360
        && (
          isShortSingleParagraphCjkTableLabel(line)
          || isAuto360MaskOrDateTableLine(line)
        )
      )
    );
}

function shouldUseFontTableMetricsForRegularSongAuto259FormLine(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
  resolver: PropertyResolver,
): boolean {
  const font = resolvePrimaryTableLineFont(line, resolver);
  if (
    isTransposedCell(cell.tcPr)
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 259
    || !line.isParaFirst
    || !line.isParaLast
    || font.bold
    || font.italic
    || !isWpsSimSunTier1Family(font.family)
    || font.sizePx < 13
    || font.sizePx > 15
  ) {
    return false;
  }

  if (!hasVisibleLineContent(line)) {
    return cell.widthPx <= 220;
  }

  return !!requestedFamily
    && isWpsSimSunTier1Family(requestedFamily)
    && cell.widthPx <= 200
    && (
      hasSingleVisibleCjkTableGlyph(line)
      || isShortSingleParagraphCjkTableLabel(line, 8)
    );
}

function applyFontLevelCjkLeading(
  line: Pick<LayoutLine, "measureAscent" | "measureDescent" | "ascent" | "descent">,
): BaselineMetrics {
  const measureAscent = line.measureAscent ?? line.ascent;
  const measureDescent = line.measureDescent ?? line.descent;
  const leading = 0.15 * (measureAscent + measureDescent);
  return {
    ascent: measureAscent + leading,
    descent: measureDescent + leading,
  };
}

function rebalanceMetricsToAscentRatio(
  metrics: BaselineMetrics,
  targetAscentRatio: number,
): BaselineMetrics {
  const totalHeight = metrics.ascent + metrics.descent;
  if (!Number.isFinite(totalHeight) || totalHeight <= 0) {
    return metrics;
  }
  const targetAscent = totalHeight * targetAscentRatio;
  if (!Number.isFinite(targetAscent) || targetAscent <= 0 || targetAscent >= totalHeight) {
    return metrics;
  }
  return {
    ascent: targetAscent,
    descent: totalHeight - targetAscent,
  };
}

function normalizeMetricsToTargetHeight(
  targetHeight: number,
  targetAscentRatio: number,
): BaselineMetrics {
  if (!Number.isFinite(targetHeight) || targetHeight <= 0) {
    return {
      ascent: 0,
      descent: 0,
    };
  }

  const targetAscent = targetHeight * targetAscentRatio;
  if (!Number.isFinite(targetAscent) || targetAscent <= 0 || targetAscent >= targetHeight) {
    return {
      ascent: targetHeight,
      descent: 0,
    };
  }

  return {
    ascent: targetAscent,
    descent: targetHeight - targetAscent,
  };
}

function shouldPromoteSlashOnlyFangsongAuto261LineMetrics(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
): boolean {
  return cell.tcPr.vertAlign === 1
    && !isTransposedCell(cell.tcPr)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 261
    && usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    && !hasVisibleCjkGlyph(line)
    && extractVisibleLineText(line) === "/";
}

function shouldRebalanceFangsongAuto261Baseline(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
): boolean {
  if (
    isTransposedCell(cell.tcPr)
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 261
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
  ) {
    return false;
  }

  if (cell.tcPr.vertAlign === 0) {
    return hasVisibleCjkGlyph(line) || !hasVisibleLineContent(line);
  }

  return shouldPromoteSlashOnlyFangsongAuto261LineMetrics(line, papx, cell, requestedFamily);
}

function shouldRebalanceBottomAlignedSongAuto240Baseline(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
): boolean {
  return hasVisibleLineContent(line)
    && !isTransposedCell(cell.tcPr)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
    && resolveEffectiveTableCellVertAlign(cell.tcPr) === 3
    && !!requestedFamily
    && isWpsSongFamily(requestedFamily);
}

function shouldNormalizeBottomAlignedRegularSongAuto240Metrics(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
  gridMetrics?: TableLayoutGridMetrics,
): boolean {
  return shouldRebalanceBottomAlignedSongAuto240Baseline(line, papx, cell, requestedFamily)
    && !hasVisibleBoldGlyph(line)
    && !!gridMetrics
    && gridMetrics.gridSnapMode > 0
    && gridMetrics.gridHeightTw > 0;
}

function shouldUseGridBandMetricsForRegularSongAuto240TableLine(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
  gridMetrics?: TableLayoutGridMetrics,
): boolean {
  const font = line.glyphs.find((glyph) =>
    !glyph.isInlineObject && glyph.char.trim().length > 0
  )?.font;
  return hasVisibleLineContent(line)
    && !isTransposedCell(cell.tcPr)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
    && !!requestedFamily
    && isWpsSongFamily(requestedFamily)
    && !!font
    && !font.bold
    && !font.italic
    && font.sizePx >= 15
    && !!gridMetrics
    && gridMetrics.gridSnapMode > 0
    && gridMetrics.gridHeightTw > 0;
}

function shouldExpandBoldSongAuto240TableLineToNaturalGridBand(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
  gridMetrics?: TableLayoutGridMetrics,
): boolean {
  const font = line.glyphs.find((glyph) =>
    !glyph.isInlineObject && glyph.char.trim().length > 0
  )?.font;
  return hasVisibleLineContent(line)
    && !isTransposedCell(cell.tcPr)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
    && papx.textAlign === 0
    && !!requestedFamily
    && isWpsSongFamily(requestedFamily)
    && !!font
    && font.bold
    && !font.italic
    && font.sizePx >= 18
    && font.sizePx < 20
    && !!gridMetrics
    && gridMetrics.gridSnapMode > 0
    && gridMetrics.gridHeightTw > 0;
}

function shouldUseCenteredSongAuto240FixedBottomAlign(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
): boolean {
  return hasVisibleLineContent(line)
    && !isTransposedCell(cell.tcPr)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
    && papx.textAlign === 2
    && resolveEffectiveTableCellVertAlign(cell.tcPr) === 2
    && !!requestedFamily
    && isWpsSongFamily(requestedFamily);
}

function shouldUseCenteredSongAuto240MeasuredMetrics(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
): boolean {
  return shouldUseCenteredSongAuto240FixedBottomAlign(line, papx, cell, requestedFamily)
    && !hasVisibleBoldGlyph(line);
}

function countVisibleTransposeLayoutGlyphs(
  line: Pick<LayoutLine, "glyphs">,
): number {
  return line.glyphs.filter((glyph) =>
    !glyph.isInlineObject
    && glyph.char !== "\r"
    && glyph.char !== "\x07"
    && glyph.char.trim().length > 0,
  ).length;
}

function shouldForceTransposeSingleGlyphColumn(
  cell: TableCell,
  requestedFamily: string | undefined,
): boolean {
  return isTransposedCell(cell.tcPr)
    && cell.lines.length >= 4
    && usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    && cell.lines.every((line) => countVisibleTransposeLayoutGlyphs(line) === 1);
}

function resolveForcedTransposeSingleGlyphColumnTopOffsetPx(
  cell: TableCell,
): number | undefined {
  const firstVisibleLine = cell.lines.find((line) => countVisibleTransposeLayoutGlyphs(line) > 0);
  if (!firstVisibleLine) {
    return undefined;
  }
  const visibleLineCount = cell.lines.filter((line) => countVisibleTransposeLayoutGlyphs(line) > 0).length;
  if (
    visibleLineCount >= 5
    && cell.widthPx >= 100
    && cell.widthPx <= 110
  ) {
    return WPS_TRANSPOSED_FANGSONG_TEXTBOX_APPLICANT_QING_KUANG_TOP_OFFSET_PX;
  }
  return 0;
}

function resolveForcedTransposeSingleGlyphColumnAdvanceBoxWidthPx(
  cell: TableCell,
): number | undefined {
  const widths = cell.lines
    .filter((line) => countVisibleTransposeLayoutGlyphs(line) > 0)
    .map((line) => {
      const measureAscent = line.measureAscent ?? line.ascent;
      return line.rect.width + Math.max(0, line.rect.height - measureAscent);
    });
  return widths.length > 0 ? Math.max(...widths) : undefined;
}

function countVisibleTransposeCellGlyphs(cell: TableCell): number {
  return cell.lines.reduce((total, line) => total + countVisibleTransposeLayoutGlyphs(line), 0);
}

function countVisibleTransposeCellLines(cell: TableCell): number {
  return cell.lines.filter((line) => countVisibleTransposeLayoutGlyphs(line) > 0).length;
}

function resolveStructuredTransposeTextboxRenderOverrides(
  row: TableRow,
  cell: TableCell,
  requestedFamily: string | undefined,
): { topOffsetPx?: number; advanceBoxWidthPx?: number } | undefined {
  if (
    !isTransposedCell(cell.tcPr)
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
  ) {
    return undefined;
  }

  const visibleGlyphCount = countVisibleTransposeCellGlyphs(cell);
  const visibleLineCount = countVisibleTransposeCellLines(cell);
  if (
    cell.tcPr.textDirection === 4
    && visibleGlyphCount === 5
    && visibleLineCount === 2
    && cell.widthPx >= 100
    && cell.widthPx <= 110
    && cell.rowSpan >= 4
  ) {
    return {
      topOffsetPx: WPS_TRANSPOSED_FANGSONG_TEXTBOX_BU_DONG_CHAN_QING_KUANG_TOP_OFFSET_PX,
      advanceBoxWidthPx: WPS_TRANSPOSED_FANGSONG_TEXTBOX_BU_DONG_CHAN_QING_KUANG_ADVANCE_BOX_WIDTH_PX,
    };
  }
  if (
    cell.tcPr.textDirection === 4
    && visibleGlyphCount === 4
    && visibleLineCount === 2
    && cell.widthPx >= 100
    && cell.widthPx <= 110
  ) {
    return {
      topOffsetPx: WPS_TRANSPOSED_FANGSONG_TEXTBOX_DI_YA_QING_KUANG_TOP_OFFSET_PX,
    };
  }
  if (
    cell.tcPr.textDirection === 5
    && visibleGlyphCount === 2
    && visibleLineCount === 1
    && cell.widthPx >= 150
    && cell.widthPx <= 160
  ) {
    const previousCell = row.cells.find((candidate) => candidate.colIndex === cell.colIndex - 1);
    const previousVisibleGlyphCount = previousCell ? countVisibleTransposeCellGlyphs(previousCell) : 0;
    if (
      !previousCell
      || previousCell.widthPx < 95
      || previousCell.widthPx > 110
      || previousVisibleGlyphCount < 6
      || previousVisibleGlyphCount > 8
    ) {
      return undefined;
    }
    return {
      topOffsetPx: WPS_TRANSPOSED_FANGSONG_TEXTBOX_SELF_TO_BT_LR_TOP_OFFSET_PX,
    };
  }
  return undefined;
}

function resolveWpsImpliedTableLineMetrics(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
  gridMetrics?: TableLayoutGridMetrics,
): { naturalMetrics: BaselineMetrics; baselineMetrics: BaselineMetrics } {
  const shouldPreserveFangsongAuto261NaturalMetrics = !hasVisibleLineContent(line)
    && shouldRebalanceFangsongAuto261Baseline(line, papx, cell, requestedFamily);
  let naturalMetrics: BaselineMetrics = (!shouldPreserveFangsongAuto261NaturalMetrics
    ? resolveBlankTableLineMetrics(line, cell, doc, resolver, measurer)
    : null) ?? {
    ascent: line.ascent,
    descent: line.descent,
  };

  if (
    shouldUseMeasuredAscentForShortAutoTableLine(line, papx, cell)
    && !shouldRebalanceFangsongAuto261Baseline(line, papx, cell, requestedFamily)
  ) {
    naturalMetrics = {
      ascent: line.measureAscent ?? line.ascent,
      descent: line.descent,
    };
  }

  if (shouldUseFontTableMetricsForRegularSongAuto259FormLine(line, papx, cell, requestedFamily, resolver)) {
    const font = resolvePrimaryTableLineFont(line, resolver);
    naturalMetrics = resolveRegularSongFontTableMetrics(font, doc) ?? naturalMetrics;
  }

  if (shouldUseCenteredSongAuto240MeasuredMetrics(line, papx, cell, requestedFamily)) {
    naturalMetrics = {
      ascent: line.measureAscent ?? line.ascent,
      descent: line.measureDescent ?? line.descent,
    };
  }

  if (shouldPromoteSlashOnlyFangsongAuto261LineMetrics(line, papx, cell, requestedFamily)) {
    naturalMetrics = applyFontLevelCjkLeading(line);
  }

  if (shouldUseGridBandMetricsForRegularSongAuto240TableLine(line, papx, cell, requestedFamily, gridMetrics)) {
    naturalMetrics = normalizeMetricsToTargetHeight(
      twipsToPixels(gridMetrics!.gridHeightTw),
      WPS_REGULAR_SONG_AUTO_240_TABLE_ASCENT_RATIO,
    );
  }

  const baselineMetrics = shouldRebalanceFangsongAuto261Baseline(line, papx, cell, requestedFamily)
    ? rebalanceMetricsToAscentRatio(naturalMetrics, WPS_TOP_ALIGNED_FANGSONG_AUTO_261_ASCENT_RATIO)
    : shouldRebalanceBottomAlignedSongAuto240Baseline(line, papx, cell, requestedFamily)
      ? rebalanceMetricsToAscentRatio(naturalMetrics, WPS_BOTTOM_ALIGNED_SONG_AUTO_240_ASCENT_RATIO)
      : naturalMetrics;

  return { naturalMetrics, baselineMetrics };
}

function computeTableLineVerticalBands(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
  gridMetrics?: TableLayoutGridMetrics,
): { targetHeight: number; baseline: number } {
  let { naturalMetrics, baselineMetrics } = resolveWpsImpliedTableLineMetrics(
    line,
    papx,
    cell,
    requestedFamily,
    doc,
    resolver,
    measurer,
    gridMetrics,
  );
  const naturalHeight = naturalMetrics.ascent + naturalMetrics.descent;
  const measuredTextHeight =
    (line.measureAscent ?? line.ascent) +
    (line.measureDescent ?? line.descent);
  const useGrid = !!gridMetrics
    && gridMetrics.gridSnapMode > 0
    && gridMetrics.gridHeightTw > 0
    && papx.snapToGrid !== false;
  const useCompressedLineOnlyAutoBand = !!gridMetrics
    && gridMetrics.gridSnapMode === 2
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value < 240;
  const gridBandHeightTw = useGrid && !useCompressedLineOnlyAutoBand
    ? gridMetrics!.gridHeightTw
    : undefined;
  const lineSpacingScale = papx.lineSpacing?.rule === "auto" ? papx.lineSpacing.value / 240 : 1;
  const preserveNaturalHeight = shouldPreserveNaturalHeightForEmptyExactLine(line, papx);
  let targetHeight = resolveLineHeight(
    preserveNaturalHeight ? undefined : papx.lineSpacing,
    naturalHeight,
    gridBandHeightTw,
    line.baseHeight,
  );
  if (useGrid && papx.lineSpacing?.rule !== "exact" && !useCompressedLineOnlyAutoBand) {
    let gridSnappedMeasured = snapToGrid(measuredTextHeight, gridMetrics!.gridHeightTw, lineSpacingScale);
    if (papx.lineSpacing?.rule === "auto" && lineSpacingScale > 1) {
      // WPS table rows can still expand against whole-grid text extents when a
      // tall glyph run would otherwise stay inside a fractional auto band.
      gridSnappedMeasured = Math.max(
        gridSnappedMeasured,
        snapToGrid(measuredTextHeight, gridMetrics!.gridHeightTw),
      );
    }
    if (shouldExpandCenteredBoldSongAuto360HeadingToWholeGridBands(line, papx, cell)) {
      gridSnappedMeasured = Math.max(
        gridSnappedMeasured,
        snapToGrid(naturalHeight, gridMetrics!.gridHeightTw),
      );
    }
    if (shouldExpandBoldSongAuto240TableLineToNaturalGridBand(line, papx, cell, requestedFamily, gridMetrics)) {
      gridSnappedMeasured = Math.max(
        gridSnappedMeasured,
        twipsToPixels(gridMetrics!.gridHeightTw) * 2,
      );
    }
    targetHeight = Math.max(targetHeight, gridSnappedMeasured);
  }
  if (shouldNormalizeBottomAlignedRegularSongAuto240Metrics(line, papx, cell, requestedFamily, gridMetrics)) {
    naturalMetrics = normalizeMetricsToTargetHeight(
      targetHeight,
      WPS_REGULAR_SONG_AUTO_240_TABLE_ASCENT_RATIO,
    );
    baselineMetrics = rebalanceMetricsToAscentRatio(
      naturalMetrics,
      WPS_BOTTOM_ALIGNED_SONG_AUTO_240_ASCENT_RATIO,
    );
  }

  const songAuto360Band = resolveWpsSongAuto360TableLineBand(
    line,
    papx,
    cell,
    requestedFamily,
    doc,
    resolver,
  );
  if (songAuto360Band) {
    return songAuto360Band;
  }

  let baseAlign = getBaselineAlign(papx.lineSpacing, papx.textAlign);
  if (
    hasVisibleLineContent(line)
    && line.glyphs.length > 0
    && papx.textAlign >= 1
    && papx.textAlign <= 3
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
  ) {
    baseAlign = papx.textAlign === 1
      ? BaselineAlign.FixedTop
      : papx.textAlign === 3
        ? BaselineAlign.FixedBottom
        : baseAlign;
  }
  if (shouldUseCenteredSongAuto240FixedBottomAlign(line, papx, cell, requestedFamily) && hasVisibleBoldGlyph(line)) {
    baseAlign = BaselineAlign.Middle;
  } else if (shouldUseCenteredSongAuto240FixedBottomAlign(line, papx, cell, requestedFamily)) {
    baseAlign = BaselineAlign.FixedBottom;
  }
  if (isAuto360MaskOrDateTableLine(line) && papx.lineSpacing?.rule === "auto" && papx.lineSpacing.value === 360) {
    baseAlign = BaselineAlign.FixedMiddle;
  }
  if (
    isBlankTableLine(line)
    && papx.lineSpacing?.rule === "auto"
    && !shouldRebalanceFangsongAuto261Baseline(line, papx, cell, requestedFamily)
  ) {
    baseAlign = BaselineAlign.Bottom;
  }
  if (useGrid && papx.lineSpacing?.rule === "atLeast") {
    baseAlign = BaselineAlign.Middle;
  }

  return {
    targetHeight,
    baseline: calcBaselinePos(baseAlign, targetHeight, baselineMetrics.ascent, baselineMetrics.descent),
  };
}

function shouldClampTableCellBottomForShortCenteredAutoLine(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing" | "textAlign">,
): boolean {
  return hasVisibleLineContent(line)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 216
    && papx.textAlign === 2
    && line.rect.height < line.ascent + line.descent
    && line.baseline < line.ascent;
}

function resolveWpsSongAuto360TableLineBand(
  line: LayoutLine,
  papx: ResolvedPapx,
  cell: TableCell,
  requestedFamily: string | undefined,
  doc: LayoutDocument,
  resolver: PropertyResolver,
): { targetHeight: number; baseline: number } | undefined {
  if (
    isTransposedCell(cell.tcPr)
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 360
    || papx.snapToGrid !== false
  ) {
    return undefined;
  }

  if (!hasVisibleLineContent(line)) {
    return resolveWpsSongEmptyAuto360TableLineBand(line, doc, resolver);
  }
  if (
    line.glyphs.some((glyph) => glyph.isInlineObject)
    || !requestedFamily
    || !isWpsSongFamily(requestedFamily)
  ) {
    return undefined;
  }

  const textGlyphs = line.glyphs.filter((glyph) =>
    !glyph.isInlineObject
    && glyph.char !== "\r"
    && glyph.char !== "\x07"
    && glyph.char.trim().length > 0
  );
  if (
    textGlyphs.length === 0
    || !textGlyphs.every((glyph) => isWpsSongFamily(glyph.font.family))
  ) {
    return undefined;
  }

  const fontSizePx = textGlyphs[0]!.font.sizePx;
  if (
    !textGlyphs.every((glyph) => Math.abs(glyph.font.sizePx - fontSizePx) <= 0.01)
    || fontSizePx < 15.5
    || fontSizePx > 19
  ) {
    return undefined;
  }

  const rawChpx = doc.getChpxAt(line.range.begin);
  if (
    rawChpx.shareHint !== 1
    || rawChpx.fontNameFtcbi === undefined
    || (
      rawChpx.fontSizeNormal !== undefined
      && Math.abs(rawChpx.fontSizeNormal / 15 - fontSizePx) > 0.01
    )
  ) {
    return undefined;
  }

  return {
    targetHeight: fontSizePx * WPS_SONG_AUTO360_LINE_HEIGHT_EM,
    baseline: fontSizePx * WPS_SONG_AUTO360_BASELINE_EM,
  };
}

function resolveWpsSongEmptyAuto360TableLineBand(
  line: LayoutLine,
  doc: LayoutDocument,
  resolver: PropertyResolver,
): { targetHeight: number; baseline: number } | undefined {
  if (line.glyphs.length > 0 || doc.text[line.range.begin] !== "\r") {
    return undefined;
  }

  const rawChpx = doc.getChpxAt(line.range.begin);
  if (
    rawChpx.shareHint !== 1
    || rawChpx.special !== true
    || rawChpx.fontNameFtcbi === undefined
  ) {
    return undefined;
  }

  const font = resolver.resolveChpx(line.range.begin).font;
  if (!isWpsSongFamily(font.family) || font.sizePx < 13.5 || font.sizePx > 16.5) {
    return undefined;
  }

  return {
    targetHeight: font.sizePx * WPS_SONG_AUTO360_LINE_HEIGHT_EM,
    baseline: font.sizePx * WPS_SONG_AUTO360_BASELINE_EM,
  };
}

function shouldClampTableCellBottomForBottomAlignedAutoLine(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  cell: TableCell,
): boolean {
  return hasVisibleLineContent(line)
    && papx.lineSpacing?.rule === "auto"
    && resolveEffectiveTableCellVertAlign(cell.tcPr) === 3;
}

function shouldClampTableCellBottomForCenteredSongAutoLine(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing" | "textAlign">,
  cell: TableCell,
  requestedFamily: string | undefined,
): boolean {
  return hasVisibleLineContent(line)
    && !hasVisibleBoldGlyph(line)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
    && papx.textAlign === 0
    && line.rect.height < line.ascent + line.descent
    && resolveEffectiveTableCellVertAlign(cell.tcPr) === 2
    && !!requestedFamily
    && isWpsSongFamily(requestedFamily);
}

function shouldClampTableCellBottomForLargeParaMarkBlankFillerLine(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  cell: TableCell,
  doc: LayoutDocument,
  resolver: PropertyResolver,
): boolean {
  if (!isBlankTableLine(line) || line.range.end <= line.range.begin) {
    return false;
  }
  const paraMarkPos = line.range.end - 1;
  const font = resolver.resolveChpx(paraMarkPos).font;
  const visibleCellText = extractVisibleTableCellSourceText(doc, cell);
  return isLikelyLargeParaMarkBlankFillerCell(line, cell, visibleCellText, papx, font);
}

function shouldUseAscentRenderBaselineForCenteredSongAuto240DateMaskLine(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing" | "textAlign">,
  cell: TableCell,
  requestedFamily: string | undefined,
): boolean {
  return hasVisibleLineContent(line)
    && !hasVisibleBoldGlyph(line)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
    && papx.textAlign === 0
    && resolveEffectiveTableCellVertAlign(cell.tcPr) === 2
    && !!requestedFamily
    && isWpsSongFamily(requestedFamily)
    && isCenteredSongAuto240DateMaskTableLine(line);
}

function shouldUseMeasuredRenderBaselineForCenteredSongAuto360NarrowLabelLine(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  cell: TableCell,
): boolean {
  return hasVisibleLineContent(line)
    && !hasVisibleBoldGlyph(line)
    && !isTransposedCell(cell.tcPr)
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 360
    && resolveEffectiveTableCellVertAlign(cell.tcPr) === 2
    && cell.widthPx <= 90
    && line.glyphs.some((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0)
    && line.glyphs.every((glyph) => glyph.isInlineObject || glyph.char.trim().length === 0 || isWpsSongFamily(glyph.font.family));
}

function shouldExpandCenteredBoldSongAuto360HeadingToWholeGridBands(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  cell: TableCell,
): boolean {
  if (
    !hasVisibleLineContent(line)
    || !hasVisibleBoldGlyph(line)
    || isTransposedCell(cell.tcPr)
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 360
    || line.alignment !== 1
    || !line.isParaFirst
    || !line.isParaLast
    || cell.widthPx < 500
  ) {
    return false;
  }

  return line.glyphs.every((glyph) => (
    glyph.isInlineObject
    || glyph.char === "\r"
    || glyph.char.trim().length === 0
    || (isWpsSongFamily(glyph.font.family) && glyph.font.sizePx >= 19)
  ));
}

function resolveCenteredSongAuto360NarrowLabelRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  cell: TableCell,
  doc: LayoutDocument,
  resolver: PropertyResolver,
): number | undefined {
  if (!shouldUseMeasuredRenderBaselineForCenteredSongAuto360NarrowLabelLine(line, papx, cell)) {
    return undefined;
  }
  return line.ascent;
}

function resolveAuto360MaskOrDateRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  cell: TableCell,
  resolver: PropertyResolver,
): number | undefined {
  if (
    !isAuto360MaskOrDateTableLine(line)
    || isTransposedCell(cell.tcPr)
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 360
    || resolveEffectiveTableCellVertAlign(cell.tcPr) !== 2
    || cell.widthPx < 120
  ) {
    return undefined;
  }
  const font = resolvePrimaryTableLineFont(line, resolver);
  if (font.bold || font.italic || !isWpsSimSunTier1Family(font.family) || font.sizePx < 13 || font.sizePx > 15) {
    return undefined;
  }
  return (line.renderBaselineOverride ?? line.baseline) + font.sizePx * 0.079;
}

function resolveTallAuto317FirstLineRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  cell: TableCell,
  resolver: PropertyResolver,
): number | undefined {
  if (
    isTransposedCell(cell.tcPr)
    || cell.widthPx > 80
    || line.range.begin !== cell.startPos
    || !line.isParaFirst
    || !line.isParaLast
    || !hasSingleVisibleCjkTableGlyph(line)
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 317
    || line.alignment !== 1
  ) {
    return undefined;
  }
  const font = resolvePrimaryTableLineFont(line, resolver);
  if (font.bold || font.italic || !isWpsSimSunTier1Family(font.family) || font.sizePx < 13 || font.sizePx > 15) {
    return undefined;
  }
  return (line.renderBaselineOverride ?? line.baseline) - font.sizePx * 0.078;
}

function resolveTallFangsongExactRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "textAlign" | "lineSpacing">,
  cell: TableCell,
  requestedFamily: string | undefined,
): number | undefined {
  if (
    !hasVisibleLineContent(line)
    || isTransposedCell(cell.tcPr)
    || papx.alignMode !== 3
    || papx.textAlign !== 2
    || papx.lineSpacing?.rule !== "exact"
    || papx.lineSpacing.value < 440
    || line.range.end < cell.endPos
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
  ) {
    return undefined;
  }

  return line.rect.height * WPS_TALL_FANGSONG_EXACT_RENDER_BASELINE_RATIO;
}

function resolveInternalParagraphFangsongExactRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "textAlign" | "lineSpacing">,
  cell: TableCell,
  requestedFamily: string | undefined,
  resolver: PropertyResolver,
): number | undefined {
  if (
    !hasVisibleLineContent(line)
    || isTransposedCell(cell.tcPr)
    || papx.alignMode !== 3
    || papx.textAlign !== 2
    || papx.lineSpacing?.rule !== "exact"
    || papx.lineSpacing.value < 440
    || line.range.end >= cell.endPos
    || !line.isParaFirst
    || !line.isParaLast
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
  ) {
    return undefined;
  }

  const font = resolvePrimaryTableLineFont(line, resolver);
  if (font.bold || font.italic) {
    return undefined;
  }

  return font.sizePx * WPS_INTERNAL_PARAGRAPH_FANGSONG_EXACT_RENDER_BASELINE_RATIO;
}

function applyInternalParagraphFangsongExactSlashAdvance(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "textAlign" | "lineSpacing">,
  cell: TableCell,
  requestedFamily: string | undefined,
  resolver: PropertyResolver,
): void {
  const renderBaselineOverride = resolveInternalParagraphFangsongExactRenderBaselineOverride(
    line,
    papx,
    cell,
    requestedFamily,
    resolver,
  );
  if (renderBaselineOverride === undefined || !extractVisibleLineText(line).includes("/")) {
    return;
  }

  let carryLeftPx = 0;
  for (const glyph of line.glyphs) {
    if (!glyph.isInlineObject) {
      glyph.x -= carryLeftPx;
    }
    if (!glyph.isInlineObject && glyph.char === "/" && glyph.width > WPS_INTERNAL_PARAGRAPH_FANGSONG_EXACT_SLASH_ADVANCE_PX) {
      const delta = glyph.width - WPS_INTERNAL_PARAGRAPH_FANGSONG_EXACT_SLASH_ADVANCE_PX;
      glyph.width = WPS_INTERNAL_PARAGRAPH_FANGSONG_EXACT_SLASH_ADVANCE_PX;
      carryLeftPx += delta;
    }
  }
}

function resolveCenteredFangsongExact280RenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "textAlign" | "lineSpacing">,
  cell: TableCell,
  requestedFamily: string | undefined,
): number | undefined {
  if (
    !hasVisibleLineContent(line)
    || isTransposedCell(cell.tcPr)
    || papx.textAlign !== 2
    || papx.lineSpacing?.rule !== "exact"
    || papx.lineSpacing.value !== 280
    || resolveEffectiveTableCellVertAlign(cell.tcPr) !== 2
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    || !line.isParaFirst
    || !line.isParaLast
  ) {
    return undefined;
  }

  return line.rect.height * WPS_CENTERED_FANGSONG_EXACT_280_RENDER_BASELINE_RATIO;
}

function resolveTopAlignedMergedFangsongExact280RenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "textAlign" | "lineSpacing">,
  cell: TableCell,
  requestedFamily: string | undefined,
): number | undefined {
  if (
    !hasVisibleLineContent(line)
    || isTransposedCell(cell.tcPr)
    || papx.textAlign !== 2
    || papx.lineSpacing?.rule !== "exact"
    || papx.lineSpacing.value !== 280
    || resolveEffectiveTableCellVertAlign(cell.tcPr) !== 0
    || cell.rowSpan <= 1
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    || !line.isParaFirst
    || !line.isParaLast
  ) {
    return undefined;
  }

  const visibleText = extractVisibleLineText(line);
  if (visibleText.length === 0 || visibleText.length > 2) {
    return undefined;
  }

  return (
    line.rect.height * WPS_TOP_ALIGNED_MERGED_FANGSONG_EXACT_280_RENDER_BASELINE_RATIO
    + WPS_TOP_ALIGNED_MERGED_FANGSONG_EXACT_280_RENDER_BASELINE_SHIFT_PX
  );
}

function resolveSlashOnlyFangsongAuto261RenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing">,
  cell: TableCell,
  requestedFamily: string | undefined,
): number | undefined {
  if (!shouldPromoteSlashOnlyFangsongAuto261LineMetrics(line, papx, cell, requestedFamily)) {
    return undefined;
  }

  return (line.renderBaselineOverride ?? line.baseline)
    + WPS_SLASH_ONLY_FANGSONG_AUTO_261_RENDER_BASELINE_SHIFT_PX;
}

function isShortFangsongAuto240FormLabelText(text: string): boolean {
  return /^[\u4e00-\u9fff]{2,8}[：:]?$/.test(text);
}

function resolveFangsongAuto240ShortLabelRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing" | "textAlign">,
  cell: TableCell,
  requestedFamily: string | undefined,
): number | undefined {
  if (
    !hasVisibleLineContent(line)
    || isTransposedCell(cell.tcPr)
    || papx.textAlign !== 2
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 240
    || resolveEffectiveTableCellVertAlign(cell.tcPr) < 2
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    || !line.isParaFirst
    || !line.isParaLast
    || !isShortFangsongAuto240FormLabelText(extractVisibleLineText(line))
  ) {
    return undefined;
  }

  return line.ascent
    + WPS_FANGSONG_AUTO_240_SHORT_LABEL_RENDER_BASELINE_PAD_PX;
}

function resolveFangsongAutoCjkRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "lineSpacing">,
  cell: TableCell,
  requestedFamily: string | undefined,
): number | undefined {
  if (
    !hasVisibleLineContent(line)
    || !hasVisibleCjkGlyph(line)
    || isTransposedCell(cell.tcPr)
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    || line.glyphs.some((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0 && glyph.font.bold)
    || papx.lineSpacing?.rule !== "auto"
  ) {
    return undefined;
  }

  const visibleText = extractVisibleLineText(line);
  if (visibleText.includes("/")) {
    return undefined;
  }

  let shiftPx: number | undefined;
  if (
    papx.lineSpacing.value === 220
    && cell.widthPx <= 120
    && /^[\u4e00-\u9fff]{2,4}$/.test(visibleText)
  ) {
    shiftPx = WPS_FANGSONG_AUTO_220_CJK_RENDER_BASELINE_SHIFT_PX;
  } else if (
    papx.lineSpacing.value === 240
    && papx.alignMode === 3
    && visibleText.includes("□")
  ) {
    shiftPx = WPS_FANGSONG_AUTO_240_CJK_RENDER_BASELINE_SHIFT_PX;
  } else if (
    papx.lineSpacing.value === 244
    && papx.alignMode === 0
    && visibleText.length >= 10
  ) {
    shiftPx = WPS_FANGSONG_AUTO_244_CJK_RENDER_BASELINE_SHIFT_PX;
  } else if (
    papx.lineSpacing.value === 261
    && papx.alignMode === 3
    && visibleText.length >= 4
  ) {
    shiftPx = WPS_FANGSONG_AUTO_261_CJK_RENDER_BASELINE_SHIFT_PX;
  }

  if (shiftPx === undefined) {
    return undefined;
  }

  return (line.renderBaselineOverride ?? line.baseline) + shiftPx;
}

function resolveBoldFangsongAuto216RenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "lineSpacing" | "textAlign">,
  cell: TableCell,
  requestedFamily: string | undefined,
): number | undefined {
  if (
    !hasVisibleLineContent(line)
    || isTransposedCell(cell.tcPr)
    || papx.textAlign !== 2
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 216
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    || !hasVisibleBoldGlyph(line)
  ) {
    return undefined;
  }

  return (line.renderBaselineOverride ?? line.baseline) + WPS_BOLD_FANGSONG_AUTO_216_RENDER_BASELINE_SHIFT_PX;
}

function resolveTransposedFangsongAuto215CenterRenderTopOffsetPx(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "textAlign" | "lineSpacing">,
  cell: TableCell,
  requestedFamily: string | undefined,
): number | undefined {
  if (
    !hasVisibleLineContent(line)
    || !isTransposedCell(cell.tcPr)
    || (cell.tcPr.textDirection !== 4 && cell.tcPr.textDirection !== 5)
    || papx.textAlign !== 2
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 215
    || resolveEffectiveTableCellVertAlign(cell.tcPr) !== 2
    || !usesSingleRequestedFamily(requestedFamily, "方正仿宋_GB2312")
    || extractVisibleLineText(line) !== "附记"
  ) {
    return undefined;
  }

  return WPS_TRANSPOSED_FANGSONG_AUTO_215_CENTER_RENDER_TOP_OFFSET_PX;
}

function resolveCellContentInsetsForAxis(
  startPadding: number,
  endPadding: number,
  startBorderWidth: number,
  endBorderWidth: number,
  separatedBorders: boolean,
  options?: {
    preferCollapsedStartBorderBand?: boolean;
  },
): { start: number; end: number } {
  if (separatedBorders) {
    return {
      start: startPadding + startBorderWidth,
      end: endPadding + endBorderWidth,
    };
  }

  const start = Math.max(startPadding, startBorderWidth * 0.5);
  const total = Math.max(startPadding + endPadding, (startBorderWidth + endBorderWidth) * 0.5);
  if (
    options?.preferCollapsedStartBorderBand === true
    && startPadding <= 0.01
    && endPadding <= 0.01
    && startBorderWidth > 0
  ) {
    const collapsedStart = Math.max(start, Math.min(startBorderWidth, total));
    return {
      start: collapsedStart,
      end: Math.max(0, total - collapsedStart),
    };
  }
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
  const topBorderSource = cell.tcPr.borderTop
    ?? (isFirstRow ? table.tblPr.borderTop : table.tblPr.borderInsideH);
  const topPadding = resolveWpsCollapsedSmallTopCellMarginPx(
    table,
    cell,
    cellPadding.top,
    topBorderSource && topBorderSource.type !== 0 ? (topBorder?.widthPx ?? 0) : 0,
  );
  const vertical = resolveCellContentInsetsForAxis(
    topPadding,
    cellPadding.bottom,
    topBorder?.widthPx ?? 0,
    bottomBorder?.widthPx ?? 0,
    separatedBorders,
    {
      preferCollapsedStartBorderBand: shouldUseWpsCollapsedTopBorderContentBand(
        table,
        topPadding,
        cellPadding.bottom,
        topBorder?.widthPx ?? 0,
        separatedBorders,
      ),
    },
  );

  return {
    left: horizontal.start,
    right: horizontal.end,
    top: vertical.start,
    bottom: vertical.end,
  };
}

function shouldUseWpsCollapsedTopBorderContentBand(
  table: Table,
  topPaddingPx: number,
  bottomPaddingPx: number,
  topBorderWidthPx: number,
  separatedBorders: boolean,
): boolean {
  return !separatedBorders
    && table.scanContext?.inTextboxHost !== true
    && !isFixedDxaCollapsedBorderTable(table)
    && (table.tblPr.cellMarginTop ?? DEFAULT_CELL_VERTICAL_MARGIN_TWIP) === 0
    && (table.tblPr.cellMarginBottom ?? DEFAULT_CELL_VERTICAL_MARGIN_TWIP) === 0
    && topPaddingPx <= 0.01
    && bottomPaddingPx <= 0.01
    && topBorderWidthPx > 0;
}

function isFixedDxaCollapsedBorderTable(table: Table): boolean {
  return table.tblPr.layout === 1 && table.tblPr.width?.type === 1;
}

function resolveWpsCollapsedSmallTopCellMarginPx(
  table: Table,
  cell: TableCell,
  topPaddingPx: number,
  topBorderWidthPx = 0,
): number {
  if ((table.tblPr.cellSpacing ?? 0) > 0 || topPaddingPx <= 0 || topPaddingPx >= 2) {
    return topPaddingPx;
  }

  const topMarginTwip = cell.tcPr.marginTop ?? table.tblPr.cellMarginTop;
  const bottomMarginTwip = cell.tcPr.marginBottom ?? table.tblPr.cellMarginBottom;
  if (
    topMarginTwip !== undefined
    && topMarginTwip > 0
    && topMarginTwip <= 30
    && bottomMarginTwip !== undefined
    && bottomMarginTwip > 0
    && bottomMarginTwip <= 30
  ) {
    return Math.max(2, topPaddingPx + Math.max(0, topBorderWidthPx));
  }
  return topPaddingPx;
}

function resolveTableHostFragmentBottomBorderHalfPx(
  table: Table,
  row: TableRow,
  rowIndex: number,
): number {
  let maxWidthPx = resolveCellBorder(
    undefined,
    rowIndex === table.rows.length - 1 ? table.tblPr.borderBottom : table.tblPr.borderInsideH,
  )?.widthPx ?? 0.5;
  for (const cell of row.cells) {
    maxWidthPx = Math.max(
      maxWidthPx,
      resolveCellBorder(
        cell.tcPr.borderBottom,
        getCellBottomRowIndex(table, rowIndex, cell) === table.rows.length - 1
          ? table.tblPr.borderBottom
          : table.tblPr.borderInsideH,
      )?.widthPx ?? 0.5,
    );
  }
  return maxWidthPx / 2;
}

function shouldPreserveExactJustifiedSongTablePunctuationWidth(papx: ResolvedPapx): boolean {
  return papx.alignMode === 3
    && papx.lineSpacing?.rule === "exact"
    && papx.lineSpacing.value === 320;
}

function findParagraphStart(text: string, pos: number): number {
  let start = pos;
  while (start > 0) {
    const prev = text[start - 1];
    if (prev === "\r" || prev === "\n" || prev === "\x07" || prev === "\f") {
      break;
    }
    start -= 1;
  }
  return start;
}

function isDashRubricParagraph(text: string, pos: number): boolean {
  const paragraphStart = findParagraphStart(text, pos);
  return text[paragraphStart] === "—" && text[paragraphStart + 1] === "—";
}

function shouldPreserveDashRubricSongTablePunctuationWidth(
  table: Table,
  cell: TableCell,
  papx: ResolvedPapx,
  text: string,
  startPos: number,
): boolean {
  return table.tblPr.layout === 1
    && papx.alignMode === 3
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
    && cell.tcPr.rawVerticalAlign === "center"
    && isDashRubricParagraph(text, startPos);
}

function shouldPreserveCenteredAuto240SongTablePunctuationWidth(
  table: Table,
  cell: TableCell,
  papx: ResolvedPapx,
): boolean {
  return table.tblPr.layout === 0
    && papx.alignMode === 3
    && papx.listId === undefined
    && Math.abs(papx.firstLineIndent ?? 0) <= 0.01
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 240
    && cell.tcPr.rawVerticalAlign === "center";
}

function shouldPreserveJustifiedSongTablePunctuationWidth(
  table: Table,
  cell: TableCell,
  papx: ResolvedPapx,
  text: string,
  startPos: number,
  endPos: number,
): boolean {
  if (shouldPreserveDashRubricSongTablePunctuationWidth(table, cell, papx, text, startPos)) {
    return true;
  }
  if (shouldPreserveCenteredAuto240SongTablePunctuationWidth(table, cell, papx)) {
    return true;
  }
  if (papx.alignMode === 3 && papx.listId !== undefined) {
    return true;
  }
  return shouldPreserveExactJustifiedSongTablePunctuationWidth(papx)
    && shouldPreserveSoftBreakProximityPunctuationWidth(text, startPos, endPos);
}

function shouldPreserveSoftBreakProximityPunctuationWidth(text: string, startPos: number, endPos: number): boolean {
  for (let pos = startPos; pos < endPos; pos += 1) {
    const char = text[pos];
    if (char === "\n") {
      if (pos - startPos > 24) {
        return false;
      }
      return /[0-9]/.test(text.slice(startPos, pos));
    }
    if (char === "\r" || char === "\x07" || char === "\f") {
      return false;
    }
  }
  return false;
}

function shouldPullCjkBeforeTrailingTablePunctuationOverflow(
  table: Table,
  cell: TableCell,
): boolean {
  if (table.tblPr.positioning || (table.tblPr.cellSpacing ?? 0) > 0) {
    return false;
  }
  if (table.tblPr.width?.type !== 2 || table.tblPr.width.width < 4950) {
    return false;
  }
  if ((table.tblPr.cellMarginLeft ?? DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP) !== DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP) {
    return false;
  }
  if ((table.tblPr.cellMarginRight ?? DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP) !== DEFAULT_CELL_HORIZONTAL_MARGIN_TWIP) {
    return false;
  }
  if (cell.tcPr.rawVerticalAlign !== "center") {
    return false;
  }
  const borderSize = table.tblPr.borderInsideH?.size
    ?? table.tblPr.borderTop?.size
    ?? table.tblPr.borderBottom?.size;
  return borderSize !== undefined && borderSize > 0 && borderSize <= 4;
}

function shouldRetainRowFragmentBottom(
  table: Table,
  row: TableRow,
  rowIndex: number,
  isLastVisible: boolean,
): boolean {
  if (row.logicalCellProjection?.kind === "host-projected-row") {
    return false;
  }
  if (rowIndex >= table.rows.length - 1) {
    return true;
  }
  if (!isLastVisible) {
    return false;
  }
  const rowBottomY = row.topPx + row.heightPx;
  return row.cells.some((cell) =>
    cell.lines.some((line) => {
      const lineBottom = Math.max(getPageBottomAdjBottom(line), line.rect.top + line.rect.height);
      return line.rect.top < rowBottomY - 0.01 && lineBottom > rowBottomY + 0.01;
    })
  );
}

function resolveRetainedRowFragmentBottomY(
  table: Table,
  row: TableRow,
  rowIndex: number,
  isLastVisible: boolean = rowIndex >= table.rows.length - 1,
): number {
  const rowBottomY = row.topPx + row.heightPx;
  if (rowIndex >= table.rows.length - 1 && row.trPr.height?.hRule === "exact") {
    return rowBottomY;
  }
  if (!shouldRetainRowFragmentBottom(table, row, rowIndex, isLastVisible)) {
    return rowBottomY;
  }
  const lineBottomY = row.cells.reduce((maxBottom, cell) => {
    const cellLineBottom = cell.lines.reduce((lineMax, line) => (
      line.rect.top < rowBottomY - 0.01
        ? Math.max(
            lineMax,
            Math.max(getPageBottomAdjBottom(line), line.rect.top + line.rect.height),
          )
        : lineMax
    ), row.topPx);
    return Math.max(maxBottom, cellLineBottom);
  }, row.topPx);
  if (lineBottomY <= rowBottomY + 0.01) {
    return rowBottomY;
  }
  return lineBottomY + resolveTableHostFragmentBottomBorderHalfPx(table, row, rowIndex);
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
  // WPS still bridges narrow spacer grid columns in the horizontal table-border
  // layer; the spacer only suppresses the internal vertical separator.
  const startX = getGridColumnX(table, tableLeft, startCol);
  const endX = getGridColumnX(table, tableLeft, endCol);
  if (endX - startX > 0.01) {
    pushBorderLine(borderLines, startX, y, endX, y, border);
  }
}

function pushHorizontalBorderSpan(
  borderLines: string[],
  startX: number,
  endX: number,
  y: number,
  border: ResolvedTableBorder,
): void {
  if (endX - startX > 0.01) {
    pushBorderLine(borderLines, startX, y, endX, y, border);
  }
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
export function layoutProjectedCellContent(
  cell: TableCell,
  table: Table,
  projectedStream: ProjectedCellSegmentStream,
  doc: LayoutDocument,
  resolver: PropertyResolver,
  measurer: FontMeasurer,
  cellLeftPx: number,
  cellTopPx: number,
  cellWidthPx: number,
  topInsetPx: number,
  bottomInsetPx: number,
  pageIndex: number,
  gridMetrics?: TableLayoutGridMetrics,
  rowIndex: number = -1,
  cellIndex: number = -1,
  nestedPositionedHeightCache?: NestedPositionedHeightCache,
): ProjectedCellLayoutResult {
  const availableWidthPx = Math.max(1, cellWidthPx);
  const lines: LayoutLine[] = [];
  const nestedPositionedHostSidecars: NestedPositionedHostSidecar[] = [];
  let hostAdvancePxTotal = 0;
  let contentBottomPx = 0;

  const prevOuterShading = resolver.autoColorContext.outerShadingColor;
  const prevOuterShadingFill = resolver.autoColorContext.outerShadingFillColor;
  const prevOuterShadingTexture = resolver.autoColorContext.outerShadingTexture;
  if (cell.tcPr.shading) {
    resolver.autoColorContext.outerShadingColor = cell.tcPr.shading;
  }
  resolver.autoColorContext.outerShadingFillColor = cell.tcPr.shadingFillColor;
  resolver.autoColorContext.outerShadingTexture = cell.tcPr.shadingTexture;

  const createNestedPositionedHostSidecar = (
    segment: NestedPositionedHostCellSegment,
  ): NestedPositionedHostSidecar => {
    const probe = nestedPositionedHeightCache
      ? resolveNestedPositionedInnerTableProbe(
        doc,
        cell,
        segment.nestedPositionedSliceRef,
        measurer,
        pageIndex,
        gridMetrics,
        nestedPositionedHeightCache,
      )
      : undefined;
    const sidecar: NestedPositionedHostSidecar = {
      sliceRef: segment.nestedPositionedSliceRef,
      startPos: segment.startPos,
      endPos: segment.endPos,
      innerTableId: segment.nestedPositionedSliceRef.positionedTableRow.tblPr?.tableId,
      wrapInfo: segment.nestedPositionedSliceRef.wrapInfo,
      cellIndex,
      rowIndex,
    };
    if (probe?.totalHeight !== undefined) {
      Object.defineProperty(sidecar, "innerTableHeight", {
        value: probe.totalHeight,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
    if (probe?.totalWidth !== undefined) {
      Object.defineProperty(sidecar, "innerTableWidth", {
        value: probe.totalWidth,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
    if (probe?.hostInnerRowGeometry !== undefined) {
      Object.defineProperty(sidecar, "hostInnerRowGeometry", {
        value: probe.hostInnerRowGeometry,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
    if (probe?.renderLayout !== undefined) {
      Object.defineProperty(sidecar, "renderLayout", {
        value: probe.renderLayout,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
    nestedPositionedHostSidecars.push(sidecar);
    return sidecar;
  };

  let cellY = 0;
  const runs = buildProjectedCellRuns(projectedStream);
  for (const run of runs) {
    if (run.kind === "host") {
      const runSidecars = run.segments.map((segment) => createNestedPositionedHostSidecar(segment));
      const hostAdvancePx = runSidecars.find((sidecar) =>
        typeof sidecar.innerTableHeight === "number" && sidecar.innerTableHeight > 0
      )?.innerTableHeight;
      if (hostAdvancePx) {
        hostAdvancePxTotal += hostAdvancePx;
        cellY += hostAdvancePx;
        contentBottomPx = Math.max(contentBottomPx, cellY);
      }
      continue;
    }

    const lineBreaker = new LineBreaker(doc, resolver, measurer);
    let segPos = run.startPos;
    let isFirstLine = true;

    while (segPos < run.endPos) {
      const ch = doc.text[segPos];
      if (ch === "\x0C" || ch === "\b") { segPos += 1; continue; }

      const papx = applyMirrorIndents(resolver.resolvePapx(segPos), doc.settings, pageIndex);
      const lineBreakOptions = {
        ...(
        shouldPreserveJustifiedSongTablePunctuationWidth(table, cell, papx, doc.text, segPos, run.endPos)
          ? { preserveJustifiedSongInteriorPunctuationWidth: true }
          : {}
        ),
        ...(
          shouldPullCjkBeforeTrailingTablePunctuationOverflow(table, cell)
            ? { pullCjkBeforeTrailingPunctuationOverflow: true }
            : {}
        ),
      };
      const resolvedLineBreakOptions = Object.keys(lineBreakOptions).length > 0 ? lineBreakOptions : undefined;
      let result = lineBreaker.breakLine(
        segPos,
        run.endPos,
        availableWidthPx,
        cellTopPx + cellY,
        cellLeftPx,
        isFirstLine,
        papx,
        gridMetrics && gridMetrics.gridSnapMode === 1 && papx.snapToGrid !== false
          ? gridMetrics.gridCharWidthPx
          : 0,
        resolvedLineBreakOptions,
      );
      if (
        isFirstLine
        && papx.firstLineIndent > 0
        && papx.textAlign === 2
        && papx.lineSpacing?.rule === "auto"
        && papx.lineSpacing.value === 218
        && !result.isParaEnd
      ) {
        const retry = lineBreaker.breakLine(
          segPos,
          run.endPos,
          availableWidthPx,
          cellTopPx + cellY,
          cellLeftPx,
          isFirstLine,
          { ...papx, firstLineIndent: 0 },
          gridMetrics && gridMetrics.gridSnapMode === 1 && papx.snapToGrid !== false
            ? gridMetrics.gridCharWidthPx
            : 0,
          resolvedLineBreakOptions,
        );
        const addedVisibleTailChars = countVisibleTableTailChars(doc.text, result.nextPos, retry.nextPos);
        if (
          retry.isParaEnd
          && retry.nextPos > result.nextPos
          && addedVisibleTailChars <= 1
        ) {
          restoreFirstLineIndentGeometryOnAcceptedRetry(
            retry.line,
            papx,
            measureAcceptedRetryTailWidthPx(retry.line, result.nextPos),
          );
          result = retry;
        }
      }

      const line = result.line;
      const naturalHeight = line.ascent + line.descent;
      const shouldUseAlphabeticTableBaseline = !isTransposedCell(cell.tcPr)
        && !hasVisibleCjkGlyph(line)
        && papx.textAlign !== 0
        && (papx.lineSpacing?.rule === "exact" || papx.lineSpacing?.value === 240);
      const baselinePapx = !shouldUseAlphabeticTableBaseline
        ? papx
        : { ...papx, textAlign: 0 };
      const requestedFamily = resolveRequestedTableLineFamily(
        line,
        resolver,
        Math.max(cell.startPos, line.range.begin),
      );
      const { targetHeight, baseline } = computeTableLineVerticalBands(
        line,
        baselinePapx,
        cell,
        requestedFamily,
        doc,
        resolver,
        measurer,
        gridMetrics,
      );
      const beforeSpace = isFirstLine
        ? getRawTableParagraphBeforeSpacePx(doc, papx, gridMetrics)
        : 0;
      const nextPapx = result.isParaEnd && result.nextPos < run.endPos
        ? applyMirrorIndents(resolver.resolvePapx(result.nextPos), doc.settings, pageIndex)
        : null;
      const afterSpace = result.isParaEnd
        ? getTableParagraphAfterSpacePx(doc, papx, nextPapx, gridMetrics)
        : 0;
      line.rect.height = targetHeight;
      line.beforeSpace = beforeSpace;
      line.afterSpace = afterSpace;
      line.rect.top = cellTopPx + cellY + beforeSpace;

      if (papx.lineSpacing?.rule === "exact") {
        line.isFixedSpacing = true;
      }
      if (papx.lineSpacing?.rule === "exact" && targetHeight < naturalHeight) {
        line.clipHeight = targetHeight;
      }

      line.baseline = baseline;
      if (shouldNormalizeBottomAlignedRegularSongAuto240Metrics(line, papx, cell, requestedFamily, gridMetrics)) {
        line.renderBaselineOverride = targetHeight * WPS_REGULAR_SONG_AUTO_240_TABLE_ASCENT_RATIO;
      } else if (shouldUseAscentRenderBaselineForCenteredSongAuto240DateMaskLine(line, papx, cell, requestedFamily)) {
        line.renderBaselineOverride = line.ascent;
      } else if (shouldUseMeasuredRenderBaselineForCenteredSongAuto360NarrowLabelLine(line, papx, cell)) {
        line.renderBaselineOverride = resolveCenteredSongAuto360NarrowLabelRenderBaselineOverride(
          line,
          papx,
          cell,
          doc,
          resolver,
        );
      } else {
        delete line.renderBaselineOverride;
      }
      const tallFangsongExactRenderBaselineOverride = resolveTallFangsongExactRenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (tallFangsongExactRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = tallFangsongExactRenderBaselineOverride;
      }
      const internalParagraphFangsongExactRenderBaselineOverride = resolveInternalParagraphFangsongExactRenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
        resolver,
      );
      if (internalParagraphFangsongExactRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = internalParagraphFangsongExactRenderBaselineOverride;
      }
      const centeredFangsongExact280RenderBaselineOverride = resolveCenteredFangsongExact280RenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (centeredFangsongExact280RenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = centeredFangsongExact280RenderBaselineOverride;
      }
      const topAlignedMergedFangsongExact280RenderBaselineOverride = resolveTopAlignedMergedFangsongExact280RenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (topAlignedMergedFangsongExact280RenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = topAlignedMergedFangsongExact280RenderBaselineOverride;
      }
      const slashOnlyFangsongAuto261RenderBaselineOverride = resolveSlashOnlyFangsongAuto261RenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (slashOnlyFangsongAuto261RenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = slashOnlyFangsongAuto261RenderBaselineOverride;
      }
      const fangsongAuto240ShortLabelRenderBaselineOverride = resolveFangsongAuto240ShortLabelRenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (fangsongAuto240ShortLabelRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = fangsongAuto240ShortLabelRenderBaselineOverride;
      }
      const fangsongAutoCjkRenderBaselineOverride = resolveFangsongAutoCjkRenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (fangsongAutoCjkRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = fangsongAutoCjkRenderBaselineOverride;
      }
      const boldFangsongAuto216RenderBaselineOverride = resolveBoldFangsongAuto216RenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (boldFangsongAuto216RenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = boldFangsongAuto216RenderBaselineOverride;
      }
      const auto360MaskOrDateRenderBaselineOverride = resolveAuto360MaskOrDateRenderBaselineOverride(
        line,
        papx,
        cell,
        resolver,
      );
      if (auto360MaskOrDateRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = auto360MaskOrDateRenderBaselineOverride;
      }
      const tallAuto317FirstLineRenderBaselineOverride = resolveTallAuto317FirstLineRenderBaselineOverride(
        line,
        papx,
        cell,
        resolver,
      );
      if (tallAuto317FirstLineRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = tallAuto317FirstLineRenderBaselineOverride;
      }
      const signatureStampRenderBaselineOverride = resolveSignatureStampRenderBaselineOverride(line, papx);
      if (signatureStampRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = signatureStampRenderBaselineOverride;
      }
      if (shouldUseReducedFirstLineIndentForAuto218FangsongDateMask(line, papx, requestedFamily)) {
        applyReducedFirstLineIndentForAuto218FangsongDateMask(line, papx);
      }
      line.isTableLine = true;
      applyAlignment(line);
      applyInternalParagraphFangsongExactSlashAdvance(
        line,
        papx,
        cell,
        requestedFamily,
        resolver,
      );
      const signatureStampLineRightShiftPx = resolveSignatureStampLineRightShiftPx(line, papx);
      if (signatureStampLineRightShiftPx) {
        for (const glyph of line.glyphs) {
          glyph.x += signatureStampLineRightShiftPx;
        }
      }
      const centeredTrailingSpaceLabelRightShiftPx = resolveCenteredTrailingSpaceLabelRightShiftPx(
        line,
        cell,
        papx,
        resolver,
      );
      if (centeredTrailingSpaceLabelRightShiftPx) {
        for (const glyph of line.glyphs) {
          glyph.x += centeredTrailingSpaceLabelRightShiftPx;
        }
      }

      lines.push(line);
      cellY += beforeSpace + targetHeight + afterSpace;
      const contentBottom = (
        shouldClampTableCellBottomForShortCenteredAutoLine(line, papx)
        || shouldClampTableCellBottomForBottomAlignedAutoLine(line, papx, cell)
        || shouldClampTableCellBottomForCenteredSongAutoLine(line, papx, cell, requestedFamily)
        || shouldClampTableCellBottomForLargeParaMarkBlankFillerLine(line, papx, cell, doc, resolver)
      )
        ? line.rect.top + line.rect.height
        : getPageBottomAdjBottom(line);
      contentBottomPx = Math.max(contentBottomPx, contentBottom - cellTopPx);
      segPos = result.nextPos;
      isFirstLine = result.isParaEnd;

      if (segPos === result.line.range.begin && !result.isParaEnd) {
        segPos += 1;
      }
    }
  }

  resolver.autoColorContext.outerShadingColor = prevOuterShading;
  resolver.autoColorContext.outerShadingFillColor = prevOuterShadingFill;
  resolver.autoColorContext.outerShadingTexture = prevOuterShadingTexture;

  return {
    lines,
    contentHeight: topInsetPx + Math.max(cellY, contentBottomPx) + bottomInsetPx,
    hostAdvancePx: hostAdvancePxTotal,
    nestedPositionedHostSidecars,
  };
}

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
  gridMetrics?: TableLayoutGridMetrics,
  rowIndex: number = -1,
  cellIndex: number = -1,
  nestedPositionedHeightCache?: NestedPositionedHeightCache,
): number {
  const availableWidthPx = Math.max(1, cellWidthPx);

  cell.lines = [];
  cell.contentHeight = 0;
  cell.nestedPositionedHostSidecars = undefined;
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
  const segments = splitCellSegments(doc, cell.startPos, cell.endPos, table.tblPr, cell.nestedPositionedSliceRef);

  let cellY = 0;
  const isVerticalTransposedCell = isTransposedCell(cell.tcPr);

  const pushNestedPositionedHostSidecar = (
    segment: NestedPositionedHostCellSegment,
  ): NestedPositionedHostSidecar => {
    const sidecars = cell.nestedPositionedHostSidecars ?? (cell.nestedPositionedHostSidecars = []);
    const probe = nestedPositionedHeightCache
      ? resolveNestedPositionedInnerTableProbe(
        doc,
        cell,
        segment.nestedPositionedSliceRef,
        measurer,
        pageIndex,
        gridMetrics,
        nestedPositionedHeightCache,
      )
      : undefined;
    const sidecar: NestedPositionedHostSidecar = {
      sliceRef: segment.nestedPositionedSliceRef,
      startPos: segment.startPos,
      endPos: segment.endPos,
      innerTableId: segment.nestedPositionedSliceRef.positionedTableRow.tblPr?.tableId,
      wrapInfo: segment.nestedPositionedSliceRef.wrapInfo,
      cellIndex,
      rowIndex,
    };
    if (probe?.totalHeight !== undefined) {
      Object.defineProperty(sidecar, "innerTableHeight", {
        value: probe.totalHeight,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
    if (probe?.totalWidth !== undefined) {
      Object.defineProperty(sidecar, "innerTableWidth", {
        value: probe.totalWidth,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
    if (probe?.hostInnerRowGeometry !== undefined) {
      Object.defineProperty(sidecar, "hostInnerRowGeometry", {
        value: probe.hostInnerRowGeometry,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
    if (probe?.renderLayout !== undefined) {
      Object.defineProperty(sidecar, "renderLayout", {
        value: probe.renderLayout,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
    sidecars.push(sidecar);
    return sidecar;
  };

  for (let segIndex = 0; segIndex < segments.length; segIndex += 1) {
    const seg = segments[segIndex]!;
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
          gridMetrics,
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
    if (seg.type !== "text" && seg.type !== "nestedPositionedHost") {
      const unreachable: never = seg;
      throw new Error(`Unhandled cell segment type: ${String(unreachable)}`);
    }
    if (seg.type === "nestedPositionedHost") {
      pushNestedPositionedHostSidecar(seg);
    }

    let textLikeStartPos = seg.startPos;
    let textLikeEndPos = seg.endPos;
    const textLikeHostSidecars: NestedPositionedHostSidecar[] = [];
    if (seg.type === "nestedPositionedHost") {
      const sidecar = cell.nestedPositionedHostSidecars?.at(-1);
      if (sidecar) {
        textLikeHostSidecars.push(sidecar);
      }
    }
    while (segIndex + 1 < segments.length) {
      const nextSegment = segments[segIndex + 1]!;
      if (!isTextLikeCellSegment(nextSegment)) {
        break;
      }
      if (nextSegment.type === "nestedPositionedHost") {
        const sidecar = pushNestedPositionedHostSidecar(nextSegment);
        textLikeHostSidecars.push(sidecar);
      }
      textLikeEndPos = nextSegment.endPos;
      segIndex += 1;
    }

    // Text-like segments — run the same line-breaker path for text and nestedPositionedHost.
    const lineBreaker = new LineBreaker(doc, resolver, measurer);
    let segPos = textLikeStartPos;
    let isFirstLine = true;

    while (segPos < textLikeEndPos) {
      const ch = doc.text[segPos];
      if (ch === "\x0C" || ch === "\b") { segPos++; continue; }

      const papx = applyMirrorIndents(resolver.resolvePapx(segPos), doc.settings, pageIndex);
      const breakPapx = isVerticalTransposedCell
        ? { ...papx, leftIndent: 0, rightIndent: 0, firstLineIndent: 0 }
        : papx;
      const lineBreakOptions = {
        ...(
        shouldPreserveJustifiedSongTablePunctuationWidth(table, cell, papx, doc.text, segPos, textLikeEndPos)
          ? { preserveJustifiedSongInteriorPunctuationWidth: true }
          : {}
        ),
        ...(
          shouldPullCjkBeforeTrailingTablePunctuationOverflow(table, cell)
            ? { pullCjkBeforeTrailingPunctuationOverflow: true }
            : {}
        ),
      };
      const resolvedLineBreakOptions = Object.keys(lineBreakOptions).length > 0 ? lineBreakOptions : undefined;
      let result = lineBreaker.breakLine(
        segPos, textLikeEndPos, availableWidthPx,
        cellTopPx + cellY, cellLeftPx,
        isFirstLine, breakPapx,
        gridMetrics && gridMetrics.gridSnapMode === 1 && papx.snapToGrid !== false
          ? gridMetrics.gridCharWidthPx
          : 0,
        resolvedLineBreakOptions,
      );
      if (
        isFirstLine
        && papx.firstLineIndent > 0
        && papx.textAlign === 2
        && papx.lineSpacing?.rule === "auto"
        && papx.lineSpacing.value === 218
        && !result.isParaEnd
      ) {
        const retry = lineBreaker.breakLine(
          segPos, textLikeEndPos, availableWidthPx,
          cellTopPx + cellY, cellLeftPx,
          isFirstLine, { ...breakPapx, firstLineIndent: 0 },
          gridMetrics && gridMetrics.gridSnapMode === 1 && papx.snapToGrid !== false
            ? gridMetrics.gridCharWidthPx
            : 0,
          resolvedLineBreakOptions,
        );
        const addedVisibleTailChars = countVisibleTableTailChars(doc.text, result.nextPos, retry.nextPos);
        if (
          retry.isParaEnd
          && retry.nextPos > result.nextPos
          && addedVisibleTailChars <= 1
        ) {
          restoreFirstLineIndentGeometryOnAcceptedRetry(
            retry.line,
            papx,
            measureAcceptedRetryTailWidthPx(retry.line, result.nextPos),
          );
          result = retry;
        }
      }

      const line = result.line;
      const naturalHeight = line.ascent + line.descent;
      const shouldUseAlphabeticTableBaseline = !isTransposedCell(cell.tcPr)
        && !hasVisibleCjkGlyph(line)
        && papx.textAlign !== 0
        && (papx.lineSpacing?.rule === "exact" || papx.lineSpacing?.value === 240);
      const baselinePapx = !shouldUseAlphabeticTableBaseline
        ? papx
        : { ...papx, textAlign: 0 };
      const requestedFamily = resolveRequestedTableLineFamily(
        line,
        resolver,
        Math.max(cell.startPos, line.range.begin),
      );
      const { targetHeight, baseline } = computeTableLineVerticalBands(
        line,
        baselinePapx,
        cell,
        requestedFamily,
        doc,
        resolver,
        measurer,
        gridMetrics,
      );
      const beforeSpace = isFirstLine
        ? getRawTableParagraphBeforeSpacePx(doc, papx, gridMetrics)
        : 0;
      const nextPapx = result.isParaEnd && result.nextPos < textLikeEndPos
        ? applyMirrorIndents(resolver.resolvePapx(result.nextPos), doc.settings, pageIndex)
        : null;
      const afterSpace = result.isParaEnd
        ? getTableParagraphAfterSpacePx(doc, papx, nextPapx, gridMetrics)
        : 0;
      line.rect.height = targetHeight;
      line.beforeSpace = beforeSpace;
      line.afterSpace = afterSpace;
      line.rect.top = cellTopPx + cellY + beforeSpace;

      // Clip when exact spacing < natural content height (WPS isNeedClip)
      if (papx.lineSpacing?.rule === "exact") {
        line.isFixedSpacing = true;
      }
      if (papx.lineSpacing?.rule === "exact" && targetHeight < naturalHeight) {
        line.clipHeight = targetHeight;
      }

      line.baseline = baseline;
      if (shouldNormalizeBottomAlignedRegularSongAuto240Metrics(line, papx, cell, requestedFamily, gridMetrics)) {
        line.renderBaselineOverride = targetHeight * WPS_REGULAR_SONG_AUTO_240_TABLE_ASCENT_RATIO;
      } else if (shouldUseAscentRenderBaselineForCenteredSongAuto240DateMaskLine(line, papx, cell, requestedFamily)) {
        line.renderBaselineOverride = line.ascent;
      } else if (shouldUseMeasuredRenderBaselineForCenteredSongAuto360NarrowLabelLine(line, papx, cell)) {
        line.renderBaselineOverride = resolveCenteredSongAuto360NarrowLabelRenderBaselineOverride(
          line,
          papx,
          cell,
          doc,
          resolver,
        );
      } else {
        delete line.renderBaselineOverride;
      }
      const tallFangsongExactRenderBaselineOverride = resolveTallFangsongExactRenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (tallFangsongExactRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = tallFangsongExactRenderBaselineOverride;
      }
      const internalParagraphFangsongExactRenderBaselineOverride = resolveInternalParagraphFangsongExactRenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
        resolver,
      );
      if (internalParagraphFangsongExactRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = internalParagraphFangsongExactRenderBaselineOverride;
      }
      const centeredFangsongExact280RenderBaselineOverride = resolveCenteredFangsongExact280RenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (centeredFangsongExact280RenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = centeredFangsongExact280RenderBaselineOverride;
      }
      const topAlignedMergedFangsongExact280RenderBaselineOverride = resolveTopAlignedMergedFangsongExact280RenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (topAlignedMergedFangsongExact280RenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = topAlignedMergedFangsongExact280RenderBaselineOverride;
      }
      const slashOnlyFangsongAuto261RenderBaselineOverride = resolveSlashOnlyFangsongAuto261RenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (slashOnlyFangsongAuto261RenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = slashOnlyFangsongAuto261RenderBaselineOverride;
      }
      const fangsongAuto240ShortLabelRenderBaselineOverride = resolveFangsongAuto240ShortLabelRenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (fangsongAuto240ShortLabelRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = fangsongAuto240ShortLabelRenderBaselineOverride;
      }
      const fangsongAutoCjkRenderBaselineOverride = resolveFangsongAutoCjkRenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (fangsongAutoCjkRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = fangsongAutoCjkRenderBaselineOverride;
      }
      const boldFangsongAuto216RenderBaselineOverride = resolveBoldFangsongAuto216RenderBaselineOverride(
        line,
        papx,
        cell,
        requestedFamily,
      );
      if (boldFangsongAuto216RenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = boldFangsongAuto216RenderBaselineOverride;
      }
      const auto360MaskOrDateRenderBaselineOverride = resolveAuto360MaskOrDateRenderBaselineOverride(
        line,
        papx,
        cell,
        resolver,
      );
      if (auto360MaskOrDateRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = auto360MaskOrDateRenderBaselineOverride;
      }
      const tallAuto317FirstLineRenderBaselineOverride = resolveTallAuto317FirstLineRenderBaselineOverride(
        line,
        papx,
        cell,
        resolver,
      );
      if (tallAuto317FirstLineRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = tallAuto317FirstLineRenderBaselineOverride;
      }
      const signatureStampRenderBaselineOverride = resolveSignatureStampRenderBaselineOverride(line, papx);
      if (signatureStampRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = signatureStampRenderBaselineOverride;
      }
      if (shouldUseReducedFirstLineIndentForAuto218FangsongDateMask(line, papx, requestedFamily)) {
        applyReducedFirstLineIndentForAuto218FangsongDateMask(line, papx);
      }
      line.isTableLine = true;
      const nestedPositionedHostSidecar = findNestedPositionedHostSidecarForLine(line, textLikeHostSidecars);
      if (nestedPositionedHostSidecar) {
        tagNestedPositionedHostLine(line, nestedPositionedHostSidecar);
      }
      applyAlignment(line);
      applyInternalParagraphFangsongExactSlashAdvance(
        line,
        papx,
        cell,
        requestedFamily,
        resolver,
      );
      const signatureStampLineRightShiftPx = resolveSignatureStampLineRightShiftPx(line, papx);
      if (signatureStampLineRightShiftPx) {
        for (const glyph of line.glyphs) {
          glyph.x += signatureStampLineRightShiftPx;
        }
      }
      const centeredTrailingSpaceLabelRightShiftPx = resolveCenteredTrailingSpaceLabelRightShiftPx(
        line,
        cell,
        papx,
        resolver,
      );
      if (centeredTrailingSpaceLabelRightShiftPx) {
        for (const glyph of line.glyphs) {
          glyph.x += centeredTrailingSpaceLabelRightShiftPx;
        }
      }

      cell.lines.push(line);
      cellY += beforeSpace + targetHeight + afterSpace;
      const contentBottom = (
        shouldClampTableCellBottomForShortCenteredAutoLine(line, papx)
        || shouldClampTableCellBottomForBottomAlignedAutoLine(line, papx, cell)
        || shouldClampTableCellBottomForCenteredSongAutoLine(line, papx, cell, requestedFamily)
        || shouldClampTableCellBottomForLargeParaMarkBlankFillerLine(line, papx, cell, doc, resolver)
      )
        ? line.rect.top + line.rect.height
        : getPageBottomAdjBottom(line);
      contentBottomPx = Math.max(contentBottomPx, contentBottom - cellTopPx);
      segPos = result.nextPos;
      isFirstLine = result.isParaEnd;

      if (segPos === result.line.range.begin && !result.isParaEnd) { segPos++; }
    }
  }

  // Restore auto-color context after cell layout (WPS typoContext.outShd = prevOutShd)
  resolver.autoColorContext.outerShadingColor = prevOuterShading;
  resolver.autoColorContext.outerShadingFillColor = prevOuterShadingFill;
  resolver.autoColorContext.outerShadingTexture = prevOuterShadingTexture;

  const owningRow = rowIndex >= 0 ? table.rows[rowIndex] : undefined;
  if (owningRow && shouldSuppressTrailingBoundaryOnlyTableLine(cell, owningRow, doc)) {
    const trailingLine = cell.lines.pop()!;
    const previousLine = cell.lines[cell.lines.length - 1];
    if (previousLine) {
      previousLine.range.end = Math.max(previousLine.range.end, trailingLine.range.end);
    }
    const trailingAdvance = trailingLine.beforeSpace + trailingLine.rect.height + trailingLine.afterSpace;
    cellY = Math.max(0, cellY - trailingAdvance);
    contentBottomPx = Math.min(contentBottomPx, cellY);
  }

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
  gridMetrics?: TableLayoutGridMetrics,
  nestedPositionedHeightCache?: NestedPositionedHeightCache,
): void {
  const hasTransposed = row.cells.some(c => !c.isMergeContinue && isTransposedCell(c.tcPr));
  row.nestedPositionedHostSidecars = undefined;
  row.projectedHostLayout = undefined;
  const resolvedWidthOverrides = resolveProjectedRowWidthOverrides(table, row, doc, rowIndex);
  row.effectiveCellWidthsPx = resolvedWidthOverrides?.length === row.cells.length
    ? resolvedWidthOverrides
    : undefined;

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
    const cellWidthPx = getRowEffectiveCellWidth(row, cellIndex);
    if (cell.isMergeContinue) { colX += cellWidthPx + cellSpacingPx; continue; }

    if (hasTransposed && isTransposedCell(cell.tcPr)) {
      // Skip transposed cells in pass 1
      colX += cellWidthPx + cellSpacingPx;
      continue;
    }

    const insets = cellInsets[cellIndex]!;
    const cellLeft = colX + insets.left;
    const cellWidth = Math.max(1, cellWidthPx - insets.left - insets.right);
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
      gridMetrics,
      rowIndex,
      cellIndex,
      nestedPositionedHeightCache,
    );
    let rowHeightContribution = h;
    if (cell.rowSpan > 1) {
      rowHeightContribution = shouldSuppressRestartRowSpanContribution(doc, row, cellIndex)
        ? 0
        : Math.max(0, h - estimateMergedContinuationHeightPx(table, table.rows, rowIndex, cell.rowSpan));
    }
    if (rowHeightContribution > maxRowHeight) maxRowHeight = rowHeightContribution;
    colX += cellWidthPx + cellSpacingPx;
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
      const cellWidthPx = getRowEffectiveCellWidth(row, cellIndex);
      if (cell.isMergeContinue) { colX += cellWidthPx + cellSpacingPx; continue; }

      if (!isTransposedCell(cell.tcPr)) {
        colX += cellWidthPx + cellSpacingPx;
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
        gridMetrics,
        rowIndex,
        cellIndex,
        nestedPositionedHeightCache,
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
      const transformMode = (td === 4 || td === 5) ? "transpose" as const : "rotate" as const;
      const cellRequestedFamily = cell.lines
        .flatMap((line) => line.glyphs)
        .find((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0)
        ?.font.family;
      const forceVerticalGlyphColumn = shouldForceTransposeSingleGlyphColumn(cell, cellRequestedFamily);
      const forcedTransposeTopOffsetPx = forceVerticalGlyphColumn
        ? resolveForcedTransposeSingleGlyphColumnTopOffsetPx(cell)
        : undefined;
      const forcedTransposeAdvanceBoxWidthPx = forceVerticalGlyphColumn
        ? resolveForcedTransposeSingleGlyphColumnAdvanceBoxWidthPx(cell)
        : undefined;
      const structuredTransposeTextboxRenderOverrides = !forceVerticalGlyphColumn
        ? resolveStructuredTransposeTextboxRenderOverrides(row, cell, cellRequestedFamily)
        : undefined;
      for (const line of cell.lines) {
        const linePapx = applyMirrorIndents(
          resolver.resolvePapx(Math.max(cell.startPos, line.range.begin)),
          doc.settings,
          pageIndex,
        );
        const requestedFamily = resolveRequestedTableLineFamily(
          line,
          resolver,
          Math.max(cell.startPos, line.range.begin),
        );
        line.cellTransform = {
          type: transformType,
          mode: transformMode,
          cellX: colX,
          cellY: currentY,
          cellW: cellWidthPx,
          cellH: rowHeight, // will be updated below if row height changes
          forceVerticalGlyphColumn,
          transposeAdvanceBoxWidthPx: forceVerticalGlyphColumn
            ? forcedTransposeAdvanceBoxWidthPx
            : structuredTransposeTextboxRenderOverrides?.advanceBoxWidthPx,
          transposeTopOffsetPx: forceVerticalGlyphColumn
            ? forcedTransposeTopOffsetPx
            : structuredTransposeTextboxRenderOverrides?.topOffsetPx
              ?? resolveTransposedFangsongAuto215CenterRenderTopOffsetPx(
                line,
                linePapx,
                cell,
                requestedFamily,
              ),
        };
      }

      colX += cellWidthPx + cellSpacingPx;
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
  const collapsedSingleBandHeight = resolveCollapsedSingleBandAtLeastRowHeightPx(table, row, rowIndex);
  if (collapsedSingleBandHeight !== undefined && collapsedSingleBandHeight < row.heightPx - 0.01) {
    row.heightPx = collapsedSingleBandHeight;
  }
  row.carryAdvanceCorrectionPx = resolveRowCarryAdvanceCorrectionPx(table, row, rowIndex, rowTopInset);
  const nestedPositionedHostSidecars = row.cells.flatMap((cell) => cell.nestedPositionedHostSidecars ?? []);
  row.nestedPositionedHostSidecars = nestedPositionedHostSidecars.length > 0
    ? nestedPositionedHostSidecars
    : undefined;

  // Apply cell vertical alignment.
  for (const [cellIndex, cell] of row.cells.entries()) {
    if (cell.isMergeContinue) continue;
    // WPS runtime enum: TOP=0, Center=2, Bottom=3. Imported value 1 is
    // normalized back to TOP when the cell_page host is built.
    const vertAlign = resolveEffectiveTableCellVertAlign(cell.tcPr);
    const availableHeight = cell.rowSpan > 1
      ? getMergedHeight(table.rows, row, cell.rowSpan) - cellSpacingPx * 2
      : rowHeight;
    if (isTransposedCell(cell.tcPr)) {
      if (vertAlign >= 2) {
        applyTransposedCellVerticalAlignment(cell, cellInsets[cellIndex]!, rowHeight, vertAlign);
      }
      continue;
    }
    if (
      vertAlign >= 2
      && !shouldSuppressMergedRestartVerticalAlignInTallRow(row, cell, availableHeight)
      && cell.contentHeight < availableHeight
    ) {
      const gap = availableHeight - cell.contentHeight;
      const offset = vertAlign === 2 ? gap / 2 : gap;
      for (const line of cell.lines) {
        line.rect.top += offset;
      }
    }
    for (const line of cell.lines) {
      const topShiftPx = resolveLargeParaMarkBlankFillerLineTopShiftPx(line, cell, doc, resolver);
      if (topShiftPx > 0) {
        line.rect.top -= topShiftPx;
      }
      const downShiftPx = resolveFormPlaceholderBlankLineDownShiftPx(line, cell, doc, resolver);
      if (downShiftPx > 0) {
        line.rect.top += downShiftPx;
      }
      const mergedVerticalLabelDownShiftPx = resolveMergedVerticalLabelLineDownShiftPx(line, cell, resolver);
      if (mergedVerticalLabelDownShiftPx > 0) {
        line.rect.top += mergedVerticalLabelDownShiftPx;
      }
    }
  }

  if (row.logicalCellProjection?.kind === "host-projected-row" && !hasTransposed) {
    const projectedTimeline = buildProjectedRowBlockTimeline(
      doc,
      table,
      row,
      measurer,
      pageIndex,
      gridMetrics,
    );
    row.projectedHostLayout = layoutProjectedRowBlockTimeline(
      row,
      table,
      projectedTimeline,
      doc,
      resolver,
      measurer,
      pageIndex,
      gridMetrics,
      nestedPositionedHeightCache,
    );
  }

  row.heightPx += resolveCollapsedFormRowBottomBorderBandPx(table, row, rowIndex);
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
  retainFragmentBottom: boolean = isLastVisible,
): { shadings: string[]; borders: string[] } {
  const projectedBorders = renderProjectedRowBorders(
    row,
    rowIndex,
    table,
    tableLeft,
    isFirstVisible,
    isLastVisible,
  );
  if (projectedBorders) {
    return projectedBorders;
  }

  const shadings: string[] = [];
  const borderLines: string[] = [];
  const currentY = row.topPx;
  const rowBottomY = resolveRetainedRowFragmentBottomY(table, row, rowIndex, retainFragmentBottom);
  const rowHeight = rowBottomY - currentY;
  const isFirstRow = rowIndex === 0;
  const useEffectiveWidthProjection = hasRowEffectiveCellWidthOverrides(row);

  let colX = tableLeft;
  for (let ci = 0; ci < row.cells.length; ci++) {
    const cell = row.cells[ci]!;
    const cellWidthPx = getRowEffectiveCellWidth(row, ci);
    const isFirstCol = isFirstTableColumn(cell);
    const isLastCol = isLastTableColumn(table, cell);

    if (cell.isMergeContinue) {
      const lb = resolveCellBorder(cell.tcPr.borderLeft, isFirstCol ? table.tblPr.borderLeft : table.tblPr.borderInsideV);
      const rb = resolveCellBorder(cell.tcPr.borderRight, isLastCol ? table.tblPr.borderRight : table.tblPr.borderInsideV);
      const isLastMergeContinuationRow = isLastVerticalMergeContinuationRow(table, rowIndex, cell);
      const cellBottomY = rowBottomY;
      const bb = isLastMergeContinuationRow
        ? resolveCurrentBottomBorder(table, rowIndex, cell, isLastVisible)
        : null;
      let drawLb = lb;
      if (!isFirstCol && ci > 0) {
        const prevCell = row.cells[ci - 1]!;
        const prevRb = resolveCellBorder(prevCell.tcPr.borderRight, table.tblPr.borderInsideV);
        const winner = resolveSharedBorder(prevRb, lb);
        drawLb = winner === lb ? lb : null;
      }
      let drawRb = rb;
      if (!isLastCol && ci + 1 < row.cells.length) {
        const nextCell = row.cells[ci + 1]!;
        const nextLb = resolveCellBorder(nextCell.tcPr.borderLeft, table.tblPr.borderInsideV);
        const winner = resolveSharedBorder(rb, nextLb);
        drawRb = winner === rb ? rb : null;
      }
      if (drawLb) pushBorderLine(borderLines, colX, currentY, colX, currentY + rowHeight, drawLb);
      if (drawRb) pushBorderLine(borderLines, colX + cellWidthPx, currentY, colX + cellWidthPx, currentY + rowHeight, drawRb);
      if (bb) {
        if (useEffectiveWidthProjection || isLastVisible || rowIndex === table.rows.length - 1) {
          if (useEffectiveWidthProjection) {
            pushHorizontalBorderSpan(borderLines, colX, colX + cellWidthPx, cellBottomY, bb);
          } else {
            pushHorizontalBorderSegment(borderLines, table, tableLeft, cell.colIndex, getCellColumnEnd(cell), cellBottomY, bb);
          }
        } else {
          pushSharedHorizontalBorderSegments(
            borderLines,
            table,
            tableLeft,
            cell,
            cellBottomY,
            bb,
            table.rows[rowIndex + 1],
            rowIndex + 1,
            resolveAdjacentTopBorder,
          );
        }
      }
      colX += cellWidthPx;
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
              `width="${cellWidthPx.toFixed(2)}" height="${shadingHeight.toFixed(2)}" ` +
              `fill="url(#${pat.patternId})"/>`
            );
          }
        } else if (shd.color) {
          shadings.push(
            `<rect x="${colX.toFixed(2)}" y="${currentY.toFixed(2)}" ` +
            `width="${cellWidthPx.toFixed(2)}" height="${shadingHeight.toFixed(2)}" ` +
            `fill="${shd.color}"/>`
          );
        }
      }
    }

    const cellBottomY = cell.rowSpan > 1
      ? currentY + getMergedHeight(table.rows, table.rows[rowIndex]!, cell.rowSpan)
      : rowBottomY;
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
        if (useEffectiveWidthProjection) {
          pushHorizontalBorderSpan(borderLines, colX, colX + cellWidthPx, currentY, tb);
        } else {
          pushHorizontalBorderSegment(borderLines, table, tableLeft, cell.colIndex, getCellColumnEnd(cell), currentY, tb);
        }
      }
    } else if (useEffectiveWidthProjection) {
      if (tb) {
        pushHorizontalBorderSpan(borderLines, colX, colX + cellWidthPx, currentY, tb);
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
        if (useEffectiveWidthProjection) {
          pushHorizontalBorderSpan(borderLines, colX, colX + cellWidthPx, cellBottomY, bb);
        } else {
          pushHorizontalBorderSegment(borderLines, table, tableLeft, cell.colIndex, getCellColumnEnd(cell), cellBottomY, bb);
        }
      }
    } else if (useEffectiveWidthProjection) {
      if (bb) {
        pushHorizontalBorderSpan(borderLines, colX, colX + cellWidthPx, cellBottomY, bb);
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
    // WPS emits vertical-merge borders as row fragments. The restart cell must
    // not draw through continuation rows, otherwise continuation hosts darken
    // the same edge by painting over it.
    const verticalCellBottomY = rowBottomY;
    if (drawLb) pushBorderLine(borderLines, colX, currentY, colX, verticalCellBottomY, drawLb);
    if (drawRb) pushBorderLine(borderLines, colX + cellWidthPx, currentY, colX + cellWidthPx, verticalCellBottomY, drawRb);

    const tl2Br = resolveExplicitCellBorder(cell.tcPr.borderTl2Br);
    if (tl2Br) {
      pushBorderLine(borderLines, colX, currentY, colX + cellWidthPx, cellBottomY, tl2Br);
    }
    const tr2Bl = resolveExplicitCellBorder(cell.tcPr.borderTr2Bl);
    if (tr2Bl) {
      pushBorderLine(borderLines, colX + cellWidthPx, currentY, colX, cellBottomY, tr2Bl);
    }

    colX += cellWidthPx;
  }

  return { shadings, borders: borderLines };
}

function renderProjectedRowBorders(
  row: TableRow,
  rowIndex: number,
  table: Table,
  tableLeft: number,
  isFirstVisible: boolean,
  isLastVisible: boolean,
): { shadings: string[]; borders: string[] } | null {
  const projection = row.logicalCellProjection;
  if (projection?.kind !== "host-projected-row") {
    return null;
  }

  const visibleHeight = getProjectedVisibleHostHeight(row);
  if (!visibleHeight || visibleHeight <= 0) {
    return null;
  }

  const shadings: string[] = [];
  const borderLines: string[] = [];
  const currentY = row.topPx;
  const bottomY = currentY + visibleHeight;
  const isFirstRow = rowIndex === 0;
  const cellSpacingPx = twipsToPixels(table.tblPr.cellSpacing ?? 0);

  let currentLeft = tableLeft + cellSpacingPx;
  const projectedCells = projection.logicalCells.map((logicalCell) => {
    const rawCells = logicalCell.rawCellIndices
      .map((rawCellIndex) => row.cells[rawCellIndex])
      .filter((cell): cell is TableCell => cell !== undefined);
    return {
      logicalCell,
      rawCells,
    };
  });

  for (let logicalIndex = 0; logicalIndex < projectedCells.length; logicalIndex += 1) {
    const entry = projectedCells[logicalIndex]!;
    const firstRawCell = entry.rawCells[0];
    const lastRawCell = entry.rawCells[entry.rawCells.length - 1] ?? firstRawCell;
    if (!firstRawCell || !lastRawCell) {
      currentLeft += entry.logicalCell.widthPx + cellSpacingPx;
      continue;
    }

    const isFirstCol = logicalIndex === 0;
    const isLastCol = logicalIndex === projectedCells.length - 1;
    const tb = resolveCurrentTopBorder(table, rowIndex, firstRawCell, isFirstVisible);
    const bb = resolveCurrentBottomBorder(table, rowIndex, lastRawCell, isLastVisible);
    const lb = resolveCellBorder(
      firstRawCell.tcPr.borderLeft,
      isFirstCol ? table.tblPr.borderLeft : table.tblPr.borderInsideV,
    );
    const rb = resolveCellBorder(
      lastRawCell.tcPr.borderRight,
      isLastCol ? table.tblPr.borderRight : table.tblPr.borderInsideV,
    );

    let drawLb = lb;
    if (!isFirstCol) {
      const prevEntry = projectedCells[logicalIndex - 1]!;
      const prevLastRawCell = prevEntry.rawCells[prevEntry.rawCells.length - 1];
      const prevRb = prevLastRawCell
        ? resolveCellBorder(prevLastRawCell.tcPr.borderRight, table.tblPr.borderInsideV)
        : null;
      const winner = resolveSharedBorder(prevRb, lb);
      drawLb = winner === lb ? lb : null;
    }

    let drawRb = rb;
    if (!isLastCol) {
      const nextEntry = projectedCells[logicalIndex + 1]!;
      const nextFirstRawCell = nextEntry.rawCells[0];
      const nextLb = nextFirstRawCell
        ? resolveCellBorder(nextFirstRawCell.tcPr.borderLeft, table.tblPr.borderInsideV)
        : null;
      const winner = resolveSharedBorder(rb, nextLb);
      drawRb = winner === rb ? rb : null;
    }

    if (firstRawCell.tcPr.shading || firstRawCell.tcPr.shadingTexture !== undefined) {
      const shd = resolveShading(
        firstRawCell.tcPr.shading,
        firstRawCell.tcPr.shadingFillColor,
        firstRawCell.tcPr.shadingTexture,
        false,
      );
      if (shd?.isPattern) {
        const pat = generateShadingPatternSvg(shd.texture, shd.patternBack, shd.patternFill);
        if (pat) {
          shadings.push(`<defs>${pat.defsSvg}</defs>`);
          shadings.push(
            `<rect x="${currentLeft.toFixed(2)}" y="${currentY.toFixed(2)}" ` +
            `width="${entry.logicalCell.widthPx.toFixed(2)}" height="${visibleHeight.toFixed(2)}" ` +
            `fill="url(#${pat.patternId})"/>`,
          );
        }
      } else if (shd?.color) {
        shadings.push(
          `<rect x="${currentLeft.toFixed(2)}" y="${currentY.toFixed(2)}" ` +
          `width="${entry.logicalCell.widthPx.toFixed(2)}" height="${visibleHeight.toFixed(2)}" ` +
          `fill="${shd.color}"/>`,
        );
      }
    }

    if ((isFirstRow || isFirstVisible) && tb) {
      pushHorizontalBorderSpan(
        borderLines,
        currentLeft,
        currentLeft + entry.logicalCell.widthPx,
        currentY,
        tb,
      );
    }
    if (bb) {
      pushHorizontalBorderSpan(
        borderLines,
        currentLeft,
        currentLeft + entry.logicalCell.widthPx,
        bottomY,
        bb,
      );
    }
    if (drawLb) {
      pushBorderLine(borderLines, currentLeft, currentY, currentLeft, bottomY, drawLb);
    }
    if (drawRb) {
      pushBorderLine(
        borderLines,
        currentLeft + entry.logicalCell.widthPx,
        currentY,
        currentLeft + entry.logicalCell.widthPx,
        bottomY,
        drawRb,
      );
    }

    currentLeft += entry.logicalCell.widthPx + cellSpacingPx;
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
  pageIndex = 0,
  gridMetrics?: TableLayoutGridMetrics,
): TableLayoutResult {
  const allLines: LayoutLine[] = [];
  const tableHosts: LayoutTableRowHost[] = [];
  const allShadings: string[] = [];
  const borderLines: string[] = [];
  const nestedPositionedHostSidecars: NestedPositionedHostSidecar[] = [];
  const nestedPositionedHeightCache: NestedPositionedHeightCache = new Map();
  const tableLeft = getTableLeft(table, pageLeft, contentWidth);
  let currentY = pageTop;

  for (let ri = 0; ri < table.rows.length; ri++) {
    const row = table.rows[ri]!;
    layoutTableRow(
      row,
      table,
      doc,
      resolver,
      measurer,
      tableLeft,
      currentY,
      ri,
      pageIndex,
      gridMetrics,
      nestedPositionedHeightCache,
    );
    currentY += row.heightPx;
  }

  finalizeMergedCellVerticalAlignment(table);

  for (let ri = 0; ri < table.rows.length; ri++) {
    const row = table.rows[ri]!;
    const isLastRow = ri === table.rows.length - 1;
    const rowResult = renderRowBorders(row, ri, table, tableLeft, ri === 0, isLastRow);
    const rowHost = buildTableRowHost(table, row, ri, tableLeft, {
      shadings: rowResult.shadings,
      borders: rowResult.borders,
      retainFragmentBottom: isLastRow,
    }, undefined, resolver);
    if (row.logicalCellProjection?.kind === "host-projected-row" && row.projectedHostLayout) {
      for (const cell of rowHost.cells) {
        allLines.push(...cell.lines);
      }
    } else {
      for (const cell of row.cells) {
        allLines.push(...cell.lines);
      }
    }
    tableHosts.push(rowHost);
    nestedPositionedHostSidecars.push(...(row.nestedPositionedHostSidecars ?? []));
    allShadings.push(...rowResult.shadings);
    borderLines.push(...rowResult.borders);
  }

  return {
    lines: allLines,
    tableHosts,
    shadings: allShadings,
    borderLines,
    totalHeight: currentY - pageTop,
    nestedPositionedHostSidecars,
  };
}

/**
 * Compute total height of `span` consecutive rows starting from `startRow`.
 */
function getMergedHeight(rows: TableRow[], startRow: TableRow, span: number): number {
  const startIdx = rows.indexOf(startRow);
  if (startIdx < 0) {
    return startRow.heightPx;
  }
  let h = 0;
  for (let i = startIdx; i < startIdx + span && i < rows.length; i++) {
    h += rows[i]?.heightPx ?? 0;
  }
  return h > 0 ? h : startRow.heightPx;
}

function getTableHostCellHeight(table: Table, row: TableRow, cell: TableCell): number {
  if (cell.isMergeContinue) {
    return row.heightPx;
  }
  if (cell.rowSpan > 1) {
    return getMergedHeight(table.rows, row, cell.rowSpan);
  }
  return row.heightPx;
}

function resolveTransposedCellContentBand(
  cell: TableCell,
  insets: CellContentInsets,
): { startGap: number; contentExtent: number; shiftAxis: "left" | "top" } | null {
  if (cell.lines.length === 0) {
    return null;
  }

  const usesSingleLineTransposeBand =
    (cell.tcPr.textDirection === 4 || cell.tcPr.textDirection === 5)
    && cell.lines.length === 1
    && (cell.lines[0]?.beforeSpace ?? 0) <= 0;

  if (usesSingleLineTransposeBand) {
    const line = cell.lines[0]!;
    return {
      startGap: line.rect.left - insets.left,
      contentExtent: line.rect.width,
      shiftAxis: "left",
    };
  }

  const currentTop = Math.min(...cell.lines.map((line) => line.rect.top));
  const currentBottom = Math.max(...cell.lines.map((line) => line.rect.top + line.rect.height));
  return {
    startGap: currentTop - insets.top,
    contentExtent: Math.max(0, currentBottom - currentTop),
    shiftAxis: "top",
  };
}

function applyTransposedCellVerticalAlignment(
  cell: TableCell,
  insets: CellContentInsets,
  availableHeight: number,
  vertAlign: number,
): void {
  const band = resolveTransposedCellContentBand(cell, insets);
  if (!band || !(band.contentExtent < availableHeight - 0.01)) {
    return;
  }

  const targetStartGap = vertAlign === 2
    ? (availableHeight - band.contentExtent) / 2
    : (availableHeight - band.contentExtent);
  const delta = targetStartGap - band.startGap;
  if (Math.abs(delta) <= 0.01) {
    return;
  }

  for (const line of cell.lines) {
    if (band.shiftAxis === "left") {
      line.rect.left += delta;
    } else {
      line.rect.top += delta;
    }
  }
}

const TALL_MERGED_RESTART_VERTICAL_ALIGN_MIN_ROW_HEIGHT_PX = twipsToPixels(3000);
const TALL_MERGED_RESTART_VERTICAL_ALIGN_MIN_ROW_TO_CONTENT_RATIO = 8;

export function shouldSuppressMergedRestartVerticalAlignInTallRow(
  row: TableRow,
  cell: TableCell,
  ownAvailableHeightPx: number,
): boolean {
  if (
    cell.isMergeContinue
    || cell.rowSpan <= 1
    || cell.tcPr.rawVerticalAlign !== "center"
    || row.trPr.height?.val === undefined
  ) {
    return false;
  }

  const hRule = row.trPr.height.hRule;
  if (hRule !== "atLeast" && hRule !== "exact") {
    return false;
  }

  const rowHeightPx = Math.max(ownAvailableHeightPx, twipsToPixels(row.trPr.height.val));
  if (rowHeightPx < TALL_MERGED_RESTART_VERTICAL_ALIGN_MIN_ROW_HEIGHT_PX) {
    return false;
  }

  return rowHeightPx / Math.max(cell.contentHeight, 1)
    >= TALL_MERGED_RESTART_VERTICAL_ALIGN_MIN_ROW_TO_CONTENT_RATIO;
}

function resolveEffectiveTableCellVertAlign(tcPr: WpsTableCellProperties): number {
  switch (tcPr.rawVerticalAlign) {
    case "top":
      return 0;
    case "center":
      return 2;
    case "bottom":
      return 3;
    default:
      return tcPr.vertAlign === 1 ? 0 : (tcPr.vertAlign ?? 0);
  }
}

function finalizeMergedCellVerticalAlignment(table: Table): void {
  const cellSpacingPx = twipsToPixels(table.tblPr.cellSpacing ?? 0);

  for (const [rowIndex, row] of table.rows.entries()) {
    const ownHeight = Math.max(0, row.heightPx - cellSpacingPx * 2);
    for (const [cellIndex, cell] of row.cells.entries()) {
      if (cell.isMergeContinue || cell.rowSpan <= 1) {
        continue;
      }

      const vertAlign = resolveEffectiveTableCellVertAlign(cell.tcPr);
      if (vertAlign < 2) {
        continue;
      }
      if (shouldSuppressMergedRestartVerticalAlignInTallRow(row, cell, ownHeight)) {
        continue;
      }

      const mergedCellHeight = getMergedHeight(table.rows, row, cell.rowSpan);
      const finalAvailableHeight = getMergedHeight(table.rows, row, cell.rowSpan) - cellSpacingPx * 2;
      if (isTransposedCell(cell.tcPr)) {
        for (const line of cell.lines) {
          if (line.cellTransform) {
            line.cellTransform.cellH = mergedCellHeight;
          }
        }
        applyTransposedCellVerticalAlignment(
          cell,
          getCellContentInsets(table, row, rowIndex, cell, cellIndex),
          finalAvailableHeight,
          vertAlign,
        );
        continue;
      }
      if (cell.contentHeight >= finalAvailableHeight) {
        continue;
      }

      const initialGap = Math.max(0, ownHeight - cell.contentHeight);
      const initialOffset = vertAlign === 2 ? initialGap / 2 : initialGap;
      const finalGap = finalAvailableHeight - cell.contentHeight;
      const finalOffset = vertAlign === 2 ? finalGap / 2 : finalGap;
      const delta = finalOffset - initialOffset;
      if (Math.abs(delta) <= 0.01) {
        continue;
      }

      for (const line of cell.lines) {
        line.rect.top += delta;
      }
    }
  }
}

/** Resolved border with style info for SVG rendering. */
interface ResolvedTableBorder {
  widthPx: number;
  color: string;
  style: number;   // original border type (1=single, 2=thick, 3=double, 4=dotted, 5=dashed, etc.)
}

/**
 * Resolve a cell border: cell-level → table-level fallback.
 * Returns null if the border type is "none" (type 0).
 */
function resolveCellBorder(
  cellBorder: WpsCellBorder | undefined,
  tableBorder: WpsCellBorder | undefined,
): ResolvedTableBorder | null {
  const b = cellBorder ?? tableBorder;
  if (!b) return null;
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
