import type { Range, Rect } from "../../doc_viewupdater/types";
import type { LayoutDocument } from "../document/layout-document";
import { PropertyResolver, type ResolvedPapx } from "../document/property-resolver";
import { computeRenderGlyphGeometry } from "../line-md";
import { isCJKChar } from "../render/svg-utils";
import { calcBaselinePos, getBaselineAlign } from "../layout/line-spacing";
import type {
  LayoutFloatingImage,
  LayoutFloatingShape,
  LayoutFloatingTable,
  LayoutLine,
  LayoutPage,
  LayoutTableRowHost,
} from "../types";
import { twipsToPixels } from "../types";

type NestedPositionedHostExportLine = LayoutLine & {
  isNestedPositionedHost?: boolean;
  nestedPositionedHostSidecarRef?: unknown;
};

type NestedPositionedHostSidecarRef = {
  startPos?: number;
  endPos?: number;
  sliceRef?: {
    startPos: number;
    endPos: number;
  };
  hostInnerRowGeometry?: unknown;
  innerTableHeight?: number;
  innerTableWidth?: number;
};

type NestedPositionedHostCarrierEntry = {
  sidecar: NestedPositionedHostSidecarRef;
  tableId?: number;
  rowIndex: number;
  cellIndex: number;
  innerTableId?: number;
  pageIndex: number;
  innerTableHeight?: number;
  innerTableWidth?: number;
};

type LayoutPageWithNestedPositionedHosts = LayoutPage & {
  nestedPositionedHosts?: NestedPositionedHostCarrierEntry[];
};

export type HostLineParent =
  | { kind: "floating-shape"; objectRange: [number, number] }
  | { kind: "main-root" };

export type FloatingAnchorNormalizationKind =
  | "passthrough"
  | "page-relative-empty-standalone"
  | "paragraph-relative-inline-text"
  | "paragraph-relative-empty-standalone"
  | "paragraph-relative-empty-section-closing";

export const GEOMETRY_SNAPSHOT_SCHEMA_VERSION = 2 as const;
export const GEOMETRY_STRICT_STANDARD_VERSION = "strict-2026-04-19" as const;
export type GeometrySnapshotProducer = "openword" | "wps";

type GeometrySnapshotVersionProbe = {
  sampleId?: string;
  producer?: unknown;
  version?: unknown;
  standardVersion?: unknown;
};

const TAIL_PUNC_STR = "!%),.:;>?]}\u00A2\u00A8\u00B0\u00B7\u02C7\u02C9\u2015\u2016\u2019\u201D\u2026\u2030\u2032\u2033\u203A\u2103\u2236\u3001\u3002\u3003\u3005\u3009\u300B\u300D\u300F\u3011\u3015\u3017\u301E\uFE36\uFE3A\uFE3E\uFE40\uFE44\uFE5A\uFE5C\uFE5E\uFF01\uFF02\uFF05\uFF07\uFF09\uFF0C\uFF0E\uFF1A\uFF1B\uFF1F\uFF3D\uFF40\uFF5C\uFF5D\uFF5E\uFFE0";
const TAIL_COMPRESS_PUNC = new Set(TAIL_PUNC_STR.split(""));

function isNestedPositionedHostLine(line: LayoutLine): boolean {
  return (line as NestedPositionedHostExportLine).isNestedPositionedHost === true;
}

function getNestedPositionedHostSidecarRef(line: LayoutLine): unknown {
  return (line as NestedPositionedHostExportLine).nestedPositionedHostSidecarRef;
}

export function resolveHostLineParent(line: LayoutLine): HostLineParent {
  if (!isNestedPositionedHostLine(line)) {
    return { kind: "main-root" };
  }
  const sidecarRef = getNestedPositionedHostSidecarRef(line) as NestedPositionedHostSidecarRef | undefined;
  const startPos = sidecarRef?.sliceRef?.startPos;
  const endPos = sidecarRef?.sliceRef?.endPos;
  if (
    typeof startPos === "number"
    && typeof endPos === "number"
    && Array.isArray(sidecarRef?.hostInnerRowGeometry)
  ) {
    return { kind: "floating-shape", objectRange: [startPos, endPos] };
  }
  return { kind: "main-root" };
}

function collectNestedPositionedHostObjects(
  page: LayoutPage,
  usedObjectIds: Set<string>,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): PageObjectBundle {
  const refs: GeometryObjectRef[] = [];
  const objects: GeometryObject[] = [];
  const entries = (page as LayoutPageWithNestedPositionedHosts).nestedPositionedHosts ?? [];
  const seen = new Set<string>();

  for (const entry of entries) {
    const sidecar = entry.sidecar;
    const startPos = sidecar.sliceRef?.startPos ?? sidecar.startPos;
    const endPos = sidecar.sliceRef?.endPos ?? sidecar.endPos;
    const width = entry.innerTableWidth ?? sidecar.innerTableWidth;
    const height = entry.innerTableHeight ?? sidecar.innerTableHeight;
    if (
      typeof startPos !== "number"
      || typeof endPos !== "number"
      || typeof width !== "number"
      || typeof height !== "number"
      || width <= 0
      || height <= 0
    ) {
      continue;
    }
    const key = `${startPos}:${endPos}:${entry.innerTableId ?? ""}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    const rawRange = { pos: startPos, len: Math.max(0, endPos - startPos) };
    const rawAnchorRange = { pos: startPos, len: 1 };
    const range = mapRangeByEndpoints(rawRange, layoutDocument);
    const anchorRange = mapRangeByEndpoints(rawAnchorRange, layoutDocument);
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      "floating-shape",
      buildObjectIdentityToken("floating-shape", range, anchorRange, undefined, objects.length),
    );
    refs.push({ objectId });
    objects.push({
      objectId,
      pageIndex: page.pageIndex,
      kind: "floating-shape",
      rect: {
        left: 0,
        top: 0,
        right: width,
        bottom: Math.ceil(height),
      },
      range,
      anchorRange,
      wrapMode: "0",
    });
  }

  return { refs, objects, textboxLines: [] };
}

export interface GeometrySnapshot {
  sampleId: string;
  sourcePath?: string;
  producer: GeometrySnapshotProducer;
  version: typeof GEOMETRY_SNAPSHOT_SCHEMA_VERSION;
  standardVersion: typeof GEOMETRY_STRICT_STANDARD_VERSION;
  pageCount: number;
  pages: GeometryPage[];
  objects: GeometryObject[];
  metadata?: Record<string, unknown>;
}

export interface GeometryPage {
  pageIndex: number;
  pageNum: number;
  outerRect: Rect;
  mainRange?: Range;
  lines: GeometryLine[];
  objects: GeometryObjectRef[];
  tableHosts?: GeometryTableHost[];
  tableBorderSegments?: GeometryBorderSegment[];
}

export interface GeometryLine {
  lineId: string;
  pageIndex: number;
  range: Range;
  rect: Rect;
  renderedTextRect?: Rect;
  baseline?: number;
  ascent?: number;
  descent?: number;
  glyphGroups?: GeometryGlyphGroup[];
  layoutType?: "TextLine" | "TableLine" | string;
  policy?: string;
  hostPath?: string;
  textDigest?: string;
  source?: "main" | "header" | "footer" | "footnote" | "endnote" | "textbox";
}

export interface GeometryGlyphGroup {
  x: number;
  dispOffsetX: number;
  widthSum: number;
  charCount?: number;
  text?: string;
}

export interface GeometryObjectRef {
  objectId: string;
}

export interface GeometryObject {
  objectId: string;
  pageIndex: number;
  kind: string;
  rect: Rect;
  range?: Range;
  anchorRange?: Range;
  wrapMode?: string;
  textDigest?: string;
}

export interface GeometryTableHost {
  tableHostId: string;
  pageIndex: number;
  rowIndex: number;
  source?: GeometryLine["source"];
  hostPath?: string;
  range?: Range;
  rect: Rect;
  cells: GeometryTableCell[];
}

export interface GeometryTableCell {
  tableCellId: string;
  pageIndex: number;
  cellIndex: number;
  range?: Range;
  rect: Rect;
  clipRect?: Rect;
  renderedTextRect?: Rect;
  lineBoxRect?: Rect;
  contentRect?: Rect;
  textDigest?: string;
  lineCount?: number;
  hasVisibleText?: boolean;
}

export interface GeometryBorderSegment {
  axis: "horizontal" | "vertical";
  start: number;
  end: number;
  cross: number;
}

export interface ExportGeometrySnapshotOptions {
  sampleId: string;
  sourcePath?: string;
  documentText?: string;
  layoutDocument?: (
    Pick<LayoutDocument, "getChpxAt" | "getChpxRunIndexAt" | "getPapxAt" | "getFontMetricsByName">
    & { mapTextPositionToPureText?: (pos: number) => number }
  );
}

export function describeGeometrySnapshotStandard(
  snapshot: GeometrySnapshotVersionProbe | null | undefined,
): string {
  if (!snapshot || typeof snapshot !== "object") {
    return "missing snapshot payload";
  }
  const sampleId = typeof snapshot.sampleId === "string" ? snapshot.sampleId : "unknown-sample";
  const producer = typeof snapshot.producer === "string" ? snapshot.producer : "unknown-producer";
  const version = typeof snapshot.version === "number" ? snapshot.version : "missing";
  const standardVersion = typeof snapshot.standardVersion === "string"
    ? snapshot.standardVersion
    : "missing";
  return `${sampleId} producer=${producer} version=${version} standardVersion=${standardVersion}`;
}

export function isCurrentStrictGeometrySnapshot(
  snapshot: GeometrySnapshotVersionProbe | null | undefined,
): snapshot is GeometrySnapshot {
  return Boolean(
    snapshot
      && snapshot.version === GEOMETRY_SNAPSHOT_SCHEMA_VERSION
      && snapshot.standardVersion === GEOMETRY_STRICT_STANDARD_VERSION,
  );
}

export function assertCurrentStrictGeometrySnapshot(
  snapshot: GeometrySnapshotVersionProbe | null | undefined,
  label = "geometry snapshot",
): asserts snapshot is GeometrySnapshot {
  if (isCurrentStrictGeometrySnapshot(snapshot)) {
    return;
  }
  throw new Error(
    `${label} is not usable as a strict baseline: ${describeGeometrySnapshotStandard(snapshot)}; `
    + `expected version=${GEOMETRY_SNAPSHOT_SCHEMA_VERSION} `
    + `standardVersion=${GEOMETRY_STRICT_STANDARD_VERSION}`,
  );
}

interface PageObjectBundle {
  refs: GeometryObjectRef[];
  objects: GeometryObject[];
  textboxLines: GeometryLine[];
  textboxTableHosts: GeometryTableHost[];
}

interface RectBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface TextboxLineContext {
  clipRect?: RectBounds;
  pageWidth: number;
  rawHostRange?: Range;
  lineCount?: number;
}

const SUSPICIOUS_TEXTBOX_WIDTH_MULTIPLIER = 4;
const DECORATIVE_FIELD_LINE_HEIGHT_EM = 1.3541666667;
const DECORATIVE_FIELD_LINE_DESCENT_EM = 0.3658333333;
const TRANSPOSE_GROUP_BASELINE_DESCENT_BIAS = 0.8;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function sortGeometryBorderSegments(
  left: GeometryBorderSegment,
  right: GeometryBorderSegment,
): number {
  if (left.axis !== right.axis) {
    return left.axis.localeCompare(right.axis, "en");
  }
  if (left.cross !== right.cross) {
    return left.cross - right.cross;
  }
  if (left.start !== right.start) {
    return left.start - right.start;
  }
  return left.end - right.end;
}

function normalizeGeometryBorderSegment(
  axis: GeometryBorderSegment["axis"],
  start: number,
  end: number,
  cross: number,
): GeometryBorderSegment | undefined {
  const normalizedStart = round2(Math.min(start, end));
  const normalizedEnd = round2(Math.max(start, end));
  const normalizedCross = round2(cross);
  if (!(normalizedEnd > normalizedStart)) {
    return undefined;
  }
  return {
    axis,
    start: normalizedStart,
    end: normalizedEnd,
    cross: normalizedCross,
  };
}

function collectGeometryBorderSegmentsFromSvgFragments(
  fragments: string[] | undefined,
): GeometryBorderSegment[] | undefined {
  if (!fragments || fragments.length === 0) {
    return undefined;
  }

  const segments: GeometryBorderSegment[] = [];
  const seen = new Set<string>();
  const linePattern = /<line\b[^>]*\bx1="([^"]+)"[^>]*\by1="([^"]+)"[^>]*\bx2="([^"]+)"[^>]*\by2="([^"]+)"/g;
  for (const fragment of fragments) {
    let match: RegExpExecArray | null;
    while ((match = linePattern.exec(fragment)) !== null) {
      const x1 = Number.parseFloat(match[1] ?? "");
      const y1 = Number.parseFloat(match[2] ?? "");
      const x2 = Number.parseFloat(match[3] ?? "");
      const y2 = Number.parseFloat(match[4] ?? "");
      if (
        !Number.isFinite(x1)
        || !Number.isFinite(y1)
        || !Number.isFinite(x2)
        || !Number.isFinite(y2)
      ) {
        continue;
      }
      const isHorizontal = Math.abs(y1 - y2) <= 0.01;
      const isVertical = Math.abs(x1 - x2) <= 0.01;
      if (!isHorizontal && !isVertical) {
        continue;
      }
      const segment = isHorizontal
        ? normalizeGeometryBorderSegment("horizontal", x1, x2, y1)
        : normalizeGeometryBorderSegment("vertical", y1, y2, x1);
      if (!segment) {
        continue;
      }
      const key = [
        segment.axis,
        segment.start,
        segment.end,
        segment.cross,
      ].join(":");
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      segments.push(segment);
    }
  }

  return segments.length > 0
    ? segments.sort(sortGeometryBorderSegments)
    : undefined;
}

function fnv1a32(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function buildTextDigest(text: string): string | undefined {
  if (!text) return undefined;
  return fnv1a32(text);
}

function normalizeVisibleText(text: string): string {
  return text.replace(/[\b\r\n\u0001\u00f7]/g, "");
}

function isTextboxTableBoundaryChar(char: string | undefined): boolean {
  return char === "\r" || char === "\x07";
}

function isTextboxSingleLineHostTextLine(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  documentText: string | undefined,
  textboxContext?: TextboxLineContext,
): boolean {
  const hostRange = textboxContext?.rawHostRange;
  return source === "textbox"
    && !!documentText
    && !line.isTableLine
    && !line.cellTransform
    && textboxContext?.lineCount === 1
    && !!hostRange
    && line.range.begin === hostRange.pos
    && line.range.end === hostRange.pos + hostRange.len
    && line.range.begin > 0
    && documentText[line.range.begin - 1] === "\r";
}

function isTextboxContinuationTableLine(
  line: LayoutLine,
  previousLine: LayoutLine | undefined,
  source: GeometryLine["source"] | undefined,
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (
    source !== "textbox"
    || !documentText
    || !layoutDocument?.getPapxAt
    || !line.isTableLine
    || !!line.cellTransform
    || line.beforeSpace !== 0
    || line.range.begin <= 0
    || isTextboxTableBoundaryChar(documentText[line.range.begin - 1])
  ) {
    return false;
  }

  if (!previousLine || !previousLine.isTableLine || !!previousLine.cellTransform) {
    return false;
  }

  if (previousLine.range.end !== line.range.begin) {
    return false;
  }

  const previousPapx = layoutDocument.getPapxAt(previousLine.range.begin);
  const currentPapx = layoutDocument.getPapxAt(line.range.begin);
  return previousPapx.paraId !== undefined && previousPapx.paraId === currentPapx.paraId;
}

function getRawLineRange(
  line: LayoutLine,
  source?: GeometryLine["source"],
  documentText?: string,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
  textboxContext?: TextboxLineContext,
  previousLine?: LayoutLine,
): Range {
  let pos = line.range.begin;
  if (
    source === "textbox"
    && line.isTableLine
    && documentText
    && pos > 0
    && isTextboxTableBoundaryChar(documentText[pos - 1])
  ) {
    pos -= 1;
  } else if (isTextboxSingleLineHostTextLine(line, source, documentText, textboxContext)) {
    pos -= 1;
  } else if (isTextboxContinuationTableLine(line, previousLine, source, documentText, layoutDocument)) {
    pos -= 1;
  }
  return {
    pos,
    len: Math.max(0, line.range.end - line.range.begin),
  };
}

function mapRangeByStartPos(
  range: Range,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): Range {
  const mappedPos = layoutDocument?.mapTextPositionToPureText?.(range.pos) ?? range.pos;
  return {
    pos: mappedPos,
    len: range.len,
  };
}

function mapRangeByEndpoints(
  range: Range | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): Range | undefined {
  if (!range) {
    return undefined;
  }
  const mappedPos = layoutDocument?.mapTextPositionToPureText?.(range.pos) ?? range.pos;
  const rawEnd = range.pos + range.len;
  const mappedEnd = layoutDocument?.mapTextPositionToPureText?.(rawEnd) ?? rawEnd;
  return {
    pos: mappedPos,
    len: Math.max(0, mappedEnd - mappedPos),
  };
}

function toRect(left: number, top: number, width: number, height: number): Rect {
  return {
    left: round2(left),
    top: round2(top),
    right: round2(left + width),
    bottom: round2(top + height),
  };
}

function toRectBounds(left: number, top: number, width: number, height: number): RectBounds {
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
  };
}

function extractLineText(line: LayoutLine): string {
  return line.glyphs.map((glyph) => glyph.char).join("");
}

function extractRawLineText(line: LayoutLine, documentText: string | undefined): string | undefined {
  if (!documentText) return undefined;
  const range = getRawLineRange(line);
  if (range.len <= 0) return "";
  return documentText.slice(range.pos, range.pos + range.len);
}

function resolveLineTextDigest(line: LayoutLine, documentText: string | undefined): string | undefined {
  return buildTextDigest(extractLineText(line));
}

function resolveDecorativeLineTextDigest(
  line: LayoutLine,
  source: GeometryLine["source"],
  documentText: string | undefined,
): string | undefined {
  const rawText = extractRawLineText(line, documentText);
  if (isDecorativeSdtFieldLineRawText(rawText, source)) {
    return buildTextDigest(normalizeVisibleText(rawText));
  }
  return resolveLineTextDigest(line, documentText);
}

function isDecorativeSdtFieldLineRawText(
  rawText: string | undefined,
  source: GeometryLine["source"],
): boolean {
  if ((source !== "header" && source !== "footer") || !rawText) {
    return false;
  }
  return rawText.includes("\x03")
    && rawText.includes("\x04")
    && rawText.includes("\x13")
    && rawText.includes("\x14")
    && rawText.includes("\x15");
}

function isDecorativeFieldBackedLine(
  line: LayoutLine,
  source: GeometryLine["source"],
  documentText: string | undefined,
): boolean {
  if (line.glyphs.length === 0) {
    return false;
  }
  return isDecorativeSdtFieldLineRawText(extractRawLineText(line, documentText), source);
}

function getMaxGlyphFontSize(line: LayoutLine): number | undefined {
  let maxFontSize = 0;
  for (const glyph of line.glyphs) {
    maxFontSize = Math.max(maxFontSize, glyph.font.sizePx);
  }
  return maxFontSize > 0 ? maxFontSize : undefined;
}

function adjustDecorativeFieldRect(
  rect: Rect,
  line: LayoutLine,
  source: GeometryLine["source"],
  documentText: string | undefined,
): Rect {
  if (!isDecorativeFieldBackedLine(line, source, documentText)) {
    return rect;
  }
  const fontSize = getMaxGlyphFontSize(line);
  if (!fontSize) {
    return rect;
  }
  return {
    ...rect,
    top: round2(rect.bottom - fontSize * DECORATIVE_FIELD_LINE_HEIGHT_EM),
  };
}

function getRawLineText(
  line: LayoutLine,
  documentText: string | undefined,
): string | undefined {
  if (!documentText) {
    return undefined;
  }
  return documentText.slice(line.range.begin, line.range.end);
}

function isBoundaryOnlyLine(
  line: LayoutLine,
  documentText: string | undefined,
): boolean {
  const rawText = getRawLineText(line, documentText);
  return line.glyphs.length === 0 && (rawText === "\r" || rawText === "\x07");
}

function canResolvePropertyBag(
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): layoutDocument is LayoutDocument {
  return typeof layoutDocument?.getPapxAt === "function"
    && typeof layoutDocument?.getChpxAt === "function"
    && typeof layoutDocument?.getNormalStyle === "function"
    && typeof layoutDocument?.getStyleById === "function"
    && typeof layoutDocument?.getFontName === "function"
    && typeof layoutDocument?.isInHyperlinkResult === "function";
}

function resolveLinePapx(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): Pick<
  ResolvedPapx,
  "alignMode" | "textAlign" | "lineSpacing" | "baseStyleId" | "keepNext" | "keepLines" | "pageBreakBefore"
> | undefined {
  if (canResolvePropertyBag(layoutDocument)) {
    return new PropertyResolver(layoutDocument).resolvePapx(line.range.begin);
  }
  const rawPapx = layoutDocument?.getPapxAt?.(line.range.begin);
  if (!rawPapx) {
    return undefined;
  }
  return {
    alignMode: rawPapx.alignMode ?? 0,
    textAlign: rawPapx.textAlign ?? 0,
    lineSpacing: rawPapx.lineSpacing,
    baseStyleId: rawPapx.baseStyleId,
    keepNext: rawPapx.keepNext ?? false,
    keepLines: rawPapx.keepLines ?? false,
    pageBreakBefore: rawPapx.pageBreakBefore ?? false,
  };
}

function resolveLineFontSizePx(
  pos: number,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): number | undefined {
  if (canResolvePropertyBag(layoutDocument)) {
    const fontSizePx = new PropertyResolver(layoutDocument).resolveChpx(pos).font.sizePx;
    return fontSizePx > 0 ? fontSizePx : undefined;
  }
  const rawChpx = layoutDocument?.getChpxAt?.(pos);
  const rawFontSize = rawChpx?.fontSizeNormal ?? rawChpx?.fontSizeCs;
  if (typeof rawFontSize !== "number" || rawFontSize <= 0) {
    return undefined;
  }
  return rawFontSize / 15;
}

function hasVisibleLineGlyphContent(line: LayoutLine): boolean {
  return line.glyphs.some((glyph) => glyph.isInlineObject || glyph.char.trim().length > 0);
}

function isCenteredSingleLineCoverHeading(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  const papx = resolveLinePapx(line, layoutDocument);
  return !!papx
    && line.alignment === 1
    && line.isParaFirst
    && line.isParaLast
    && hasVisibleLineGlyphContent(line)
    && !line.glyphs.some((glyph) => glyph.isInlineObject)
    && papx.baseStyleId === undefined
    && !papx.keepNext
    && !papx.keepLines
    && !papx.pageBreakBefore
    && papx.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value >= 480;
}

function resolveBoundaryOnlyLineRect(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  documentText: string | undefined,
  previousLine?: LayoutLine,
): Rect | undefined {
  if (!isBoundaryOnlyLine(line, documentText)) {
    return undefined;
  }
  const papx = resolveLinePapx(line, layoutDocument);
  if (papx?.lineSpacing?.rule === "exact") {
    const height = twipsToPixels(papx.lineSpacing.value);
    if (line.rect.height <= height + 1) {
      return undefined;
    }
    return {
      left: round2(line.rect.left),
      top: round2(line.rect.top),
      right: round2(line.rect.left + line.rect.width),
      bottom: round2(line.rect.top + height),
    };
  }

  if (
    (source !== "header" && source !== "footer")
    || !previousLine
    || !hasVisibleLineGlyphContent(previousLine)
    || papx?.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 240
    || (papx.textAlign ?? 0) !== 0
    || line.isTableLine
  ) {
    return undefined;
  }

  const paraMarkPos = Math.max(line.range.begin, line.range.end - 1);
  const fontSizePx = resolveLineFontSizePx(paraMarkPos, layoutDocument);
  if (!(fontSizePx && fontSizePx > 0)) {
    return undefined;
  }
  const height = fontSizePx * 1.15;
  if (Math.abs(line.rect.height - height) <= 0.5) {
    return undefined;
  }
  return {
    left: round2(line.rect.left),
    top: round2(line.rect.top),
    right: round2(line.rect.left + line.rect.width),
    bottom: round2(line.rect.top + height),
  };
}

function resolveBoundaryOnlyLineHeightDelta(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  documentText: string | undefined,
): number {
  const normalizedRect = resolveBoundaryOnlyLineRect(line, undefined, layoutDocument, documentText);
  if (!normalizedRect) {
    return 0;
  }
  return line.rect.height - (normalizedRect.bottom - normalizedRect.top);
}

function resolvePrecedingBoundaryOnlyShift(
  line: LayoutLine,
  previousLine: LayoutLine | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  documentText: string | undefined,
): number {
  if (!line.isTableLine || !previousLine?.isTableLine) {
    return 0;
  }
  if (previousLine.range.end !== line.range.begin) {
    return 0;
  }
  const delta = resolveBoundaryOnlyLineHeightDelta(previousLine, layoutDocument, documentText);
  if (delta <= 1) {
    return 0;
  }
  const expectedTop = previousLine.rect.top + previousLine.rect.height;
  if (Math.abs(line.rect.top - expectedTop) > 1) {
    return 0;
  }
  return delta;
}

function resolveGeometryLineBaseline(
  line: LayoutLine,
  rect: Rect,
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
  previousLine?: LayoutLine,
): number {
  if (isDecorativeFieldBackedLine(line, source, documentText)) {
    const fontSize = getMaxGlyphFontSize(line);
    if (fontSize) {
      return round2(rect.bottom - fontSize * DECORATIVE_FIELD_LINE_DESCENT_EM);
    }
  }
  if (isBoundaryOnlyLine(line, documentText)) {
    const papx = resolveLinePapx(line, layoutDocument);
    const shouldUseSpacingBaseline = papx?.lineSpacing?.rule === "exact"
      ? Math.abs((rect.bottom - rect.top) - line.rect.height) > 1
      : papx?.lineSpacing?.rule === "auto" && (papx.textAlign ?? 0) === 0;
    if (shouldUseSpacingBaseline) {
      const lineHeight = rect.bottom - rect.top;
      const baselineOffset = calcBaselinePos(
        getBaselineAlign(papx.lineSpacing, papx.textAlign),
        lineHeight,
        line.ascent,
        line.descent,
      );
      return round2(rect.top + baselineOffset);
    }
  }
  if (isCenteredSingleLineCoverHeading(line, layoutDocument)) {
    const trimmedHeight = rect.bottom - rect.top;
    const removedHeight = Math.max(0, line.rect.height - trimmedHeight);
    return round2(line.rect.top + line.baseline - removedHeight / 2);
  }
  const shift = resolvePrecedingBoundaryOnlyShift(line, previousLine, layoutDocument, documentText);
  return round2(line.rect.top + line.baseline - shift);
}

function getGlyphRight(line: LayoutLine): number | undefined {
  if (line.glyphs.length === 0) return undefined;
  const renderRight = Math.max(
    ...line.glyphs.map((glyph) =>
      glyph.x + (glyph.renderWidth ?? glyph.objectWidth ?? glyph.width)
    ),
  );
  const trailingVisibleGlyph = [...line.glyphs].reverse().find((glyph) => {
    const char = glyph.char;
    return char !== "\r" && char !== "\n" && char !== "\b" && char !== "\u0001" && char !== "\u00f7";
  });
  if (
    line.isTableLine
    && trailingVisibleGlyph
    && TAIL_COMPRESS_PUNC.has(trailingVisibleGlyph.char)
    && (trailingVisibleGlyph.renderWidth ?? trailingVisibleGlyph.objectWidth ?? trailingVisibleGlyph.width)
      > trailingVisibleGlyph.width
  ) {
    return Math.max(
      ...line.glyphs.map((glyph) => glyph.x + getGlyphAdvanceWidth(glyph)),
    );
  }
  return renderRight;
}

function getGlyphBounds(line: LayoutLine): RectBounds | undefined {
  const firstGlyph = line.glyphs[0];
  const glyphRight = getGlyphRight(line);
  if (!firstGlyph || glyphRight === undefined) return undefined;
  return {
    left: line.rect.left + firstGlyph.x,
    top: line.rect.top,
    right: line.rect.left + glyphRight,
    bottom: line.rect.top + line.rect.height,
  };
}

function getCenteredSingleLineCoverHeadingRect(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): RectBounds | undefined {
  if (!isCenteredSingleLineCoverHeading(line, layoutDocument)) {
    return undefined;
  }
  const glyphBounds = getGlyphBounds(line);
  if (!glyphBounds) {
    return undefined;
  }
  const naturalHeight = line.ascent + line.descent;
  if (!(naturalHeight > 0) || naturalHeight >= line.rect.height - 1) {
    return undefined;
  }
  return {
    left: glyphBounds.left,
    top: line.rect.top,
    right: glyphBounds.right,
    bottom: line.rect.top + naturalHeight,
  };
}

function getGlyphDisplayOffsetX(line: LayoutLine, glyphIndex: number): number {
  let offset = 0;
  for (const entry of line.lineMdInfo?.dOffsetList ?? []) {
    if (entry.idx === glyphIndex) {
      offset += entry.dOffset;
    }
  }
  return offset;
}

function getGlyphAdvanceWidth(glyph: LayoutLine["glyphs"][number]): number {
  const width = glyph.width ?? glyph.objectWidth ?? 0;
  return Number.isFinite(width) ? width : 0;
}

function getRenderGlyphAdvanceWidth(
  glyph: LayoutLine["glyphs"][number],
  renderGlyph: { width: number },
): number {
  const width = renderGlyph.width ?? glyph.renderWidth ?? getGlyphAdvanceWidth(glyph);
  return Number.isFinite(width) ? width : 0;
}

type GeometryGlyphClass =
  | "control"
  | "tab"
  | "space"
  | "punct"
  | "latin-upper"
  | "latin-lower"
  | "latin-digit"
  | "cjk-word"
  | "other-word"
  | "symbol";

function classifyGlyphGroupChar(char: string): GeometryGlyphClass {
  if (char === "\t") return "tab";
  if (char === "\r" || char === "\n" || char === "\b" || char === "\u0001" || char === "\u00f7") {
    return "control";
  }
  if (char === " " || char === "\u00a0" || char === "\u3000") {
    return "space";
  }
  if (/^\p{P}$/u.test(char)) {
    return "punct";
  }

  const charCode = char.charCodeAt(0);
  if (isCJKChar(charCode)) {
    return "cjk-word";
  }
  if (/^[A-Z]$/.test(char)) {
    return "latin-upper";
  }
  if (/^[a-z]$/.test(char)) {
    return "latin-lower";
  }
  if (/^[0-9]+$/.test(char)) {
    return "latin-digit";
  }
  if (/^[\p{L}\p{N}]+$/u.test(char)) {
    return "other-word";
  }
  return "symbol";
}

function isGlyphGroupSingleton(groupClass: GeometryGlyphClass): boolean {
  return (
    groupClass === "control" ||
    groupClass === "tab" ||
    groupClass === "space" ||
    groupClass === "punct" ||
    groupClass === "symbol"
  );
}

function getGlyphGroupStyleKey(glyph: LayoutLine["glyphs"][number]): string {
  return [
    glyph.font.family,
    glyph.font.sizePx,
    glyph.font.bold ? "1" : "0",
    glyph.font.italic ? "1" : "0",
    glyph.color,
    glyph.scriptPos ?? 0,
    glyph.characterScale ?? 100,
    glyph.verticalShift ?? 0,
    glyph.eastAsiaLanguage ?? "",
    glyph.bidiLevel ?? 0,
  ].join("\u0001");
}

function getGlyphGroupChpxKey(
  glyph: LayoutLine["glyphs"][number],
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): string {
  if (!layoutDocument) {
    return "";
  }
  // WPS glyphGroupInfos never span chpx run boundaries: two adjacent glyphs
  // with different chpx runs (e.g. runs differing only in `w:spacing`) land
  // in different groups even when their font/script class match. Keying on
  // the chpx run index captures this independently of which fields differ.
  const runIndex = layoutDocument.getChpxRunIndexAt?.(glyph.position) ?? -1;
  return `chpxRun:${runIndex}`;
}

function buildGlyphGroups(
  line: LayoutLine,
  xOriginLeft = 0,
  documentText?: string,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): GeometryGlyphGroup[] | undefined {
  const renderGlyphs = computeRenderGlyphGeometry(line);
  const glyphGroups: GeometryGlyphGroup[] = [];
  let glyphOriginLeft = xOriginLeft;
  if (line.isTableLine || line.cellTransform) {
    const shouldPreferOuterOrigin = line.alignment === 1
      && (line.glyphs[0]?.x ?? 0) > 0
      && line.rect.left < xOriginLeft;
    glyphOriginLeft = shouldPreferOuterOrigin ? xOriginLeft : line.rect.left;
    const papx = layoutDocument?.getPapxAt?.(line.range.begin);
    const isRTL = papx?.bidi === true;
    const resolvedLeftIndentTw = isRTL
      ? (papx?.rightIndent ?? papx?.rightIndentAbs ?? 0)
      : (papx?.leftIndent ?? papx?.leftIndentAbs ?? 0);
    const leftIndentPx = twipsToPixels(resolvedLeftIndentTw);
    const resolvedFirstLineIndentTw = papx?.firstLineIndent ?? papx?.firstLineIndentAbs;
    const firstLineIndentPx = resolvedFirstLineIndentTw !== undefined
      ? twipsToPixels(resolvedFirstLineIndentTw)
      : (line.firstLineIndentPx ?? 0);
    glyphOriginLeft -= leftIndentPx;
    if (line.isParaFirst && firstLineIndentPx > 0) {
      glyphOriginLeft -= firstLineIndentPx;
    } else if (!line.isParaFirst && firstLineIndentPx < 0) {
      glyphOriginLeft -= firstLineIndentPx;
    }
  }
  let currentGroup:
    | (GeometryGlyphGroup & {
      class: GeometryGlyphClass;
      styleKey: string;
      advanceRight: number;
      right: number;
    })
    | undefined;

  for (let glyphIndex = 0; glyphIndex < line.glyphs.length; glyphIndex += 1) {
    const glyph = line.glyphs[glyphIndex]!;
    const renderGlyph = renderGlyphs[glyphIndex];
    if (!renderGlyph) continue;

    const char = glyph.char;
    const groupClass = classifyGlyphGroupChar(char);
    const styleKey = [
      getGlyphGroupStyleKey(glyph),
      getGlyphGroupChpxKey(glyph, layoutDocument),
    ].join("\u0001");
    const dispOffsetX = getGlyphDisplayOffsetX(line, glyphIndex);
    const nominalX = renderGlyph.x - glyphOriginLeft - dispOffsetX;
    const nominalAdvanceRight = nominalX + getGlyphAdvanceWidth(glyph);
    const nominalRight = nominalX + getRenderGlyphAdvanceWidth(glyph, renderGlyph);

    const canMerge = currentGroup &&
      !isGlyphGroupSingleton(groupClass) &&
      currentGroup.class === groupClass &&
      currentGroup.styleKey === styleKey;

    if (!canMerge) {
      currentGroup = {
        x: nominalX,
        dispOffsetX,
        widthSum: nominalRight - nominalX,
        charCount: 1,
        text: char || undefined,
        class: groupClass,
        styleKey,
        advanceRight: nominalAdvanceRight,
        right: nominalRight,
      };
      glyphGroups.push(currentGroup);
      continue;
    }

    currentGroup.advanceRight = Math.max(currentGroup.advanceRight, nominalAdvanceRight);
    currentGroup.right = Math.max(currentGroup.right, nominalRight);
    currentGroup.widthSum = currentGroup.right - currentGroup.x;
    currentGroup.charCount = (currentGroup.charCount ?? 0) + 1;
    currentGroup.text = `${currentGroup.text ?? ""}${char}`;
  }

  const trailingChar = documentText?.slice(line.range.begin, line.range.end).at(-1);
  const normalizedTrailingBreak = trailingChar === "\x07" ? "\r" : trailingChar;
  const shouldAddTrailingBreak = normalizedTrailingBreak === "\r" || normalizedTrailingBreak === "\n";
  if (shouldAddTrailingBreak) {
    const lastGroup = glyphGroups.at(-1);
    const papx = resolveLinePapx(line, layoutDocument);
    const emptyLineControlX = !line.cellTransform
      ? papx?.alignMode === 1
        ? line.rect.width / 2
        : papx?.alignMode === 2
          ? line.rect.width
          : 0
      : 0;
    if (!lastGroup) {
      glyphGroups.push({
        x: emptyLineControlX,
        dispOffsetX: 0,
        widthSum: 0,
        charCount: 1,
        text: normalizedTrailingBreak,
        class: "control",
        styleKey: "",
        right: emptyLineControlX,
      });
    } else if (lastGroup.class !== "control" || lastGroup.text !== normalizedTrailingBreak) {
      glyphGroups.push({
        x: lastGroup.advanceRight,
        dispOffsetX: 0,
        widthSum: 0,
        charCount: 1,
        text: normalizedTrailingBreak,
        class: "control",
        styleKey: "",
        advanceRight: lastGroup.advanceRight,
        right: lastGroup.advanceRight,
      });
    }
  }

  for (let index = 0; index < glyphGroups.length - 1; index += 1) {
    const group = glyphGroups[index]!;
    const nextGroup = glyphGroups[index + 1]!;
    group.widthSum = Math.max(0, nextGroup.x - group.x);
    group.right = group.x + group.widthSum;
  }

  if (glyphGroups.length === 0) {
    return undefined;
  }

  return glyphGroups.map(({ class: _class, styleKey: _styleKey, advanceRight: _advanceRight, right: _right, ...group }) => ({
    ...group,
    x: round2(group.x),
    dispOffsetX: round2(group.dispOffsetX),
    widthSum: round2(group.widthSum),
  }));
}

function rectWidth(rect: RectBounds): number {
  return rect.right - rect.left;
}

function isSuspiciousTextboxWidth(width: number, pageWidth: number): boolean {
  return width > Math.max(pageWidth * SUSPICIOUS_TEXTBOX_WIDTH_MULTIPLIER, pageWidth + 1);
}

function clampRect(rect: RectBounds, clipRect: RectBounds): RectBounds | undefined {
  const left = Math.max(rect.left, clipRect.left);
  const top = Math.max(rect.top, clipRect.top);
  const right = Math.min(rect.right, clipRect.right);
  const bottom = Math.min(rect.bottom, clipRect.bottom);
  if (right <= left || bottom <= top) {
    return undefined;
  }
  return { left, top, right, bottom };
}

function rectBoundsToRect(rect: RectBounds): Rect {
  return {
    left: round2(rect.left),
    top: round2(rect.top),
    right: round2(rect.right),
    bottom: round2(rect.bottom),
  };
}

function unionRects(rects: RectBounds[]): RectBounds | undefined {
  const first = rects[0];
  if (!first) return undefined;
  let left = first.left;
  let top = first.top;
  let right = first.right;
  let bottom = first.bottom;
  for (const rect of rects.slice(1)) {
    left = Math.min(left, rect.left);
    top = Math.min(top, rect.top);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
  }
  return { left, top, right, bottom };
}

function resolveLineRect(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
  documentText?: string,
  context?: TextboxLineContext,
  previousLine?: LayoutLine,
): Rect {
  const boundaryOnlyRect = resolveBoundaryOnlyLineRect(
    line,
    source,
    layoutDocument,
    documentText,
    previousLine,
  );
  if (boundaryOnlyRect) {
    return boundaryOnlyRect;
  }
  const shift = resolvePrecedingBoundaryOnlyShift(line, previousLine, layoutDocument, documentText);
  const baseRect = toRectBounds(line.rect.left, line.rect.top, line.rect.width, line.rect.height);
  const shiftedRect = (rect: RectBounds): Rect => ({
    left: round2(rect.left),
    top: round2(rect.top - shift),
    right: round2(rect.right),
    bottom: round2(rect.bottom - shift),
  });
  if (line.isTableLine && line.glyphs.length > 0) {
    const glyphBounds = getGlyphBounds(line);
    if (glyphBounds) {
      return shift > 0 ? shiftedRect(glyphBounds) : rectBoundsToRect(glyphBounds);
    }
  }
  const centeredCoverHeadingRect = getCenteredSingleLineCoverHeadingRect(line, layoutDocument);
  if (centeredCoverHeadingRect) {
    return shift > 0 ? shiftedRect(centeredCoverHeadingRect) : rectBoundsToRect(centeredCoverHeadingRect);
  }
  if (!context || !isSuspiciousTextboxWidth(rectWidth(baseRect), context.pageWidth)) {
    return shift > 0 ? shiftedRect(baseRect) : rectBoundsToRect(baseRect);
  }

  const glyphBounds = getGlyphBounds(line);
  if (glyphBounds) {
    const clampedGlyphBounds = context.clipRect ? clampRect(glyphBounds, context.clipRect) : glyphBounds;
    if (clampedGlyphBounds) {
      return shift > 0 ? shiftedRect(clampedGlyphBounds) : rectBoundsToRect(clampedGlyphBounds);
    }
  }

  const clampedBaseRect = context.clipRect ? clampRect(baseRect, context.clipRect) : undefined;
  if (clampedBaseRect) {
    return shift > 0 ? shiftedRect(clampedBaseRect) : rectBoundsToRect(clampedBaseRect);
  }
  return shift > 0 ? shiftedRect(baseRect) : rectBoundsToRect(baseRect);
}

function buildLineId(
  pageIndex: number,
  line: LayoutLine,
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  hostPath?: string,
  textboxContext?: TextboxLineContext,
  previousLine?: LayoutLine,
): string {
  const range = mapRangeByStartPos(
    getRawLineRange(line, source, documentText, layoutDocument, textboxContext, previousLine),
    layoutDocument,
  );
  const layoutType = line.isTableLine || line.cellTransform ? "TableLine" : "TextLine";
  const textDigest = resolveDecorativeLineTextDigest(line, source, documentText) ?? "empty";
  return buildLineIdFromRange(pageIndex, range, layoutType, source, textDigest, hostPath);
}

function buildLineIdFromRange(
  pageIndex: number,
  range: Range,
  layoutType: string,
  source: GeometryLine["source"],
  textDigest: string | undefined,
  hostPath?: string,
): string {
  return [
    "line",
    pageIndex,
    source ?? "main",
    range.pos,
    range.len,
    layoutType,
    hostPath ?? "root",
    textDigest ?? "empty",
  ].join(":");
}

function createEmptyTextboxHostLine(
  pageIndex: number,
  range: Range,
  rect: Rect,
  baseline: number,
  hostPath: string,
): GeometryLine {
  return {
    lineId: buildLineIdFromRange(pageIndex, range, "TextLine", "textbox", undefined, hostPath),
    pageIndex,
    range,
    rect,
    baseline: round2(baseline),
    layoutType: "TextLine",
    hostPath,
    source: "textbox",
  };
}

function resolveSyntheticTextboxLeadingBoundaryLine(
  pageIndex: number,
  mappedHostRange: Range | undefined,
  geometryLines: GeometryLine[],
  hostPath: string,
  objectRect: Rect,
  shape: LayoutFloatingShape,
): GeometryLine | undefined {
  if (!mappedHostRange || !shape.textLines || shape.textLines.length === 0) {
    return undefined;
  }

  if (!shape.textLines.every((line) => line.isTableLine) || geometryLines.length < 2) {
    return undefined;
  }

  const firstLine = geometryLines[0];
  if (!firstLine || firstLine.range.pos <= mappedHostRange.pos) {
    return undefined;
  }

  const height = round2(shape.textLines[0]?.rect.height ?? 1.33);
  if (!(height > 0)) {
    return undefined;
  }

  const rect = {
    left: objectRect.left,
    top: objectRect.top,
    right: objectRect.right,
    bottom: round2(objectRect.top + height),
  };
  return createEmptyTextboxHostLine(
    pageIndex,
    { pos: mappedHostRange.pos, len: 1 },
    rect,
    objectRect.top + height * 0.8,
    hostPath,
  );
}

function resolveSyntheticTextboxTrailingMetrics(
  rawTailPos: number,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): { height: number; baselineOffset: number } | undefined {
  if (!layoutDocument) {
    return undefined;
  }

  if (
    typeof (layoutDocument as Partial<LayoutDocument>).getNormalStyle !== "function"
    || typeof (layoutDocument as Partial<LayoutDocument>).getStyleById !== "function"
    || typeof (layoutDocument as Partial<LayoutDocument>).getFontName !== "function"
    || typeof (layoutDocument as Partial<LayoutDocument>).isInHyperlinkResult !== "function"
  ) {
    return undefined;
  }

  const resolver = new PropertyResolver(layoutDocument as LayoutDocument);
  const font = resolver.resolveChpx(rawTailPos).font;
  const fontMetrics = layoutDocument.getFontMetricsByName(font.family);
  if (!fontMetrics || fontMetrics.emsize <= 0) {
    return undefined;
  }

  const emSizePx = fontMetrics.emsize / 15;
  const scale = font.sizePx / emSizePx;
  const ascent = fontMetrics.ascent / 15 * scale;
  const descent = fontMetrics.descent / 15 * scale;
  return {
    height: ascent + descent,
    baselineOffset: ascent,
  };
}

function resolveSyntheticTextboxTrailingBoundaryLine(
  pageIndex: number,
  rawHostRange: Range | undefined,
  mappedHostRange: Range | undefined,
  geometryLines: GeometryLine[],
  hostPath: string,
  objectRect: Rect,
  shape: LayoutFloatingShape,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): GeometryLine | undefined {
  if (!rawHostRange || !mappedHostRange || !shape.textLines || shape.textLines.length === 0) {
    return undefined;
  }

  if (!shape.textLines.every((line) => line.isTableLine) || geometryLines.length < 2) {
    return undefined;
  }

  const tailPos = mappedHostRange.pos + mappedHostRange.len - 1;
  if (geometryLines.some((line) => line.range.pos === tailPos && line.range.len === 1)) {
    return undefined;
  }

  const bottomBorderAnchor = getTextboxTableBottomBorderAnchor(shape);
  const lastPlainLineTop = shape.textLines
    .filter((line) => !line.cellTransform)
    .reduce((maxTop, line) => Math.max(maxTop, line.rect.top), Number.NEGATIVE_INFINITY);
  const lastTransposeCellTop = shape.textLines
    .filter((line) => !!line.cellTransform)
    .reduce((maxTop, line) => Math.max(maxTop, line.cellTransform?.cellY ?? Number.NEGATIVE_INFINITY), Number.NEGATIVE_INFINITY);
  const tailTop = Math.max(
    bottomBorderAnchor ?? Number.NEGATIVE_INFINITY,
    lastPlainLineTop,
    lastTransposeCellTop,
  );
  if (!Number.isFinite(tailTop)) {
    return undefined;
  }

  const metrics = resolveSyntheticTextboxTrailingMetrics(rawHostRange.pos + rawHostRange.len, layoutDocument);
  if (!metrics) {
    return undefined;
  }

  const rect = {
    left: objectRect.left,
    top: round2(tailTop),
    right: objectRect.right,
    bottom: round2(tailTop + metrics.height),
  };
  return createEmptyTextboxHostLine(
    pageIndex,
    { pos: tailPos, len: 1 },
    rect,
    tailTop + metrics.baselineOffset,
    hostPath,
  );
}

function appendSyntheticTextboxBoundaryLines(
  pageIndex: number,
  geometryLines: GeometryLine[],
  shape: LayoutFloatingShape,
  rawHostRange: Range | undefined,
  mappedHostRange: Range | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  objectRect: Rect,
  hostPath: string,
): GeometryLine[] {
  const syntheticLines: GeometryLine[] = [];
  const leading = resolveSyntheticTextboxLeadingBoundaryLine(
    pageIndex,
    mappedHostRange,
    geometryLines,
    hostPath,
    objectRect,
    shape,
  );
  if (leading) {
    syntheticLines.push(leading);
  }
  const trailing = resolveSyntheticTextboxTrailingBoundaryLine(
    pageIndex,
    rawHostRange,
    mappedHostRange,
    geometryLines,
    hostPath,
    objectRect,
    shape,
    layoutDocument,
  );
  if (trailing) {
    syntheticLines.push(trailing);
  }
  return [...syntheticLines, ...geometryLines].sort(compareLines);
}

function getTextboxTableBottomBorderAnchor(shape: LayoutFloatingShape): number | undefined {
  const borders = shape.tableBorders;
  if (!borders || borders.length === 0) {
    return undefined;
  }

  let maxY = Number.NEGATIVE_INFINITY;
  let maxStrokeWidth = 0;
  for (const border of borders) {
    for (const match of border.matchAll(/\by(?:1|2)=\"([0-9.\-]+)\"/g)) {
      maxY = Math.max(maxY, Number(match[1]));
    }
    const strokeWidthMatch = border.match(/\bstroke-width=\"([0-9.\-]+)\"/);
    if (strokeWidthMatch) {
      maxStrokeWidth = Math.max(maxStrokeWidth, Number(strokeWidthMatch[1]));
    }
  }

  if (!Number.isFinite(maxY)) {
    return undefined;
  }

  return maxY + maxStrokeWidth;
}

function isTransposeCharCellLine(line: LayoutLine): boolean {
  return line.cellTransform?.mode === "transpose";
}

function isSameTransposeCharCellGroup(left: LayoutLine, right: LayoutLine): boolean {
  const leftTransform = left.cellTransform;
  const rightTransform = right.cellTransform;
  if (!leftTransform || !rightTransform) {
    return false;
  }
  return leftTransform.mode === "transpose"
    && rightTransform.mode === "transpose"
    && leftTransform.type === rightTransform.type
    && leftTransform.cellX === rightTransform.cellX
    && leftTransform.cellY === rightTransform.cellY
    && leftTransform.cellW === rightTransform.cellW
    && leftTransform.cellH === rightTransform.cellH;
}

function getLineVisibleRect(line: LayoutLine): RectBounds {
  return getGlyphBounds(line) ?? toRectBounds(line.rect.left, line.rect.top, line.rect.width, line.rect.height);
}

function getTransposeGroupVisibleWidth(group: LayoutLine[]): number {
  return group.reduce((total, line) => {
    const rect = getLineVisibleRect(line);
    return total + Math.max(0, rect.right - rect.left);
  }, 0);
}

function getTransposeGroupTextDigest(group: LayoutLine[]): string | undefined {
  return buildTextDigest(group.map((line) => extractLineText(line)).join(""));
}

function getTransposeGroupGeometryLines(group: LayoutLine[]): LayoutLine[] {
  const visibleLines = group.filter((line) => line.glyphs.length > 0);
  return visibleLines.length > 0 ? visibleLines : group;
}

function resolveTransposedGroupRange(
  group: LayoutLine[],
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): Range {
  const first = group[0]!;
  const last = group[group.length - 1]!;
  const rawStart = first.range.begin;
  let rawEnd = last.range.end;

  while (
    source === "textbox"
    && documentText
    && rawEnd > rawStart
    && isTextboxTableBoundaryChar(documentText[rawEnd - 1])
  ) {
    rawEnd -= 1;
  }

  let mappedPos = layoutDocument?.mapTextPositionToPureText?.(rawStart) ?? rawStart;
  if (
    source === "textbox"
    && documentText
    && rawStart > 0
    && !isTextboxTableBoundaryChar(documentText[rawStart])
    && isTextboxTableBoundaryChar(documentText[rawStart - 1])
  ) {
    mappedPos = Math.max(0, mappedPos - 1);
  }

  const mappedEnd = layoutDocument?.mapTextPositionToPureText?.(rawEnd) ?? rawEnd;
  return {
    pos: mappedPos,
    len: Math.max(0, mappedEnd - mappedPos),
  };
}

function toGeometryTransposedLineGroup(
  pageIndex: number,
  group: LayoutLine[],
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  hostPath?: string,
): GeometryLine {
  const first = group[0]!;
  const cellTransform = first.cellTransform!;
  const range = resolveTransposedGroupRange(group, source, documentText, layoutDocument);
  const geometryLines = getTransposeGroupGeometryLines(group);
  const firstGeometryLine = geometryLines[0]!;
  const visibleRects = geometryLines.map((line) => getLineVisibleRect(line));
  const visibleLeft = Math.min(...visibleRects.map((rect) => rect.left));
  const maxHeight = Math.max(...visibleRects.map((rect) => rect.bottom - rect.top));
  const visibleWidth = getTransposeGroupVisibleWidth(geometryLines);
  const stackTop = Math.min(...geometryLines.map((line) => line.rect.top));
  const stackBottom = Math.max(...geometryLines.map((line) => line.rect.top + line.rect.height));
  const stackHeight = Math.max(0, stackBottom - stackTop);

  let left = cellTransform.cellX + visibleLeft;
  let top = cellTransform.cellY + first.rect.left;
  if (group.length > 1) {
    left += Math.max(0, (cellTransform.cellH - stackHeight) / 2);
    top = cellTransform.cellY + stackTop;
  } else if ((firstGeometryLine.beforeSpace ?? 0) > 0) {
    top = cellTransform.cellY + stackTop;
  }

  const rect: Rect = {
    left: round2(left),
    top: round2(top),
    right: round2(left + visibleWidth),
    bottom: round2(top + maxHeight),
  };
  const maxDescent = Math.max(...geometryLines.map((line) => line.descent));
  const baseline = round2(rect.bottom - Math.max(0, maxDescent - TRANSPOSE_GROUP_BASELINE_DESCENT_BIAS));
  const textDigest = getTransposeGroupTextDigest(group);

  return {
    lineId: buildLineIdFromRange(pageIndex, range, "TableLine", source, textDigest, hostPath),
    pageIndex,
    range,
    rect,
    baseline,
    layoutType: "TableLine",
    hostPath,
    textDigest,
    source,
  };
}

function collectGeometryLinesFromLayoutLines(
  pageIndex: number,
  layoutLines: LayoutLine[],
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  hostPath?: string,
  textboxContext?: TextboxLineContext,
  xOriginLeft = 0,
): GeometryLine[] {
  const geometryLines: GeometryLine[] = [];

  for (let index = 0; index < layoutLines.length; index += 1) {
    const line = layoutLines[index]!;
    const previousLine = index > 0 ? layoutLines[index - 1] : undefined;
    if (isNestedPositionedHostLine(line)) {
      void resolveHostLineParent(line);
    }
    if (isTransposeCharCellLine(line)) {
      const group = [line];
      let nextIndex = index + 1;
      while (nextIndex < layoutLines.length && isSameTransposeCharCellGroup(line, layoutLines[nextIndex]!)) {
        group.push(layoutLines[nextIndex]!);
        nextIndex += 1;
      }
      geometryLines.push(toGeometryTransposedLineGroup(
        pageIndex,
        group,
        source,
        documentText,
        layoutDocument,
        hostPath,
      ));
      index = nextIndex - 1;
      continue;
    }

    geometryLines.push(toGeometryLine(
      pageIndex,
      line,
      source,
      documentText,
      layoutDocument,
      hostPath,
      textboxContext,
      xOriginLeft,
      previousLine,
    ));
  }

  return geometryLines;
}

function collectGeometryLinesFromTableHosts(
  pageIndex: number,
  tableHosts: LayoutTableRowHost[] | undefined,
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  hostPath?: string,
): GeometryLine[] {
  if (!tableHosts || tableHosts.length === 0) {
    return [];
  }

  const sortedHosts = [...tableHosts].sort((left, right) => {
    if (left.rect.top !== right.rect.top) return left.rect.top - right.rect.top;
    if (left.rowIndex !== right.rowIndex) return left.rowIndex - right.rowIndex;
    return left.id.localeCompare(right.id, "en");
  });

  const geometryLines: GeometryLine[] = [];
  for (const host of sortedHosts) {
    const sortedCells = [...host.cells].sort((left, right) => left.cellIndex - right.cellIndex);
    for (const cell of sortedCells) {
      geometryLines.push(...collectGeometryLinesFromLayoutLines(
        pageIndex,
        cell.lines,
        source,
        documentText,
        layoutDocument,
        hostPath,
      ));
    }
  }

  return geometryLines;
}

function collectGeometryTableHostsFromLayoutHosts(
  pageIndex: number,
  tableHosts: LayoutTableRowHost[] | undefined,
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  hostPath?: string,
): GeometryTableHost[] {
  if (!tableHosts || tableHosts.length === 0) {
    return [];
  }

  const sortedHosts = [...tableHosts].sort((left, right) => {
    if (left.rect.top !== right.rect.top) return left.rect.top - right.rect.top;
    if (left.rowIndex !== right.rowIndex) return left.rowIndex - right.rowIndex;
    return left.id.localeCompare(right.id, "en");
  });

  return sortedHosts.map((host) => {
    const baseRawHostRange = { pos: host.range.begin, len: Math.max(0, host.range.end - host.range.begin) };
    const rawHostRange = source === "textbox"
      ? normalizeTextboxHostRange(baseRawHostRange, documentText)
      : baseRawHostRange;
    const hostRange = mapRangeByEndpoints(rawHostRange, layoutDocument);
    const normalizedHostRange = (
      source === "textbox"
      && hostRange
    )
      ? (
          host.rowIndex === 0
            ? (
                documentText
                && host.range.end < documentText.length
                && (documentText[host.range.end] === "\r" || isTextboxTableBoundaryChar(documentText[host.range.end]))
              )
              ? { pos: hostRange.pos, len: hostRange.len + 1 }
              : hostRange
            : { pos: hostRange.pos + 1, len: hostRange.len }
        )
      : hostRange;
    const tableHostId = [
      "table-host",
      pageIndex,
      source ?? "main",
      formatRangeToken(normalizedHostRange) ?? `${host.rowIndex}`,
      hostPath ?? "root",
    ].join(":");
    const cells = [...host.cells]
      .filter((cell) => cell.isMergeContinue !== true)
      .sort((left, right) => left.cellIndex - right.cellIndex)
      .map((cell, exportedCellIndex) => {
        const cellGeometryLines = collectGeometryLinesFromLayoutLines(
          pageIndex,
          cell.lines,
          source,
          documentText,
          layoutDocument,
          hostPath,
        );
        const rawCellRange = inferHostCellRange(cell.lines);
        const cellRange = mapRangeByEndpoints(rawCellRange, layoutDocument);
        const cellTextDigest = buildTextDigest(
          normalizeVisibleText(
            cell.lines
              .map((line) => extractRawLineText(line, documentText) ?? extractLineText(line))
              .join(""),
          ),
        ) || undefined;
        const exportedCellHeight = Math.min(cell.rect.height, host.rect.height);
        return {
          tableCellId: `${tableHostId}:cell:${exportedCellIndex}`,
          pageIndex,
          cellIndex: exportedCellIndex,
          range: cellRange,
          rect: toRect(cell.rect.left, cell.rect.top, cell.rect.width, exportedCellHeight),
          clipRect: cell.clipRect
            ? toRect(cell.clipRect.left, cell.clipRect.top, cell.clipRect.width, cell.clipRect.height)
            : undefined,
          lineBoxRect: unionGeometryLineRects(cellGeometryLines),
          contentRect: unionGeometryLineContentRects(cellGeometryLines),
          textDigest: cellTextDigest,
          lineCount: cell.lines.length,
          hasVisibleText: !!cellTextDigest || cell.lines.some(hasVisibleLineGlyphContent),
        };
      });
    return {
      tableHostId,
      pageIndex,
      rowIndex: host.rowIndex,
      source,
      hostPath,
      range: normalizedHostRange,
      rect: toRect(host.rect.left, host.rect.top, host.rect.width, host.rect.height),
      cells,
    };
  });
}

function toGeometryLine(
  pageIndex: number,
  line: LayoutLine,
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  hostPath?: string,
  textboxContext?: TextboxLineContext,
  xOriginLeft = 0,
  previousLine?: LayoutLine,
): GeometryLine {
  if (isNestedPositionedHostLine(line)) {
    void resolveHostLineParent(line);
  }
  const rect = adjustDecorativeFieldRect(
    resolveLineRect(line, source, layoutDocument, documentText, textboxContext, previousLine),
    line,
    source,
    documentText,
  );
  const range = mapRangeByStartPos(
    getRawLineRange(line, source, documentText, layoutDocument, textboxContext, previousLine),
    layoutDocument,
  );
  return {
    lineId: buildLineId(pageIndex, line, source, documentText, layoutDocument, hostPath, textboxContext, previousLine),
    pageIndex,
    range,
    rect,
    baseline: resolveGeometryLineBaseline(line, rect, source, documentText, layoutDocument, previousLine),
    ascent: round2(line.ascent),
    descent: round2(line.descent),
    glyphGroups: buildGlyphGroups(line, xOriginLeft, documentText, layoutDocument),
    layoutType: line.isTableLine || line.cellTransform ? "TableLine" : "TextLine",
    hostPath,
    textDigest: resolveDecorativeLineTextDigest(line, source, documentText),
    source,
  };
}

function formatRangeToken(range: Range | undefined): string | undefined {
  if (!range) return undefined;
  return `${range.pos}:${range.len}`;
}

function inferHostCellRange(lines: LayoutLine[]): Range | undefined {
  if (lines.length === 0) {
    return undefined;
  }
  const begin = Math.min(...lines.map((line) => line.range.begin));
  const end = Math.max(...lines.map((line) => line.range.end));
  return {
    pos: begin,
    len: Math.max(0, end - begin),
  };
}


function getGeometryLineContentRect(line: GeometryLine): Rect | undefined {
  if (!line.textDigest) {
    return undefined;
  }
  if (line.baseline === undefined || line.ascent === undefined) {
    return line.rect;
  }
  const top = round2(line.baseline - line.ascent);
  const bottom = round2(line.baseline + (line.descent ?? Math.max(0, line.rect.bottom - line.baseline)));
  return {
    left: line.rect.left,
    top,
    right: line.rect.right,
    bottom: Math.max(top, bottom),
  };
}

function unionGeometryLineContentRects(lines: GeometryLine[]): Rect | undefined {
  const rects = lines
    .map((line) => getGeometryLineContentRect(line))
    .filter((rect): rect is Rect => !!rect);
  if (rects.length === 0) {
    return undefined;
  }
  return {
    left: round2(Math.min(...rects.map((rect) => rect.left))),
    top: round2(Math.min(...rects.map((rect) => rect.top))),
    right: round2(Math.max(...rects.map((rect) => rect.right))),
    bottom: round2(Math.max(...rects.map((rect) => rect.bottom))),
  };
}

function unionGeometryLineRects(lines: GeometryLine[]): Rect | undefined {
  const rects = lines
    .map((line) => line.rect)
    .filter((rect): rect is Rect => !!rect);
  if (rects.length === 0) {
    return undefined;
  }
  return {
    left: round2(Math.min(...rects.map((rect) => rect.left))),
    top: round2(Math.min(...rects.map((rect) => rect.top))),
    right: round2(Math.max(...rects.map((rect) => rect.right))),
    bottom: round2(Math.max(...rects.map((rect) => rect.bottom))),
  };
}

function buildObjectId(
  usedIds: Set<string>,
  pageIndex: number,
  kind: string,
  identityToken: string,
): string {
  const baseId = ["obj", pageIndex, kind, identityToken].join(":");
  if (!usedIds.has(baseId)) {
    usedIds.add(baseId);
    return baseId;
  }

  let duplicateIndex = 1;
  while (true) {
    const candidate = `${baseId}:dup:${duplicateIndex}`;
    if (!usedIds.has(candidate)) {
      usedIds.add(candidate);
      return candidate;
    }
    duplicateIndex += 1;
  }
}

function extractShapeTextDigest(
  shape: LayoutFloatingShape,
  _documentText: string | undefined,
): string | undefined {
  const text = (shape.textLines ?? []).map((line) => extractLineText(line)).join("\n");
  return buildTextDigest(text);
}

function normalizeTextboxHostRange(
  range: Range | undefined,
  documentText: string | undefined,
): Range | undefined {
  if (!range || !documentText || range.pos <= 0) {
    return range;
  }
  const precedingChar = documentText[range.pos - 1];
  if (precedingChar !== "\r" && !isTextboxTableBoundaryChar(precedingChar)) {
    return range;
  }
  return {
    pos: range.pos - 1,
    len: range.len,
  };
}

function findPreviousVisibleMainLine(page: LayoutPage, anchorPos: number): LayoutLine | undefined {
  const mainLines = [...getExportMainLines(page)].sort((left, right) => left.range.begin - right.range.begin);
  let previousLine: LayoutLine | undefined;
  for (const line of mainLines) {
    if (line.range.begin >= anchorPos) {
      break;
    }
    previousLine = line;
  }
  return previousLine;
}

function findFirstMainLine(page: LayoutPage): LayoutLine | undefined {
  return [...getExportMainLines(page)].sort((left, right) => left.range.begin - right.range.begin)[0];
}

function findChecklistTokenBeforeDoubleSpace(line: LayoutLine, documentText: string | undefined): number | undefined {
  if (!documentText) {
    return undefined;
  }
  const lineText = documentText.slice(line.range.begin, line.range.end);
  let candidate: number | undefined;
  for (let index = 0; index < lineText.length; index += 1) {
    if (lineText[index] !== "□") {
      continue;
    }
    const nextCheckbox = lineText.indexOf("□", index + 1);
    const segmentEnd = nextCheckbox >= 0 ? nextCheckbox : lineText.length;
    const segment = lineText.slice(index + 1, segmentEnd);
    if (segment.endsWith("  ")) {
      candidate = line.range.begin + index;
    }
  }
  return candidate;
}

type FloatingAnchorContextCarrier = {
  anchorContext?: LayoutFloatingImage["anchorContext"] | LayoutFloatingShape["anchorContext"];
};

export function classifyFloatingAnchorNormalizationKind(
  object: FloatingAnchorContextCarrier,
): FloatingAnchorNormalizationKind {
  const context = object.anchorContext;
  if (
    context?.vertRel === 0
    && context.paragraphHasTextContent === false
    && context.paragraphHasVisibleText === false
  ) {
    return "page-relative-empty-standalone";
  }
  if (context?.vertRel !== 2) {
    return "passthrough";
  }
  if (context.paragraphHasVisibleText) {
    return "paragraph-relative-inline-text";
  }
  if (context.paragraphEndsWithSectionBreak) {
    return "paragraph-relative-empty-section-closing";
  }
  if (context.paragraphHasTextContent === false) {
    return "paragraph-relative-empty-standalone";
  }
  return "passthrough";
}

export function resolveFloatingAnchorNormalizationCandidate(
  page: LayoutPage,
  object: FloatingAnchorContextCarrier & { anchorRange?: Range },
  documentText: string | undefined,
): Range | undefined {
  const kind = classifyFloatingAnchorNormalizationKind(object);
  if (kind === "passthrough" || !object.anchorRange) {
    return undefined;
  }
  const previousLine = findPreviousVisibleMainLine(page, object.anchorRange.pos);
  if (!previousLine) {
    return undefined;
  }
  if (kind === "paragraph-relative-empty-section-closing") {
    const checklistAnchorPos = findChecklistTokenBeforeDoubleSpace(previousLine, documentText);
    if (typeof checklistAnchorPos === "number") {
      return { pos: checklistAnchorPos, len: 1 };
    }
  }
  if (kind === "page-relative-empty-standalone") {
    return { pos: previousLine.range.begin, len: 1 };
  }
  if (
    kind === "paragraph-relative-empty-standalone"
    && object.anchorContext?.previousParagraphHasVisibleText === false
    && object.anchorContext?.nextParagraphHasVisibleText === false
  ) {
    const firstMainLine = findFirstMainLine(page);
    if (firstMainLine) {
      return { pos: firstMainLine.range.begin, len: 1 };
    }
  }
  return { pos: previousLine.range.begin, len: 1 };
}

function resolveFloatingObjectAnchorRange(
  rawAnchorRange: Range | undefined,
  page: LayoutPage,
  object: FloatingAnchorContextCarrier,
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): Range | undefined {
  const normalizedRawAnchorRange = resolveFloatingAnchorNormalizationCandidate(page, {
    ...object,
    anchorRange: rawAnchorRange,
  }, documentText) ?? rawAnchorRange;
  return mapRangeByEndpoints(normalizedRawAnchorRange, layoutDocument);
}

function buildObjectIdentityToken(
  kind: string,
  range: Range | undefined,
  anchorRange: Range | undefined,
  textDigest: string | undefined,
  ordinal: number,
): string {
  const rangeToken = formatRangeToken(range);
  if (rangeToken) return `range:${rangeToken}`;

  const anchorToken = formatRangeToken(anchorRange);
  if (anchorToken) return `anchor:${anchorToken}`;

  if (textDigest) return `text:${textDigest}`;

  return `ordinal:${kind}:${ordinal}`;
}

function getTextboxClipRect(shape: LayoutFloatingShape): RectBounds | undefined {
  if (!shape.textBoxRect) return undefined;
  return toRectBounds(
    shape.textBoxRect.x,
    shape.textBoxRect.y,
    shape.textBoxRect.width,
    shape.textBoxRect.height,
  );
}

function resolveTextboxShapeRect(page: LayoutPage, shape: LayoutFloatingShape): Rect {
  const baseRect = toRectBounds(shape.x, shape.y, shape.width, shape.height);
  if (!shape.textLines || shape.textLines.length === 0) {
    return rectBoundsToRect(baseRect);
  }

  const clipRect = getTextboxClipRect(shape);
  const hasSuspiciousWidth = isSuspiciousTextboxWidth(rectWidth(baseRect), page.pageWidth) ||
    (clipRect ? isSuspiciousTextboxWidth(rectWidth(clipRect), page.pageWidth) : false);
  if (!hasSuspiciousWidth) {
    return rectBoundsToRect(baseRect);
  }

  const visibleLineRects = shape.textLines
    .map((line) => resolveLineRect(
      line,
      undefined,
      undefined,
      undefined,
      { clipRect, pageWidth: page.pageWidth },
    ))
    .map((rect) => ({
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
    }))
    .filter((rect) => rect.right > rect.left && rect.bottom > rect.top);
  const union = unionRects(visibleLineRects);
  return rectBoundsToRect(union ?? baseRect);
}

function compareLines(left: GeometryLine, right: GeometryLine): number {
  if (left.rect.top !== right.rect.top) return left.rect.top - right.rect.top;
  if (left.range.pos !== right.range.pos) return left.range.pos - right.range.pos;
  return left.lineId.localeCompare(right.lineId, "en");
}

function getExportMainLines(page: LayoutPage): LayoutLine[] {
  return page.lines.filter((line) => {
    if (line.floatingTableId) {
      return false;
    }
    if (isNestedPositionedHostLine(line)) {
      return resolveHostLineParent(line).kind !== "floating-shape";
    }
    return true;
  });
}

function collectFloatingAnchorPositions(page: LayoutPage): number[] {
  return [
    ...(page.floatingImages ?? []).flatMap((image) => image.anchorRange ? [image.anchorRange.pos] : []),
    ...(page.floatingShapes ?? []).flatMap((shape) => shape.anchorRange ? [shape.anchorRange.pos] : []),
    ...(page.floatingTables ?? []).flatMap((table) => table.anchorRange ? [table.anchorRange.pos] : []),
  ].sort((left, right) => left - right);
}

function resolveSyntheticFloatingArtRange(
  page: LayoutPage,
  anchorRange: Range | undefined,
  anchorPositions: number[],
): Range | undefined {
  if (!anchorRange) {
    return undefined;
  }

  const mainLines = [...getExportMainLines(page)].sort((left, right) => left.range.begin - right.range.begin);
  const nextLine = mainLines.find((line) => line.range.begin >= anchorRange.pos);
  if (!nextLine || nextLine.range.begin - anchorRange.pos > 1) {
    return undefined;
  }

  let intervalStart = 0;
  for (const line of mainLines) {
    if (line.range.end <= anchorRange.pos) {
      intervalStart = line.range.end;
      continue;
    }
    break;
  }

  let rangeStart = anchorRange.pos;
  for (const anchorPos of anchorPositions) {
    if (anchorPos < intervalStart || anchorPos >= nextLine.range.begin) {
      continue;
    }
    rangeStart = Math.min(rangeStart, anchorPos);
  }

  return {
    pos: rangeStart,
    len: Math.max(0, nextLine.range.end - rangeStart),
  };
}

function rangeIntersects(left: Range | undefined, right: Range | undefined): boolean {
  if (!left || !right) {
    return false;
  }
  const leftEnd = left.pos + left.len;
  const rightEnd = right.pos + right.len;
  return left.pos < rightEnd && right.pos < leftEnd;
}

function shouldExportFloatingObject(
  page: LayoutPage,
  anchorRange: Range | undefined,
  range: Range | undefined,
): boolean {
  const mainRange = inferPageMainRange(page);
  if (!mainRange) {
    return true;
  }

  if (anchorRange) {
    if (rangeIntersects(anchorRange, mainRange)) {
      return true;
    }
    const mainEnd = mainRange.pos + mainRange.len;
    if (anchorRange.pos === mainEnd) {
      return true;
    }
    return false;
  }

  if (range) {
    return rangeIntersects(range, mainRange);
  }

  return true;
}

function collectPageObjects(
  page: LayoutPage,
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): PageObjectBundle {
  const refs: GeometryObjectRef[] = [];
  const objects: GeometryObject[] = [];
  const textboxLines: GeometryLine[] = [];
  const textboxTableHosts: GeometryTableHost[] = [];
  const usedObjectIds = new Set<string>();
  const floatingAnchorPositions = collectFloatingAnchorPositions(page);

  const nestedPositionedHostObjects = collectNestedPositionedHostObjects(page, usedObjectIds, layoutDocument);
  refs.push(...nestedPositionedHostObjects.refs);
  objects.push(...nestedPositionedHostObjects.objects);

  const tableEntries = (page.floatingTables ?? [])
    .map((table, index) => ({ table, index }))
    .sort((left, right) => {
      if (left.table.zOrder !== right.table.zOrder) return left.table.zOrder - right.table.zOrder;
      return left.index - right.index;
    });
  tableEntries.forEach(({ table }, ordinal) => {
    if (!shouldExportFloatingObject(page, table.anchorRange, table.range)) {
      return;
    }
    const range = mapRangeByEndpoints(table.range, layoutDocument);
    const anchorRange = mapRangeByEndpoints(table.anchorRange, layoutDocument);
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      "floating-shape",
      buildObjectIdentityToken("floating-shape", range, anchorRange, undefined, ordinal),
    );
    refs.push({ objectId });
    objects.push({
      objectId,
      pageIndex: page.pageIndex,
      kind: "floating-shape",
      rect: toRect(table.x, table.y, table.width, table.height),
      range,
      anchorRange,
      wrapMode: table.wrapMode.toString(),
    });
  });

  const imageEntries = (page.floatingImages ?? [])
    .map((image, index) => ({ image, index }))
    .sort((left, right) => {
      if (left.image.zOrder !== right.image.zOrder) return left.image.zOrder - right.image.zOrder;
      return left.index - right.index;
  });
  imageEntries.forEach(({ image }, ordinal) => {
    const rawAnchorRange = image.anchorRange;
    const rawRange = resolveSyntheticFloatingArtRange(page, rawAnchorRange, floatingAnchorPositions);
    if (!shouldExportFloatingObject(page, rawAnchorRange, rawRange)) {
      return;
    }
    const anchorRange = resolveFloatingObjectAnchorRange(rawAnchorRange, page, image, documentText, layoutDocument);
    const range = mapRangeByEndpoints(rawRange, layoutDocument);
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      "floating-image",
      buildObjectIdentityToken("floating-image", range, anchorRange, undefined, ordinal),
    );
    refs.push({ objectId });
    objects.push({
      objectId,
      pageIndex: page.pageIndex,
      kind: "floating-image",
      rect: toRect(image.x, image.y, image.width, image.height),
      range,
      anchorRange,
      wrapMode: image.wrapMode?.toString(),
    });
  });

  const explicitFloatingImageAnchors = new Set(
    (page.floatingImages ?? []).flatMap((image) => image.anchorRange ? [`${image.anchorRange.pos}:${image.anchorRange.len}`] : []),
  );
  const syntheticInlineImageLines = getExportMainLines(page).filter((line) => {
    const inlineGlyphs = line.glyphs.filter((glyph) => glyph.isInlineObject && glyph.objectWidth && glyph.objectHeight);
    if (inlineGlyphs.length !== 1) {
      return false;
    }
    const visibleGlyphs = line.glyphs.filter((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0);
    if (visibleGlyphs.length > 0) {
      return false;
    }
    const anchorKey = `${inlineGlyphs[0]!.position}:1`;
    return !explicitFloatingImageAnchors.has(anchorKey);
  });
  syntheticInlineImageLines.forEach((line, ordinal) => {
    const glyph = line.glyphs.find((candidate) => candidate.isInlineObject && candidate.objectWidth && candidate.objectHeight);
    if (!glyph || !glyph.objectWidth || !glyph.objectHeight) {
      return;
    }
    const rawAnchorRange = { pos: glyph.position, len: 1 };
    const rawRange = { pos: glyph.position, len: Math.max(0, line.range.end - glyph.position) };
    if (!shouldExportFloatingObject(page, rawAnchorRange, rawRange)) {
      return;
    }
    const anchorRange = mapRangeByEndpoints(rawAnchorRange, layoutDocument);
    const range = mapRangeByEndpoints(rawRange, layoutDocument);
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      "floating-image",
      buildObjectIdentityToken("floating-image", range, anchorRange, undefined, imageEntries.length + ordinal),
    );
    refs.push({ objectId });
    objects.push({
      objectId,
      pageIndex: page.pageIndex,
      kind: "floating-image",
      rect: toRect(line.rect.left + glyph.x, line.rect.top, glyph.objectWidth, glyph.objectHeight),
      range,
      anchorRange,
      wrapMode: "7",
    });
  });

  const shapeEntries = (page.floatingShapes ?? [])
    .map((shape, index) => ({ shape, index }))
    .sort((left, right) => {
      if (left.shape.zOrder !== right.shape.zOrder) return left.shape.zOrder - right.shape.zOrder;
      return left.index - right.index;
  });
  shapeEntries.forEach(({ shape }, ordinal) => {
    const kind = shape.textLines && shape.textLines.length > 0 ? "textbox-shape" : "floating-shape";
    const baseRawRange = shape.range ?? resolveSyntheticFloatingArtRange(page, shape.anchorRange, floatingAnchorPositions);
    const rawRange = kind === "textbox-shape"
      ? normalizeTextboxHostRange(baseRawRange, documentText)
      : baseRawRange;
    const rawAnchorRange = shape.anchorRange;
    const textDigest = extractShapeTextDigest(shape, documentText);
    if (!shouldExportFloatingObject(page, rawAnchorRange, rawRange)) {
      return;
    }
    const range = mapRangeByEndpoints(rawRange, layoutDocument);
    const anchorRange = resolveFloatingObjectAnchorRange(rawAnchorRange, page, shape, documentText, layoutDocument);
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      kind,
      buildObjectIdentityToken(kind, range, anchorRange, textDigest, ordinal),
    );
    const objectRect = kind === "textbox-shape"
      ? resolveTextboxShapeRect(page, shape)
      : toRect(shape.x, shape.y, shape.width, shape.height);
    const textboxContext = shape.textLines && shape.textLines.length > 0
      ? {
          clipRect: getTextboxClipRect(shape),
          pageWidth: page.pageWidth,
          rawHostRange: baseRawRange,
          lineCount: shape.textLines.length,
        }
      : undefined;
    refs.push({ objectId });
    objects.push({
      objectId,
      pageIndex: page.pageIndex,
      kind,
      rect: objectRect,
      range,
      anchorRange,
      wrapMode: shape.wrapMode?.toString(),
      textDigest,
    });
    if (shape.textLines && shape.textLines.length > 0) {
      if (shape.tableHosts && shape.tableHosts.length > 0) {
        textboxTableHosts.push(...collectGeometryTableHostsFromLayoutHosts(
          page.pageIndex,
          shape.tableHosts,
          "textbox",
          documentText,
          layoutDocument,
          objectId,
        ));
      }
      const collected = shape.tableHosts && shape.tableHosts.length > 0
        ? collectGeometryLinesFromTableHosts(
            page.pageIndex,
            shape.tableHosts,
            "textbox",
            documentText,
            layoutDocument,
            objectId,
          )
        : collectGeometryLinesFromLayoutLines(
            page.pageIndex,
            shape.textLines,
            "textbox",
            documentText,
            layoutDocument,
            objectId,
            textboxContext,
            textboxContext?.clipRect?.left ?? 0,
          );
      textboxLines.push(...appendSyntheticTextboxBoundaryLines(
        page.pageIndex,
        collected,
        shape,
        rawRange,
        range,
        layoutDocument,
        objectRect,
        objectId,
      ));
    }
  });

  return { refs, objects, textboxLines, textboxTableHosts };
}

function collectPageLines(
  page: LayoutPage,
  textboxLines: GeometryLine[],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): GeometryLine[] {
  const lines: GeometryLine[] = [];
  const headerLines: LayoutLine[] = [];
  const duplicatedTextboxRanges = new Set(
    textboxLines.map((line) => `${line.range.pos}:${line.range.len}`),
  );
  const isDuplicatedDecorativeTextboxLine = (line: LayoutLine): boolean =>
    duplicatedTextboxRanges.has(
      `${(layoutDocument?.mapTextPositionToPureText?.(line.range.begin) ?? line.range.begin)}:${Math.max(0, line.range.end - line.range.begin)}`,
    )
    || isSuspiciousTextboxWidth(line.rect.width, page.pageWidth);

  for (const line of page.headerLines ?? []) {
    if (isDuplicatedDecorativeTextboxLine(line)) continue;
    headerLines.push(line);
  }
  if (headerLines.length > 0) {
    lines.push(...collectGeometryLinesFromLayoutLines(
      page.pageIndex,
      headerLines,
      "header",
      documentText,
      layoutDocument,
      undefined,
      undefined,
      page.contentRect.left,
    ));
  }
  const mainStructuredTableLines = collectGeometryLinesFromTableHosts(
    page.pageIndex,
    page.tableHosts,
    "main",
    documentText,
    layoutDocument,
  );
  lines.push(...collectGeometryLinesFromLayoutLines(
    page.pageIndex,
    getExportMainLines(page).filter((line) => !line.tableHostId),
    "main",
    documentText,
    layoutDocument,
    undefined,
    undefined,
    page.contentRect.left,
  ));
  lines.push(...mainStructuredTableLines);
  lines.push(...collectGeometryLinesFromLayoutLines(
    page.pageIndex,
    page.footnoteLines ?? [],
    "footnote",
    documentText,
    layoutDocument,
    undefined,
    undefined,
    page.contentRect.left,
  ));
  lines.push(...collectGeometryLinesFromLayoutLines(
    page.pageIndex,
    page.endnoteLines ?? [],
    "endnote",
    documentText,
    layoutDocument,
    undefined,
    undefined,
    page.contentRect.left,
  ));
  const footerLines: LayoutLine[] = [];
  for (const line of page.footerLines ?? []) {
    if (isDuplicatedDecorativeTextboxLine(line)) continue;
    footerLines.push(line);
  }
  if (footerLines.length > 0) {
    lines.push(...collectGeometryLinesFromLayoutLines(
      page.pageIndex,
      footerLines,
      "footer",
      documentText,
      layoutDocument,
      undefined,
      undefined,
      page.contentRect.left,
    ));
  }

  lines.push(...textboxLines);
  lines.sort(compareLines);
  return lines;
}

function inferPageMainRange(page: LayoutPage): Range | undefined {
  const mainLines = getExportMainLines(page);
  const first = mainLines[0];
  const last = mainLines.at(-1);
  if (!first || !last) return undefined;
  const floatingAnchorPositions = collectFloatingAnchorPositions(page);
  const syntheticRanges = [
    ...(page.floatingTables ?? []).map((table) => table.range),
    ...(page.floatingImages ?? []).flatMap((image) => {
      const range = resolveSyntheticFloatingArtRange(page, image.anchorRange, floatingAnchorPositions);
      return range ? [range] : [];
    }),
    ...(page.floatingShapes ?? []).flatMap((shape) => {
      const range = resolveSyntheticFloatingArtRange(page, shape.anchorRange, floatingAnchorPositions);
      return range ? [range] : [];
    }),
  ];
  const begin = Math.min(first.range.begin, ...syntheticRanges.map((range) => range.pos));
  const end = Math.max(last.range.end, ...syntheticRanges.map((range) => range.pos + range.len));
  return {
    pos: begin,
    len: Math.max(0, end - begin),
  };
}

export function exportGeometrySnapshotFromPages(
  pages: LayoutPage[],
  options: ExportGeometrySnapshotOptions,
): GeometrySnapshot {
  const geometryPages: GeometryPage[] = [];
  const objects: GeometryObject[] = [];

  for (const page of pages) {
    const pageObjectBundle = collectPageObjects(page, options.documentText, options.layoutDocument);
    const pageLines = collectPageLines(
      page,
      pageObjectBundle.textboxLines,
      options.documentText,
      options.layoutDocument,
    );
    const pageTableHosts = [
      ...collectGeometryTableHostsFromLayoutHosts(
        page.pageIndex,
        page.tableHosts,
        "main",
        options.documentText,
        options.layoutDocument,
      ),
      ...pageObjectBundle.textboxTableHosts,
    ];
    geometryPages.push({
      pageIndex: page.pageIndex,
      pageNum: page.pageIndex + 1,
      outerRect: toRect(0, 0, page.pageWidth, page.pageHeight),
      mainRange: mapRangeByEndpoints(inferPageMainRange(page), options.layoutDocument),
      lines: pageLines,
      objects: pageObjectBundle.refs,
      tableHosts: pageTableHosts.length > 0 ? pageTableHosts : undefined,
      tableBorderSegments: collectGeometryBorderSegmentsFromSvgFragments(page.tableBorders),
    });
    objects.push(...pageObjectBundle.objects);
  }

  return {
    sampleId: options.sampleId,
    sourcePath: options.sourcePath,
    producer: "openword",
    version: GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
    standardVersion: GEOMETRY_STRICT_STANDARD_VERSION,
    pageCount: pages.length,
    pages: geometryPages,
    objects,
    metadata: {
      coordinateSpace: "page-local",
      pageOuterRectSpace: "page-local",
      pageLineSourceOrder: ["header", "main", "footnote", "endnote", "footer", "textbox"],
    },
  };
}
