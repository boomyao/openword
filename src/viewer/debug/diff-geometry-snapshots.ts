import type {
  GeometryBorderSegment,
  GeometryLine,
  GeometryObject,
  GeometryPage,
  GeometrySnapshot,
  GeometryTableCell,
  GeometryTableHost,
} from "./export-geometry-snapshot";
import { GEOMETRY_STRICT_STANDARD_VERSION } from "./export-geometry-snapshot";

export const GEOMETRY_DIFF_REPORT_VERSION = 2 as const;

export interface GeometryDiffReport {
  sampleId: string;
  version: typeof GEOMETRY_DIFF_REPORT_VERSION;
  standardVersion: typeof GEOMETRY_STRICT_STANDARD_VERSION;
  ok: boolean;
  summary: {
    pageCountExpected: number;
    pageCountActual: number;
    structuralMismatchCount: number;
    pageAnchorMismatchCount: number;
    geometryMismatchCount: number;
    charGeometryMismatchCount: number;
    weakMatchCount: number;
  };
  mismatches: GeometryMismatch[];
}

export interface GeometryMismatch {
  bucket: "structural" | "page-anchor" | "geometry" | "charGeometry" | "weak-match";
  entity: "page" | "line" | "object" | "section" | "tableHost" | "tableCell" | "tableBorder" | "ruleSegment";
  id: string;
  pageIndex?: number;
  field: string;
  expected?: unknown;
  actual?: unknown;
  delta?: number;
  detail?: string;
}

export interface GeometryDiffTolerances {
  pageOuterRect: number;
  lineTopBottom: number;
  lineBaseline: number;
  glyphGroupMetrics: number;
  objectRectEdges: number;
  tableRectEdges: number;
}

interface MatchDescriptor {
  key: string;
  strength: "range" | "anchorRange" | "textDigest" | "rect";
}

interface IndexedMatch<T> {
  item: T;
  descriptor: MatchDescriptor;
}

interface MatchedPair<T> {
  expected: IndexedMatch<T>;
  actual: IndexedMatch<T>;
  fallbackKey?: string;
  fallbackDetail?: string;
}

const DEFAULT_TOLERANCES: GeometryDiffTolerances = {
  pageOuterRect: 0.5,
  lineTopBottom: 0.75,
  lineBaseline: 0.75,
  glyphGroupMetrics: 0.5,
  objectRectEdges: 1,
  tableRectEdges: 1,
};

const FILLER_SPACE_RUN_MIN_LENGTH = 8;
const FILLER_SPACE_VISIBLE_WIDTH_TOLERANCE_PER_CHAR = 0.35;
const FILLER_SPACE_PUNCT_WIDTH_TOLERANCE = 6;
const DENSE_RULE_GRID_MIN_RAW_SEGMENTS = 40;
const DENSE_RULE_GRID_MIN_ROWS = 12;
const DENSE_RULE_GRID_MAX_ACTUAL_SEGMENTS = 4;
const DENSE_RULE_GRID_MIN_ROW_COVERAGE_RATIO = 0.45;
const DENSE_RULE_GRID_MIN_DOMINANT_PITCH_RATIO = 0.65;
const BORDER_SEGMENT_PRESENCE_MATCH_TOLERANCE_PX = 2.5;
const DISPLAY_OFFSET_PUNCTUATION_MIN_OFFSET_PX = 1.5;
const DISPLAY_OFFSET_PUNCTUATION_TEXTS = new Set(["（", "）", "《", "》", "〔", "〕", "，", "。", "、", "；", "：", "？", "！"]);

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function pushMismatch(
  mismatches: GeometryMismatch[],
  mismatch: GeometryMismatch,
): void {
  mismatches.push(mismatch);
}

function incrementSummary(
  summary: GeometryDiffReport["summary"],
  bucket: GeometryMismatch["bucket"],
): void {
  if (bucket === "structural") summary.structuralMismatchCount += 1;
  if (bucket === "page-anchor") summary.pageAnchorMismatchCount += 1;
  if (bucket === "geometry") summary.geometryMismatchCount += 1;
  if (bucket === "charGeometry") summary.charGeometryMismatchCount += 1;
  if (bucket === "weak-match") summary.weakMatchCount += 1;
}

function addMismatch(
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  mismatch: GeometryMismatch,
): void {
  pushMismatch(mismatches, mismatch);
  incrementSummary(summary, mismatch.bucket);
}

function buildPageMap(snapshot: GeometrySnapshot): Map<number, GeometryPage> {
  return new Map(snapshot.pages.map((page) => [page.pageIndex, page]));
}

function formatRange(range: GeometryObject["range"] | GeometryLine["range"] | undefined): string | undefined {
  if (!range) return undefined;
  return `${range.pos}:${range.len}`;
}

function buildLineMatchDescriptor(line: GeometryLine): MatchDescriptor {
  const parts = [
    "line",
    formatRange(line.range),
    line.layoutType ?? "TextLine",
    line.source ?? "main",
    line.hostPath ?? "root",
  ];
  if (line.source === "header" || line.source === "footer") {
    parts.push(`page:${line.pageIndex}`);
  }
  if (line.textDigest) {
    parts.push(line.textDigest);
  }
  return {
    key: parts.join("|"),
    strength: "range",
  };
}

function buildObjectMatchDescriptor(object: GeometryObject): MatchDescriptor {
  const matchKind = getObjectFallbackKind(object.kind);
  const rangeToken = formatRange(object.range);
  if (rangeToken) {
    return {
      key: ["object", matchKind, `page:${object.pageIndex}`, "range", rangeToken].join("|"),
      strength: "range",
    };
  }

  const anchorToken = formatRange(object.anchorRange);
  if (anchorToken) {
    return {
      key: ["object", matchKind, `page:${object.pageIndex}`, "anchor", anchorToken].join("|"),
      strength: "anchorRange",
    };
  }

  if (object.textDigest) {
    return {
      key: ["object", matchKind, `page:${object.pageIndex}`, "text", object.textDigest].join("|"),
      strength: "textDigest",
    };
  }

  return {
    key: [
      "object",
      matchKind,
      `page:${object.pageIndex}`,
      "rect",
      round2(object.rect.left),
      round2(object.rect.top),
      round2(object.rect.right),
      round2(object.rect.bottom),
    ].join("|"),
    strength: "rect",
  };
}

function buildGroupedIndex<T>(
  items: T[],
  describe: (item: T) => MatchDescriptor,
): Map<string, IndexedMatch<T>[]> {
  const index = new Map<string, IndexedMatch<T>[]>();
  for (const item of items) {
    const descriptor = describe(item);
    const bucket = index.get(descriptor.key);
    if (bucket) {
      bucket.push({ item, descriptor });
    } else {
      index.set(descriptor.key, [{ item, descriptor }]);
    }
  }
  return index;
}

function collectLines(snapshot: GeometrySnapshot): GeometryLine[] {
  return snapshot.pages.flatMap((page) => page.lines);
}

function normalizeLineSource(source: GeometryLine["source"] | GeometryTableHost["source"]): string {
  return source ?? "main";
}

function normalizeHostPath(hostPath: string | undefined): string {
  return hostPath ?? "root";
}

function rangesOverlap(
  left: GeometryLine["range"] | GeometryTableCell["range"] | undefined,
  right: GeometryLine["range"] | GeometryTableCell["range"] | undefined,
): boolean {
  if (!left || !right) {
    return false;
  }
  const leftEnd = left.pos + left.len;
  const rightEnd = right.pos + right.len;
  return left.pos < rightEnd && right.pos < leftEnd;
}

function findRenderedTextRectTableCell(
  snapshot: GeometrySnapshot,
  line: GeometryLine,
): GeometryTableCell | undefined {
  if (line.layoutType !== "TableLine") {
    return undefined;
  }
  const page = snapshot.pages.find((entry) => entry.pageIndex === line.pageIndex);
  if (!page?.tableHosts?.length) {
    return undefined;
  }
  const lineSource = normalizeLineSource(line.source);
  const lineHostPath = normalizeHostPath(line.hostPath);
  for (const host of page.tableHosts) {
    if (normalizeLineSource(host.source) !== lineSource) {
      continue;
    }
    if (normalizeHostPath(host.hostPath) !== lineHostPath) {
      continue;
    }
    const matchedCell = host.cells.find((cell) => (
      cell.renderedTextRect !== undefined
      && rangesOverlap(cell.range, line.range)
    ));
    if (matchedCell) {
      return matchedCell;
    }
  }
  return undefined;
}

function hasRenderedTextRectLine(
  line: GeometryLine,
): line is GeometryLine & { renderedTextRect: NonNullable<GeometryLine["renderedTextRect"]> } {
  return !!line.renderedTextRect;
}

function isBenignTextboxLineTextFallback(
  expectedLine: GeometryLine,
  actualLine: GeometryLine,
  tolerances: GeometryDiffTolerances,
): boolean {
  if (
    expectedLine.source !== "textbox"
    || actualLine.source !== "textbox"
    || expectedLine.pageIndex !== actualLine.pageIndex
    || !expectedLine.textDigest
    || expectedLine.textDigest !== actualLine.textDigest
  ) {
    return false;
  }
  if (hasRenderedTextRectLine(expectedLine) && hasRenderedTextRectLine(actualLine)) {
    return rectEdgesMatchWithinTolerance(
      expectedLine.renderedTextRect,
      actualLine.renderedTextRect,
      tolerances.objectRectEdges,
      tolerances.lineTopBottom,
    );
  }
  return (
    Math.abs(expectedLine.rect.left - actualLine.rect.left) <= tolerances.objectRectEdges
    && Math.abs(expectedLine.rect.top - actualLine.rect.top) <= tolerances.lineTopBottom
    && Math.abs(expectedLine.rect.bottom - actualLine.rect.bottom) <= tolerances.lineTopBottom
  );
}

function shouldCompareLineBaseline(
  expectedSnapshot: GeometrySnapshot,
  actualSnapshot: GeometrySnapshot,
  expectedLine: GeometryLine,
  actualLine: GeometryLine,
): boolean {
  if (hasRenderedTextRectLine(expectedLine) && hasRenderedTextRectLine(actualLine)) {
    return false;
  }
  if (
    expectedLine.glyphGroups
    && actualLine.glyphGroups
    && isInvisibleOnlyGlyphGroups(expectedLine.glyphGroups)
    && isInvisibleOnlyGlyphGroups(actualLine.glyphGroups)
  ) {
    return false;
  }
  if (expectedLine.layoutType !== "TableLine" || actualLine.layoutType !== "TableLine") {
    return true;
  }
  return !(
    findRenderedTextRectTableCell(expectedSnapshot, expectedLine)
    && findRenderedTextRectTableCell(actualSnapshot, actualLine)
  );
}

function shouldCompareLineModelGeometry(
  expectedSnapshot: GeometrySnapshot,
  actualSnapshot: GeometrySnapshot,
  expectedLine: GeometryLine,
  actualLine: GeometryLine,
): boolean {
  if (hasRenderedTextRectLine(expectedLine) && hasRenderedTextRectLine(actualLine)) {
    return false;
  }
  if (
    expectedLine.glyphGroups
    && actualLine.glyphGroups
    && isInvisibleOnlyGlyphGroups(expectedLine.glyphGroups)
    && isInvisibleOnlyGlyphGroups(actualLine.glyphGroups)
  ) {
    return false;
  }
  if (expectedLine.layoutType !== "TableLine" || actualLine.layoutType !== "TableLine") {
    return true;
  }
  return !(
    findRenderedTextRectTableCell(expectedSnapshot, expectedLine)
    && findRenderedTextRectTableCell(actualSnapshot, actualLine)
  );
}

function collectObjects(snapshot: GeometrySnapshot): GeometryObject[] {
  return snapshot.objects ?? [];
}

function buildTableHostMatchDescriptor(host: GeometryTableHost): MatchDescriptor {
  const parts = [
    "tableHost",
    host.source ?? "main",
    host.hostPath ?? "root",
  ];
  const rangeToken = formatRange(host.range);
  if (rangeToken) {
    parts.push(`range:${rangeToken}`);
    return {
      key: parts.join("|"),
      strength: "range",
    };
  }
  return {
    key: [
      ...parts,
      `row:${host.rowIndex}`,
      round2(host.rect.top),
      round2(host.rect.left),
    ].join("|"),
    strength: "rect",
  };
}

function buildTableHostFallbackKey(host: GeometryTableHost): string {
  return [
    "tableHost",
    host.source ?? "main",
    host.hostPath ?? "root",
    `row:${host.rowIndex}`,
  ].join("|");
}

function buildTableHostGeometrySequenceFallbackKey(host: GeometryTableHost): string | undefined {
  const source = normalizeLineSource(host.source);
  const hostPath = normalizeHostPath(host.hostPath);
  if (source !== "textbox" || hostPath === "root") {
    return undefined;
  }
  return [
    "tableHost",
    source,
    hostPath,
    "geometry-sequence",
  ].join("|");
}

function buildLineFallbackKey(line: GeometryLine): string | undefined {
  if (!line.textDigest) return undefined;
  return [
    "line",
    line.source ?? "main",
    line.layoutType ?? "TextLine",
    "text",
    line.textDigest,
  ].join("|");
}

function buildEmptyHeaderFooterFallbackKey(line: GeometryLine): string | undefined {
  if (line.textDigest) return undefined;
  if (line.source !== "header" && line.source !== "footer") return undefined;
  return [
    "line",
    line.source,
    line.layoutType ?? "TextLine",
    line.hostPath ?? "root",
    `page:${line.pageIndex}`,
    "empty",
  ].join("|");
}

function buildObjectFallbackKey(object: GeometryObject): string | undefined {
  if (!object.textDigest) return undefined;
  return [
    "object",
    object.kind,
    `page:${object.pageIndex}`,
    "text",
    object.textDigest,
  ].join("|");
}

function getObjectFallbackKind(kind: GeometryObject["kind"]): string {
  if (kind === "textbox-shape") return kind;
  if (kind === "floating-image" || kind === "floating-shape") return "floating-art";
  return kind;
}

function isBenignTextboxObjectTextFallback(
  expectedObject: GeometryObject,
  actualObject: GeometryObject,
  tolerances: GeometryDiffTolerances,
): boolean {
  return (
    expectedObject.kind === "textbox-shape"
    && actualObject.kind === "textbox-shape"
    && expectedObject.pageIndex === actualObject.pageIndex
    && !!expectedObject.textDigest
    && expectedObject.textDigest === actualObject.textDigest
    && rectEdgesMatchWithinTolerance(
      expectedObject.rect,
      actualObject.rect,
      tolerances.objectRectEdges,
    )
  );
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function buildObjectVisualFallbackKey(object: GeometryObject): string | undefined {
  if (object.textDigest) return undefined;
  const width = round1(object.rect.right - object.rect.left);
  const height = round1(object.rect.bottom - object.rect.top);
  return [
    "object",
    getObjectFallbackKind(object.kind),
    `page:${object.pageIndex}`,
    `left:${round1(object.rect.left)}`,
    `width:${width}`,
    `height:${height}`,
  ].join("|");
}

function compareIndexedLines(left: IndexedMatch<GeometryLine>, right: IndexedMatch<GeometryLine>): number {
  if (left.item.pageIndex !== right.item.pageIndex) return left.item.pageIndex - right.item.pageIndex;
  if (left.item.rect.top !== right.item.rect.top) return left.item.rect.top - right.item.rect.top;
  if (left.item.rect.left !== right.item.rect.left) return left.item.rect.left - right.item.rect.left;
  if (left.item.range.pos !== right.item.range.pos) return left.item.range.pos - right.item.range.pos;
  return left.item.lineId.localeCompare(right.item.lineId, "en");
}

function compareIndexedObjects(left: IndexedMatch<GeometryObject>, right: IndexedMatch<GeometryObject>): number {
  if (left.item.pageIndex !== right.item.pageIndex) return left.item.pageIndex - right.item.pageIndex;
  if (left.item.rect.top !== right.item.rect.top) return left.item.rect.top - right.item.rect.top;
  if (left.item.rect.left !== right.item.rect.left) return left.item.rect.left - right.item.rect.left;
  const leftRangePos = left.item.range?.pos ?? left.item.anchorRange?.pos ?? Number.POSITIVE_INFINITY;
  const rightRangePos = right.item.range?.pos ?? right.item.anchorRange?.pos ?? Number.POSITIVE_INFINITY;
  if (leftRangePos !== rightRangePos) return leftRangePos - rightRangePos;
  return left.item.objectId.localeCompare(right.item.objectId, "en");
}

function compareIndexedTableHosts(left: IndexedMatch<GeometryTableHost>, right: IndexedMatch<GeometryTableHost>): number {
  if (left.item.pageIndex !== right.item.pageIndex) return left.item.pageIndex - right.item.pageIndex;
  if (left.item.rowIndex !== right.item.rowIndex) return left.item.rowIndex - right.item.rowIndex;
  if (left.item.rect.top !== right.item.rect.top) return left.item.rect.top - right.item.rect.top;
  if (left.item.rect.left !== right.item.rect.left) return left.item.rect.left - right.item.rect.left;
  const leftRangePos = left.item.range?.pos ?? Number.POSITIVE_INFINITY;
  const rightRangePos = right.item.range?.pos ?? Number.POSITIVE_INFINITY;
  if (leftRangePos !== rightRangePos) return leftRangePos - rightRangePos;
  return left.item.tableHostId.localeCompare(right.item.tableHostId, "en");
}

function buildTableBorderDescriptor(
  segment: GeometryBorderSegment,
): MatchDescriptor {
  return {
    key: [
      "tableBorder",
      segment.axis,
      round2(segment.cross),
      round2(segment.start),
      round2(segment.end),
    ].join("|"),
    strength: "rect",
  };
}

function buildRuleSegmentDescriptor(
  segment: GeometryBorderSegment,
): MatchDescriptor {
  return {
    key: [
      "ruleSegment",
      segment.axis,
      round2(segment.cross),
      round2(segment.start),
      round2(segment.end),
    ].join("|"),
    strength: "rect",
  };
}

function compareTableBorderSegments(left: GeometryBorderSegment, right: GeometryBorderSegment): number {
  if (left.axis !== right.axis) {
    return left.axis.localeCompare(right.axis, "en");
  }
  if (left.cross !== right.cross) return left.cross - right.cross;
  if (left.start !== right.start) return left.start - right.start;
  return left.end - right.end;
}

function findBestTableBorderMatch(
  expectedSegment: GeometryBorderSegment,
  actualSegments: GeometryBorderSegment[],
  usedIndices: Set<number>,
  tolerance: number,
): number {
  const matchTolerance = Math.max(tolerance, BORDER_SEGMENT_PRESENCE_MATCH_TOLERANCE_PX);
  let bestIndex = -1;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let index = 0; index < actualSegments.length; index += 1) {
    if (usedIndices.has(index)) {
      continue;
    }
    const actualSegment = actualSegments[index]!;
    if (actualSegment.axis !== expectedSegment.axis) {
      continue;
    }
    const crossDelta = Math.abs(actualSegment.cross - expectedSegment.cross);
    const startDelta = Math.abs(actualSegment.start - expectedSegment.start);
    const endDelta = Math.abs(actualSegment.end - expectedSegment.end);
    if (crossDelta > matchTolerance || startDelta > matchTolerance || endDelta > matchTolerance) {
      continue;
    }
    const score = crossDelta * 4 + startDelta + endDelta;
    if (score < bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  }

  return bestIndex;
}

function rectWidth(rect: GeometryTableCell["rect"] | undefined): number {
  if (!rect) {
    return 0;
  }
  return Math.max(0, rect.right - rect.left);
}

function rectHeight(rect: GeometryTableCell["rect"] | undefined): number {
  if (!rect) {
    return 0;
  }
  return Math.max(0, rect.bottom - rect.top);
}

function rectEdgesMatchWithinTolerance(
  expectedRect: { left: number; top: number; right: number; bottom: number },
  actualRect: { left: number; top: number; right: number; bottom: number },
  horizontalTolerance: number,
  verticalTolerance: number = horizontalTolerance,
): boolean {
  return (
    Math.abs(expectedRect.left - actualRect.left) <= horizontalTolerance
    && Math.abs(expectedRect.right - actualRect.right) <= horizontalTolerance
    && Math.abs(expectedRect.top - actualRect.top) <= verticalTolerance
    && Math.abs(expectedRect.bottom - actualRect.bottom) <= verticalTolerance
  );
}

function unionCellRects(
  left: GeometryTableCell["rect"] | undefined,
  right: GeometryTableCell["rect"] | undefined,
): GeometryTableCell["rect"] | undefined {
  if (!left) return right;
  if (!right) return left;
  return {
    left: Math.min(left.left, right.left),
    top: Math.min(left.top, right.top),
    right: Math.max(left.right, right.right),
    bottom: Math.max(left.bottom, right.bottom),
  };
}

function isSuspiciousCellContentRect(
  bounds: GeometryTableCell["rect"] | undefined,
  rect: GeometryTableCell["renderedTextRect"] | GeometryTableCell["lineBoxRect"] | undefined,
): boolean {
  if (!rect) {
    return false;
  }
  const visualBounds = bounds;
  const renderedWidth = rectWidth(rect);
  const renderedHeight = rectHeight(rect);
  const boundsWidth = rectWidth(visualBounds);
  const boundsHeight = rectHeight(visualBounds);
  if (!(renderedWidth > 0) || !(renderedHeight > 0) || !(boundsWidth > 0) || !(boundsHeight > 0)) {
    return false;
  }
  const leftGap = rect.left - visualBounds.left;
  const rightGap = visualBounds.right - rect.right;
  const topGap = rect.top - visualBounds.top;
  const bottomGap = visualBounds.bottom - rect.bottom;
  return (
    leftGap < -1.5
    || rightGap < -1.5
    || topGap < -1.5
    || bottomGap < -1.5
    || renderedWidth > boundsWidth + 1.5
    || renderedHeight > boundsHeight + 1.5
  );
}

function getCellVisualContentBounds(
  cell: GeometryTableCell,
): GeometryTableCell["rect"] | undefined {
  let bounds = cell.rect;
  const clipRect = cell.clipRect;
  if (clipRect && rectWidth(clipRect) > 0 && rectHeight(clipRect) > 0) {
    if (
      rectWidth(clipRect) > rectWidth(bounds) + 1.5
      || rectHeight(clipRect) > rectHeight(bounds) + 1.5
    ) {
      bounds = unionCellRects(bounds, clipRect);
    }
  }
  if (isSuspiciousCellContentRect(bounds, cell.lineBoxRect)) {
    bounds = unionCellRects(bounds, cell.lineBoxRect);
  }
  if (isSuspiciousCellContentRect(bounds, cell.contentRect)) {
    bounds = unionCellRects(bounds, cell.contentRect);
  }
  return bounds;
}

function isSuspiciousRenderedTextRect(cell: GeometryTableCell): boolean {
  return isSuspiciousCellContentRect(getCellVisualContentBounds(cell), cell.renderedTextRect);
}

function normalizeTableBorderSegmentsForDiff(
  segments: GeometryBorderSegment[],
  tolerance: number,
): GeometryBorderSegment[] {
  const sorted = segments.slice().sort(compareTableBorderSegments);
  if (sorted.length <= 1) {
    return sorted;
  }

  const normalized: GeometryBorderSegment[] = [];
  let current = { ...sorted[0]! };

  for (let index = 1; index < sorted.length; index += 1) {
    const next = sorted[index]!;
    if (
      current.axis === next.axis &&
      Math.abs(current.cross - next.cross) <= tolerance &&
      next.start <= current.end + tolerance
    ) {
      current = {
        axis: current.axis,
        cross: round2((current.cross + next.cross) / 2),
        start: Math.min(current.start, next.start),
        end: Math.max(current.end, next.end),
      };
      continue;
    }
    normalized.push(current);
    current = { ...next };
  }

  normalized.push(current);
  return normalized;
}

function filterBorderSegmentsByAxes(
  segments: GeometryBorderSegment[] | undefined,
  allowedAxes?: ReadonlySet<GeometryBorderSegment["axis"]>,
): GeometryBorderSegment[] {
  return (segments ?? []).filter((segment) => !allowedAxes || allowedAxes.has(segment.axis));
}

function normalizeComparableBorderSegmentsForDiff(
  primarySegments: GeometryBorderSegment[] | undefined,
  fallbackSegments: GeometryBorderSegment[] | undefined,
  tolerance: number,
  allowedAxes?: ReadonlySet<GeometryBorderSegment["axis"]>,
): GeometryBorderSegment[] {
  const merged = [
    ...filterBorderSegmentsByAxes(primarySegments, allowedAxes),
    ...filterBorderSegmentsByAxes(fallbackSegments, allowedAxes),
  ];
  if (merged.length === 0) {
    return [];
  }
  return normalizeTableBorderSegmentsForDiff(merged, tolerance);
}

function normalizePrimaryBorderSegmentsForDiff(
  segments: GeometryBorderSegment[] | undefined,
  tolerance: number,
  allowedAxes?: ReadonlySet<GeometryBorderSegment["axis"]>,
): GeometryBorderSegment[] {
  const filtered = filterBorderSegmentsByAxes(segments, allowedAxes);
  if (filtered.length === 0) {
    return [];
  }
  return normalizeTableBorderSegmentsForDiff(filtered, tolerance);
}

function borderSegmentHasMatch(
  segment: GeometryBorderSegment,
  candidates: GeometryBorderSegment[],
  tolerance: number,
): boolean {
  return findBestTableBorderMatch(
    segment,
    candidates,
    new Set<number>(),
    tolerance,
  ) >= 0;
}

function groupHorizontalSegmentsByCross(
  segments: GeometryBorderSegment[],
  tolerance: number,
): GeometryBorderSegment[][] {
  const horizontalSegments = segments
    .filter((segment) => segment.axis === "horizontal")
    .slice()
    .sort(compareTableBorderSegments);
  const groups: GeometryBorderSegment[][] = [];

  for (const segment of horizontalSegments) {
    const lastGroup = groups[groups.length - 1];
    const lastCross = lastGroup?.[0]?.cross;
    if (lastGroup && lastCross !== undefined && Math.abs(lastCross - segment.cross) <= tolerance) {
      lastGroup.push(segment);
      continue;
    }
    groups.push([segment]);
  }

  return groups;
}

function mergedSegmentLength(segments: GeometryBorderSegment[], tolerance: number): number {
  return normalizeTableBorderSegmentsForDiff(segments, tolerance)
    .reduce((total, segment) => total + Math.max(0, segment.end - segment.start), 0);
}

function isExpectedOnlyDenseRuleGrid(
  expectedPage: GeometryPage,
  actualComparableSegments: GeometryBorderSegment[],
  tolerance: number,
): boolean {
  const rawSegments = expectedPage.ruleSegments ?? [];
  const horizontalRawSegments = rawSegments.filter((segment) => segment.axis === "horizontal");
  if (
    horizontalRawSegments.length < DENSE_RULE_GRID_MIN_RAW_SEGMENTS ||
    horizontalRawSegments.length / rawSegments.length < 0.95
  ) {
    return false;
  }
  if (actualComparableSegments.length > DENSE_RULE_GRID_MAX_ACTUAL_SEGMENTS) {
    return false;
  }

  const rowGroups = groupHorizontalSegmentsByCross(horizontalRawSegments, tolerance);
  if (rowGroups.length < DENSE_RULE_GRID_MIN_ROWS) {
    return false;
  }

  const pageWidth = expectedPage.outerRect.right - expectedPage.outerRect.left;
  if (!(pageWidth > 0)) {
    return false;
  }

  const coveredRows = rowGroups.filter((group) =>
    mergedSegmentLength(group, tolerance) / pageWidth >= DENSE_RULE_GRID_MIN_ROW_COVERAGE_RATIO
  ).length;
  if (coveredRows / rowGroups.length < 0.8) {
    return false;
  }

  const sortedCrosses = rowGroups
    .map((group) => group[0]!.cross)
    .sort((left, right) => left - right);
  let dominantPitchCount = 0;
  for (let index = 1; index < sortedCrosses.length; index += 1) {
    const pitch = sortedCrosses[index]! - sortedCrosses[index - 1]!;
    if (pitch >= 18 && pitch <= 24) {
      dominantPitchCount += 1;
    }
  }

  return dominantPitchCount / Math.max(1, sortedCrosses.length - 1) >= DENSE_RULE_GRID_MIN_DOMINANT_PITCH_RATIO;
}

function pairFallbackEntries<T>(
  unmatchedExpected: IndexedMatch<T>[],
  unmatchedActual: IndexedMatch<T>[],
  getFallbackKey: (item: T) => string | undefined,
  compare: (left: IndexedMatch<T>, right: IndexedMatch<T>) => number,
): { matches: MatchedPair<T>[]; unmatchedExpected: IndexedMatch<T>[]; unmatchedActual: IndexedMatch<T>[] } {
  const expectedIndex = new Map<string, IndexedMatch<T>[]>();
  const actualIndex = new Map<string, IndexedMatch<T>[]>();

  for (const entry of unmatchedExpected) {
    const key = getFallbackKey(entry.item);
    if (!key) continue;
    const bucket = expectedIndex.get(key);
    if (bucket) bucket.push(entry);
    else expectedIndex.set(key, [entry]);
  }
  for (const entry of unmatchedActual) {
    const key = getFallbackKey(entry.item);
    if (!key) continue;
    const bucket = actualIndex.get(key);
    if (bucket) bucket.push(entry);
    else actualIndex.set(key, [entry]);
  }

  const matchedExpected = new Set<IndexedMatch<T>>();
  const matchedActual = new Set<IndexedMatch<T>>();
  const matches: MatchedPair<T>[] = [];
  const keys = new Set([...expectedIndex.keys(), ...actualIndex.keys()]);
  for (const key of [...keys].sort()) {
    const expectedBucket = [...(expectedIndex.get(key) ?? [])].sort(compare);
    const actualBucket = [...(actualIndex.get(key) ?? [])].sort(compare);
    const matchCount = Math.min(expectedBucket.length, actualBucket.length);
    for (let index = 0; index < matchCount; index += 1) {
      const expectedEntry = expectedBucket[index]!;
      const actualEntry = actualBucket[index]!;
      matchedExpected.add(expectedEntry);
      matchedActual.add(actualEntry);
      matches.push({
        expected: expectedEntry,
        actual: actualEntry,
        fallbackKey: key,
        fallbackDetail: "matched by text digest after range mismatch",
      });
    }
  }

  return {
    matches,
    unmatchedExpected: unmatchedExpected.filter((entry) => !matchedExpected.has(entry)),
    unmatchedActual: unmatchedActual.filter((entry) => !matchedActual.has(entry)),
  };
}

function pairTableHostGeometrySequenceFallbackEntries(
  unmatchedExpected: IndexedMatch<GeometryTableHost>[],
  unmatchedActual: IndexedMatch<GeometryTableHost>[],
  tolerance: number,
): { matches: MatchedPair<GeometryTableHost>[]; unmatchedExpected: IndexedMatch<GeometryTableHost>[]; unmatchedActual: IndexedMatch<GeometryTableHost>[] } {
  const expectedIndex = new Map<string, IndexedMatch<GeometryTableHost>[]>();
  const actualIndex = new Map<string, IndexedMatch<GeometryTableHost>[]>();

  for (const entry of unmatchedExpected) {
    const key = buildTableHostGeometrySequenceFallbackKey(entry.item);
    if (!key) continue;
    const bucket = expectedIndex.get(key);
    if (bucket) bucket.push(entry);
    else expectedIndex.set(key, [entry]);
  }
  for (const entry of unmatchedActual) {
    const key = buildTableHostGeometrySequenceFallbackKey(entry.item);
    if (!key) continue;
    const bucket = actualIndex.get(key);
    if (bucket) bucket.push(entry);
    else actualIndex.set(key, [entry]);
  }

  const matchedExpected = new Set<IndexedMatch<GeometryTableHost>>();
  const matchedActual = new Set<IndexedMatch<GeometryTableHost>>();
  const matches: MatchedPair<GeometryTableHost>[] = [];
  const keys = new Set([...expectedIndex.keys(), ...actualIndex.keys()]);
  const maxRectDelta = Math.max(tolerance * 2, 2);

  for (const key of [...keys].sort()) {
    const expectedBucket = [...(expectedIndex.get(key) ?? [])].sort(compareIndexedTableHosts);
    const actualBucket = [...(actualIndex.get(key) ?? [])].sort(compareIndexedTableHosts);
    const matchCount = Math.min(expectedBucket.length, actualBucket.length);
    for (let index = 0; index < matchCount; index += 1) {
      const expectedEntry = expectedBucket[index]!;
      const actualEntry = actualBucket[index]!;
      const leftDelta = Math.abs(expectedEntry.item.rect.left - actualEntry.item.rect.left);
      const topDelta = Math.abs(expectedEntry.item.rect.top - actualEntry.item.rect.top);
      const rightDelta = Math.abs(expectedEntry.item.rect.right - actualEntry.item.rect.right);
      const bottomDelta = Math.abs(expectedEntry.item.rect.bottom - actualEntry.item.rect.bottom);
      if (
        leftDelta > maxRectDelta
        || topDelta > maxRectDelta
        || rightDelta > maxRectDelta
        || bottomDelta > maxRectDelta
      ) {
        continue;
      }
      matchedExpected.add(expectedEntry);
      matchedActual.add(actualEntry);
      matches.push({
        expected: expectedEntry,
        actual: actualEntry,
        fallbackKey: [
          "tableHost",
          normalizeLineSource(expectedEntry.item.source),
          normalizeHostPath(expectedEntry.item.hostPath),
          `sequence:${index}`,
        ].join("|"),
        fallbackDetail: "matched by source/hostPath/geometry sequence after range mismatch",
      });
    }
  }

  return {
    matches,
    unmatchedExpected: unmatchedExpected.filter((entry) => !matchedExpected.has(entry)),
    unmatchedActual: unmatchedActual.filter((entry) => !matchedActual.has(entry)),
  };
}

function compareNumericField(
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  options: {
    bucket: GeometryMismatch["bucket"];
    entity: GeometryMismatch["entity"];
    id: string;
    pageIndex?: number;
    field: string;
    expected: number | undefined;
    actual: number | undefined;
    tolerance: number;
  },
): void {
  const { expected, actual } = options;
  if (expected === undefined && actual === undefined) return;
  if (expected === undefined || actual === undefined) {
    addMismatch(mismatches, summary, {
      bucket: options.bucket,
      entity: options.entity,
      id: options.id,
      pageIndex: options.pageIndex,
      field: options.field,
      expected,
      actual,
      detail: "one side is missing",
    });
    return;
  }

  const delta = round2(actual - expected);
  if (Math.abs(delta) > options.tolerance) {
    addMismatch(mismatches, summary, {
      bucket: options.bucket,
      entity: options.entity,
      id: options.id,
      pageIndex: options.pageIndex,
      field: options.field,
      expected,
      actual,
      delta,
    });
  }
}

function comparePages(
  expected: GeometrySnapshot,
  actual: GeometrySnapshot,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  tolerances: GeometryDiffTolerances,
): void {
  if (expected.pageCount !== actual.pageCount) {
    addMismatch(mismatches, summary, {
      bucket: "structural",
      entity: "page",
      id: "page-count",
      field: "pageCount",
      expected: expected.pageCount,
      actual: actual.pageCount,
    });
  }

  const expectedPages = buildPageMap(expected);
  const actualPages = buildPageMap(actual);
  const pageIndexes = new Set([
    ...expectedPages.keys(),
    ...actualPages.keys(),
  ]);

  for (const pageIndex of [...pageIndexes].sort((left, right) => left - right)) {
    const expectedPage = expectedPages.get(pageIndex);
    const actualPage = actualPages.get(pageIndex);
    if (!expectedPage || !actualPage) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "page",
        id: `page:${pageIndex}`,
        pageIndex,
        field: "presence",
        expected: Boolean(expectedPage),
        actual: Boolean(actualPage),
      });
      continue;
    }

    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "page",
      id: `page:${pageIndex}`,
      pageIndex,
      field: "outerRect.left",
      expected: expectedPage.outerRect.left,
      actual: actualPage.outerRect.left,
      tolerance: tolerances.pageOuterRect,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "page",
      id: `page:${pageIndex}`,
      pageIndex,
      field: "outerRect.top",
      expected: expectedPage.outerRect.top,
      actual: actualPage.outerRect.top,
      tolerance: tolerances.pageOuterRect,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "page",
      id: `page:${pageIndex}`,
      pageIndex,
      field: "outerRect.right",
      expected: expectedPage.outerRect.right,
      actual: actualPage.outerRect.right,
      tolerance: tolerances.pageOuterRect,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "page",
      id: `page:${pageIndex}`,
      pageIndex,
      field: "outerRect.bottom",
      expected: expectedPage.outerRect.bottom,
      actual: actualPage.outerRect.bottom,
      tolerance: tolerances.pageOuterRect,
    });
  }
}

function compareLineGlyphGroups(
  expectedLine: GeometryLine,
  actualLine: GeometryLine,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  id: string,
  tolerance: number,
): void {
  const expectedGroups = expectedLine.glyphGroups;
  const actualGroups = actualLine.glyphGroups;
  if (!expectedGroups || !actualGroups) {
    return;
  }
  if (isInvisibleOnlyGlyphGroups(expectedGroups) && isInvisibleOnlyGlyphGroups(actualGroups)) {
    return;
  }
  if (isFillerSpaceTableLineCandidate(expectedLine, actualLine, expectedGroups, actualGroups)) {
    compareFillerSpaceTableLineGlyphGroups(
      expectedLine,
      actualLine,
      expectedGroups,
      actualGroups,
      mismatches,
      summary,
      id,
      tolerance,
    );
    return;
  }

  if (expectedGroups.length !== actualGroups.length) {
    addMismatch(mismatches, summary, {
      bucket: "charGeometry",
      entity: "line",
      id,
      pageIndex: expectedLine.pageIndex,
      field: "glyphGroups.length",
      expected: expectedGroups.length,
      actual: actualGroups.length,
      detail: "glyph group count differs",
    });
  }

  const compareCount = Math.min(expectedGroups.length, actualGroups.length);
  const ignoreUniformXOriginDrift = shouldIgnoreUniformGlyphGroupXOriginDrift(
    expectedGroups,
    actualGroups,
    compareCount,
    tolerance,
  );
  for (let index = 0; index < compareCount; index += 1) {
    const expectedGroup = expectedGroups[index]!;
    const actualGroup = actualGroups[index]!;
    const compareByRenderedPunctuationX = shouldCompareGlyphGroupByRenderedPunctuationX(expectedGroup, actualGroup);
    if (!ignoreUniformXOriginDrift) {
      compareNumericField(mismatches, summary, {
        bucket: "charGeometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: `glyphGroups[${index}].x`,
        expected: compareByRenderedPunctuationX ? getGlyphGroupRenderedX(expectedGroup) : expectedGroup.x,
        actual: compareByRenderedPunctuationX ? getGlyphGroupRenderedX(actualGroup) : actualGroup.x,
        tolerance,
      });
    }
    if (!compareByRenderedPunctuationX) {
      compareNumericField(mismatches, summary, {
        bucket: "charGeometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: `glyphGroups[${index}].widthSum`,
        expected: expectedGroup.widthSum,
        actual: actualGroup.widthSum,
        tolerance,
      });
    }
    compareGlyphGroupFontFamily(
      expectedLine,
      expectedGroup,
      actualGroup,
      mismatches,
      summary,
      id,
      index,
    );
  }
}

function shouldIgnoreUniformGlyphGroupXOriginDrift(
  expectedGroups: NonNullable<GeometryLine["glyphGroups"]>,
  actualGroups: NonNullable<GeometryLine["glyphGroups"]>,
  compareCount: number,
  tolerance: number,
): boolean {
  if (
    compareCount < 2
    || expectedGroups.length !== actualGroups.length
    || buildGlyphGroupText(expectedGroups) !== buildGlyphGroupText(actualGroups)
  ) {
    return false;
  }

  let firstDelta: number | undefined;
  let comparableCount = 0;
  for (let index = 0; index < compareCount; index += 1) {
    const expectedGroup = expectedGroups[index]!;
    const actualGroup = actualGroups[index]!;
    if (
      (!isGeometryControlText(expectedGroup.text) && isGeometryWhitespaceOnlyText(expectedGroup.text))
      || (!isGeometryControlText(actualGroup.text) && isGeometryWhitespaceOnlyText(actualGroup.text))
    ) {
      return false;
    }
    const delta = actualGroup.x - expectedGroup.x;
    if (firstDelta === undefined) {
      firstDelta = delta;
    } else if (Math.abs(delta - firstDelta) > Math.max(0.35, tolerance / 2)) {
      return false;
    }
    comparableCount += 1;
  }

  return comparableCount >= 2 && Math.abs(firstDelta ?? 0) > tolerance;
}

function hasGlyphGroupDisplayOffset(group: NonNullable<GeometryLine["glyphGroups"]>[number]): boolean {
  return Math.abs(group.dispOffsetX ?? 0) >= DISPLAY_OFFSET_PUNCTUATION_MIN_OFFSET_PX;
}

function getGlyphGroupRenderedX(group: NonNullable<GeometryLine["glyphGroups"]>[number]): number {
  return round2(group.x + (group.dispOffsetX ?? 0));
}

function shouldCompareGlyphGroupByRenderedPunctuationX(
  expectedGroup: NonNullable<GeometryLine["glyphGroups"]>[number],
  actualGroup: NonNullable<GeometryLine["glyphGroups"]>[number],
): boolean {
  return typeof expectedGroup.text === "string"
    && expectedGroup.text === actualGroup.text
    && DISPLAY_OFFSET_PUNCTUATION_TEXTS.has(expectedGroup.text)
    && (hasGlyphGroupDisplayOffset(expectedGroup) || hasGlyphGroupDisplayOffset(actualGroup));
}

function isInvisibleOnlyGlyphGroups(groups: NonNullable<GeometryLine["glyphGroups"]>): boolean {
  if (groups.length === 0) {
    return false;
  }
  let combinedText = "";
  let sawText = false;
  for (const group of groups) {
    if (typeof group.text !== "string") {
      if ((group.charCount ?? 0) > 0) {
        return false;
      }
      continue;
    }
    combinedText += group.text;
    sawText = true;
  }
  if (!sawText) {
    return false;
  }
  return combinedText.replace(/[\s\b\r\n\u0001\u00f7]/g, "") === "";
}

function isStandaloneSpaceGlyphGroup(group: NonNullable<GeometryLine["glyphGroups"]>[number]): boolean {
  return group.text === " " && (group.charCount ?? 0) === 1;
}

function longestStandaloneSpaceRun(groups: NonNullable<GeometryLine["glyphGroups"]>): number {
  let longest = 0;
  let current = 0;
  for (const group of groups) {
    if (isStandaloneSpaceGlyphGroup(group)) {
      current += 1;
      if (current > longest) longest = current;
      continue;
    }
    current = 0;
  }
  return longest;
}

function buildGlyphGroupText(groups: NonNullable<GeometryLine["glyphGroups"]>): string {
  return groups.map((group) => group.text ?? "").join("");
}

function isGeometryControlText(text: string | undefined): boolean {
  return text === "\r" || text === "\n" || text === "\b" || text === "\u0001" || text === "\u00f7";
}

function isGeometryWhitespaceOnlyText(text: string | undefined): boolean {
  return typeof text === "string" && text.length > 0 && /^[\s\u00a0\u3000]+$/u.test(text);
}

function getGlyphGroupFontFamily(group: NonNullable<GeometryLine["glyphGroups"]>[number]): string | undefined {
  if (typeof group.fontFamily === "string" && group.fontFamily.trim().length > 0) {
    return group.fontFamily.trim();
  }
  const legacyStyleFamily = (group as {
    style?: { font?: { fontFamily?: unknown } };
  }).style?.font?.fontFamily;
  return typeof legacyStyleFamily === "string" && legacyStyleFamily.trim().length > 0
    ? legacyStyleFamily.trim()
    : undefined;
}

function compareGlyphGroupFontFamily(
  expectedLine: GeometryLine,
  expectedGroup: NonNullable<GeometryLine["glyphGroups"]>[number],
  actualGroup: NonNullable<GeometryLine["glyphGroups"]>[number],
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  id: string,
  index: number,
): void {
  const expectedFamily = getGlyphGroupFontFamily(expectedGroup);
  const actualFamily = getGlyphGroupFontFamily(actualGroup);
  if (
    expectedFamily === undefined
    || actualFamily === undefined
    || expectedFamily === actualFamily
    || isGeometryControlText(expectedGroup.text)
    || isGeometryControlText(actualGroup.text)
    || isGeometryWhitespaceOnlyText(expectedGroup.text)
    || isGeometryWhitespaceOnlyText(actualGroup.text)
  ) {
    return;
  }
  addMismatch(mismatches, summary, {
    bucket: "structural",
    entity: "line",
    id,
    pageIndex: expectedLine.pageIndex,
    field: `glyphGroups[${index}].fontFamily`,
    expected: expectedFamily,
    actual: actualFamily,
  });
}

function isCjkPunctuationOnlyGlyphGroup(group: NonNullable<GeometryLine["glyphGroups"]>[number]): boolean {
  return typeof group.text === "string" && /^[，。、；：？！]$/.test(group.text);
}

function isFillerSpaceTableLineCandidate(
  expectedLine: GeometryLine,
  actualLine: GeometryLine,
  expectedGroups: NonNullable<GeometryLine["glyphGroups"]>,
  actualGroups: NonNullable<GeometryLine["glyphGroups"]>,
): boolean {
  // Long standalone-space runs are typically visual filler inside forms. WPS
  // and OW can disagree on the raw width of each filler space while still
  // landing the same visible chunks, so we switch to a visible-glyph
  // comparison only when both sides encode the same text with a long pure-space
  // run inside a table line.
  if (expectedLine.layoutType !== "TableLine" || actualLine.layoutType !== "TableLine") {
    return false;
  }
  if (expectedLine.source !== actualLine.source) {
    return false;
  }
  if (expectedGroups.length !== actualGroups.length) {
    return false;
  }
  if (buildGlyphGroupText(expectedGroups) !== buildGlyphGroupText(actualGroups)) {
    return false;
  }
  return Math.min(
    longestStandaloneSpaceRun(expectedGroups),
    longestStandaloneSpaceRun(actualGroups),
  ) >= FILLER_SPACE_RUN_MIN_LENGTH;
}

function compareFillerSpaceTableLineGlyphGroups(
  expectedLine: GeometryLine,
  actualLine: GeometryLine,
  expectedGroups: NonNullable<GeometryLine["glyphGroups"]>,
  actualGroups: NonNullable<GeometryLine["glyphGroups"]>,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  id: string,
  tolerance: number,
): void {
  if (expectedGroups.length !== actualGroups.length) {
    addMismatch(mismatches, summary, {
      bucket: "charGeometry",
      entity: "line",
      id,
      pageIndex: expectedLine.pageIndex,
      field: "glyphGroups.length",
      expected: expectedGroups.length,
      actual: actualGroups.length,
      detail: "glyph group count differs",
    });
  }

  const compareCount = Math.min(expectedGroups.length, actualGroups.length);
  let previousComparableIndex: number | undefined;
  let skippedFillerSpaceSinceComparable = false;

  for (let index = 0; index < compareCount; index += 1) {
    const expectedGroup = expectedGroups[index]!;
    const actualGroup = actualGroups[index]!;
    const isFillerSpaceGroup = isStandaloneSpaceGlyphGroup(expectedGroup) && isStandaloneSpaceGlyphGroup(actualGroup);
    if (isFillerSpaceGroup) {
      skippedFillerSpaceSinceComparable = true;
      continue;
    }

    if (previousComparableIndex === undefined) {
      compareNumericField(mismatches, summary, {
        bucket: "charGeometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: `glyphGroups[${index}].x`,
        expected: expectedGroup.x,
        actual: actualGroup.x,
        tolerance,
      });
    } else if (!skippedFillerSpaceSinceComparable) {
      const previousExpectedGroup = expectedGroups[previousComparableIndex]!;
      const previousActualGroup = actualGroups[previousComparableIndex]!;
      compareNumericField(mismatches, summary, {
        bucket: "charGeometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: `glyphGroups[${index}].gapX`,
        expected: round2(expectedGroup.x - (previousExpectedGroup.x + previousExpectedGroup.widthSum)),
        actual: round2(actualGroup.x - (previousActualGroup.x + previousActualGroup.widthSum)),
        tolerance,
      });
    }

    const widthTolerance = isCjkPunctuationOnlyGlyphGroup(expectedGroup) && isCjkPunctuationOnlyGlyphGroup(actualGroup)
      ? Math.max(tolerance, FILLER_SPACE_PUNCT_WIDTH_TOLERANCE)
      : Math.max(
          tolerance,
          Math.max(expectedGroup.charCount ?? 0, actualGroup.charCount ?? 0)
            * FILLER_SPACE_VISIBLE_WIDTH_TOLERANCE_PER_CHAR,
        );
    compareNumericField(mismatches, summary, {
      bucket: "charGeometry",
      entity: "line",
      id,
      pageIndex: expectedLine.pageIndex,
      field: `glyphGroups[${index}].widthSum`,
      expected: expectedGroup.widthSum,
      actual: actualGroup.widthSum,
      tolerance: widthTolerance,
    });
    compareGlyphGroupFontFamily(
      expectedLine,
      expectedGroup,
      actualGroup,
      mismatches,
      summary,
      id,
      index,
    );

    previousComparableIndex = index;
    skippedFillerSpaceSinceComparable = false;
  }
}

function compareLines(
  expected: GeometrySnapshot,
  actual: GeometrySnapshot,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  tolerances: GeometryDiffTolerances,
): void {
  const expectedIndex = buildGroupedIndex(collectLines(expected), buildLineMatchDescriptor);
  const actualIndex = buildGroupedIndex(collectLines(actual), buildLineMatchDescriptor);

  for (const [key, items] of expectedIndex) {
    if (items.length > 1) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "line",
        id: key,
        field: "duplicate-expected-line-key",
        expected: items.length,
        actual: 1,
      });
    }
  }
  for (const [key, items] of actualIndex) {
    if (items.length > 1) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "line",
        id: key,
        field: "duplicate-actual-line-key",
        expected: 1,
        actual: items.length,
      });
    }
  }

  const matchedPairs: MatchedPair<GeometryLine>[] = [];
  const unmatchedExpected: IndexedMatch<GeometryLine>[] = [];
  const unmatchedActual: IndexedMatch<GeometryLine>[] = [];
  const keys = new Set([...expectedIndex.keys(), ...actualIndex.keys()]);
  for (const key of [...keys].sort()) {
    const expectedEntries = [...(expectedIndex.get(key) ?? [])].sort(compareIndexedLines);
    const actualEntries = [...(actualIndex.get(key) ?? [])].sort(compareIndexedLines);
    const matchCount = Math.min(expectedEntries.length, actualEntries.length);
    for (let index = 0; index < matchCount; index += 1) {
      matchedPairs.push({
        expected: expectedEntries[index]!,
        actual: actualEntries[index]!,
      });
    }
    unmatchedExpected.push(...expectedEntries.slice(matchCount));
    unmatchedActual.push(...actualEntries.slice(matchCount));
  }

  const fallback = pairFallbackEntries(
    unmatchedExpected,
    unmatchedActual,
    (line) => buildLineFallbackKey(line) ?? buildEmptyHeaderFooterFallbackKey(line),
    compareIndexedLines,
  );
  for (const pair of [...matchedPairs, ...fallback.matches]) {
    const expectedLine = pair.expected.item;
    const actualLine = pair.actual.item;
    const id = pair.fallbackKey ?? pair.expected.descriptor.key;

    if (pair.fallbackKey && !isBenignTextboxLineTextFallback(expectedLine, actualLine, tolerances)) {
      addMismatch(mismatches, summary, {
        bucket: "weak-match",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "match-strategy",
        expected: pair.expected.descriptor.key,
        actual: pair.actual.descriptor.key,
        detail: pair.fallbackDetail ?? "matched by text digest after range mismatch",
      });
    }

    if (expectedLine.pageIndex !== actualLine.pageIndex) {
      addMismatch(mismatches, summary, {
        bucket: "page-anchor",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "pageIndex",
        expected: expectedLine.pageIndex,
        actual: actualLine.pageIndex,
      });
    }

    if (hasRenderedTextRectLine(expectedLine) && hasRenderedTextRectLine(actualLine)) {
      compareNumericField(mismatches, summary, {
        bucket: "geometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "renderedTextRect.left",
        expected: expectedLine.renderedTextRect.left,
        actual: actualLine.renderedTextRect.left,
        tolerance: tolerances.objectRectEdges,
      });
      compareNumericField(mismatches, summary, {
        bucket: "geometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "renderedTextRect.top",
        expected: expectedLine.renderedTextRect.top,
        actual: actualLine.renderedTextRect.top,
        tolerance: tolerances.lineTopBottom,
      });
      compareNumericField(mismatches, summary, {
        bucket: "geometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "renderedTextRect.right",
        expected: expectedLine.renderedTextRect.right,
        actual: actualLine.renderedTextRect.right,
        tolerance: tolerances.objectRectEdges,
      });
      compareNumericField(mismatches, summary, {
        bucket: "geometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "renderedTextRect.bottom",
        expected: expectedLine.renderedTextRect.bottom,
        actual: actualLine.renderedTextRect.bottom,
        tolerance: tolerances.lineTopBottom,
      });
    }
    if (shouldCompareLineModelGeometry(expected, actual, expectedLine, actualLine)) {
      compareNumericField(mismatches, summary, {
        bucket: "geometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "rect.top",
        expected: expectedLine.rect.top,
        actual: actualLine.rect.top,
        tolerance: tolerances.lineTopBottom,
      });
      compareNumericField(mismatches, summary, {
        bucket: "geometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "rect.bottom",
        expected: expectedLine.rect.bottom,
        actual: actualLine.rect.bottom,
        tolerance: tolerances.lineTopBottom,
      });
    }
    if (shouldCompareLineBaseline(expected, actual, expectedLine, actualLine)) {
      compareNumericField(mismatches, summary, {
        bucket: "geometry",
        entity: "line",
        id,
        pageIndex: expectedLine.pageIndex,
        field: "baseline",
        expected: expectedLine.baseline,
        actual: actualLine.baseline,
        tolerance: tolerances.lineBaseline,
      });
    }
    if (shouldCompareLineModelGeometry(expected, actual, expectedLine, actualLine)) {
      compareLineGlyphGroups(
        expectedLine,
        actualLine,
        mismatches,
        summary,
        id,
        tolerances.glyphGroupMetrics,
      );
    }
  }
}

function compareObjects(
  expected: GeometrySnapshot,
  actual: GeometrySnapshot,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  tolerances: GeometryDiffTolerances,
): void {
  const expectedIndex = buildGroupedIndex(collectObjects(expected), buildObjectMatchDescriptor);
  const actualIndex = buildGroupedIndex(collectObjects(actual), buildObjectMatchDescriptor);

  for (const [key, items] of expectedIndex) {
    if (items.length > 1) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "object",
        id: key,
        field: "duplicate-expected-object-key",
        expected: items.length,
        actual: 1,
      });
    }
  }
  for (const [key, items] of actualIndex) {
    if (items.length > 1) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "object",
        id: key,
        field: "duplicate-actual-object-key",
        expected: 1,
        actual: items.length,
      });
    }
  }

  const matchedPairs: MatchedPair<GeometryObject>[] = [];
  const unmatchedExpected: IndexedMatch<GeometryObject>[] = [];
  const unmatchedActual: IndexedMatch<GeometryObject>[] = [];
  const keys = new Set([...expectedIndex.keys(), ...actualIndex.keys()]);
  for (const key of [...keys].sort()) {
    const expectedEntries = [...(expectedIndex.get(key) ?? [])].sort(compareIndexedObjects);
    const actualEntries = [...(actualIndex.get(key) ?? [])].sort(compareIndexedObjects);
    const matchCount = Math.min(expectedEntries.length, actualEntries.length);
    for (let index = 0; index < matchCount; index += 1) {
      matchedPairs.push({
        expected: expectedEntries[index]!,
        actual: actualEntries[index]!,
      });
    }
    unmatchedExpected.push(...expectedEntries.slice(matchCount));
    unmatchedActual.push(...actualEntries.slice(matchCount));
  }

  const fallback = pairFallbackEntries(
    unmatchedExpected,
    unmatchedActual,
    (object) => buildObjectFallbackKey(object) ?? buildObjectVisualFallbackKey(object),
    compareIndexedObjects,
  );

  for (const pair of [...matchedPairs, ...fallback.matches]) {
    const expectedObject = pair.expected.item;
    const actualObject = pair.actual.item;
    const id = pair.fallbackKey ?? pair.expected.descriptor.key;
    const strength = pair.expected.descriptor.strength ?? pair.actual.descriptor.strength;
    const isPrimaryTextDigestObjectMatch = !pair.fallbackKey
      && strength === "textDigest"
      && pair.expected.descriptor.key === pair.actual.descriptor.key;

    if (
      (pair.fallbackKey && !isBenignTextboxObjectTextFallback(expectedObject, actualObject, tolerances))
      || (!pair.fallbackKey && !isPrimaryTextDigestObjectMatch && (strength === "textDigest" || strength === "rect"))
    ) {
      addMismatch(mismatches, summary, {
        bucket: "weak-match",
        entity: "object",
        id,
        pageIndex: expectedObject.pageIndex,
        field: "match-strategy",
        expected: pair.expected.descriptor.key,
        actual: pair.actual.descriptor.key,
        detail: pair.fallbackKey
          ? "matched by text digest after range mismatch"
          : "matched without range or anchorRange",
      });
    }

    if (expectedObject.pageIndex !== actualObject.pageIndex) {
      addMismatch(mismatches, summary, {
        bucket: "page-anchor",
        entity: "object",
        id,
        pageIndex: expectedObject.pageIndex,
        field: "pageIndex",
        expected: expectedObject.pageIndex,
        actual: actualObject.pageIndex,
      });
    }

    if (
      expectedObject.wrapMode !== undefined &&
      actualObject.wrapMode !== undefined &&
      expectedObject.wrapMode !== actualObject.wrapMode
    ) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "object",
        id,
        pageIndex: expectedObject.pageIndex,
        field: "wrapMode",
        expected: expectedObject.wrapMode,
        actual: actualObject.wrapMode,
      });
    }

    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "object",
      id,
      pageIndex: expectedObject.pageIndex,
      field: "rect.left",
      expected: expectedObject.rect.left,
      actual: actualObject.rect.left,
      tolerance: tolerances.objectRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "object",
      id,
      pageIndex: expectedObject.pageIndex,
      field: "rect.top",
      expected: expectedObject.rect.top,
      actual: actualObject.rect.top,
      tolerance: tolerances.objectRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "object",
      id,
      pageIndex: expectedObject.pageIndex,
      field: "rect.right",
      expected: expectedObject.rect.right,
      actual: actualObject.rect.right,
      tolerance: tolerances.objectRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "object",
      id,
      pageIndex: expectedObject.pageIndex,
      field: "rect.bottom",
      expected: expectedObject.rect.bottom,
      actual: actualObject.rect.bottom,
      tolerance: tolerances.objectRectEdges,
    });
  }

  for (const entry of fallback.unmatchedExpected) {
    addMismatch(mismatches, summary, {
      bucket: "structural",
      entity: "object",
      id: entry.descriptor.key,
      pageIndex: entry.item.pageIndex,
      field: "presence",
      expected: true,
      actual: false,
    });
  }
  for (const entry of fallback.unmatchedActual) {
    addMismatch(mismatches, summary, {
      bucket: "structural",
      entity: "object",
      id: entry.descriptor.key,
      pageIndex: entry.item.pageIndex,
      field: "presence",
      expected: false,
      actual: true,
    });
  }
}

function compareTableCells(
  expectedHost: GeometryTableHost,
  actualHost: GeometryTableHost,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  tolerances: GeometryDiffTolerances,
  hostId: string,
): void {
  const expectedByIndex = new Map<number, GeometryTableCell[]>();
  const actualByIndex = new Map<number, GeometryTableCell[]>();

  for (const cell of expectedHost.cells) {
    const bucket = expectedByIndex.get(cell.cellIndex);
    if (bucket) bucket.push(cell);
    else expectedByIndex.set(cell.cellIndex, [cell]);
  }
  for (const cell of actualHost.cells) {
    const bucket = actualByIndex.get(cell.cellIndex);
    if (bucket) bucket.push(cell);
    else actualByIndex.set(cell.cellIndex, [cell]);
  }

  for (const [cellIndex, items] of expectedByIndex) {
    if (items.length > 1) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "tableCell",
        id: `${hostId}|cell:${cellIndex}`,
        pageIndex: expectedHost.pageIndex,
        field: "duplicate-expected-cell-index",
        expected: items.length,
        actual: 1,
      });
    }
  }
  for (const [cellIndex, items] of actualByIndex) {
    if (items.length > 1) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "tableCell",
        id: `${hostId}|cell:${cellIndex}`,
        pageIndex: expectedHost.pageIndex,
        field: "duplicate-actual-cell-index",
        expected: 1,
        actual: items.length,
      });
    }
  }

  const cellIndexes = new Set([...expectedByIndex.keys(), ...actualByIndex.keys()]);
  for (const cellIndex of [...cellIndexes].sort((left, right) => left - right)) {
    const expectedCell = expectedByIndex.get(cellIndex)?.[0];
    const actualCell = actualByIndex.get(cellIndex)?.[0];
    const cellId = `${hostId}|cell:${cellIndex}`;
    if (!expectedCell || !actualCell) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "tableCell",
        id: cellId,
        pageIndex: expectedHost.pageIndex,
        field: "presence",
        expected: Boolean(expectedCell),
        actual: Boolean(actualCell),
      });
      continue;
    }

    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableCell",
      id: cellId,
      pageIndex: expectedCell.pageIndex,
      field: "rect.left",
      expected: expectedCell.rect.left,
      actual: actualCell.rect.left,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableCell",
      id: cellId,
      pageIndex: expectedCell.pageIndex,
      field: "rect.top",
      expected: expectedCell.rect.top,
      actual: actualCell.rect.top,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableCell",
      id: cellId,
      pageIndex: expectedCell.pageIndex,
      field: "rect.right",
      expected: expectedCell.rect.right,
      actual: actualCell.rect.right,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableCell",
      id: cellId,
      pageIndex: expectedCell.pageIndex,
      field: "rect.bottom",
      expected: expectedCell.rect.bottom,
      actual: actualCell.rect.bottom,
      tolerance: tolerances.tableRectEdges,
    });
    const expectedRenderedTextRect = !isSuspiciousRenderedTextRect(expectedCell)
      ? expectedCell.renderedTextRect
      : undefined;
    const actualRenderedTextRect = !isSuspiciousRenderedTextRect(actualCell)
      ? actualCell.renderedTextRect
      : undefined;
    const hasExpectedRenderedTextRect = expectedRenderedTextRect !== undefined;
    const hasActualRenderedTextRect = actualRenderedTextRect !== undefined;
    const compareRenderedTextRect =
      hasExpectedRenderedTextRect &&
      hasActualRenderedTextRect;
    const expectedLineBoxRect = expectedCell.lineBoxRect;
    const actualLineBoxRect = actualCell.lineBoxRect;
    const bothCellsHaveNoVisibleText =
      expectedCell.hasVisibleText === false &&
      actualCell.hasVisibleText === false;
    const compareLineBoxRect =
      !compareRenderedTextRect &&
      !bothCellsHaveNoVisibleText &&
      expectedLineBoxRect !== undefined &&
      actualLineBoxRect !== undefined;
    if (!compareLineBoxRect && hasExpectedRenderedTextRect !== hasActualRenderedTextRect) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "tableCell",
        id: cellId,
        pageIndex: expectedCell.pageIndex,
        field: "renderedTextRect.presence",
        expected: hasExpectedRenderedTextRect,
        actual: hasActualRenderedTextRect,
      });
      continue;
    }
    const contentFieldPrefix = compareRenderedTextRect
      ? "renderedTextRect"
      : compareLineBoxRect
        ? "lineBoxRect"
        : "contentRect";
    const expectedContentRect = compareRenderedTextRect
      ? expectedRenderedTextRect
      : compareLineBoxRect
        ? expectedLineBoxRect
        : expectedCell.contentRect;
    const actualContentRect = compareRenderedTextRect
      ? actualRenderedTextRect
      : compareLineBoxRect
        ? actualLineBoxRect
        : actualCell.contentRect;
    const useContentRectForHorizontalEdges =
      compareLineBoxRect &&
      expectedCell.contentRect !== undefined &&
      actualCell.contentRect !== undefined &&
      Math.abs(expectedCell.contentRect.left - actualCell.contentRect.left) <= tolerances.tableRectEdges &&
      Math.abs(expectedCell.contentRect.right - actualCell.contentRect.right) <= tolerances.tableRectEdges;
    const horizontalFieldPrefix = useContentRectForHorizontalEdges ? "contentRect" : contentFieldPrefix;
    const expectedHorizontalRect = useContentRectForHorizontalEdges ? expectedCell.contentRect : expectedContentRect;
    const actualHorizontalRect = useContentRectForHorizontalEdges ? actualCell.contentRect : actualContentRect;
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableCell",
      id: cellId,
      pageIndex: expectedCell.pageIndex,
      field: `${horizontalFieldPrefix}.left`,
      expected: expectedHorizontalRect?.left,
      actual: actualHorizontalRect?.left,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableCell",
      id: cellId,
      pageIndex: expectedCell.pageIndex,
      field: `${contentFieldPrefix}.top`,
      expected: expectedContentRect?.top,
      actual: actualContentRect?.top,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableCell",
      id: cellId,
      pageIndex: expectedCell.pageIndex,
      field: `${horizontalFieldPrefix}.right`,
      expected: expectedHorizontalRect?.right,
      actual: actualHorizontalRect?.right,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableCell",
      id: cellId,
      pageIndex: expectedCell.pageIndex,
      field: `${contentFieldPrefix}.bottom`,
      expected: expectedContentRect?.bottom,
      actual: actualContentRect?.bottom,
      tolerance: tolerances.tableRectEdges,
    });
  }
}

function comparePageTableBorders(
  expectedPage: GeometryPage,
  actualPage: GeometryPage,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  tolerances: GeometryDiffTolerances,
): void {
  if (!Array.isArray(expectedPage.tableBorderSegments)) {
    return;
  }

  const expectedSegments = normalizeTableBorderSegmentsForDiff(
    expectedPage.tableBorderSegments,
    tolerances.tableRectEdges,
  );
  const tableBorderAxes = new Set(expectedPage.tableBorderSegments.map((segment) => segment.axis));
  const actualSegments = normalizeComparableBorderSegmentsForDiff(
    actualPage.tableBorderSegments,
    actualPage.ruleSegments,
    tolerances.tableRectEdges,
    tableBorderAxes,
  );
  const actualPrimarySegments = normalizePrimaryBorderSegmentsForDiff(
    actualPage.tableBorderSegments,
    tolerances.tableRectEdges,
    tableBorderAxes,
  );
  const expectedCoverageSegments = normalizeComparableBorderSegmentsForDiff(
    expectedPage.tableBorderSegments,
    expectedPage.ruleSegments,
    tolerances.tableRectEdges,
    tableBorderAxes,
  );
  const usedActualIndices = new Set<number>();

  for (const expectedSegment of expectedSegments) {
    const id = buildTableBorderDescriptor(expectedSegment).key;
    const actualIndex = findBestTableBorderMatch(
      expectedSegment,
      actualSegments,
      usedActualIndices,
      tolerances.tableRectEdges,
    );
    if (actualIndex < 0) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "tableBorder",
        id,
        pageIndex: expectedPage.pageIndex,
        field: "presence",
        expected: 1,
        actual: 0,
      });
      continue;
    }
    usedActualIndices.add(actualIndex);

    const actualSegment = actualSegments[actualIndex]!;
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableBorder",
      id,
      pageIndex: expectedPage.pageIndex,
      field: "cross",
      expected: expectedSegment.cross,
      actual: actualSegment.cross,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableBorder",
      id,
      pageIndex: expectedPage.pageIndex,
      field: "start",
      expected: expectedSegment.start,
      actual: actualSegment.start,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableBorder",
      id,
      pageIndex: expectedPage.pageIndex,
      field: "end",
      expected: expectedSegment.end,
      actual: actualSegment.end,
      tolerance: tolerances.tableRectEdges,
    });
  }

  for (const actualSegment of actualPrimarySegments) {
    if (borderSegmentHasMatch(actualSegment, expectedCoverageSegments, tolerances.tableRectEdges)) {
      continue;
    }
    addMismatch(mismatches, summary, {
      bucket: "structural",
      entity: "tableBorder",
      id: buildTableBorderDescriptor(actualSegment).key,
      pageIndex: actualPage.pageIndex,
      field: "presence",
      expected: 0,
      actual: 1,
    });
  }
}

function comparePageRuleSegments(
  expectedPage: GeometryPage,
  actualPage: GeometryPage,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  tolerances: GeometryDiffTolerances,
): void {
  if (!Array.isArray(expectedPage.ruleSegments)) {
    return;
  }

  const actualSegments = normalizeComparableBorderSegmentsForDiff(
    actualPage.ruleSegments,
    actualPage.tableBorderSegments,
    tolerances.tableRectEdges,
    new Set<GeometryBorderSegment["axis"]>(["horizontal"]),
  );
  const actualPrimarySegments = normalizePrimaryBorderSegmentsForDiff(
    actualPage.ruleSegments,
    tolerances.tableRectEdges,
    new Set<GeometryBorderSegment["axis"]>(["horizontal"]),
  );
  const comparableExpectedRuleSegments = isExpectedOnlyDenseRuleGrid(
    expectedPage,
    actualSegments,
    tolerances.tableRectEdges,
  )
    ? []
    : expectedPage.ruleSegments;
  const expectedSegments = normalizeTableBorderSegmentsForDiff(
    comparableExpectedRuleSegments,
    tolerances.tableRectEdges,
  );
  const expectedCoverageSegments = normalizeComparableBorderSegmentsForDiff(
    comparableExpectedRuleSegments,
    expectedPage.tableBorderSegments,
    tolerances.tableRectEdges,
    new Set<GeometryBorderSegment["axis"]>(["horizontal"]),
  );
  const usedActualIndices = new Set<number>();

  for (const expectedSegment of expectedSegments) {
    const id = buildRuleSegmentDescriptor(expectedSegment).key;
    const actualIndex = findBestTableBorderMatch(
      expectedSegment,
      actualSegments,
      usedActualIndices,
      tolerances.tableRectEdges,
    );
    if (actualIndex < 0) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "ruleSegment",
        id,
        pageIndex: expectedPage.pageIndex,
        field: "presence",
        expected: 1,
        actual: 0,
      });
      continue;
    }
    usedActualIndices.add(actualIndex);

    const actualSegment = actualSegments[actualIndex]!;
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "ruleSegment",
      id,
      pageIndex: expectedPage.pageIndex,
      field: "cross",
      expected: expectedSegment.cross,
      actual: actualSegment.cross,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "ruleSegment",
      id,
      pageIndex: expectedPage.pageIndex,
      field: "start",
      expected: expectedSegment.start,
      actual: actualSegment.start,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "ruleSegment",
      id,
      pageIndex: expectedPage.pageIndex,
      field: "end",
      expected: expectedSegment.end,
      actual: actualSegment.end,
      tolerance: tolerances.tableRectEdges,
    });
  }

  for (const actualSegment of actualPrimarySegments) {
    if (borderSegmentHasMatch(actualSegment, expectedCoverageSegments, tolerances.tableRectEdges)) {
      continue;
    }
    addMismatch(mismatches, summary, {
      bucket: "structural",
      entity: "ruleSegment",
      id: buildRuleSegmentDescriptor(actualSegment).key,
      pageIndex: actualPage.pageIndex,
      field: "presence",
      expected: 0,
      actual: 1,
    });
  }
}

function comparePageTableHosts(
  expectedPage: GeometryPage,
  actualPage: GeometryPage,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  tolerances: GeometryDiffTolerances,
): void {
  if (!Array.isArray(expectedPage.tableHosts) || !Array.isArray(actualPage.tableHosts)) {
    return;
  }

  const expectedIndex = buildGroupedIndex(expectedPage.tableHosts, buildTableHostMatchDescriptor);
  const actualIndex = buildGroupedIndex(actualPage.tableHosts, buildTableHostMatchDescriptor);

  for (const [key, items] of expectedIndex) {
    if (items.length > 1) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "tableHost",
        id: key,
        pageIndex: expectedPage.pageIndex,
        field: "duplicate-expected-table-host-key",
        expected: items.length,
        actual: 1,
      });
    }
  }
  for (const [key, items] of actualIndex) {
    if (items.length > 1) {
      addMismatch(mismatches, summary, {
        bucket: "structural",
        entity: "tableHost",
        id: key,
        pageIndex: actualPage.pageIndex,
        field: "duplicate-actual-table-host-key",
        expected: 1,
        actual: items.length,
      });
    }
  }

  const matchedPairs: MatchedPair<GeometryTableHost>[] = [];
  const unmatchedExpected: IndexedMatch<GeometryTableHost>[] = [];
  const unmatchedActual: IndexedMatch<GeometryTableHost>[] = [];
  const keys = new Set([...expectedIndex.keys(), ...actualIndex.keys()]);
  for (const key of [...keys].sort()) {
    const expectedEntries = [...(expectedIndex.get(key) ?? [])].sort(compareIndexedTableHosts);
    const actualEntries = [...(actualIndex.get(key) ?? [])].sort(compareIndexedTableHosts);
    const matchCount = Math.min(expectedEntries.length, actualEntries.length);
    for (let index = 0; index < matchCount; index += 1) {
      matchedPairs.push({
        expected: expectedEntries[index]!,
        actual: actualEntries[index]!,
      });
    }
    unmatchedExpected.push(...expectedEntries.slice(matchCount));
    unmatchedActual.push(...actualEntries.slice(matchCount));
  }

  const sequenceFallback = pairTableHostGeometrySequenceFallbackEntries(
    unmatchedExpected,
    unmatchedActual,
    tolerances.tableRectEdges,
  );
  const rowFallback = pairFallbackEntries(
    sequenceFallback.unmatchedExpected,
    sequenceFallback.unmatchedActual,
    buildTableHostFallbackKey,
    compareIndexedTableHosts,
  );

  for (const pair of [...matchedPairs, ...sequenceFallback.matches, ...rowFallback.matches]) {
    const expectedHost = pair.expected.item;
    const actualHost = pair.actual.item;
    const id = pair.fallbackKey ?? pair.expected.descriptor.key;

    if (pair.fallbackKey) {
      addMismatch(mismatches, summary, {
        bucket: "weak-match",
        entity: "tableHost",
        id,
        pageIndex: expectedHost.pageIndex,
        field: "match-strategy",
        expected: pair.expected.descriptor.key,
        actual: pair.actual.descriptor.key,
        detail: pair.fallbackDetail ?? "matched by source/hostPath/rowIndex after range mismatch",
      });
    }

    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableHost",
      id,
      pageIndex: expectedHost.pageIndex,
      field: "rect.left",
      expected: expectedHost.rect.left,
      actual: actualHost.rect.left,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableHost",
      id,
      pageIndex: expectedHost.pageIndex,
      field: "rect.top",
      expected: expectedHost.rect.top,
      actual: actualHost.rect.top,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableHost",
      id,
      pageIndex: expectedHost.pageIndex,
      field: "rect.right",
      expected: expectedHost.rect.right,
      actual: actualHost.rect.right,
      tolerance: tolerances.tableRectEdges,
    });
    compareNumericField(mismatches, summary, {
      bucket: "geometry",
      entity: "tableHost",
      id,
      pageIndex: expectedHost.pageIndex,
      field: "rect.bottom",
      expected: expectedHost.rect.bottom,
      actual: actualHost.rect.bottom,
      tolerance: tolerances.tableRectEdges,
    });

    compareTableCells(expectedHost, actualHost, mismatches, summary, tolerances, id);
  }

  for (const entry of rowFallback.unmatchedExpected) {
    addMismatch(mismatches, summary, {
      bucket: "structural",
      entity: "tableHost",
      id: entry.descriptor.key,
      pageIndex: entry.item.pageIndex,
      field: "presence",
      expected: true,
      actual: false,
    });
  }
  for (const entry of rowFallback.unmatchedActual) {
    addMismatch(mismatches, summary, {
      bucket: "structural",
      entity: "tableHost",
      id: entry.descriptor.key,
      pageIndex: entry.item.pageIndex,
      field: "presence",
      expected: false,
      actual: true,
    });
  }
}

function compareTableHosts(
  expected: GeometrySnapshot,
  actual: GeometrySnapshot,
  mismatches: GeometryMismatch[],
  summary: GeometryDiffReport["summary"],
  tolerances: GeometryDiffTolerances,
): void {
  const expectedPages = buildPageMap(expected);
  const actualPages = buildPageMap(actual);
  const pageIndexes = new Set([...expectedPages.keys(), ...actualPages.keys()]);

  for (const pageIndex of [...pageIndexes].sort((left, right) => left - right)) {
    const expectedPage = expectedPages.get(pageIndex);
    const actualPage = actualPages.get(pageIndex);
    if (!expectedPage || !actualPage) {
      continue;
    }
    comparePageTableHosts(expectedPage, actualPage, mismatches, summary, tolerances);
    comparePageTableBorders(expectedPage, actualPage, mismatches, summary, tolerances);
    comparePageRuleSegments(expectedPage, actualPage, mismatches, summary, tolerances);
  }
}

export function diffGeometrySnapshots(
  expected: GeometrySnapshot,
  actual: GeometrySnapshot,
  tolerances: Partial<GeometryDiffTolerances> = {},
): GeometryDiffReport {
  const resolvedTolerances = { ...DEFAULT_TOLERANCES, ...tolerances };
  const mismatches: GeometryMismatch[] = [];
  const summary: GeometryDiffReport["summary"] = {
    pageCountExpected: expected.pageCount,
    pageCountActual: actual.pageCount,
    structuralMismatchCount: 0,
    pageAnchorMismatchCount: 0,
    geometryMismatchCount: 0,
    charGeometryMismatchCount: 0,
    weakMatchCount: 0,
  };

  comparePages(expected, actual, mismatches, summary, resolvedTolerances);
  compareLines(expected, actual, mismatches, summary, resolvedTolerances);
  compareObjects(expected, actual, mismatches, summary, resolvedTolerances);
  compareTableHosts(expected, actual, mismatches, summary, resolvedTolerances);

  return {
    sampleId: actual.sampleId || expected.sampleId,
    version: GEOMETRY_DIFF_REPORT_VERSION,
    standardVersion: GEOMETRY_STRICT_STANDARD_VERSION,
    ok: mismatches.length === 0,
    summary,
    mismatches,
  };
}
