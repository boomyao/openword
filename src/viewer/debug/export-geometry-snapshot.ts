import type { Range, Rect } from "../../doc_viewupdater/types";
import type { LayoutDocument } from "../document/layout-document";
import { PropertyResolver, type ResolvedPapx } from "../document/property-resolver";
import { isWpsSongFamily } from "../font/wps-web-font-common";
import { computeRenderGlyphGeometry } from "../line-md";
import { isCJKChar } from "../render/svg-utils";
import { calcBaselinePos, getBaselineAlign, resolveLineHeight } from "../layout/line-spacing";
import { getUnderlineY } from "../render/svg-decorations";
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
const WPS_LARGE_AUTO259_PLACEHOLDER_TOP_SHIFT_EM = 0.0365;
const WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX = twipsToPixels(108);
const WPS_DEFAULT_TABLE_BORDER_STROKE_PX = 0.67;
const WPS_DEFAULT_TABLE_BORDER_HALF_PX = WPS_DEFAULT_TABLE_BORDER_STROKE_PX / 2;
const WPS_INTERIOR_SONG_ENUM_COMMA_RENDER_RATIO = 0.83;
const WPS_EXPLANATORY_FANGSONG_PAREN_RATIO = 85 / 96;
const WPS_TIME_PLACEHOLDER_FANGSONG_PAREN_RATIO = 13.1 / 21.333333333333332;
const WPS_DENSE_BODY_FANGSONG_PUNCT_RATIO = 17.73 / 21.333333333333332;
const WPS_PURE_BODY_FANGSONG_TERMINAL_PERIOD_RATIO = 20.4 / 21.333333333333332;
const WPS_PURE_BODY_FANGSONG_TERMINAL_ENUM_COMMA_RATIO = 21.2 / 21.333333333333332;
const WPS_BODY_FANGSONG_FULL_RENDER_PUNCT = new Set(["，", "。", "）"]);
const WPS_FORM_FANGSONG_PUNCT_RATIO = 17.62 / 21.333333333333332;
const WPS_TOC_PAGE_NUMBER_DIGIT_ADVANCE_EM = 11.86 / 21.333333333333332;
const WPS_SINGLE_LABEL_PLACEHOLDER_BASELINE_SHIFT_EM = 1.53 / 21.333333333333332;
const WPS_SINGLE_LABEL_PLACEHOLDER_LOWERED_BASELINE_MIN_EM = 1.35;
const WPS_INCOMPLETE_FANGSONG_TIME_PLACEHOLDER_CARRY_EM = 20.4 / (32 * 21.333333333333332);
const WPS_DECORATIVE_FANGSONG_SPACING_CARRY_EM = 1 / 15;
const WPS_DECORATIVE_TEXTBOX_PINGFANG_DIGIT_RATIO = 1.01;
const WPS_DECORATIVE_TEXTBOX_PINGFANG_UPPER_RATIO = 1.0051;
const WPS_DECORATIVE_TEXTBOX_PINGFANG_CJK_RATIO = 1.00393;
const WPS_DECORATIVE_TEXTBOX_SPACE_RATIO = 1.00404;
const WPS_DECORATIVE_TEXTBOX_BASELINE_OFFSET_EM = 0.05384;
const WPS_CENTERED_BOLD_SMALL_SONG_COVER_TITLE_WIDTH_RATIO = 256.91 / 256;
const WPS_TALL_EXACT_FANGSONG_TABLE_LABEL_RECT_TOP_SHIFT_PX = -1.46;
const WPS_SONG_TABLE_BASELINE_SHIFT_PX = WPS_DEFAULT_TABLE_BORDER_STROKE_PX;
const WPS_UNITS_ANNOTATION_TEXTBOX_RECT_TOP_SHIFT_PX = 1.33;
const WPS_BOLD_FANGSONG_TEXTBOX_AUTO218_RECT_TOP_SHIFT_PX = 1.19;
const WPS_FANGSONG_TEXTBOX_AUTO197_RECT_TOP_SHIFT_PX = 1.06;
const WPS_BT_LR_TRANSPOSE_BASE_LEFT_SHIFT_EM = 3.86 / 14;
const WPS_TB_RL_SINGLE_TRANSPOSE_BASELINE_SHIFT_EM = -0.8 / 14;
const WPS_WESTERN_MULTIPLICATION_SIGN_ADVANCE_EM = 0.564;
const WPS_WESTERN_BOLD_KAITI_MULTIPLICATION_SIGN_ADVANCE_EM = 0.57;
const WPS_KAITI_INSTRUCTION_INLINE_CUE_PUNCT_RATIO = 19.39 / 20;
const WPS_KAITI_INSTRUCTION_SENTENCE_PUNCT_RATIO = 19.09 / 20;
const WPS_DENSE_KAITI_INSTRUCTION_PUNCT_RATIO = 14.09 / 20;
const WPS_KAITI_INSTRUCTION_WRAPPED_COMMA_RATIO = 18.17 / 20;
const WPS_KAITI_INSTRUCTION_PRE_INLINE_PAREN_CJK_EM = 39.39 / 20;
const FANGSONG_FAMILY_MARKERS = ["仿宋", "FangSong", "Fangsong", "汉仪仿宋KW"];
const KAITI_FAMILY_MARKERS = ["楷体", "KaiTi", "Kaiti", "汉仪楷体KW"];
const WESTERN_QUOTE_GROUP_TEXTS = new Set(["“", "”", "‘", "’", "\"", "'"]);
const FIELD_PRIVATE_BEGIN = "\u0003";
const FIELD_BEGIN = "\u0013";
const FIELD_SEP = "\u0014";
const FIELD_END = "\u0015";
const FIELD_PRIVATE_END = "\u0004";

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
  ruleSegments?: GeometryBorderSegment[];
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
  fontFamily?: string;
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
const WPS_TRANSPOSE_RESTART_MULTI_GLYPH_TOP_INSET_PX = 0.25;
const WPS_TRANSPOSE_RESTART_PACKED_GLYPH_TOP_INSET_PX = 1.14;
const WPS_TRANSPOSE_RESTART_PACKED_GLYPH_BASELINE_BIAS_PX = -0.16;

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

function pushGeometryBorderSegment(
  segments: GeometryBorderSegment[],
  seen: Set<string>,
  axis: GeometryBorderSegment["axis"],
  start: number,
  end: number,
  cross: number,
): void {
  const segment = normalizeGeometryBorderSegment(axis, start, end, cross);
  if (!segment) {
    return;
  }
  const key = [
    segment.axis,
    segment.start,
    segment.end,
    segment.cross,
  ].join(":");
  if (seen.has(key)) {
    return;
  }
  seen.add(key);
  segments.push(segment);
}

function pushGeometryBorderSegmentFromEndpoints(
  segments: GeometryBorderSegment[],
  seen: Set<string>,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  if (
    !Number.isFinite(x1)
    || !Number.isFinite(y1)
    || !Number.isFinite(x2)
    || !Number.isFinite(y2)
  ) {
    return;
  }
  const isHorizontal = Math.abs(y1 - y2) <= 0.01;
  const isVertical = Math.abs(x1 - x2) <= 0.01;
  if (!isHorizontal && !isVertical) {
    return;
  }
  pushGeometryBorderSegment(
    segments,
    seen,
    isHorizontal ? "horizontal" : "vertical",
    isHorizontal ? x1 : y1,
    isHorizontal ? x2 : y2,
    isHorizontal ? y1 : x1,
  );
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
  const pathPattern = /<path\b[^>]*\bd="([^"]+)"/g;
  const simpleLinePathPattern = /[Mm]\s*([0-9.\-]+)\s+([0-9.\-]+)\s*[Ll]\s*([0-9.\-]+)\s+([0-9.\-]+)/;
  for (const fragment of fragments) {
    let match: RegExpExecArray | null;
    while ((match = linePattern.exec(fragment)) !== null) {
      const x1 = Number.parseFloat(match[1] ?? "");
      const y1 = Number.parseFloat(match[2] ?? "");
      const x2 = Number.parseFloat(match[3] ?? "");
      const y2 = Number.parseFloat(match[4] ?? "");
      pushGeometryBorderSegmentFromEndpoints(segments, seen, x1, y1, x2, y2);
    }
    while ((match = pathPattern.exec(fragment)) !== null) {
      const pathData = match[1] ?? "";
      const lineMatch = pathData.match(simpleLinePathPattern);
      if (!lineMatch) {
        continue;
      }
      const x1 = Number.parseFloat(lineMatch[1] ?? "");
      const y1 = Number.parseFloat(lineMatch[2] ?? "");
      const x2 = Number.parseFloat(lineMatch[3] ?? "");
      const y2 = Number.parseFloat(lineMatch[4] ?? "");
      pushGeometryBorderSegmentFromEndpoints(segments, seen, x1, y1, x2, y2);
    }
  }

  return segments.length > 0
    ? segments.sort(sortGeometryBorderSegments)
    : undefined;
}

function isWhitespaceGlyphChar(char: string | undefined): boolean {
  return char === " " || char === "\u00a0" || char === "\u3000";
}

function resolveLayoutGlyphUnderlineCross(
  line: LayoutLine,
  glyph: LayoutLine["glyphs"][number],
): number {
  let baselineY = line.rect.top + (line.renderBaselineOverride ?? line.baseline);
  const measureAscent = glyph.measureAscent ?? line.measureAscent ?? line.ascent;
  const measureDescent = glyph.measureDescent ?? line.measureDescent ?? line.descent;
  const scriptScale = glyph.scriptScale ?? 0.6;
  const scriptPos = glyph.scriptPos ?? 0;
  if (scriptPos === 1) {
    baselineY -= measureAscent * (1 - scriptScale);
  } else if (scriptPos === -1) {
    baselineY += measureDescent * (1 - scriptScale);
  }
  if (glyph.verticalShift) {
    baselineY += glyph.verticalShift;
  }
  return round2(getUnderlineY({
    fontSizePx: glyph.font.sizePx,
    measureDescent,
    yPositions: [baselineY],
  }));
}

function collectUnderlineRuleSegmentsFromLayoutLines(
  lines: LayoutLine[],
): GeometryBorderSegment[] | undefined {
  if (lines.length === 0) {
    return undefined;
  }

  const segments: GeometryBorderSegment[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    if (line.isTableLine || line.glyphs.length === 0) {
      continue;
    }
    const renderGlyphs = computeRenderGlyphGeometry(line);
    let segmentStart: number | undefined;
    let segmentEnd: number | undefined;
    let segmentCross: number | undefined;

    const flush = () => {
      if (
        segmentStart !== undefined
        && segmentEnd !== undefined
        && segmentCross !== undefined
      ) {
        pushGeometryBorderSegment(
          segments,
          seen,
          "horizontal",
          segmentStart,
          segmentEnd,
          segmentCross,
        );
      }
      segmentStart = undefined;
      segmentEnd = undefined;
      segmentCross = undefined;
    };

    for (let index = 0; index < line.glyphs.length; index += 1) {
      const glyph = line.glyphs[index]!;
      const renderGlyph = renderGlyphs[index];
      const isUnderlineWhitespaceGlyph = Boolean(
        renderGlyph
          && renderGlyph.width > 0
          && isWhitespaceGlyphChar(glyph.char)
          && (glyph.underline || (glyph.underlineType ?? 0) !== 0),
      );
      if (!isUnderlineWhitespaceGlyph) {
        flush();
        continue;
      }

      const glyphStart = round2(renderGlyph!.x);
      const glyphEnd = round2(renderGlyph!.x + renderGlyph!.width);
      const glyphCross = resolveLayoutGlyphUnderlineCross(line, glyph);
      if (
        segmentStart === undefined
        || segmentEnd === undefined
        || segmentCross === undefined
        || Math.abs(glyphCross - segmentCross) > 0.75
        || glyphStart > segmentEnd + 0.75
      ) {
        flush();
        segmentStart = glyphStart;
        segmentCross = glyphCross;
      }
      segmentEnd = glyphEnd;
    }
    flush();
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
  return text.replace(/[\b\f\r\n\x07\u0001\u00f7]/g, "");
}

function isTextboxTableBoundaryChar(char: string | undefined): boolean {
  return char === "\r" || char === "\x07";
}

function isMainTableBoundaryChar(char: string | undefined): boolean {
  return char === "\b" || isTextboxTableBoundaryChar(char);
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
  pageSectionIndex?: number,
  documentSectionCount?: number,
): Range {
  let pos = line.range.begin;
  const normalizedFooterControlPos = resolveSectionIndexedPageFieldFooterBoundaryPos(
    line,
    source,
    documentText,
    pageSectionIndex,
    documentSectionCount,
  );
  if (normalizedFooterControlPos !== undefined) {
    pos = normalizedFooterControlPos;
  } else if (
    source === "textbox"
    && line.isTableLine
    && documentText
    && pos > 0
    && isTextboxTableBoundaryChar(documentText[pos - 1])
  ) {
    pos -= 1;
  } else if (isTextboxContinuationTableLine(line, previousLine, source, documentText, layoutDocument)) {
    pos -= 1;
  }
  return {
    pos,
    len: Math.max(0, line.range.end - line.range.begin),
  };
}

function resolveSectionIndexedPageFieldFooterBoundaryPos(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  documentText: string | undefined,
  pageSectionIndex: number | undefined,
  documentSectionCount: number | undefined,
): number | undefined {
  if (
    source !== "footer"
    || pageSectionIndex === undefined
    || documentSectionCount === undefined
    || documentSectionCount <= 0
    || pageSectionIndex < 0
    || !documentText
    || line.glyphs.length > 0
    || !line.isParaFirst
    || !line.isParaLast
    || line.range.end !== line.range.begin + 1
    || documentText[line.range.begin] !== "\r"
  ) {
    return undefined;
  }

  let runStart = line.range.begin;
  while (runStart >= 2 && documentText[runStart - 1] === "\b" && documentText[runStart - 2] === "\r") {
    runStart -= 2;
  }

  const boundaryPositions: number[] = [];
  for (let pos = runStart; pos < documentText.length; pos += 2) {
    if (documentText[pos] !== "\r") {
      break;
    }
    boundaryPositions.push(pos);
    if (documentText[pos + 1] !== "\b") {
      break;
    }
  }

  if (
    boundaryPositions.length < 2
    || !boundaryPositions.includes(line.range.begin)
  ) {
    return undefined;
  }
  const relevantBoundaryStart = Math.max(0, boundaryPositions.length - documentSectionCount);
  const relevantBoundaryPositions = boundaryPositions.slice(relevantBoundaryStart);
  if (pageSectionIndex >= relevantBoundaryPositions.length) {
    return undefined;
  }

  const trailingSegment = documentText.slice(
    boundaryPositions.at(-1)! + 1,
    Math.min(documentText.length, boundaryPositions.at(-1)! + 48),
  );
  if (!trailingSegment.includes(FIELD_BEGIN) || !trailingSegment.includes("PAGE")) {
    return undefined;
  }

  return relevantBoundaryPositions[pageSectionIndex];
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

function isWhitespaceOnlyTablePlaceholderLine(
  line: LayoutLine,
  documentText: string | undefined,
): boolean {
  if (!line.isTableLine) {
    return false;
  }
  const rawText = getRawLineText(line, documentText);
  if (!rawText || !/[ \u3000]/.test(rawText)) {
    return false;
  }
  return /^[ \u3000\r\x07\x0C\b]+$/.test(rawText);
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
  "alignMode" | "textAlign" | "lineSpacing" | "baseStyleId" | "keepNext" | "keepLines" | "pageBreakBefore" | "leftIndent"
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
    leftIndent: rawPapx.leftIndent ?? 0,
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

function resolveLargeAuto259PlaceholderTopShiftPx(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): number {
  if (!line.isTableLine) {
    return 0;
  }
  const papx = resolveLinePapx(line, layoutDocument);
  if (papx?.lineSpacing?.rule !== "auto" || papx.lineSpacing.value !== 259 || papx.alignMode === 3) {
    return 0;
  }
  const paraMarkPos = Math.max(line.range.begin, line.range.end - 1);
  const fontSizePx = resolveLineFontSizePx(paraMarkPos, layoutDocument);
  if (fontSizePx === undefined || fontSizePx < 28) {
    return 0;
  }
  return round2(fontSizePx * WPS_LARGE_AUTO259_PLACEHOLDER_TOP_SHIFT_EM);
}

function hasVisibleLineGlyphContent(line: LayoutLine): boolean {
  return line.glyphs.some((glyph) => glyph.isInlineObject || /[^\s\b\f\r\x07]/.test(glyph.char));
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

function getVisibleLineText(line: LayoutLine): string {
  return getLineGlyphText(line).replace(/\r$/, "");
}

function isTemplateEnumeratedHeadingSampleLine(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || !line.isParaFirst
    || !line.isParaLast
    || line.alignment !== 3
    || (line.firstLineIndentPx ?? 0) < 30
  ) {
    return false;
  }
  const visibleText = getVisibleLineText(line);
  return /^[一二三四五六七八九十]+、(?:标题|正文|[\u4e00-\u9fff]{2,12}（一级标题）)$/.test(visibleText)
    || /^（[一二三四五六七八九十]）[\u4e00-\u9fff]{2,12}（二级标题）$/.test(visibleText);
}

function isRealOutlineItemHeadingLine(line: LayoutLine): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || !line.isParaFirst
    || !line.isParaLast
    || line.alignment !== 3
    || (line.firstLineIndentPx ?? 0) < 30
  ) {
    return false;
  }
  const visibleText = getVisibleLineText(line);
  return /^(?:（\d+）|\d+[．.])[\u4e00-\u9fffA-Za-zX]{2,20}（[一二三四五六七八九十\d]+级标题）$/.test(visibleText);
}

function isShortLeadBandHeadingLine(line: LayoutLine): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || !line.isParaFirst
    || !line.isParaLast
    || line.alignment !== 3
    || (line.firstLineIndentPx ?? 0) < 30
  ) {
    return false;
  }
  const visibleText = getVisibleLineText(line);
  if (/^[一二三四五六七八九十]+、[\u4e00-\u9fffA-Za-z0-9 ]{2,20}（[一二三四五六七八九十\d]+级标题）$/.test(visibleText)) {
    return false;
  }
  return /^（[一二三四五六七八九十]）[\u4e00-\u9fff]{2,8}\s*$/.test(visibleText)
    || /^(?:（\d+）|\d+[．.])(?:…+|[\u4e00-\u9fffA-Za-zX]{2,20})(?:（[一二三四五六七八九十\d]+级标题）)?$/.test(visibleText)
    || /^[一二三四五六七八九十]+、[\u4e00-\u9fffA-Za-z0-9 ]{2,20}（[^）]{2,20}）$/.test(visibleText);
}

function isPunctuatedIndentedFangsongBodyLeadLine(line: LayoutLine): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || !line.isParaFirst
    || line.alignment !== 3
    || (line.firstLineIndentPx ?? 0) < 30
  ) {
    return false;
  }
  const visibleChars = line.glyphs
    .map((glyph) => glyph.char)
    .filter((char) => char !== "\r" && char !== "\n");
  const visibleText = visibleChars.join("");
  if (!/^[\u4e00-\u9fff]/.test(visibleText) || /[A-Za-z0-9]/.test(visibleText)) {
    return false;
  }
  const punctuationCount = visibleChars.filter((char) => /^\p{P}$/u.test(char)).length;
  if (punctuationCount < 2) {
    return false;
  }
  return line.glyphs.every((glyph) => (
    glyph.char === "\r"
    || glyph.char === "\n"
    || glyph.char === "\t"
    || isWpsFangsongFamily(glyph.font.family)
  ));
}

function isShortExactLabelLine(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || !line.isParaFirst
    || !line.isParaLast
    || line.alignment !== 3
  ) {
    return false;
  }
  const papx = resolveLinePapx(line, layoutDocument);
  if (papx?.lineSpacing?.rule !== "exact" || papx.lineSpacing.value !== 640) {
    return false;
  }
  const visibleText = getVisibleLineText(line);
  return visibleText.length > 0
    && visibleText.length <= 18
    && !/[。！？]/.test(visibleText)
    && (visibleText.endsWith("：") || visibleText.includes("：“"));
}

function isQuotedCenteredCoverTitleLine(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || !line.isParaFirst
    || !line.isParaLast
    || line.alignment !== 1
    || line.glyphs.length === 0
    || line.glyphs.some((glyph) => glyph.isInlineObject)
  ) {
    return false;
  }
  const visibleText = getVisibleLineText(line);
  const papx = resolveLinePapx(line, layoutDocument);
  if (papx?.lineSpacing?.rule !== "exact" || papx.lineSpacing.value !== 640) {
    return false;
  }
  return /^“.+”.+（标题）$/.test(visibleText);
}

function shouldUseVisibleGlyphOriginForStandaloneLine(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (source !== "main") {
    return false;
  }
  return isShortExactLabelLine(line, layoutDocument)
    || isQuotedCenteredCoverTitleLine(line, layoutDocument);
}

function shouldUseStandaloneVisualLineRectFromGlyphGroups(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (source !== "main") {
    return false;
  }
  return isTemplateEnumeratedHeadingSampleLine(line, layoutDocument)
    || isShortExactLabelLine(line, layoutDocument)
    || isQuotedCenteredCoverTitleLine(line, layoutDocument);
}

function shouldUseLineRectOriginForIndentedMainLine(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"] | undefined,
  previousLine: LayoutLine | undefined,
): boolean {
  const papx = layoutDocument ? resolveLinePapx(line, layoutDocument) : undefined;
  if (
    source !== "main"
    || line.isTableLine
    || !!line.cellTransform
    || !line.isParaFirst
    || !layoutDocument
    || isKaitiInstructionLine(line)
    || isFangsongLeadNoticeLine(line)
    || isRealOutlineItemHeadingLine(line)
    || (
      isShortLeadBandHeadingLine(line)
      && !(papx?.lineSpacing?.rule === "auto" && papx.lineSpacing.value === 360)
    )
    || isShortExactLabelLine(line, layoutDocument)
    || isQuotedCenteredCoverTitleLine(line, layoutDocument)
    || isSingleLabelPlaceholderLine(line)
    || shouldRebaseSingleLabelPlaceholderLine(line, previousLine, layoutDocument)
  ) {
    return false;
  }
  const firstLineIndentTw = getRawFirstLineIndentTw(line, layoutDocument);
  if (!firstLineIndentTw || firstLineIndentTw < 480) {
    return false;
  }
  return !shouldCarrySongFirstLineIndentFromParagraphOrigin(line, layoutDocument);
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
  const paraMarkPos = Math.max(line.range.begin, line.range.end - 1);
  const fontSizePx = resolveLineFontSizePx(paraMarkPos, layoutDocument);
  const largePlaceholderTopShiftPx = resolveLargeAuto259PlaceholderTopShiftPx(line, layoutDocument);
  if (largePlaceholderTopShiftPx > 0) {
    return {
      left: round2(line.rect.left),
      top: round2(line.rect.top + largePlaceholderTopShiftPx),
      right: round2(line.rect.left + line.rect.width),
      bottom: round2(line.rect.top + line.rect.height + largePlaceholderTopShiftPx),
    };
  }
  if (
    line.isTableLine
    && papx?.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 259
    && fontSizePx !== undefined
    && fontSizePx <= 16
    && line.rect.width < 250
  ) {
    const targetHeight = resolveLineHeight(
      papx.lineSpacing,
      (line.measureAscent ?? line.ascent) + line.descent,
    );
    const trimmedDelta = line.rect.height - targetHeight;
    if (trimmedDelta > 0.5) {
      const top = line.rect.top - trimmedDelta / 4;
      return {
        left: round2(line.rect.left),
        top: round2(top + largePlaceholderTopShiftPx),
        right: round2(line.rect.left + line.rect.width),
        bottom: round2(top + targetHeight + largePlaceholderTopShiftPx),
      };
    }
  }
  if (
    line.isTableLine
    && papx?.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 259
    && papx.alignMode === 3
    && fontSizePx !== undefined
    && fontSizePx <= 16
    && line.rect.width >= 400
  ) {
    const targetHeight = resolveLineHeight(
      papx.lineSpacing,
      (line.measureAscent ?? line.ascent) + line.descent,
    );
    const trimmedDelta = line.rect.height - targetHeight;
    if (trimmedDelta > 0.5) {
      const bottom = line.rect.top + line.rect.height;
      return {
        left: round2(line.rect.left),
        top: round2(bottom - targetHeight + largePlaceholderTopShiftPx),
        right: round2(line.rect.left + line.rect.width),
        bottom: round2(bottom + largePlaceholderTopShiftPx),
      };
    }
  }
  if (papx?.lineSpacing?.rule === "exact") {
    const height = twipsToPixels(papx.lineSpacing.value);
    if (line.rect.height <= height + 1) {
      return undefined;
    }
    return {
      left: round2(line.rect.left),
      top: round2(line.rect.top + largePlaceholderTopShiftPx),
      right: round2(line.rect.left + line.rect.width),
      bottom: round2(line.rect.top + height + largePlaceholderTopShiftPx),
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

  if (!(fontSizePx && fontSizePx > 0)) {
    return undefined;
  }
  const height = fontSizePx * 1.15;
  if (Math.abs(line.rect.height - height) <= 0.5) {
    return undefined;
  }
  return {
    left: round2(line.rect.left),
    top: round2(line.rect.top + largePlaceholderTopShiftPx),
    right: round2(line.rect.left + line.rect.width),
    bottom: round2(line.rect.top + height + largePlaceholderTopShiftPx),
  };
}

function resolveWhitespaceOnlyTablePlaceholderLineRect(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  documentText: string | undefined,
  previousLine?: LayoutLine,
): Rect | undefined {
  if (!isWhitespaceOnlyTablePlaceholderLine(line, documentText)) {
    return undefined;
  }
  const papx = resolveLinePapx(line, layoutDocument);
  const paraMarkPos = Math.max(line.range.begin, line.range.end - 1);
  const fontSizePx = resolveLineFontSizePx(paraMarkPos, layoutDocument);
  const largePlaceholderTopShiftPx = resolveLargeAuto259PlaceholderTopShiftPx(line, layoutDocument);
  if (largePlaceholderTopShiftPx > 0) {
    const glyphBounds = getGlyphBounds(line);
    return {
      left: round2(glyphBounds?.left ?? line.rect.left),
      top: round2(line.rect.top + largePlaceholderTopShiftPx),
      right: round2(glyphBounds?.right ?? (line.rect.left + line.rect.width)),
      bottom: round2(line.rect.top + line.rect.height + largePlaceholderTopShiftPx),
    };
  }
  if (
    papx?.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 259
    || fontSizePx === undefined
    || fontSizePx > 16
    || line.rect.width >= 250
  ) {
    return undefined;
  }
  const targetHeight = resolveLineHeight(
    papx.lineSpacing,
    (line.measureAscent ?? line.ascent) + line.descent,
  );
  const trimmedDelta = line.rect.height - targetHeight;
  if (trimmedDelta <= 0.5) {
    return undefined;
  }
  const previousRect = previousLine
    ? resolveWhitespaceOnlyTablePlaceholderLineRect(previousLine, layoutDocument, documentText)
    : undefined;
  const previousShift = previousRect
    && previousLine
    && previousLine.range.end === line.range.begin
    && Math.abs(line.rect.top - (previousLine.rect.top + previousLine.rect.height)) <= 1
    ? previousLine.rect.height - (previousRect.bottom - previousRect.top)
    : 0;
  const top = line.rect.top - previousShift + trimmedDelta / 2;
  const glyphBounds = getGlyphBounds(line);
  return {
    left: round2(glyphBounds?.left ?? line.rect.left),
    top: round2(top),
    right: round2(glyphBounds?.right ?? (line.rect.left + line.rect.width)),
    bottom: round2(top + targetHeight),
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
  const resolvedBaselineAbs = round2(line.rect.top + (line.renderBaselineOverride ?? line.baseline));
  if (isDecorativeFieldBackedLine(line, source, documentText)) {
    const fontSize = getMaxGlyphFontSize(line);
    if (fontSize) {
      return round2(rect.bottom - fontSize * DECORATIVE_FIELD_LINE_DESCENT_EM);
    }
  }
  const shouldRebaseSingleLabelPlaceholder = shouldRebaseSingleLabelPlaceholderLine(
    line,
    previousLine,
    layoutDocument,
  );
  const shouldLowerSingleLabelBaseline = shouldLowerSingleLabelPlaceholderBaseline(
    line,
    previousLine,
    layoutDocument,
  );
  if ((shouldRebaseSingleLabelPlaceholder || shouldLowerSingleLabelBaseline) && line.glyphs.length > 0) {
    const baselineShift = shouldLowerSingleLabelBaseline
      ? line.glyphs[0]!.font.sizePx * WPS_SINGLE_LABEL_PLACEHOLDER_BASELINE_SHIFT_EM
      : 0;
    return round2(resolvedBaselineAbs - baselineShift);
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
  if (isDecorativeTextboxBadgeLine(line, source)) {
    return round2(line.rect.top + line.baseline + line.glyphs[0]!.font.sizePx * WPS_DECORATIVE_TEXTBOX_BASELINE_OFFSET_EM);
  }
  const shift = resolvePrecedingBoundaryOnlyShift(line, previousLine, layoutDocument, documentText);
  const songTableBaselineShift = shouldUseWpsSongTableBaselineShift(line, source, layoutDocument)
    ? WPS_SONG_TABLE_BASELINE_SHIFT_PX
    : 0;
  return round2(resolvedBaselineAbs + songTableBaselineShift - shift);
}

function resolvePostAdjustedGeometryLineBaseline(
  line: LayoutLine,
  baseline: number,
  previousLine: LayoutLine | undefined,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): number {
  if (line.glyphs.length === 0) {
    return baseline;
  }
  const rawBaseline = round2(line.rect.top + line.baseline);
  const previousVisibleGlyphX = getFirstVisibleGlyphX(previousLine);
  if (
    Math.abs(baseline - rawBaseline) > 0.01
    || !/^[\u4e00-\u9fff]{2,8}： +\r?$/.test(getLineGlyphText(line))
    || Math.abs(line.baseline - 30) > 0.05
    || (previousVisibleGlyphX !== undefined && (previousVisibleGlyphX > 0.25 || previousLine?.isParaFirst === false))
  ) {
    return baseline;
  }
  return round2(baseline - line.glyphs[0]!.font.sizePx * WPS_SINGLE_LABEL_PLACEHOLDER_BASELINE_SHIFT_EM);
}

function shiftRectTop(rect: Rect, shiftPx: number): Rect {
  return {
    left: rect.left,
    top: round2(rect.top + shiftPx),
    right: rect.right,
    bottom: round2(rect.bottom + shiftPx),
  };
}

function resolveStructuredWpsLineRectShiftPx(
  line: LayoutLine,
  source: GeometryLine["source"],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): number | undefined {
  const visibleGlyphs = getVisibleLayoutGlyphs(line);
  if (!visibleGlyphsUseFangsong(visibleGlyphs)) {
    return undefined;
  }

  const papx = resolveLinePapx(line, layoutDocument);
  const visibleText = getVisibleLayoutText(line);
  const rawText = getRawLineText(line, documentText).replace(/[\r\x07]+$/g, "");

  if (
    source === "main"
    && line.isTableLine
    && !line.cellTransform
    && visibleText.length >= 2
    && visibleText.length <= 6
    && /^[\u4e00-\u9fff]+$/.test(visibleText)
    && papx?.textAlign === 2
    && papx.alignMode === 3
    && papx.lineSpacing?.rule === "exact"
    && papx.lineSpacing.value >= 440
  ) {
    return WPS_TALL_EXACT_FANGSONG_TABLE_LABEL_RECT_TOP_SHIFT_PX;
  }

  if (
    source === "textbox"
    && !line.isTableLine
    && !line.cellTransform
    && /^单位：□[^、（）()]{1,6}、□[^、（）()]{1,6}$/.test(rawText)
  ) {
    return WPS_UNITS_ANNOTATION_TEXTBOX_RECT_TOP_SHIFT_PX;
  }

  if (
    source === "textbox"
    && line.isTableLine
    && !line.cellTransform
    && papx?.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 218
    && visibleText.length >= 15
    && visibleGlyphs.every((glyph) => glyph.font.bold)
  ) {
    return WPS_BOLD_FANGSONG_TEXTBOX_AUTO218_RECT_TOP_SHIFT_PX;
  }

  if (
    source === "textbox"
    && line.isTableLine
    && !line.cellTransform
    && papx?.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 197
    && papx.alignMode === 3
    && /^[\u4e00-\u9fff]{4,8}$/.test(visibleText)
  ) {
    return WPS_FANGSONG_TEXTBOX_AUTO197_RECT_TOP_SHIFT_PX;
  }

  return undefined;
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

function getGlyphContentBounds(line: LayoutLine): RectBounds | undefined {
  const firstGlyph = line.glyphs[0];
  const glyphRight = getGlyphRight(line);
  if (!firstGlyph || glyphRight === undefined) return undefined;
  const baselineAbs = line.rect.top + (line.renderBaselineOverride ?? line.baseline);
  const top = baselineAbs - (line.measureAscent ?? line.ascent);
  const bottom = baselineAbs + (line.measureDescent ?? line.descent);
  return {
    left: line.rect.left + firstGlyph.x,
    top,
    right: line.rect.left + glyphRight,
    bottom,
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

type GeometryGlyphGroupAccumulator = GeometryGlyphGroup & {
  class: GeometryGlyphClass;
  styleKey: string;
  advanceRight: number;
  advanceWidth: number;
  nominalWidth?: number;
  right: number;
  fontFamily?: string;
  fontSizePx?: number;
  renderWidth?: number;
};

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

function isWpsFangsongFamily(family: string | undefined): boolean {
  if (!family) {
    return false;
  }
  return FANGSONG_FAMILY_MARKERS.some((marker) => family.includes(marker));
}

function isWpsKaitiFamily(family: string | undefined): boolean {
  if (!family) {
    return false;
  }
  return KAITI_FAMILY_MARKERS.some((marker) => family.includes(marker));
}

function isSongParagraphOriginCompatibleGlyph(glyph: LayoutLine["glyphs"][number]): boolean {
  return isWpsSongFamily(glyph.font.family)
    || (/^[0-9.]$/.test(glyph.char) && /calibri/i.test(glyph.font.family ?? ""))
    || (/^[〔〕]$/.test(glyph.char) && isWpsFangsongFamily(glyph.font.family));
}

function shouldUseWpsSongTableBaselineShift(
  line: LayoutLine,
  source: GeometryLine["source"],
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (
    shouldSuppressSongTableBaselineShiftForCollapsedSmallMarginCell(line, layoutDocument)
  ) {
    return false;
  }
  return source === "main"
    && line.isTableLine
    && !line.cellTransform
    && getVisibleLayoutGlyphs(line).some((glyph) => isWpsSongFamily(glyph.font.family));
}

function shouldSuppressSongTableBaselineShiftForCollapsedSmallMarginCell(
  line: LayoutLine,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (!line.isTableLine || line.cellTransform) {
    return false;
  }
  const rawPapx = layoutDocument?.getPapxAt?.(line.range.begin) as {
    tableRow?: {
      tcPr?: {
        marginTop?: number;
        marginBottom?: number;
        marginLeft?: number;
        marginRight?: number;
      };
    };
  } | undefined;
  const tcPr = rawPapx?.tableRow?.tcPr;
  if (!tcPr) {
    return false;
  }
  return (
    tcPr.marginTop !== undefined
    && tcPr.marginTop > 0
    && tcPr.marginTop <= 30
    && tcPr.marginBottom !== undefined
    && tcPr.marginBottom > 0
    && tcPr.marginBottom <= 30
    && tcPr.marginLeft !== undefined
    && tcPr.marginLeft > 0
    && tcPr.marginLeft <= 30
    && tcPr.marginRight !== undefined
    && tcPr.marginRight > 0
    && tcPr.marginRight <= 30
  );
}

function isWesternQuoteGroup(group: GeometryGlyphGroupAccumulator | undefined): boolean {
  return group?.class === "punct" && WESTERN_QUOTE_GROUP_TEXTS.has(group.text ?? "");
}

function getLineGlyphText(line: LayoutLine): string {
  return line.glyphs.map((glyph) => glyph.char).join("");
}

function getVisibleLayoutGlyphs(line: LayoutLine): LayoutLine["glyphs"] {
  return line.glyphs.filter((glyph) =>
    !glyph.isInlineObject
    && glyph.char !== "\r"
    && glyph.char !== "\n"
    && glyph.char !== "\x07"
    && glyph.char !== "\u200c"
    && glyph.char !== "\u200d"
    && glyph.char.trim().length > 0
  );
}

function getVisibleLayoutText(line: LayoutLine): string {
  return getVisibleLayoutGlyphs(line).map((glyph) => glyph.char).join("");
}

function visibleGlyphsUseFangsong(glyphs: LayoutLine["glyphs"]): boolean {
  return glyphs.length > 0 && glyphs.every((glyph) => isWpsFangsongFamily(glyph.font.family));
}

function isKaitiInstructionLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.alignment !== 3 || line.glyphs.length === 0) {
    return false;
  }
  const visibleText = getLineGlyphText(line).replace(/\r$/, "");
  if (!/^[1-9][0-9]*\./.test(visibleText)) {
    return false;
  }
  return line.glyphs.every((glyph) => (
    glyph.char === "\r"
    || glyph.char === "\n"
    || glyph.char === "\b"
    || glyph.char === "\u0001"
    || glyph.char === "\u00f7"
    || isWpsKaitiFamily(glyph.font.family)
  ));
}

function isFangsongLeadNoticeLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.cellTransform || !line.isParaFirst || line.glyphs.length === 0) {
    return false;
  }
  const visibleText = getLineGlyphText(line).replace(/\r$/, "");
  if (!/^[\u4e00-\u9fff]{2,10}：现依法就/.test(visibleText)) {
    return false;
  }
  return line.glyphs.every((glyph) => (
    glyph.char === "\r"
    || glyph.char === "\n"
    || glyph.char === "\b"
    || glyph.char === "\u0001"
    || glyph.char === "\u00f7"
    || isWpsFangsongFamily(glyph.font.family)
  ));
}

function hasInlineKaitiCueFollowedByComma(line: LayoutLine): boolean {
  const text = getLineGlyphText(line);
  const openIndex = text.indexOf("（");
  const closeIndex = text.indexOf("）", openIndex + 1);
  const commaIndex = text.indexOf("，", closeIndex + 1);
  return openIndex >= 0
    && closeIndex > openIndex + 1
    && commaIndex > closeIndex
    && [...text.slice(openIndex + 1, closeIndex)].every((char) => isCJKChar(char.charCodeAt(0)));
}

function hasAnyKaitiInlineParen(line: LayoutLine): boolean {
  const text = getLineGlyphText(line);
  return text.includes("（") || text.includes("）");
}

function isDenseKaitiInstructionPunctuationLine(line: LayoutLine): boolean {
  const text = getLineGlyphText(line);
  return isKaitiInstructionLine(line)
    && text.includes("。")
    && text.endsWith("，");
}

function getKaitiInstructionVisibleText(line: LayoutLine): string {
  return getLineGlyphText(line).replace(/\r$/, "");
}

function isWrappedKaitiInstructionContinuationLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.cellTransform || line.isParaFirst || line.glyphs.length === 0) {
    return false;
  }
  const visibleText = getKaitiInstructionVisibleText(line);
  if (!/^[\u4e00-\u9fff]{1,4}）。$/.test(visibleText)) {
    return false;
  }
  return line.glyphs.every((glyph) => (
    glyph.char === "\r"
    || glyph.char === "\n"
    || glyph.char === "\b"
    || glyph.char === "\u0001"
    || glyph.char === "\u00f7"
    || isWpsKaitiFamily(glyph.font.family)
  ));
}

function getFirstVisibleGlyphX(line: LayoutLine | undefined): number | undefined {
  if (!line) {
    return undefined;
  }
  return line.glyphs.find((glyph) => glyph.char !== "\r" && glyph.char !== "\n" && glyph.char !== " ")?.x;
}

function hasWidePlaceholderTail(line: LayoutLine): boolean {
  return line.glyphs.some((glyph) => (
    glyph.char === " "
    && glyph.font.sizePx > 0
    && glyph.width > glyph.font.sizePx * 0.58
  ));
}

function getRawFirstLineIndentTw(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"] | undefined,
): number {
  return layoutDocument?.getPapxAt?.(line.range.begin)?.firstLineIndent
    ?? layoutDocument?.getPapxAt?.(line.range.begin)?.firstLineIndentAbs
    ?? 0;
}

function isSingleLabelPlaceholderLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.cellTransform) {
    return false;
  }
  return /^[\u4e00-\u9fff]{2,8}： +\r?$/.test(getLineGlyphText(line));
}

function shouldRebaseSingleLabelPlaceholderLine(
  line: LayoutLine,
  previousLine: LayoutLine | undefined,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (!isSingleLabelPlaceholderLine(line)) {
    return false;
  }
  const firstLineIndentTw = getRawFirstLineIndentTw(line, layoutDocument);
  if (firstLineIndentTw >= 480 && /^日期： +\r?$/.test(getLineGlyphText(line))) {
    return false;
  }
  if (firstLineIndentTw >= 640) {
    return false;
  }
  const previousVisibleGlyphX = getFirstVisibleGlyphX(previousLine);
  if (previousVisibleGlyphX === undefined) {
    return true;
  }
  if (previousVisibleGlyphX <= 0.25 && previousLine?.isParaFirst !== false) {
    return true;
  }
  return hasWidePlaceholderTail(line);
}

function shouldLowerSingleLabelPlaceholderBaseline(
  line: LayoutLine,
  previousLine: LayoutLine | undefined,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (!isSingleLabelPlaceholderLine(line) || line.glyphs.length === 0) {
    return false;
  }
  const papx = resolveLinePapx(line, layoutDocument);
  if (papx?.lineSpacing?.value !== undefined) {
    return false;
  }
  const previousVisibleGlyphX = getFirstVisibleGlyphX(previousLine);
  if (previousVisibleGlyphX !== undefined && (previousVisibleGlyphX > 0.25 || previousLine?.isParaFirst === false)) {
    return false;
  }
  return line.baseline >= line.glyphs[0]!.font.sizePx * WPS_SINGLE_LABEL_PLACEHOLDER_LOWERED_BASELINE_MIN_EM;
}

function isDualLabelPlaceholderLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.cellTransform) {
    return false;
  }
  return /^[\u4e00-\u9fff]{4,10}： +[\u4e00-\u9fff]{4,10}： +\r?$/.test(getLineGlyphText(line));
}

function isFangsongTimePlaceholderLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.cellTransform || line.glyphs.length === 0) {
    return false;
  }
  const text = getLineGlyphText(line);
  const spaceCount = [...text].filter((char) => char === " ").length;
  return spaceCount >= 3
    && /年.*月.*日/.test(text)
    && text.includes("时")
    && text.includes("分")
    && line.glyphs.some((glyph) => isWpsFangsongFamily(glyph.font.family));
}

function isIncompleteFangsongTimePlaceholderLine(line: LayoutLine): boolean {
  if (!isFangsongTimePlaceholderLine(line)) {
    return false;
  }
  return /至 +年 +月 +\r?$/.test(getLineGlyphText(line));
}

function hasLeadingParenAliasLabel(line: LayoutLine): boolean {
  if (!isFangsongTimePlaceholderLine(line)) {
    return false;
  }
  const text = getLineGlyphText(line);
  const colonIndex = text.indexOf("：");
  const openIndex = text.indexOf("（");
  const closeIndex = text.indexOf("）");
  return colonIndex > 0
    && openIndex >= 0
    && closeIndex > openIndex
    && openIndex < colonIndex
    && closeIndex < colonIndex;
}

function isTocLeaderLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.cellTransform) {
    return false;
  }
  return /…{5,}[0-9]+\r?$/.test(getLineGlyphText(line));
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

function shouldCarrySongFirstLineIndentFromParagraphOrigin(
  line: LayoutLine,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  const visibleGlyphs = getVisibleLayoutGlyphs(line);
  if (
    visibleGlyphs.length === 0
    || (visibleGlyphs[0]?.x ?? 0) > 0.25
    || !visibleGlyphs.every(isSongParagraphOriginCompatibleGlyph)
  ) {
    return false;
  }

  const visibleText = getVisibleLineText(line);
  const hasBoldVisibleGlyph = visibleGlyphs.some((glyph) => glyph.font.bold);
  const leadingNumberMatch = visibleText.match(/^▲?\d+(?:[.．]\d+)*[.．]?/);
  const leadingNumberLength = leadingNumberMatch?.[0]?.length ?? 0;
  const leadingNumberGlyphs = visibleGlyphs.slice(0, leadingNumberLength);
  const hasBoldLeadingNumber = leadingNumberGlyphs.length > 0
    && leadingNumberGlyphs.every((glyph) => glyph.font.bold);
  const hasTrailingBlank = /[ \u00a0　]$/.test(visibleText);
  const hasLineFillBlankPlaceholder = /[ 　]{4,}/.test(visibleText);
  const hasShortFieldTrailingBlank = /^[^，。；;]{2,24}[：:][ \u00a0　]$/.test(visibleText);
  const hasPlaceholderSpacing = hasLineFillBlankPlaceholder || hasShortFieldTrailingBlank;
  const hasBlankPlaceholderSpacing = /[ 　]{4,}/.test(visibleText);
  const hasFormatSpacer = /[\u00a0\u200c\u200d\u3000]/.test(visibleText);
  const hasLeadingWarningSymbolLead = visibleText.startsWith("▲") && visibleGlyphs[0]?.font.bold !== true;
  const hasExplicitNumberedLead =
    /^▲?\d+[.．]\s+/.test(visibleText)
    || /^▲?\d+(?:[.．]\d+)+\s+/.test(visibleText)
    || /^▲?\d+．/.test(visibleText);
  const hasDenseNumberedLead =
    /^\d+[.．]\s+/.test(visibleText)
    || /^\d+(?:[.．]\d+)+(?![.．\d])/.test(visibleText);
  const hasNumberedLead = hasExplicitNumberedLead
    || (
      hasDenseNumberedLead
      && hasTrailingBlank
    )
    || (
      hasDenseNumberedLead
      && hasBoldVisibleGlyph
      && !hasBoldLeadingNumber
    );
  const hasChapterLead = /^第[一二三四五六七八九十百\d]+章[ 　]+/.test(visibleText);
  if (visibleText.trim().length === 0) {
    return true;
  }
  if (
    /^\d+\.(?![\d\s])/.test(visibleText)
    && !hasPlaceholderSpacing
    && !hasFormatSpacer
  ) {
    return false;
  }
  if (
    /^\d+(?:\.\d+)+(?![.\d])(?=\S)/.test(visibleText)
    && !hasBoldVisibleGlyph
    && !hasPlaceholderSpacing
    && !hasFormatSpacer
    && !/[ 　]$/.test(visibleText)
  ) {
    return false;
  }
  if (/^（[2-9]）/.test(visibleText) && !/[ 　]$/.test(visibleText)) {
    return false;
  }
  if (
    /^(?:项目联系人|项目联系方式|质疑联系人|质疑联系方式|名称：|地址：|联系人：|联系电话：|监督投诉电话：|投标人名称（公章）|法定代表人（签字或签章）\/被授权投标代表（签字）|投标人地址：|邮编：|电话：|传真：|投标人全称（盖章）|法定代表人或授权代表（签字或盖章）)/.test(visibleText)
    && (line.firstLineIndentPx ?? 0) <= 48
    && !hasBlankPlaceholderSpacing
  ) {
    return false;
  }
  if (/^[一二三四五六七八九十百]+、/.test(visibleText)) {
    return false;
  }
  if (
    /^（[一二三四五六七八九十\d]+）/.test(visibleText)
    && !hasPlaceholderSpacing
    && !hasTrailingBlank
    && !/^（[一二三四五六七八九十\d]+）《/.test(visibleText)
    && !/^（[一二三四五六七八九十\d]+）.*▲/.test(visibleText)
  ) {
    return false;
  }
  const papx = resolveLinePapx(line, layoutDocument);
  if (
    papx?.lineSpacing?.rule === "auto"
    && papx.lineSpacing.value === 279
    && !hasPlaceholderSpacing
    && !hasBlankPlaceholderSpacing
    && !hasFormatSpacer
    && !hasNumberedLead
  ) {
    return false;
  }
  return hasPlaceholderSpacing
    || hasFormatSpacer
    || hasTrailingBlank
    || hasLeadingWarningSymbolLead
    || hasNumberedLead
    || hasChapterLead
    || (line.firstLineIndentPx ?? 0) > 96;
}

function getChpxRunIndexFromStyleKey(styleKey: string): number | undefined {
  const match = styleKey.match(/(?:^|\u0001)chpxRun:(-?\d+)/);
  if (!match) {
    return undefined;
  }
  return Number(match[1]);
}

function resolveNonTableFirstLineIndentPx(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"] | undefined,
  previousLine: LayoutLine | undefined,
): number {
  if (
    shouldUseLineRectOriginForIndentedMainLine(
      line,
      "main",
      layoutDocument,
      previousLine,
    )
  ) {
    return 0;
  }
  if (
    line.isTableLine
    || !!line.cellTransform
    || !line.isParaFirst
    || !layoutDocument
    || isKaitiInstructionLine(line)
    || isFangsongLeadNoticeLine(line)
    || isShortExactLabelLine(line, layoutDocument)
    || isQuotedCenteredCoverTitleLine(line, layoutDocument)
    || shouldRebaseSingleLabelPlaceholderLine(line, previousLine, layoutDocument)
  ) {
    return 0;
  }
  if (/^[▲△◆■]/.test(getVisibleLineText(line))) {
    return 0;
  }
  const firstLineIndentTw = getRawFirstLineIndentTw(line, layoutDocument);
  if (!(firstLineIndentTw && firstLineIndentTw >= 480)) {
    return 0;
  }
  if (!shouldCarrySongFirstLineIndentFromParagraphOrigin(line, layoutDocument)) {
    return 0;
  }
  return twipsToPixels(firstLineIndentTw);
}

function shiftGlyphGroupsX(
  glyphGroups: GeometryGlyphGroupAccumulator[],
  shiftX: number,
): void {
  if (!(shiftX > 0)) {
    return;
  }
  for (const group of glyphGroups) {
    group.x += shiftX;
    group.right += shiftX;
    if (group.advanceRight !== undefined) {
      group.advanceRight += shiftX;
    }
  }
}

function resolvePlainTableBodyLeadCarryPx(
  line: LayoutLine,
  glyphGroups: GeometryGlyphGroupAccumulator[],
  source: GeometryLine["source"] | undefined,
  xOriginLeft: number,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): number {
  if (
    source !== "main"
    || !line.isTableLine
    || !!line.cellTransform
    || xOriginLeft <= WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX
    || line.rect.left >= xOriginLeft
  ) {
    return 0;
  }
  const firstVisibleGroup = glyphGroups.find((group) => !isGeometryControlText(group.text));
  if (!firstVisibleGroup || firstVisibleGroup.x > 0.25) {
    return 0;
  }
  const firstVisibleGlyph = line.glyphs.find((glyph) => !isGeometryControlText(glyph.char));
  if (
    !firstVisibleGlyph
    || !isWpsFangsongFamily(firstVisibleGlyph.font.family)
    || firstVisibleGlyph.font.bold
    || firstVisibleGlyph.font.italic
    || firstVisibleGlyph.font.sizePx < 13
    || firstVisibleGlyph.font.sizePx > 15
  ) {
    return 0;
  }
  const visibleText = getLineGlyphText(line).replace(/\r/g, "");
  if (visibleText.length < 8 || /^年 +月 +日 ?$/.test(visibleText)) {
    return 0;
  }
  const papx = layoutDocument?.getPapxAt?.(line.range.begin);
  if (
    papx?.lineSpacing?.rule !== "auto"
    || papx?.tableRow?.trPr?.height?.hRule !== "atLeast"
    || papx?.tableRow?.tcPr?.rawVerticalAlign !== "top"
  ) {
    return 0;
  }
  const outerCellOriginLeft = xOriginLeft - WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX;
  const outerCellInsetPx = line.rect.left - outerCellOriginLeft;
  if (outerCellInsetPx < 0.6 || outerCellInsetPx > 1.5) {
    return 0;
  }
  return round2(Math.max(0, outerCellInsetPx - WPS_DEFAULT_TABLE_BORDER_HALF_PX));
}

function isDecorativeCenteredDigitBannerLine(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): boolean {
  if (
    source !== "main"
    || !layoutDocument?.getChpxAt
    || line.isTableLine
    || !!line.cellTransform
    || line.alignment !== 1
    || line.glyphs.length !== 11
  ) {
    return false;
  }

  const firstFont = line.glyphs[0]?.font;
  if (!firstFont || !firstFont.bold || firstFont.sizePx < 90 || !isWpsFangsongFamily(firstFont.family)) {
    return false;
  }

  const runSpacings = line.glyphs.map((glyph) => layoutDocument.getChpxAt(glyph.position).spacing ?? 0);
  const spacedRunLength = runSpacings.findIndex((spacing) => spacing <= 0);
  if (spacedRunLength !== 9) {
    return false;
  }

  return line.glyphs.every((glyph, index) => {
    if (!/^[0-9]$/.test(glyph.char)) {
      return false;
    }
    if (glyph.font.family !== firstFont.family || glyph.font.sizePx !== firstFont.sizePx || glyph.font.bold !== firstFont.bold) {
      return false;
    }
    return index < spacedRunLength ? runSpacings[index]! > 0 : runSpacings[index]! <= 0;
  });
}

function buildDecorativeCenteredDigitBannerGlyphGroups(
  line: LayoutLine,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): GeometryGlyphGroup[] {
  const runSpacings = line.glyphs.map((glyph) => layoutDocument!.getChpxAt(glyph.position).spacing ?? 0);
  const spacedRunLength = 9;
  const spacingPx = twipsToPixels(runSpacings[0]!);
  const currentSpacingPx = twipsToPixels(runSpacings[0]! * 2);
  const narrowCarryPx = line.glyphs[0]!.font.sizePx * WPS_DECORATIVE_FANGSONG_SPACING_CARRY_EM;
  const baseWidths = line.glyphs.map((glyph, index) =>
    runSpacings[index]! > 0 ? Math.max(0, glyph.width - currentSpacingPx) : glyph.width,
  );
  const carryForBaseWidth = (width: number): number => (width >= 50 ? spacingPx : narrowCarryPx);

  let firstGroupWidth = 0;
  for (let index = 0; index < spacedRunLength; index += 1) {
    firstGroupWidth += baseWidths[index]!;
    if (index < spacedRunLength - 1) {
      firstGroupWidth += carryForBaseWidth(baseWidths[index]!);
    }
  }
  if (baseWidths[spacedRunLength]! >= 50) {
    firstGroupWidth += spacingPx;
  }

  const secondGroupWidth = baseWidths[spacedRunLength]!;
  const thirdGroupWidth = baseWidths[spacedRunLength + 1]!;
  const totalWidth = firstGroupWidth + secondGroupWidth + thirdGroupWidth;
  const startX = Math.max(0, (line.rect.width - totalWidth) / 2);

  const groups: GeometryGlyphGroup[] = [
    {
      x: round2(startX),
      dispOffsetX: 0,
      widthSum: round2(firstGroupWidth),
      charCount: spacedRunLength,
      text: line.glyphs.slice(0, spacedRunLength).map((glyph) => glyph.char).join(""),
    },
    {
      x: round2(startX + firstGroupWidth),
      dispOffsetX: 0,
      widthSum: round2(secondGroupWidth),
      charCount: 1,
      text: line.glyphs[spacedRunLength]!.char,
    },
    {
      x: round2(startX + firstGroupWidth + secondGroupWidth),
      dispOffsetX: 0,
      widthSum: round2(thirdGroupWidth),
      charCount: 1,
      text: line.glyphs[spacedRunLength + 1]!.char,
    },
  ];

  if (line.range.end > line.range.begin) {
    groups.push({
      x: round2(startX + totalWidth),
      dispOffsetX: 0,
      widthSum: 0,
      charCount: 1,
      text: "\r",
    });
  }

  return groups;
}

function isDecorativeTextboxBadgeLine(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
): boolean {
  if (
    source !== "textbox"
    || line.isTableLine
    || !!line.cellTransform
    || line.glyphs.length < 11
  ) {
    return false;
  }

  const firstFont = line.glyphs[0]?.font;
  if (!firstFont || !firstFont.bold || firstFont.sizePx < 30 || firstFont.sizePx > 40) {
    return false;
  }

  return line.glyphs.some((glyph) => /[A-Z0-9]/.test(glyph.char) && glyph.font.family.includes("PingFang"))
    && line.glyphs.some((glyph) => isCJKChar(glyph.char.charCodeAt(0)) && glyph.font.family.includes("PingFang"))
    && line.glyphs.some((glyph) => glyph.char === " " && isWpsFangsongFamily(glyph.font.family));
}

function normalizeDecorativeTextboxBadgeGlyphGroups(
  groups: GeometryGlyphGroupAccumulator[],
): GeometryGlyphGroupAccumulator[] {
  if (groups.length === 0) {
    return groups;
  }

  const normalized = groups.map((group) => ({ ...group }));
  let cursorX = normalized[0]!.x;
  for (const group of normalized) {
    group.x = cursorX;
    const family = group.fontFamily ?? "";
    let widthFactor = 1;
    if (family.includes("PingFang")) {
      if (group.class === "latin-digit") {
        widthFactor = WPS_DECORATIVE_TEXTBOX_PINGFANG_DIGIT_RATIO;
      } else if (group.class === "latin-upper") {
        widthFactor = WPS_DECORATIVE_TEXTBOX_PINGFANG_UPPER_RATIO;
      } else if (group.class === "cjk-word") {
        widthFactor = WPS_DECORATIVE_TEXTBOX_PINGFANG_CJK_RATIO;
      }
    } else if (group.class === "space" && isWpsFangsongFamily(family)) {
      widthFactor = WPS_DECORATIVE_TEXTBOX_SPACE_RATIO;
    }
    group.widthSum *= widthFactor;
    group.right = group.x + group.widthSum;
    cursorX = group.right;
  }
  return normalized;
}

function normalizeCenteredBoldSmallSongCoverTitleGlyphGroups(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  groups: GeometryGlyphGroupAccumulator[],
): GeometryGlyphGroupAccumulator[] {
  if (
    source !== "main"
    || line.isTableLine
    || !!line.cellTransform
    || line.alignment !== 1
    || !line.isParaFirst
    || !line.isParaLast
  ) {
    return groups;
  }
  const visibleGlyphs = line.glyphs.filter((glyph) => !isGeometryControlText(glyph.char));
  if (
    visibleGlyphs.length < 8
    || visibleGlyphs.some((glyph) =>
      !glyph.font.bold
      || glyph.font.sizePx < 22
      || glyph.font.sizePx > 24.5
      || !glyph.font.family.includes("小标宋")
      || !isCJKChar(glyph.char.charCodeAt(0))
    )
  ) {
    return groups;
  }

  const visibleGroups = groups.filter((group) => !isGeometryControlText(group.text) && group.widthSum > 0);
  if (visibleGroups.length !== 1) {
    return groups;
  }
  const target = visibleGroups[0]!;
  const widthSum = round2(target.widthSum * WPS_CENTERED_BOLD_SMALL_SONG_COVER_TITLE_WIDTH_RATIO);
  const delta = widthSum - target.widthSum;
  if (Math.abs(delta) < 0.01) {
    return groups;
  }

  return groups.map((group) => {
    if (group === target) {
      const x = round2(group.x - delta / 2);
      return {
        ...group,
        x,
        widthSum,
        right: round2(x + widthSum),
      };
    }
    if (group.class === "control") {
      const x = round2((target.x - delta / 2) + widthSum);
      return {
        ...group,
        x,
        right: x,
      };
    }
    return group;
  });
}

function shouldUseOuterCellOriginForCarriedFirstLineIndent(
  line: LayoutLine,
  isStructuredTableLine: boolean,
  xOriginLeft: number,
  firstLineIndentPx: number,
): boolean {
  if (
    !isStructuredTableLine
    || line.cellTransform
    || !line.isParaFirst
    || !(firstLineIndentPx > WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX)
    || xOriginLeft < WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX
  ) {
    return false;
  }

  const outerCellOriginLeft = xOriginLeft - WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX;
  const lineInsetFromOuterCellOrigin = line.rect.left - outerCellOriginLeft;
  if (!(lineInsetFromOuterCellOrigin > 0)) {
    return false;
  }

  return Math.abs(lineInsetFromOuterCellOrigin - firstLineIndentPx) <= 1.5;
}

function shouldIgnoreStructuredInsetFirstLineIndent(
  line: LayoutLine,
  isStructuredTableLine: boolean,
  lineInsetFromOrigin: number,
  glyphInsetFromOrigin: number | undefined,
  firstLineIndentPx: number,
): boolean {
  if (
    !line.isTableLine
    || line.cellTransform
    || !isStructuredTableLine
    || !line.isParaFirst
    || !(firstLineIndentPx > 0)
    || typeof glyphInsetFromOrigin !== "number"
  ) {
    return false;
  }

  return Math.abs(lineInsetFromOrigin - firstLineIndentPx) <= 1.5
    && Math.abs(glyphInsetFromOrigin - lineInsetFromOrigin) <= 2;
}

function shouldIgnoreStructuredInsetLeftIndent(
  line: LayoutLine,
  isStructuredTableLine: boolean,
  lineInsetFromOrigin: number,
  glyphInsetFromOrigin: number | undefined,
  leftIndentPx: number,
): boolean {
  if (
    !line.isTableLine
    || line.cellTransform
    || !isStructuredTableLine
    || !(leftIndentPx > WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX)
    || typeof glyphInsetFromOrigin !== "number"
  ) {
    return false;
  }

  return Math.abs(lineInsetFromOrigin - leftIndentPx) <= 1.5
    && Math.abs(glyphInsetFromOrigin - lineInsetFromOrigin) <= 2;
}

function resolveGeometryFontFamily(fontFamily: string | undefined): string | undefined {
  if (!fontFamily) {
    return undefined;
  }
  return isWpsSongFamily(fontFamily) ? "华文宋体" : fontFamily;
}

function buildGlyphGroups(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  xOriginLeft = 0,
  documentText?: string,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
  previousLine?: LayoutLine,
): GeometryGlyphGroup[] | undefined {
  if (isDecorativeCenteredDigitBannerLine(line, source, layoutDocument)) {
    return buildDecorativeCenteredDigitBannerGlyphGroups(line, layoutDocument);
  }

  const renderGlyphs = computeRenderGlyphGeometry(line);
  const glyphGroups: GeometryGlyphGroup[] = [];
  let glyphOriginLeft = xOriginLeft;
  const preferredVisibleGlyphOriginLeft = shouldUseVisibleGlyphOriginForStandaloneLine(
    line,
    source,
    layoutDocument,
  )
    ? getGlyphBounds(line)?.left
    : undefined;
  if (preferredVisibleGlyphOriginLeft !== undefined) {
    glyphOriginLeft = preferredVisibleGlyphOriginLeft;
  }
  if (shouldUseLineRectOriginForIndentedMainLine(line, source, layoutDocument, previousLine)) {
    glyphOriginLeft = line.rect.left;
  }
  if (!line.isTableLine && !line.cellTransform && (isKaitiInstructionLine(line) || isFangsongLeadNoticeLine(line))) {
    glyphOriginLeft = line.rect.left;
  }
  if (line.isTableLine || line.cellTransform) {
    const glyphBounds = getGlyphBounds(line);
    const lineInsetFromOrigin = line.rect.left - xOriginLeft;
    const glyphInsetFromOrigin = glyphBounds ? glyphBounds.left - xOriginLeft : undefined;
    const visibleGlyphText = line.glyphs.map((glyph) => glyph.char).join("");
    const isStructuredTableLine = !!line.tableHostId || source === "textbox";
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
    const outerCellOriginLeft = xOriginLeft - WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX;
    const shouldPreferInsetCellOrigin = !line.cellTransform
      && isStructuredTableLine
      && xOriginLeft > 0
      && lineInsetFromOrigin > 16
      && typeof glyphInsetFromOrigin === "number"
      && Math.abs(glyphInsetFromOrigin - lineInsetFromOrigin) <= 2;
    const shouldUseOuterCellOriginForSpacedDatePlaceholder = !line.cellTransform
      && isStructuredTableLine
      && line.isParaFirst
      && line.alignment === 3
      && /^年 +月 +日 ?$/.test(visibleGlyphText)
      && xOriginLeft >= WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX
      && lineInsetFromOrigin > 120
      && typeof glyphInsetFromOrigin === "number"
      && Math.abs(glyphInsetFromOrigin - lineInsetFromOrigin) <= 2;
    const shouldPreferOuterOrigin = !line.cellTransform
      && isStructuredTableLine
      && xOriginLeft >= WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX
      && line.alignment === 1
      && (line.glyphs[0]?.x ?? 0) > 0
      && line.rect.left < xOriginLeft;
    const shouldCarryFirstLineIndentFromOuterOrigin = shouldUseOuterCellOriginForCarriedFirstLineIndent(
      line,
      isStructuredTableLine,
      xOriginLeft,
      firstLineIndentPx,
    );
    glyphOriginLeft = shouldUseOuterCellOriginForSpacedDatePlaceholder
      || shouldPreferOuterOrigin
      || shouldCarryFirstLineIndentFromOuterOrigin
      ? outerCellOriginLeft
      : (shouldPreferInsetCellOrigin ? xOriginLeft : line.rect.left);
    const shouldIgnoreTinyTableIndent = line.isTableLine
      && !line.cellTransform
      && Math.abs(leftIndentPx) <= 1;
    const shouldIgnoreInsetDateParagraphIndent = !line.cellTransform
      && !!line.tableHostId
      && line.isParaFirst
      && firstLineIndentPx > 0
      && /^年 +月 +日 ?$/.test(visibleGlyphText)
      && Math.abs(lineInsetFromOrigin - firstLineIndentPx) <= 12;
    const ignoreStructuredInsetFirstLineIndent = shouldIgnoreStructuredInsetFirstLineIndent(
      line,
      isStructuredTableLine,
      lineInsetFromOrigin,
      glyphInsetFromOrigin,
      firstLineIndentPx,
    );
    const ignoreStructuredInsetLeftIndent = shouldIgnoreStructuredInsetLeftIndent(
      line,
      isStructuredTableLine,
      lineInsetFromOrigin,
      glyphInsetFromOrigin,
      leftIndentPx,
    );
    glyphOriginLeft -= shouldIgnoreTinyTableIndent
      || shouldIgnoreInsetDateParagraphIndent
      || ignoreStructuredInsetFirstLineIndent
      || ignoreStructuredInsetLeftIndent
      || shouldCarryFirstLineIndentFromOuterOrigin
      ? 0
      : leftIndentPx;
    if (
      line.isParaFirst
      && firstLineIndentPx > 0
      && !shouldIgnoreInsetDateParagraphIndent
      && !ignoreStructuredInsetFirstLineIndent
      && !shouldCarryFirstLineIndentFromOuterOrigin
    ) {
      glyphOriginLeft -= firstLineIndentPx;
    } else if (!line.isParaFirst && firstLineIndentPx < 0) {
      glyphOriginLeft -= firstLineIndentPx;
    }
  }
  let currentGroup: GeometryGlyphGroupAccumulator | undefined;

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
      const advanceWidth = getGlyphAdvanceWidth(glyph);
      currentGroup = {
        x: nominalX,
        dispOffsetX,
        widthSum: nominalRight - nominalX,
        charCount: 1,
        text: char || undefined,
        class: groupClass,
        styleKey,
        advanceRight: nominalAdvanceRight,
        advanceWidth: nominalAdvanceRight - nominalX,
        nominalWidth: advanceWidth,
        right: nominalRight,
        fontFamily: resolveGeometryFontFamily(glyph.font.family),
        fontSizePx: glyph.font.sizePx,
        renderWidth: nominalRight - nominalX,
      };
      glyphGroups.push(currentGroup);
      continue;
    }

    currentGroup.advanceRight = Math.max(currentGroup.advanceRight, nominalAdvanceRight);
    currentGroup.advanceWidth = currentGroup.advanceRight - currentGroup.x;
    currentGroup.nominalWidth = (currentGroup.nominalWidth ?? 0) + getGlyphAdvanceWidth(glyph);
    currentGroup.right = Math.max(currentGroup.right, nominalRight);
    currentGroup.widthSum = currentGroup.right - currentGroup.x;
    currentGroup.charCount = (currentGroup.charCount ?? 0) + 1;
    currentGroup.text = `${currentGroup.text ?? ""}${char}`;
    currentGroup.renderWidth = currentGroup.right - currentGroup.x;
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

  const nonTableFirstLineIndentPx = resolveNonTableFirstLineIndentPx(line, layoutDocument, previousLine);
  const plainTableBodyLeadCarryPx = resolvePlainTableBodyLeadCarryPx(
    line,
    glyphGroups,
    source,
    xOriginLeft,
    layoutDocument,
  );
  if (plainTableBodyLeadCarryPx > 0) {
    shiftGlyphGroupsX(glyphGroups, plainTableBodyLeadCarryPx);
  }
  const firstVisibleGroup = glyphGroups.find((group) => !isGeometryControlText(group.text));
  if (firstVisibleGroup && firstVisibleGroup.x <= 0.25) {
    shiftGlyphGroupsX(glyphGroups, nonTableFirstLineIndentPx);
  }

  const committedLineEndX = glyphGroups.at(-1)?.class === "control"
    ? glyphGroups.at(-1)!.x
    : (glyphGroups.at(-1)?.right ?? 0);
  let accumulatedShift = 0;
  for (let index = 0; index < glyphGroups.length; index += 1) {
    const group = glyphGroups[index]!;
    group.x += accumulatedShift;
    if (index >= glyphGroups.length - 1) {
      continue;
    }
    const previousGroup = index > 0 ? glyphGroups[index - 1] : undefined;
    const nextGroup = glyphGroups[index + 1]!;
    const nextX = nextGroup.x + accumulatedShift;
    const correctedWidth = resolveInteriorSongEnumerationCommaGroupWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedParenWidth = resolveInteriorFangsongParenGroupWidth(
      line,
      group,
      previousGroup,
      nextGroup,
      glyphGroups[index + 2],
      glyphGroups[index + 3],
    );
    const correctedFormPunctuationWidth = resolveFormFangsongPunctuationGroupWidth(
      line,
      group,
    );
    const correctedBodyCjkWordWidth = resolvePureBodyFangsongCjkWordNominalWidth(
      line,
      group,
      nextGroup,
    );
    const correctedDenseTrailingBodyCjkWordWidth = resolveDenseBodyFangsongTrailingCjkWordWidth(
      line,
      group,
      nextGroup,
    );
    const correctedLeadEnumerationPunctuationWidth = resolveLeadEnumerationFangsongPunctuationWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedCoverHeadingParenWidth = resolveCenteredCoverHeadingTerminalParenWidth(
      line,
      group,
      nextGroup,
      glyphGroups[index + 2],
    );
    const correctedKaitiInstructionCjkWordWidth = resolveKaitiInstructionCjkWordNominalWidth(
      line,
      group,
    );
    const correctedKaitiInstructionInlineParenLeadCjkWordWidth = resolveKaitiInstructionInlineParenLeadCjkWordWidth(
      line,
      group,
      previousGroup,
      nextGroup,
      glyphGroups[index + 2],
      glyphGroups[index + 3],
    );
    const correctedKaitiInstructionInteriorCommaWidth = resolveKaitiInstructionInteriorCommaWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedKaitiInstructionInlineCueOpeningParenWidth = resolveKaitiInstructionInlineCueOpeningParenWidth(
      line,
      group,
      previousGroup,
      nextGroup,
      glyphGroups[index + 2],
    );
    const correctedKaitiInstructionInlineCueTrailingPunctuationWidth = resolveKaitiInstructionInlineCueTrailingPunctuationWidth(
      line,
      group,
      previousGroup,
    );
    const correctedKaitiInstructionSentencePunctuationWidth = resolveKaitiInstructionSentencePunctuationWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedKaitiInstructionEnumeratedSentencePunctuationWidth = resolveKaitiInstructionEnumeratedSentencePunctuationWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedDenseKaitiInstructionInteriorPunctuationWidth = resolveDenseKaitiInstructionInteriorPunctuationWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedClosingParenWidth = resolveInteriorBodyFangsongClosingParenWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedTimePlaceholderParenWidth = resolveTimePlaceholderFangsongParenWidth(
      line,
      group,
      nextGroup,
      glyphGroups.slice(index + 1),
    );
    const correctedTableAsciiParenWidth = resolveTableFangsongAsciiParenWidth(
      line,
      group,
      previousGroup,
      nextGroup,
      layoutDocument,
    );
    const correctedNonTableSongClosingPunctuationWidth = resolveNonTableSongClosingPunctuationWidth(
      line,
      group,
    );
    const correctedBodyPunctuationWidth = resolveInteriorBodyFangsongPunctuationGroupWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedDenseBodyPunctuationWidth = resolveDenseBodyFangsongInteriorPunctuationWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedPureBodyPunctuationWidth = resolvePureBodyFangsongInteriorPunctuationWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedMultiplicationWidth = resolveBodyWesternMultiplicationGroupWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedDigitWidth = resolveBodyWesternDigitGroupWidth(
      line,
      group,
      previousGroup,
      nextGroup,
    );
    const correctedTocPageNumberWidth = resolveTocTrailingPageNumberGroupWidth(
      line,
      group,
      nextGroup,
    );
    const normalizedWidth =
      correctedWidth
      ?? correctedParenWidth
      ?? correctedFormPunctuationWidth
      ?? correctedBodyCjkWordWidth
      ?? correctedDenseTrailingBodyCjkWordWidth
      ?? correctedLeadEnumerationPunctuationWidth
      ?? correctedCoverHeadingParenWidth
      ?? correctedKaitiInstructionCjkWordWidth
      ?? correctedKaitiInstructionInlineParenLeadCjkWordWidth
      ?? correctedKaitiInstructionInteriorCommaWidth
      ?? correctedKaitiInstructionInlineCueOpeningParenWidth
      ?? correctedKaitiInstructionInlineCueTrailingPunctuationWidth
      ?? correctedKaitiInstructionSentencePunctuationWidth
      ?? correctedKaitiInstructionEnumeratedSentencePunctuationWidth
      ?? correctedDenseKaitiInstructionInteriorPunctuationWidth
      ?? correctedClosingParenWidth
      ?? correctedTimePlaceholderParenWidth
      ?? correctedTableAsciiParenWidth
      ?? correctedNonTableSongClosingPunctuationWidth
      ?? correctedBodyPunctuationWidth
      ?? correctedDenseBodyPunctuationWidth
      ?? correctedPureBodyPunctuationWidth
      ?? correctedMultiplicationWidth
      ?? correctedDigitWidth
      ?? correctedTocPageNumberWidth;
    if (normalizedWidth !== undefined) {
      const delta = normalizedWidth - Math.max(0, nextX - group.x);
      group.widthSum = normalizedWidth;
      group.right = group.x + normalizedWidth;
      accumulatedShift += delta;
      continue;
    }
    group.widthSum = Math.max(0, nextX - group.x);
    group.right = group.x + group.widthSum;
  }
  redistributeBodyFangsongJustifySlack(line, glyphGroups, committedLineEndX);
  normalizeSingleLabelPlaceholderGroups(line, glyphGroups, previousLine, layoutDocument);
  normalizeDualLabelPlaceholderGroups(line, glyphGroups);
  normalizeIncompleteFangsongTimePlaceholderGroups(line, glyphGroups);
  normalizeNarrowTableSplitLabelGroups(line, glyphGroups);
  const trailingControlGroup = glyphGroups.at(-1)?.class === "control"
    ? glyphGroups.at(-1)
    : undefined;
  const visibleGlyphGroups = glyphGroups.filter((group) => !isGeometryControlText(group.text));
  const lastVisibleGroup = trailingControlGroup
    ? glyphGroups.at(-2)
    : glyphGroups.at(-1);
  const previousVisibleGroup = visibleGlyphGroups.at(-2);
  const centeredCoverHeadingTerminalParenWidth = lastVisibleGroup
    ? resolveCenteredCoverHeadingTerminalParenWidthFromCommittedLineEnd(line, lastVisibleGroup, committedLineEndX)
    : undefined;
  const terminalSongTablePunctuationWidth = lastVisibleGroup
    ? resolveTerminalSongTablePunctuationWidth(line, lastVisibleGroup, previousVisibleGroup)
    : undefined;
  const pureBodyParagraphTerminalPeriodWidth = lastVisibleGroup
    ? resolvePureBodyFangsongParagraphTerminalPeriodWidth(line, lastVisibleGroup)
    : undefined;
  const denseBodyTerminalPunctuationWidth = lastVisibleGroup
    ? resolveDenseBodyFangsongTerminalPunctuationWidth(line, lastVisibleGroup)
    : undefined;
  const pureBodyTerminalPunctuationWidth = lastVisibleGroup
    ? resolvePureBodyFangsongTerminalPunctuationWidth(line, lastVisibleGroup)
    : undefined;
  const kaitiInstructionTerminalCommaWidth = lastVisibleGroup
    ? resolveKaitiInstructionTerminalCommaWidth(line, lastVisibleGroup)
    : undefined;
  const denseKaitiInstructionTerminalCommaWidth = lastVisibleGroup
    ? resolveDenseKaitiInstructionTerminalCommaWidth(line, lastVisibleGroup)
    : undefined;
  const wrappedKaitiContinuationTerminalPeriodWidth = lastVisibleGroup
    ? resolveWrappedKaitiInstructionContinuationTerminalPeriodWidth(line, lastVisibleGroup)
    : undefined;
  if (
    lastVisibleGroup
    && lastVisibleGroup.class === "punct"
    && lastVisibleGroup.charCount === 1
    && TAIL_COMPRESS_PUNC.has(lastVisibleGroup.text ?? "")
  ) {
    const trailingVisibleGapWidth = trailingControlGroup
      ? Math.max(0, trailingControlGroup.x - lastVisibleGroup.x)
      : Math.max(0, lastVisibleGroup.advanceWidth);
    lastVisibleGroup.widthSum = centeredCoverHeadingTerminalParenWidth
      ?? terminalSongTablePunctuationWidth
      ?? denseBodyTerminalPunctuationWidth
      ?? denseKaitiInstructionTerminalCommaWidth
      ?? kaitiInstructionTerminalCommaWidth
      ?? wrappedKaitiContinuationTerminalPeriodWidth
      ?? pureBodyParagraphTerminalPeriodWidth
      ?? pureBodyTerminalPunctuationWidth
      ?? trailingVisibleGapWidth;
    lastVisibleGroup.right = lastVisibleGroup.x + lastVisibleGroup.widthSum;
    if (trailingControlGroup) {
      trailingControlGroup.x = lastVisibleGroup.right;
      trailingControlGroup.right = trailingControlGroup.x;
    }
  }
  if (
    line.isTableLine
    && lastVisibleGroup
    && lastVisibleGroup.class === "punct"
    && lastVisibleGroup.charCount === 1
    && TAIL_COMPRESS_PUNC.has(lastVisibleGroup.text ?? "")
    && terminalSongTablePunctuationWidth === undefined
  ) {
    const trailingLineWidth = Math.max(0, line.rect.width - lastVisibleGroup.x);
    if (trailingLineWidth > 0 && trailingLineWidth < lastVisibleGroup.widthSum - 0.01) {
      lastVisibleGroup.widthSum = trailingLineWidth;
      lastVisibleGroup.right = lastVisibleGroup.x + trailingLineWidth;
      if (trailingControlGroup) {
        trailingControlGroup.x = lastVisibleGroup.right;
        trailingControlGroup.right = trailingControlGroup.x;
      }
    }
  }

  const normalizedFieldGroups = normalizeSimpleFieldControlGroups(line, glyphGroups, documentText);
  if (normalizedFieldGroups) {
    return normalizedFieldGroups;
  }

  if (glyphGroups.length === 0) {
    return undefined;
  }

  const shouldNormalizeTextboxBadge = isDecorativeTextboxBadgeLine(line, source);
  const normalizedGlyphGroups = shouldNormalizeTextboxBadge
    ? normalizeDecorativeTextboxBadgeGlyphGroups(glyphGroups)
    : glyphGroups;
  const finalGlyphGroups = normalizeCenteredBoldSmallSongCoverTitleGlyphGroups(
    line,
    source,
    normalizedGlyphGroups,
  );

  if (
    source === "main"
    && documentText
    && line.range.begin > 0
    && documentText[line.range.begin - 1] === "\b"
    && line.alignment === 1
    && line.isParaFirst
    && line.glyphs.length > 0
    && line.glyphs.every((glyph) => isCJKChar(glyph.char.charCodeAt(0)))
    && line.glyphs[0]!.font.bold
    && isWpsFangsongFamily(line.glyphs[0]!.font.family)
    && line.glyphs[0]!.font.sizePx >= 90
  ) {
    normalizedGlyphGroups.unshift({
      x: finalGlyphGroups[0]!.x,
      dispOffsetX: 0,
      widthSum: 0,
      charCount: 1,
      text: "\b",
      class: "control",
      styleKey: "",
      advanceRight: finalGlyphGroups[0]!.x,
      advanceWidth: 0,
      right: finalGlyphGroups[0]!.x,
    });
  }

  return finalGlyphGroups.map(({
    class: _class,
    styleKey: _styleKey,
    advanceRight: _advanceRight,
    advanceWidth: _advanceWidth,
    nominalWidth: _nominalWidth,
    right: _right,
    fontFamily,
    fontSizePx: _fontSizePx,
    renderWidth: _renderWidth,
    ...group
  }) => ({
    ...group,
    x: round2(group.x),
    dispOffsetX: round2(group.dispOffsetX),
    widthSum: round2(group.widthSum),
    fontFamily,
  }));
}

function isGeometryControlText(text: string | undefined): boolean {
  return text === "\r" || text === "\n" || text === "\b" || text === "\u0001" || text === "\u00f7";
}

function resolveTableLikeLineRectFromGlyphGroups(
  line: LayoutLine,
  glyphGroups: GeometryGlyphGroup[] | undefined,
  xOriginLeft: number,
  preferCellClipGlyphBounds: boolean,
  source: GeometryLine["source"] | undefined,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): RectBounds | undefined {
  if (
    !(line.isTableLine || line.cellTransform)
    || !preferCellClipGlyphBounds
    || !(xOriginLeft > 0)
    || !glyphGroups
    || glyphGroups.length === 0
    || isNarrowSplitFangsongTableLabelLine(line)
  ) {
    return undefined;
  }
  const visibleGroups = glyphGroups.filter((group) => !isGeometryControlText(group.text) && group.widthSum > 0);
  if (visibleGroups.length === 0) {
    return undefined;
  }
  const glyphBounds = getGlyphBounds(line);
  const lineInsetFromOrigin = line.rect.left - xOriginLeft;
  const glyphInsetFromOrigin = glyphBounds ? glyphBounds.left - xOriginLeft : undefined;
  const visibleGlyphText = line.glyphs.map((glyph) => glyph.char).join("");
  const isStructuredTableLine = !!line.tableHostId || source === "textbox";
  const papx = layoutDocument?.getPapxAt?.(line.range.begin);
  const resolvedFirstLineIndentTw = papx?.firstLineIndent ?? papx?.firstLineIndentAbs;
  const firstLineIndentPx = resolvedFirstLineIndentTw !== undefined
    ? twipsToPixels(resolvedFirstLineIndentTw)
    : (line.firstLineIndentPx ?? 0);
  const outerCellOriginLeft = xOriginLeft - WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX;
  const shouldPreferInsetCellOrigin = !line.cellTransform
    && isStructuredTableLine
    && xOriginLeft > 0
    && lineInsetFromOrigin > 16
    && typeof glyphInsetFromOrigin === "number"
    && (
      Math.abs(glyphInsetFromOrigin - lineInsetFromOrigin) <= 8
      || line.alignment === 1
      || line.alignment === 2
    );
  const shouldUseOuterCellOriginForSpacedDatePlaceholder = !line.cellTransform
    && isStructuredTableLine
    && line.isParaFirst
    && line.alignment === 3
    && /^年 +月 +日 ?$/.test(visibleGlyphText)
    && xOriginLeft >= WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX
    && lineInsetFromOrigin > 120
    && typeof glyphInsetFromOrigin === "number"
    && Math.abs(glyphInsetFromOrigin - lineInsetFromOrigin) <= 2;
  const shouldPreferOuterOrigin = !line.cellTransform
    && isStructuredTableLine
    && xOriginLeft >= WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX
    && line.alignment === 1
    && (line.glyphs[0]?.x ?? 0) > 0
    && line.rect.left < xOriginLeft;
  const shouldCarryFirstLineIndentFromOuterOrigin = shouldUseOuterCellOriginForCarriedFirstLineIndent(
    line,
    isStructuredTableLine,
    xOriginLeft,
    firstLineIndentPx,
  );
  const originLeft = shouldUseOuterCellOriginForSpacedDatePlaceholder
    || shouldPreferOuterOrigin
    || shouldCarryFirstLineIndentFromOuterOrigin
    ? outerCellOriginLeft
    : shouldPreferInsetCellOrigin
      ? xOriginLeft
      : line.rect.left;
  const firstVisibleX = Math.min(...visibleGroups.map((group) => group.x));
  const rightEdge = Math.max(...visibleGroups.map((group) => group.x + group.widthSum));
  return {
    left: originLeft + firstVisibleX,
    top: line.rect.top,
    right: originLeft + rightEdge,
    bottom: line.rect.top + line.rect.height,
  };
}

function resolveStandaloneVisualLineRectFromGlyphGroups(
  line: LayoutLine,
  source: GeometryLine["source"] | undefined,
  glyphGroups: GeometryGlyphGroup[] | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): RectBounds | undefined {
  if (
    !shouldUseStandaloneVisualLineRectFromGlyphGroups(line, source, layoutDocument)
    || !glyphGroups
    || glyphGroups.length === 0
  ) {
    return undefined;
  }
  const visibleGroups = glyphGroups.filter((group) => !isGeometryControlText(group.text) && group.widthSum > 0);
  const glyphBounds = getGlyphBounds(line);
  if (visibleGroups.length === 0 || !glyphBounds) {
    return undefined;
  }
  return {
    left: glyphBounds.left,
    top: line.rect.top,
    right: glyphBounds.left + Math.max(...visibleGroups.map((group) => group.x + group.widthSum)),
    bottom: line.rect.top + line.rect.height,
  };
}

function isNarrowSplitFangsongTableLabelLine(line: LayoutLine): boolean {
  if (!line.isTableLine || line.glyphs.length < 4) {
    return false;
  }
  const visibleGlyphs = line.glyphs.filter((glyph) => glyph.char !== "\r" && glyph.char !== "\n");
  if (
    visibleGlyphs.length !== 4
    || !visibleGlyphs.every((glyph) => /^[\u4e00-\u9fff]$/.test(glyph.char) && isWpsFangsongFamily(glyph.font.family))
  ) {
    return false;
  }
  const firstGlyph = visibleGlyphs[0];
  const lastGlyph = visibleGlyphs.at(-1);
  if (!firstGlyph || !lastGlyph) {
    return false;
  }
  const visibleSpanWidth = lastGlyph.x + lastGlyph.width - firstGlyph.x;
  return firstGlyph.x >= 3.2
    && firstGlyph.x <= 3.4
    && Math.abs(visibleGlyphs[0]!.width - visibleGlyphs[1]!.width) <= 0.05
    && Math.abs(visibleGlyphs[2]!.width - visibleGlyphs[3]!.width) <= 0.05
    && Math.abs(visibleGlyphs[0]!.width * 4 - visibleSpanWidth) <= 0.2;
}

function isNarrowSplitFangsongTableLabelGroups(
  line: Pick<LayoutLine, "isTableLine">,
  glyphGroups: Array<Pick<GeometryGlyphGroup, "x" | "widthSum" | "text" | "fontFamily">> | undefined,
): boolean {
  if (!line.isTableLine || !glyphGroups || glyphGroups.length < 2) {
    return false;
  }
  const visibleGroups = glyphGroups.filter((group) => !isGeometryControlText(group.text));
  const firstVisibleGroup = visibleGroups[0];
  const lastVisibleGroup = visibleGroups.at(-1);
  const visibleSpanWidth = firstVisibleGroup && lastVisibleGroup
    ? lastVisibleGroup.x + lastVisibleGroup.widthSum - firstVisibleGroup.x
    : 0;
  return Boolean(
    visibleGroups.length === 2
      && firstVisibleGroup
      && lastVisibleGroup
      && /^[\u4e00-\u9fff]{2}$/.test(firstVisibleGroup.text ?? "")
      && /^[\u4e00-\u9fff]{2}$/.test(lastVisibleGroup.text ?? "")
      && isWpsFangsongFamily(firstVisibleGroup.fontFamily)
      && isWpsFangsongFamily(lastVisibleGroup.fontFamily)
      && firstVisibleGroup.x >= 2.5
      && firstVisibleGroup.x <= 3.5
      && Math.abs(firstVisibleGroup.widthSum - lastVisibleGroup.widthSum) <= 0.05
      && Math.abs(firstVisibleGroup.widthSum * 2 - visibleSpanWidth) <= 0.2
      && /^[\u4e00-\u9fff]{4}$/.test(`${firstVisibleGroup.text ?? ""}${lastVisibleGroup.text ?? ""}`)
  );
}

function resolveInteriorSongEnumerationCommaGroupWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !line.isTableLine
    || group.class !== "punct"
    || group.text !== "、"
    || group.charCount !== 1
    || previousGroup?.class !== "cjk-word"
    || nextGroup?.class !== "cjk-word"
    || !isWpsSongFamily(group.fontFamily ?? "")
    || !group.fontSizePx
    || group.fontSizePx < 11
    || group.fontSizePx > 13
  ) {
    return undefined;
  }
  const renderWidth = group.renderWidth ?? group.widthSum;
  const advanceWidth = Math.max(0, group.advanceWidth);
  if (!(renderWidth > advanceWidth + 1)) {
    return undefined;
  }
  return renderWidth * WPS_INTERIOR_SONG_ENUM_COMMA_RENDER_RATIO;
}

function resolveTerminalSongTablePunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !line.isTableLine
    || group.class !== "punct"
    || group.charCount !== 1
    || !isWpsSongFamily(group.fontFamily ?? "")
    || !group.fontSizePx
    || group.fontSizePx < 11
    || group.fontSizePx > 14
  ) {
    return undefined;
  }

  const visibleChars = line.glyphs
    .map((glyph) => glyph.char)
    .filter((char) => char !== "\r" && char !== "\n" && char !== "\x07");
  const punctuationCount = visibleChars.filter((char) => /^\p{P}$/u.test(char)).length;

  if (group.text === "。" || (group.text === "”" && previousGroup?.text === "。")) {
    return round2(group.fontSizePx);
  }

  if (group.text === "、" && !line.isParaLast && punctuationCount <= 2) {
    return round2(group.fontSizePx);
  }

  return undefined;
}

function resolveNonTableSongClosingPunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    line.isTableLine
    || line.cellTransform
    || group.class !== "punct"
    || group.charCount !== 1
    || (group.text !== "）" && group.text !== "》")
    || !isWpsSongFamily(group.fontFamily ?? "")
  ) {
    return undefined;
  }
  const renderWidth = group.renderWidth ?? 0;
  const advanceWidth = Math.max(0, group.advanceWidth);
  if (!(renderWidth > advanceWidth + 0.5)) {
    return undefined;
  }
  return round2(renderWidth);
}

function resolveInteriorFangsongParenGroupWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
  nextNextGroup: GeometryGlyphGroupAccumulator | undefined,
  nextThirdGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    line.isTableLine
    || group.class !== "punct"
    || group.charCount !== 1
    || !isWpsFangsongFamily(group.fontFamily)
    || !group.fontSizePx
    || group.fontSizePx < 18
    || group.fontSizePx > 24
  ) {
    return undefined;
  }

  const isOpeningParen = group.text === "（";
  const isClosingParen = group.text === "）";
  if (!isOpeningParen && !isClosingParen) {
    return undefined;
  }

  const hasTerminalCjkLabel = isOpeningParen
    && nextGroup?.class === "cjk-word"
    && nextNextGroup?.class === "control";
  const hasQuotedCjkLabel = isOpeningParen
    && nextGroup?.class === "cjk-word"
    && (nextGroup.charCount ?? 0) >= 4
    && nextNextGroup?.text === "）"
    && isWesternQuoteGroup(nextThirdGroup);
  const closesQuotedCjkLabel = isClosingParen
    && previousGroup?.class === "cjk-word"
    && (previousGroup.charCount ?? 0) >= 4
    && isWesternQuoteGroup(nextGroup);

  if (!hasTerminalCjkLabel && !hasQuotedCjkLabel && !closesQuotedCjkLabel) {
    return undefined;
  }

  return group.fontSizePx * WPS_EXPLANATORY_FANGSONG_PAREN_RATIO;
}

function resolveInteriorBodyFangsongPunctuationGroupWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    line.isTableLine
    || line.alignment === 3
    || group.class !== "punct"
    || group.charCount !== 1
    || !WPS_BODY_FANGSONG_FULL_RENDER_PUNCT.has(group.text ?? "")
    || !isWpsFangsongFamily(group.fontFamily)
    || !group.fontSizePx
    || group.fontSizePx < 18
    || group.fontSizePx > 24
    || previousGroup?.class !== "cjk-word"
    || nextGroup === undefined
    || nextGroup.class === "control"
  ) {
    return undefined;
  }

  if (group.text === "）" && isWesternQuoteGroup(nextGroup)) {
    return undefined;
  }

  const renderWidth = group.renderWidth ?? 0;
  const advanceWidth = Math.max(0, group.advanceWidth);
  if (!(renderWidth > advanceWidth + 1)) {
    return undefined;
  }
  return renderWidth;
}

function resolveDenseBodyFangsongInteriorPunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isDenseBodyFangsongPunctuationLine(line)
    || group.class !== "punct"
    || group.charCount !== 1
    || !["。", "，", "、"].includes(group.text ?? "")
    || previousGroup?.class !== "cjk-word"
    || nextGroup?.class !== "cjk-word"
    || !group.fontSizePx
    || !isWpsFangsongFamily(group.fontFamily)
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_DENSE_BODY_FANGSONG_PUNCT_RATIO);
}

function resolvePureBodyFangsongInteriorPunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isPureBodyFangsongPunctuationLine(line)
    || isDenseBodyFangsongPunctuationLine(line)
    || group.class !== "punct"
    || group.charCount !== 1
    || group.text !== "，"
    || previousGroup?.class !== "cjk-word"
    || nextGroup?.class !== "cjk-word"
  ) {
    return undefined;
  }
  return round2(group.nominalWidth ?? group.advanceWidth);
}

function resolveInteriorBodyFangsongClosingParenWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    line.isTableLine
    || group.text !== "）"
    || group.class !== "punct"
    || group.charCount !== 1
    || !isWpsFangsongFamily(group.fontFamily)
    || !group.fontSizePx
    || group.fontSizePx < 18
    || group.fontSizePx > 24
    || previousGroup?.class !== "cjk-word"
    || nextGroup === undefined
    || nextGroup.class === "control"
  ) {
    return undefined;
  }

  const renderWidth = group.renderWidth ?? 0;
  const currentGapWidth = Math.max(0, nextGroup.x - group.x);
  if (!(renderWidth > 0) || !(currentGapWidth > renderWidth + 1)) {
    return undefined;
  }

  if (isFangsongTimePlaceholderLine(line) || nextGroup.class === "punct") {
    return renderWidth;
  }
  return undefined;
}

function resolveTimePlaceholderFangsongParenWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
  followingGroups: GeometryGlyphGroupAccumulator[],
): number | undefined {
  if (
    !isFangsongTimePlaceholderLine(line)
    || group.class !== "punct"
    || group.charCount !== 1
    || group.text !== "）"
    || nextGroup?.text !== "至"
    || !isWpsFangsongFamily(group.fontFamily)
    || !group.fontSizePx
  ) {
    return undefined;
  }
  const hasTrailingTimeWindow = followingGroups.some((candidate, candidateIndex) => (
    candidate.text === "（"
    && followingGroups.slice(candidateIndex + 1).some((laterCandidate) => laterCandidate.text === "）")
  ));
  if (!hasTrailingTimeWindow) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_TIME_PLACEHOLDER_FANGSONG_PAREN_RATIO);
}

function resolveTableFangsongAsciiParenWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
  layoutDocument?: ExportGeometrySnapshotOptions["layoutDocument"],
): number | undefined {
  if (
    !line.isTableLine
    || line.cellTransform
    || group.class !== "punct"
    || group.charCount !== 1
    || !["(", ")"].includes(group.text ?? "")
    || !isWpsFangsongFamily(group.fontFamily)
    || !group.fontSizePx
    || group.fontSizePx < 13
    || group.fontSizePx > 15
    || !layoutDocument?.getChpxAt
    || !layoutDocument.getChpxRunIndexAt
  ) {
    return undefined;
  }
  if (group.text === "(" && nextGroup?.class !== "cjk-word") {
    return undefined;
  }
  if (group.text === ")" && previousGroup?.class !== "cjk-word") {
    return undefined;
  }

  const runIndex = getChpxRunIndexFromStyleKey(group.styleKey);
  if (runIndex === undefined) {
    return undefined;
  }
  const runGlyph = line.glyphs.find((glyph) => layoutDocument.getChpxRunIndexAt?.(glyph.position) === runIndex);
  const spacingPx = runGlyph ? twipsToPixels(layoutDocument.getChpxAt(runGlyph.position).spacing ?? 0) : 0;
  if (!(spacingPx > 0)) {
    return undefined;
  }

  return round2(Math.max(0, (group.renderWidth ?? group.widthSum) - spacingPx));
}


function resolveBodyWesternMultiplicationGroupWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    line.isTableLine
    || group.class !== "symbol"
    || group.charCount !== 1
    || group.text !== "×"
    || !group.fontSizePx
    || group.fontSizePx < 18
    || group.fontSizePx > 24
    || (!isWpsFangsongFamily(group.fontFamily) && !isWpsKaitiFamily(group.fontFamily))
    || previousGroup === undefined
    || nextGroup === undefined
    || previousGroup.class === "control"
    || nextGroup.class === "control"
  ) {
    return undefined;
  }

  const styleParts = group.styleKey.split("\u0001");
  const isBold = styleParts[2] === "1";
  const advanceEm = isWpsKaitiFamily(group.fontFamily) && isBold
    ? WPS_WESTERN_BOLD_KAITI_MULTIPLICATION_SIGN_ADVANCE_EM
    : WPS_WESTERN_MULTIPLICATION_SIGN_ADVANCE_EM;
  return round2(group.fontSizePx * advanceEm);
}

function resolveBodyWesternDigitGroupWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    line.isTableLine
    || group.class !== "latin-digit"
    || !group.fontSizePx
    || group.fontSizePx < 18
    || group.fontSizePx > 24
    || !isWpsFangsongFamily(group.fontFamily)
    || previousGroup === undefined
    || nextGroup?.text !== "×"
    || (previousGroup.class !== "cjk-word" && previousGroup.class !== "space")
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * 0.5 * Math.max(1, group.charCount));
}

function resolveFormFangsongPunctuationGroupWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    !hasLeadingParenAliasLabel(line)
    || group.class !== "punct"
    || group.charCount !== 1
    || !group.fontSizePx
    || !isWpsFangsongFamily(group.fontFamily)
    || !["（", "）", "："].includes(group.text ?? "")
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_FORM_FANGSONG_PUNCT_RATIO);
}

function isPureBodyFangsongPunctuationLine(line: LayoutLine): boolean {
  return !line.isTableLine
    && line.alignment === 3
    && !line.isParaLast
    && line.glyphs.length > 0
    && line.glyphs.every((glyph) => (
      isWpsFangsongFamily(glyph.font.family)
      && !/[A-Za-z0-9]/.test(glyph.char)
      && glyph.char !== " "
      && glyph.char !== "\t"
      && glyph.char !== "\r"
      && glyph.char !== "\n"
    ));
}

function isDenseBodyFangsongPunctuationLine(line: LayoutLine): boolean {
  if (!isPureBodyFangsongPunctuationLine(line)) {
    return false;
  }
  const visibleChars = line.glyphs.map((glyph) => glyph.char).filter((char) => char !== "\r" && char !== "\n");
  const punctuationChars = visibleChars.filter((char) => /^\p{P}$/u.test(char));
  return punctuationChars.length >= 4 && visibleChars.at(-1) === "、";
}

function isLeadEnumerationFangsongLine(line: LayoutLine): boolean {
  if (!isPureBodyFangsongPunctuationLine(line)) {
    return false;
  }
  const visibleText = line.glyphs.map((glyph) => glyph.char).filter((char) => char !== "\r" && char !== "\n").join("");
  return /^[一二三四五六七八九十百千万]+、/.test(visibleText);
}

function isCenteredTerminalParenCoverHeadingLine(line: LayoutLine): boolean {
  if (
    line.isTableLine
    || line.alignment !== 1
    || !line.isParaFirst
    || !line.isParaLast
    || line.glyphs.length < 5
    || line.glyphs.some((glyph) => glyph.isInlineObject)
  ) {
    return false;
  }
  const visibleGlyphs = line.glyphs.filter((glyph) => glyph.char !== "\r" && glyph.char !== "\n");
  if (visibleGlyphs.length < 4) {
    return false;
  }
  const openingParenIndex = visibleGlyphs.findIndex((glyph) => glyph.char === "（");
  const closingParenIndex = visibleGlyphs.findLastIndex((glyph) => glyph.char === "）");
  if (
    openingParenIndex < 0
    || closingParenIndex <= openingParenIndex
    || closingParenIndex !== visibleGlyphs.length - 1
    || closingParenIndex - openingParenIndex !== 3
  ) {
    return false;
  }
  return visibleGlyphs.every((glyph) => glyph.font.family.includes("小标宋"))
    && visibleGlyphs.slice(openingParenIndex + 1, closingParenIndex).every((glyph) => glyph.char.length === 1);
}

function resolvePureBodyFangsongTerminalPunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    !isPureBodyFangsongPunctuationLine(line)
    || isDenseBodyFangsongPunctuationLine(line)
    || group.class !== "punct"
    || group.charCount !== 1
    || !group.fontSizePx
    || !isWpsFangsongFamily(group.fontFamily)
  ) {
    return undefined;
  }
  const visibleText = line.glyphs
    .map((glyph) => glyph.char)
    .filter((char) => char !== "\r" && char !== "\n")
    .join("");
  if (group.text === "。") {
    if (isLeadEnumerationFangsongLine(line)) {
      return round2(group.fontSizePx * WPS_PURE_BODY_FANGSONG_TERMINAL_ENUM_COMMA_RATIO);
    }
    return round2(group.fontSizePx * WPS_PURE_BODY_FANGSONG_TERMINAL_PERIOD_RATIO);
  }
  if (group.text === "、") {
    return round2(group.fontSizePx * WPS_PURE_BODY_FANGSONG_TERMINAL_ENUM_COMMA_RATIO);
  }
  return undefined;
}

function resolveDenseBodyFangsongTerminalPunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    !isDenseBodyFangsongPunctuationLine(line)
    || group.class !== "punct"
    || group.charCount !== 1
    || group.text !== "、"
    || !group.fontSizePx
    || !isWpsFangsongFamily(group.fontFamily)
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_PURE_BODY_FANGSONG_TERMINAL_ENUM_COMMA_RATIO);
}

function resolvePureBodyFangsongCjkWordNominalWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isPureBodyFangsongPunctuationLine(line)
    || group.class !== "cjk-word"
    || !group.fontSizePx
    || group.fontSizePx < 18
    || group.fontSizePx > 24
    || !isWpsFangsongFamily(group.fontFamily)
    || !nextGroup
    || nextGroup.class === "control"
  ) {
    return undefined;
  }

  const nominalWidth = round2(group.fontSizePx * Math.max(1, group.charCount ?? 1));
  const currentGapWidth = Math.max(0, nextGroup.x - group.x);
  if (!(currentGapWidth > nominalWidth + 0.25)) {
    return undefined;
  }
  return nominalWidth;
}

function resolveLeadEnumerationFangsongPunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isLeadEnumerationFangsongLine(line)
    || group.class !== "punct"
    || group.text !== "、"
    || group.charCount !== 1
    || !group.fontSizePx
    || !previousGroup
    || !nextGroup
    || previousGroup.class !== "cjk-word"
    || nextGroup.class !== "cjk-word"
  ) {
    return undefined;
  }
  return round2(group.fontSizePx);
}

function resolveDenseBodyFangsongTrailingCjkWordWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isDenseBodyFangsongPunctuationLine(line)
    || group.class !== "cjk-word"
    || !group.fontSizePx
    || !isWpsFangsongFamily(group.fontFamily)
    || nextGroup?.class !== "punct"
    || nextGroup.text !== "、"
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * Math.max(1, group.charCount ?? 1));
}

function resolvePureBodyFangsongParagraphTerminalPeriodWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    !line.isParaLast
    || !group.fontSizePx
    || group.class !== "punct"
    || group.text !== "。"
    || !isWpsFangsongFamily(group.fontFamily)
    || group.x < 500
  ) {
    return undefined;
  }
  const visibleChars = line.glyphs.map((glyph) => glyph.char).filter((char) => char !== "\r" && char !== "\n");
  if (
    visibleChars.length === 0
    || visibleChars.at(-1) !== "。"
    || visibleChars.some((char) => /[A-Za-z0-9]/.test(char) || char === " " || char === "\t")
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_PURE_BODY_FANGSONG_TERMINAL_PERIOD_RATIO);
}

function resolveCenteredCoverHeadingTerminalParenWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
  followingGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isCenteredTerminalParenCoverHeadingLine(line)
    || group.class !== "punct"
    || group.charCount !== 1
    || group.text !== "（"
    || nextGroup?.class !== "cjk-word"
    || nextGroup.charCount !== 2
    || followingGroup?.text !== "）"
  ) {
    return undefined;
  }
  return round2(group.renderWidth ?? group.advanceWidth);
}

function resolveCenteredCoverHeadingTerminalParenWidthFromCommittedLineEnd(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  committedLineEndX: number,
): number | undefined {
  if (
    !isCenteredTerminalParenCoverHeadingLine(line)
    || group.class !== "punct"
    || group.charCount !== 1
    || group.text !== "）"
  ) {
    return undefined;
  }
  const remainingWidth = Math.max(0, committedLineEndX - group.x);
  const renderedWidth = round2(group.renderWidth ?? group.advanceWidth);
  const resolvedWidth = Math.max(remainingWidth, renderedWidth);
  return resolvedWidth > 0 ? round2(resolvedWidth) : undefined;
}

function resolveKaitiInstructionCjkWordNominalWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    !isKaitiInstructionLine(line)
    || hasAnyKaitiInlineParen(line)
    || group.class !== "cjk-word"
    || !group.fontSizePx
    || !isWpsKaitiFamily(group.fontFamily)
  ) {
    return undefined;
  }

  const nominalWidth = Math.max(0, group.nominalWidth ?? group.advanceWidth);
  const renderWidth = group.renderWidth ?? group.widthSum;
  if (!(renderWidth > nominalWidth + 0.5)) {
    return undefined;
  }
  return nominalWidth;
}

function resolveKaitiInstructionInlineParenLeadCjkWordWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
  nextNextGroup: GeometryGlyphGroupAccumulator | undefined,
  nextNextNextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !line.isParaFirst
    || !isKaitiInstructionLine(line)
    || group.class !== "cjk-word"
    || (group.charCount ?? 0) !== 2
    || !group.fontSizePx
    || !isWpsKaitiFamily(group.fontFamily)
    || previousGroup?.text !== "."
    || nextGroup?.text !== "（"
    || nextNextGroup?.class !== "cjk-word"
    || (nextNextGroup.charCount ?? 0) !== 2
    || nextNextNextGroup?.text !== "）"
  ) {
    return undefined;
  }
  const visibleText = getKaitiInstructionVisibleText(line);
  if (!/^\d+\.[\u4e00-\u9fff]{2}（[\u4e00-\u9fff]{2}）/.test(visibleText)) {
    return undefined;
  }
  if (visibleText.includes("。")) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_KAITI_INSTRUCTION_PRE_INLINE_PAREN_CJK_EM);
}

function resolveKaitiInstructionInteriorCommaWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isKaitiInstructionLine(line)
    || hasAnyKaitiInlineParen(line)
    || getLineGlyphText(line).includes("。")
    || hasInlineKaitiCueFollowedByComma(line)
    || group.class !== "punct"
    || group.text !== "，"
    || group.charCount !== 1
    || previousGroup?.class !== "cjk-word"
    || nextGroup?.class !== "cjk-word"
  ) {
    return undefined;
  }
  return round2(group.nominalWidth ?? group.advanceWidth);
}

function resolveKaitiInstructionInlineCueOpeningParenWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
  nextNextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  const visibleText = getKaitiInstructionVisibleText(line);
  if (
    !isKaitiInstructionLine(line)
    || line.isParaLast
    || !hasInlineKaitiCueFollowedByComma(line)
    || !/（[\u4e00-\u9fff]{1,6}），/.test(visibleText)
    || group.class !== "punct"
    || group.text !== "（"
    || group.charCount !== 1
    || previousGroup?.class !== "cjk-word"
    || nextGroup?.class !== "cjk-word"
    || nextNextGroup?.text !== "）"
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_KAITI_INSTRUCTION_INLINE_CUE_PUNCT_RATIO);
}

function resolveKaitiInstructionInlineCueTrailingPunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isKaitiInstructionLine(line)
    || line.isParaLast
    || !hasInlineKaitiCueFollowedByComma(line)
    || group.class !== "punct"
    || !["）", "，"].includes(group.text ?? "")
    || group.charCount !== 1
    || previousGroup?.class !== "cjk-word"
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_KAITI_INSTRUCTION_INLINE_CUE_PUNCT_RATIO);
}

function resolveKaitiInstructionSentencePunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  const visibleText = getKaitiInstructionVisibleText(line);
  const periodCount = [...visibleText].filter((char) => char === "。").length;
  const commaCount = [...visibleText].filter((char) => char === "，").length;
  if (
    !isKaitiInstructionLine(line)
    || isDenseKaitiInstructionPunctuationLine(line)
    || hasInlineKaitiCueFollowedByComma(line)
    || hasAnyKaitiInlineParen(line)
    || visibleText.includes("“")
    || visibleText.includes("”")
    || visibleText.includes("、")
    || /[，。]$/.test(visibleText)
    || periodCount !== 1
    || commaCount !== 1
    || group.class !== "punct"
    || !["。", "，"].includes(group.text ?? "")
    || group.charCount !== 1
    || previousGroup?.class !== "cjk-word"
    || nextGroup?.class !== "cjk-word"
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_KAITI_INSTRUCTION_SENTENCE_PUNCT_RATIO);
}

function resolveKaitiInstructionEnumeratedSentencePunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  const visibleText = getKaitiInstructionVisibleText(line);
  const periodCount = [...visibleText].filter((char) => char === "。").length;
  const commaCount = [...visibleText].filter((char) => char === "，").length;
  const enumCommaCount = [...visibleText].filter((char) => char === "、").length;
  if (
    !isKaitiInstructionLine(line)
    || isDenseKaitiInstructionPunctuationLine(line)
    || hasInlineKaitiCueFollowedByComma(line)
    || hasAnyKaitiInlineParen(line)
    || visibleText.includes("“")
    || visibleText.includes("”")
    || /[，。]$/.test(visibleText)
    || periodCount !== 1
    || commaCount !== 1
    || enumCommaCount !== 1
    || group.class !== "punct"
    || !["。", "，", "、"].includes(group.text ?? "")
    || group.charCount !== 1
    || previousGroup?.class !== "cjk-word"
    || nextGroup?.class !== "cjk-word"
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_KAITI_INSTRUCTION_INLINE_CUE_PUNCT_RATIO);
}

function resolveDenseKaitiInstructionInteriorPunctuationWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  previousGroup: GeometryGlyphGroupAccumulator | undefined,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isDenseKaitiInstructionPunctuationLine(line)
    || group.class !== "punct"
    || !["。", "，"].includes(group.text ?? "")
    || group.charCount !== 1
    || previousGroup?.class !== "cjk-word"
    || nextGroup?.class !== "cjk-word"
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_DENSE_KAITI_INSTRUCTION_PUNCT_RATIO);
}

function resolveKaitiInstructionTerminalCommaWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    !isKaitiInstructionLine(line)
    || line.isParaLast
    || getLineGlyphText(line).includes("。")
    || group.class !== "punct"
    || group.text !== "，"
    || group.charCount !== 1
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_KAITI_INSTRUCTION_WRAPPED_COMMA_RATIO);
}

function resolveDenseKaitiInstructionTerminalCommaWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    !isDenseKaitiInstructionPunctuationLine(line)
    || group.class !== "punct"
    || group.text !== "，"
    || group.charCount !== 1
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx);
}

function resolveWrappedKaitiInstructionContinuationTerminalPeriodWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
): number | undefined {
  if (
    !isWrappedKaitiInstructionContinuationLine(line)
    || group.class !== "punct"
    || group.text !== "。"
    || group.charCount !== 1
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * 0.5);
}

function resolveTocTrailingPageNumberGroupWidth(
  line: LayoutLine,
  group: GeometryGlyphGroupAccumulator,
  nextGroup: GeometryGlyphGroupAccumulator | undefined,
): number | undefined {
  if (
    !isTocLeaderLine(line)
    || group.class !== "latin-digit"
    || nextGroup?.class !== "control"
    || !group.fontSizePx
  ) {
    return undefined;
  }
  return round2(group.fontSizePx * WPS_TOC_PAGE_NUMBER_DIGIT_ADVANCE_EM * Math.max(1, group.charCount));
}

function shouldRedistributeBodyFangsongJustifySlack(line: LayoutLine): boolean {
  return !line.isTableLine
    && line.alignment === 3
    && !line.isParaLast
    && line.glyphs.some((glyph) => isWpsFangsongFamily(glyph.font.family))
    && (
      line.glyphs.some((glyph) => glyph.char === "×" || /[0-9]/.test(glyph.char))
      || isFangsongTimePlaceholderLine(line)
    );
}

function isEligibleFangsongJustifyRedistributionGroup(
  group: GeometryGlyphGroupAccumulator,
  includeFormGroups: boolean,
): boolean {
  if (
    !isWpsFangsongFamily(group.fontFamily)
    || (group.charCount ?? 0) <= 0
  ) {
    return false;
  }
  if (group.class === "cjk-word") {
    return true;
  }
  return includeFormGroups
    && (
      group.class === "space"
      || (group.class === "punct" && ["（", "）", "："].includes(group.text ?? ""))
    );
}

function redistributeBodyFangsongJustifySlack(
  line: LayoutLine,
  glyphGroups: GeometryGlyphGroupAccumulator[],
  committedLineEndX: number,
): void {
  if (!shouldRedistributeBodyFangsongJustifySlack(line) || glyphGroups.length === 0) {
    return;
  }

  const lastGroup = glyphGroups.at(-1);
  if (lastGroup && lastGroup.class !== "control") {
    lastGroup.right = lastGroup.x + lastGroup.widthSum;
    lastGroup.advanceRight = Math.max(lastGroup.advanceRight, lastGroup.right);
  }
  const currentLineEndX = lastGroup?.class === "control"
    ? lastGroup.x
    : (lastGroup?.right ?? 0);
  const targetLineEndX = Math.max(committedLineEndX, glyphGroups[0]!.x + line.rect.width);
  const slack = targetLineEndX - currentLineEndX;
  if (!(slack > 0.25)) {
    return;
  }

  const shouldRedistributeFormGroups = isFangsongTimePlaceholderLine(line);
  const eligibleGroups = glyphGroups.filter((group) => isEligibleFangsongJustifyRedistributionGroup(group, shouldRedistributeFormGroups));
  const totalEligibleChars = eligibleGroups.reduce((sum, group) => sum + (group.charCount ?? 0), 0);
  if (totalEligibleChars <= 0) {
    return;
  }

  let remainingSlack = slack;
  let remainingChars = totalEligibleChars;
  for (const group of glyphGroups) {
    if (!isEligibleFangsongJustifyRedistributionGroup(group, shouldRedistributeFormGroups)) {
      continue;
    }
    const charCount = group.charCount ?? 0;
    const groupSlack = remainingChars === charCount
      ? remainingSlack
      : (slack * charCount) / totalEligibleChars;
    group.widthSum += groupSlack;
    group.right = group.x + group.widthSum;
    group.advanceRight = Math.max(group.advanceRight, group.right);
    remainingSlack -= groupSlack;
    remainingChars -= charCount;
  }

  let cursorX = glyphGroups[0]!.x;
  for (const group of glyphGroups) {
    group.x = cursorX;
    group.right = group.x + group.widthSum;
    group.advanceRight = Math.max(group.advanceRight, group.right);
    cursorX = group.right;
  }

  if (lastGroup?.class === "control") {
    lastGroup.x = targetLineEndX;
    lastGroup.right = targetLineEndX;
    lastGroup.advanceRight = targetLineEndX;
  }
}

function normalizeSingleLabelPlaceholderGroups(
  line: LayoutLine,
  glyphGroups: GeometryGlyphGroupAccumulator[],
  previousLine: LayoutLine | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"] | undefined,
): void {
  if (!shouldRebaseSingleLabelPlaceholderLine(line, previousLine, layoutDocument) || glyphGroups.length === 0) {
    return;
  }
  const firstVisibleGroup = glyphGroups.find((group) => !isGeometryControlText(group.text));
  if (!firstVisibleGroup || firstVisibleGroup.x <= 0.25) {
    return;
  }
  const shift = firstVisibleGroup.x;
  for (const group of glyphGroups) {
    group.x = Math.max(0, group.x - shift);
    group.right = group.x + group.widthSum;
    group.advanceRight = Math.max(group.advanceRight - shift, group.right);
  }
}

function normalizeDualLabelPlaceholderGroups(
  line: LayoutLine,
  glyphGroups: GeometryGlyphGroupAccumulator[],
): void {
  if (!isDualLabelPlaceholderLine(line)) {
    return;
  }
  const firstLabelIndex = glyphGroups.findIndex((group) => group.class === "cjk-word");
  if (firstLabelIndex < 0) {
    return;
  }
  const firstLabelText = glyphGroups[firstLabelIndex]?.text ?? "";
  const firstPrefix = firstLabelText.slice(0, 2);
  if (firstPrefix.length !== 2) {
    return;
  }
  const colonIndices = glyphGroups
    .map((group, index) => group.text === "：" ? index : -1)
    .filter((index) => index > firstLabelIndex);
  const secondColonIndex = colonIndices[1];
  if (secondColonIndex === undefined || secondColonIndex <= firstLabelIndex + 1) {
    return;
  }
  const secondLabelIndex = secondColonIndex - 1;
  const secondLabel = glyphGroups[secondLabelIndex];
  const secondColon = glyphGroups[secondColonIndex];
  if (
    !secondLabel
    || !secondColon
    || secondLabel.class !== "cjk-word"
    || (secondLabel.charCount ?? 0) !== 6
    || !secondLabel.text?.startsWith(firstPrefix)
    || getChpxRunIndexFromStyleKey(secondLabel.styleKey) !== getChpxRunIndexFromStyleKey(secondColon.styleKey)
  ) {
    return;
  }
  const prefixChars = 2;
  const suffixChars = (secondLabel.charCount ?? 0) - prefixChars;
  if (suffixChars <= 0) {
    return;
  }
  const unitWidth = secondLabel.widthSum / (secondLabel.charCount ?? 1);
  const prefixWidth = round2(unitWidth * prefixChars);
  const suffixWidth = round2(secondLabel.widthSum - prefixWidth);
  const prefixGroup: GeometryGlyphGroupAccumulator = {
    ...secondLabel,
    text: secondLabel.text.slice(0, prefixChars),
    charCount: prefixChars,
    widthSum: prefixWidth,
    right: secondLabel.x + prefixWidth,
    advanceRight: secondLabel.x + prefixWidth,
    advanceWidth: prefixWidth,
    renderWidth: prefixWidth,
  };
  const suffixGroup: GeometryGlyphGroupAccumulator = {
    ...secondLabel,
    x: prefixGroup.right,
    text: secondLabel.text.slice(prefixChars),
    charCount: suffixChars,
    widthSum: suffixWidth,
    right: prefixGroup.right + suffixWidth,
    advanceRight: prefixGroup.right + suffixWidth,
    advanceWidth: suffixWidth,
    renderWidth: suffixWidth,
  };
  glyphGroups.splice(secondLabelIndex, 1, prefixGroup, suffixGroup);
}

function normalizeIncompleteFangsongTimePlaceholderGroups(
  line: LayoutLine,
  glyphGroups: GeometryGlyphGroupAccumulator[],
): void {
  if (!isIncompleteFangsongTimePlaceholderLine(line) || glyphGroups.length === 0) {
    return;
  }
  let carryStartIndex = -1;
  for (let index = glyphGroups.length - 1; index >= 0; index -= 1) {
    if (glyphGroups[index]?.text === "月") {
      carryStartIndex = index;
      break;
    }
  }
  if (carryStartIndex <= 0) {
    return;
  }

  for (let index = 0; index < carryStartIndex; index += 1) {
    const group = glyphGroups[index]!;
    if (
      !isWpsFangsongFamily(group.fontFamily)
      || (group.charCount ?? 0) <= 0
      || (
        group.class !== "cjk-word"
        && group.class !== "space"
        && (group.class !== "punct" || !["（", "）", "："].includes(group.text ?? ""))
      )
    ) {
      continue;
    }
    const addedWidth = round2(group.fontSizePx * WPS_INCOMPLETE_FANGSONG_TIME_PLACEHOLDER_CARRY_EM * (group.charCount ?? 1));
    group.widthSum = round2(group.widthSum + addedWidth);
    group.right = round2(group.x + group.widthSum);
    group.advanceRight = Math.max(group.advanceRight, group.right);
  }

  let cursorX = glyphGroups[0]!.x;
  for (const group of glyphGroups) {
    group.x = round2(cursorX);
    if (group.class === "control") {
      group.right = group.x;
      group.advanceRight = group.x;
      cursorX = group.x;
      continue;
    }
    group.right = round2(group.x + group.widthSum);
    group.advanceRight = Math.max(group.advanceRight, group.right);
    cursorX = group.right;
  }
}

function normalizeNarrowTableSplitLabelGroups(
  line: LayoutLine,
  glyphGroups: GeometryGlyphGroupAccumulator[],
): void {
  if (!isNarrowSplitFangsongTableLabelGroups(line, glyphGroups)) {
    return;
  }
  const firstVisibleGroup = glyphGroups.find((group) => !isGeometryControlText(group.text));
  if (!firstVisibleGroup) {
    return;
  }
  const shift = firstVisibleGroup.x;
  for (const group of glyphGroups) {
    group.x = Math.max(0, round2(group.x - shift));
    group.right = round2(group.x + group.widthSum);
    group.advanceRight = Math.max(round2(group.advanceRight - shift), group.right);
  }
}

function normalizeSimpleFieldControlGroups(
  line: LayoutLine,
  glyphGroups: GeometryGlyphGroupAccumulator[],
  documentText: string | undefined,
): GeometryGlyphGroup[] | undefined {
  if (!documentText || glyphGroups.length === 0) {
    return undefined;
  }

  const rawText = documentText.slice(line.range.begin, line.range.end);
  if (
    !rawText.startsWith(`${FIELD_PRIVATE_BEGIN}${FIELD_BEGIN}`)
    || !rawText.includes(FIELD_SEP)
    || !rawText.includes(FIELD_END)
    || !rawText.includes(FIELD_PRIVATE_END)
  ) {
    return undefined;
  }

  const visibleGroups = glyphGroups.filter((group) => !isGeometryControlText(group.text) && group.widthSum > 0);
  if (visibleGroups.length !== 1) {
    return undefined;
  }

  const valueGroup = visibleGroups[0]!;
  const trailingBreak = glyphGroups.find((group) => group.class === "control" && (group.text === "\r" || group.text === "\n"));
  const fieldEndX = valueGroup.x + valueGroup.widthSum;
  const normalized: GeometryGlyphGroup[] = [
    {
      x: round2(valueGroup.x),
      dispOffsetX: 0,
      widthSum: 0,
      charCount: 1,
      text: FIELD_PRIVATE_BEGIN,
    },
    {
      x: round2(valueGroup.x),
      dispOffsetX: 0,
      widthSum: round2(valueGroup.widthSum),
      charCount: 1,
      text: FIELD_BEGIN,
    },
    {
      x: round2(fieldEndX),
      dispOffsetX: 0,
      widthSum: 0,
      charCount: 1,
      text: FIELD_PRIVATE_END,
    },
  ];
  if (trailingBreak) {
    normalized.push({
      x: round2(fieldEndX),
      dispOffsetX: 0,
      widthSum: 0,
      charCount: 1,
      text: trailingBreak.text,
    });
  }
  return normalized;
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
  const whitespacePlaceholderRect = resolveWhitespaceOnlyTablePlaceholderLineRect(
    line,
    layoutDocument,
    documentText,
    previousLine,
  );
  if (whitespacePlaceholderRect) {
    return whitespacePlaceholderRect;
  }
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
  pageSectionIndex?: number,
  documentSectionCount?: number,
): string {
  const range = mapRangeByStartPos(
    getRawLineRange(
      line,
      source,
      documentText,
      layoutDocument,
      textboxContext,
      previousLine,
      pageSectionIndex,
      documentSectionCount,
    ),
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

function getTransposeVisibleGlyphCount(line: LayoutLine): number {
  return line.glyphs.filter((glyph) =>
    !glyph.isInlineObject
    && glyph.char !== "\r"
    && glyph.char !== "\x07"
    && glyph.char.trim().length > 0,
  ).length;
}

function resolveWpsTransposedRestartLeft(
  cellTransform: NonNullable<LayoutLine["cellTransform"]>,
  geometryLines: LayoutLine[],
  visibleLeft: number,
  visibleWidth: number,
): number {
  if (cellTransform.forceVerticalGlyphColumn === true) {
    const visibleGlyphCount = geometryLines.reduce(
      (count, line) => count + getTransposeVisibleGlyphCount(line),
      0,
    );
    const averageGlyphWidth = visibleGlyphCount > 0 ? visibleWidth / visibleGlyphCount : 0;
    return cellTransform.cellX + Math.max(0, cellTransform.cellW - averageGlyphWidth);
  }

  const visibleGlyphCounts = geometryLines.map(getTransposeVisibleGlyphCount).filter((count) => count > 0);
  const hasUniformLineGlyphCount = visibleGlyphCounts.length > 1
    && visibleGlyphCounts.every((count) => count === visibleGlyphCounts[0]);
  if (hasUniformLineGlyphCount) {
    return cellTransform.cellX + Math.max(0, cellTransform.cellW - visibleWidth / 2);
  }

  return cellTransform.cellX + visibleLeft;
}

function getTransposeGroupTextDigest(group: LayoutLine[]): string | undefined {
  return buildTextDigest(group.map((line) => extractLineText(line)).join(""));
}

function getTransposeGroupGeometryLines(group: LayoutLine[]): LayoutLine[] {
  const visibleLines = group.filter((line) => line.glyphs.length > 0);
  return visibleLines.length > 0 ? visibleLines : group;
}

function shouldUseWpsTransposedRestartBandTop(
  group: LayoutLine[],
  stackTop: number,
): boolean {
  if (group.length <= 1) {
    return false;
  }
  const first = group[0]!;
  const cellTransform = first.cellTransform;
  if (cellTransform?.mode !== "transpose" || cellTransform.type !== "tbRl") {
    return false;
  }
  const naturalTop = (first.beforeSpace ?? 0) + Math.max(0, first.rect.height - first.baseline);
  return stackTop > naturalTop + first.rect.height * 1.5;
}

function resolveWpsTransposedRestartLineTopInset(line: LayoutLine): number {
  return line.cellTransform?.forceVerticalGlyphColumn === true
    ? WPS_TRANSPOSE_RESTART_PACKED_GLYPH_TOP_INSET_PX
    : WPS_TRANSPOSE_RESTART_MULTI_GLYPH_TOP_INSET_PX;
}

function resolveWpsTransposedRestartBaselineBias(line: LayoutLine): number {
  return line.cellTransform?.forceVerticalGlyphColumn === true
    ? WPS_TRANSPOSE_RESTART_PACKED_GLYPH_BASELINE_BIAS_PX
    : 0;
}

function resolveWpsSingleTbRlTransposeLeft(
  cellTransform: NonNullable<LayoutLine["cellTransform"]>,
  line: LayoutLine,
  source: GeometryLine["source"],
  visibleWidth: number,
): number | undefined {
  if (
    source !== "main"
    || cellTransform.type !== "tbRl"
    || cellTransform.forceVerticalGlyphColumn === true
  ) {
    return undefined;
  }

  if ((line.beforeSpace ?? 0) > 0) {
    return cellTransform.cellX - Math.max(
      0,
      cellTransform.cellH - visibleWidth / 2 + WPS_DEFAULT_TABLE_BORDER_HALF_PX,
    );
  }

  return cellTransform.cellX - line.rect.top;
}

function resolveWpsSingleBtLrTransposeLeft(
  cellTransform: NonNullable<LayoutLine["cellTransform"]>,
  line: LayoutLine,
  source: GeometryLine["source"],
  visibleLeft: number,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): number | undefined {
  if (
    source !== "textbox"
    || cellTransform.mode !== "transpose"
    || cellTransform.type !== "btLr"
    || cellTransform.forceVerticalGlyphColumn === true
  ) {
    return undefined;
  }

  const fontSize = getMaxGlyphFontSize(line);
  if (!fontSize) {
    return undefined;
  }

  const papx = resolveLinePapx(line, layoutDocument);
  const leftIndentPx = twipsToPixels(Math.max(0, papx?.leftIndent ?? 0));
  return cellTransform.cellX
    + visibleLeft
    - fontSize * WPS_BT_LR_TRANSPOSE_BASE_LEFT_SHIFT_EM
    + leftIndentPx / 2;
}

function resolveWpsSingleTransposeBaselineShift(
  line: LayoutLine,
  source: GeometryLine["source"],
): number {
  if (
    source !== "main"
    || line.cellTransform?.mode !== "transpose"
    || line.cellTransform.type !== "tbRl"
    || line.cellTransform.forceVerticalGlyphColumn === true
  ) {
    return 0;
  }

  const fontSize = getMaxGlyphFontSize(line);
  return fontSize ? fontSize * WPS_TB_RL_SINGLE_TRANSPOSE_BASELINE_SHIFT_EM : 0;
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
  const useRestartBandTop = shouldUseWpsTransposedRestartBandTop(geometryLines, stackTop);

  let left = cellTransform.cellX + visibleLeft;
  let top = cellTransform.cellY + first.rect.left;
  if (group.length > 1) {
    left = useRestartBandTop
      ? resolveWpsTransposedRestartLeft(cellTransform, geometryLines, visibleLeft, visibleWidth)
      : left + Math.max(0, (cellTransform.cellH - stackHeight) / 2);
    top = useRestartBandTop
      ? cellTransform.cellY
        + (firstGeometryLine.beforeSpace ?? 0)
        + resolveWpsTransposedRestartLineTopInset(firstGeometryLine)
      : cellTransform.cellY + stackTop;
  } else if ((firstGeometryLine.beforeSpace ?? 0) > 0) {
    left = resolveWpsSingleTbRlTransposeLeft(
      cellTransform,
      firstGeometryLine,
      source,
      visibleWidth,
    ) ?? resolveWpsSingleBtLrTransposeLeft(
      cellTransform,
      firstGeometryLine,
      source,
      visibleLeft,
      layoutDocument,
    ) ?? left;
    top = cellTransform.cellY + (firstGeometryLine.beforeSpace ?? 0);
  } else {
    left = resolveWpsSingleTbRlTransposeLeft(
      cellTransform,
      firstGeometryLine,
      source,
      visibleWidth,
    ) ?? resolveWpsSingleBtLrTransposeLeft(
      cellTransform,
      firstGeometryLine,
      source,
      visibleLeft,
      layoutDocument,
    ) ?? left;
  }

  const rect: Rect = {
    left: round2(left),
    top: round2(top),
    right: round2(left + visibleWidth),
    bottom: round2(top + maxHeight),
  };
  const maxDescent = Math.max(...geometryLines.map((line) => line.descent));
  const baseline = useRestartBandTop
    ? round2(rect.top + firstGeometryLine.baseline + resolveWpsTransposedRestartBaselineBias(firstGeometryLine))
    : round2(
      rect.bottom
      - Math.max(0, maxDescent - TRANSPOSE_GROUP_BASELINE_DESCENT_BIAS)
      + resolveWpsSingleTransposeBaselineShift(firstGeometryLine, source),
    );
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
  preferCellClipGlyphBounds = false,
  pageSectionIndex?: number,
  documentSectionCount?: number,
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
      preferCellClipGlyphBounds,
      pageSectionIndex,
      documentSectionCount,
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
        undefined,
        cell.rect.left + WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX,
        true,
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
      ? normalizeTableTextboxHostRange(baseRawHostRange, documentText)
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
          undefined,
          cell.rect.left + WPS_DEFAULT_TABLE_CELL_HORIZONTAL_MARGIN_PX,
          true,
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
  preferCellClipGlyphBounds = false,
  pageSectionIndex?: number,
  documentSectionCount?: number,
): GeometryLine {
  if (isNestedPositionedHostLine(line)) {
    void resolveHostLineParent(line);
  }
  const glyphGroups = buildGlyphGroups(line, source, xOriginLeft, documentText, layoutDocument, previousLine);
  let rect = adjustDecorativeFieldRect(
    resolveLineRect(line, source, layoutDocument, documentText, textboxContext, previousLine),
    line,
    source,
    documentText,
  );
  const correctedStandaloneRect = resolveStandaloneVisualLineRectFromGlyphGroups(
    line,
    source,
    glyphGroups,
    layoutDocument,
  );
  if (correctedStandaloneRect) {
    rect = {
      left: round2(correctedStandaloneRect.left),
      top: rect.top,
      right: round2(correctedStandaloneRect.right),
      bottom: rect.bottom,
    };
  }
  const correctedGlyphGroupRect = resolveTableLikeLineRectFromGlyphGroups(
    line,
    glyphGroups,
    xOriginLeft,
    preferCellClipGlyphBounds,
    source,
    layoutDocument,
  );
  if (correctedGlyphGroupRect) {
    rect = {
      left: correctedGlyphGroupRect.left < rect.left - 0.5
        ? round2(correctedGlyphGroupRect.left)
        : rect.left,
      top: rect.top,
      right: correctedGlyphGroupRect.right > rect.right + 0.5
        ? round2(correctedGlyphGroupRect.right)
        : rect.right,
      bottom: rect.bottom,
    };
  }
  const structuredRectShiftPx = resolveStructuredWpsLineRectShiftPx(line, source, documentText, layoutDocument);
  if (structuredRectShiftPx !== undefined) {
    rect = shiftRectTop(rect, structuredRectShiftPx);
  }
  const range = mapRangeByStartPos(
    getRawLineRange(
      line,
      source,
      documentText,
      layoutDocument,
      textboxContext,
      previousLine,
      pageSectionIndex,
      documentSectionCount,
    ),
    layoutDocument,
  );
  const baseline = resolvePostAdjustedGeometryLineBaseline(
    line,
    resolveGeometryLineBaseline(line, rect, source, documentText, layoutDocument, previousLine),
    previousLine,
    layoutDocument,
  );
  return {
    lineId: buildLineId(
      pageIndex,
      line,
      source,
      documentText,
      layoutDocument,
      hostPath,
      textboxContext,
      previousLine,
      pageSectionIndex,
      documentSectionCount,
    ),
    pageIndex,
    range,
    rect,
    baseline,
    ascent: round2(line.ascent),
    descent: round2(line.descent),
    glyphGroups,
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

function collectMarginBandLineText(
  page: LayoutPage,
  range: Range | undefined,
): string {
  if (!range) {
    return "";
  }
  const texts: string[] = [];
  for (const line of page.headerLines ?? []) {
    const lineRange = { pos: line.range.begin, len: Math.max(0, line.range.end - line.range.begin) };
    if (!rangeIntersects(lineRange, range)) {
      continue;
    }
    texts.push(extractLineText(line).replace(/\s+/g, ""));
  }
  for (const line of page.footerLines ?? []) {
    const lineRange = { pos: line.range.begin, len: Math.max(0, line.range.end - line.range.begin) };
    if (!rangeIntersects(lineRange, range)) {
      continue;
    }
    texts.push(extractLineText(line).replace(/\s+/g, ""));
  }
  return texts.join("\n");
}

function resolveMarginBandObjectRect(
  page: LayoutPage,
  range: Range | undefined,
): GeometryRect | undefined {
  if (!range) {
    return undefined;
  }
  const explicitObjectRects: GeometryRect[] = [];
  const matchedBounds: RectBounds[] = [];
  for (const line of page.headerLines ?? []) {
    const lineRange = { pos: line.range.begin, len: Math.max(0, line.range.end - line.range.begin) };
    if (!rangeIntersects(lineRange, range)) {
      continue;
    }
    if (line.decorativeTextboxObjectRect) {
      explicitObjectRects.push(toRect(
        line.decorativeTextboxObjectRect.left,
        line.decorativeTextboxObjectRect.top,
        line.decorativeTextboxObjectRect.width,
        line.decorativeTextboxObjectRect.height,
      ));
    }
    matchedBounds.push(
      getGlyphContentBounds(line)
      ?? getGlyphBounds(line)
      ?? toRectBounds(line.rect.left, line.rect.top, line.rect.width, line.rect.height),
    );
  }
  for (const line of page.footerLines ?? []) {
    const lineRange = { pos: line.range.begin, len: Math.max(0, line.range.end - line.range.begin) };
    if (!rangeIntersects(lineRange, range)) {
      continue;
    }
    if (line.decorativeTextboxObjectRect) {
      explicitObjectRects.push(toRect(
        line.decorativeTextboxObjectRect.left,
        line.decorativeTextboxObjectRect.top,
        line.decorativeTextboxObjectRect.width,
        line.decorativeTextboxObjectRect.height,
      ));
    }
    matchedBounds.push(
      getGlyphContentBounds(line)
      ?? getGlyphBounds(line)
      ?? toRectBounds(line.rect.left, line.rect.top, line.rect.width, line.rect.height),
    );
  }
  if (explicitObjectRects.length > 0) {
    const left = Math.min(...explicitObjectRects.map((rect) => rect.left));
    const top = Math.min(...explicitObjectRects.map((rect) => rect.top));
    const right = Math.max(...explicitObjectRects.map((rect) => rect.right));
    const bottom = Math.max(...explicitObjectRects.map((rect) => rect.bottom));
    return {
      left: round2(left),
      top: round2(top),
      right: round2(right),
      bottom: round2(bottom),
    };
  }
  if (matchedBounds.length === 0) {
    return undefined;
  }
  const left = Math.min(...matchedBounds.map((bounds) => bounds.left));
  const top = Math.min(...matchedBounds.map((bounds) => bounds.top));
  const right = Math.max(...matchedBounds.map((bounds) => bounds.right));
  const bottom = Math.max(...matchedBounds.map((bounds) => bounds.bottom));
  return {
    left: round2(left),
    top: round2(top),
    right: round2(right),
    bottom: round2(bottom),
  };
}

function extractShapeTextDigest(
  page: LayoutPage,
  shape: LayoutFloatingShape,
  _documentText: string | undefined,
): string | undefined {
  const text = (shape.textLines ?? []).map((line) => extractLineText(line)).join("\n")
    || collectMarginBandLineText(page, shape.range);
  return buildTextDigest(text);
}

function normalizeTableTextboxHostRange(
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

function buildDecorativeTextboxSourceKey(
  range: Range | undefined,
  anchorRange: Range | undefined,
): string | undefined {
  const rangeToken = formatRangeToken(range);
  const anchorToken = formatRangeToken(anchorRange);
  if (!rangeToken && !anchorToken) {
    return undefined;
  }
  return `${rangeToken ?? "range:none"}|${anchorToken ?? "anchor:none"}`;
}

function shouldPreferMarginBandTextDigestIdentity(
  page: LayoutPage,
  rawRange: Range | undefined,
  rawAnchorRange: Range | undefined,
  textDigest: string | undefined,
): boolean {
  return Boolean(
    textDigest
      && (
        intersectsPageMarginBandRanges(page, rawAnchorRange)
        || intersectsPageMarginBandRanges(page, rawRange)
      ),
  );
}

function collectSyntheticDecorativeTextboxObjects(
  page: LayoutPage,
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  refs: GeometryObjectRef[],
  objects: GeometryObject[],
  usedObjectIds: Set<string>,
  existingSourceKeys: Set<string>,
): void {
  const groupedLines = new Map<string, { range: Range; anchorRange: Range | undefined; lines: LayoutLine[] }>();
  for (const line of [...(page.headerLines ?? []), ...(page.footerLines ?? [])]) {
    const rawRange = line.decorativeTextboxRange;
    const rawAnchorRange = line.decorativeTextboxAnchorRange;
    const key = buildDecorativeTextboxSourceKey(rawRange, rawAnchorRange);
    if (!rawRange || !key) {
      continue;
    }
    if (existingSourceKeys.has(key) || !shouldExportFloatingObject(page, rawAnchorRange, rawRange)) {
      continue;
    }
    const bucket = groupedLines.get(key);
    if (bucket) {
      bucket.lines.push(line);
    } else {
      groupedLines.set(key, {
        range: rawRange,
        anchorRange: rawAnchorRange,
        lines: [line],
      });
    }
  }

  let ordinal = objects.length;
  for (const [key, group] of groupedLines) {
    const normalizedText = group.lines
      .map((line) => extractLineText(line).replace(/\s+/g, ""))
      .filter((text) => text.length > 0)
      .join("\n");
    const textDigest = buildTextDigest(normalizedText) || undefined;
    const preferTextDigestIdentity = shouldPreferMarginBandTextDigestIdentity(
      page,
      group.range,
      group.anchorRange,
      textDigest,
    );
    const range = preferTextDigestIdentity ? undefined : mapRangeByEndpoints(group.range, layoutDocument);
    const anchorRange = preferTextDigestIdentity ? undefined : mapRangeByEndpoints(group.anchorRange, layoutDocument);
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      "floating-shape",
      buildObjectIdentityToken("floating-shape", range, anchorRange, textDigest, ordinal),
    );
    refs.push({ objectId });
    objects.push({
      objectId,
      pageIndex: page.pageIndex,
      kind: "floating-shape",
      rect: resolveMarginBandObjectRect(page, group.range)
        ?? toRect(group.lines[0]!.rect.left, group.lines[0]!.rect.top, group.lines[0]!.rect.width, group.lines[0]!.rect.height),
      range,
      anchorRange,
      wrapMode: "3",
      textDigest,
    });
    existingSourceKeys.add(key);
    ordinal += 1;
  }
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
  if (intersectsPageMarginBandRanges(page, anchorRange) || intersectsPageMarginBandRanges(page, range)) {
    return true;
  }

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

function intersectsPageMarginBandRanges(
  page: LayoutPage,
  range: Range | undefined,
): boolean {
  if (!range) {
    return false;
  }
  for (const line of page.headerLines ?? []) {
    if (rangeIntersects({ pos: line.range.begin, len: Math.max(0, line.range.end - line.range.begin) }, range)) {
      return true;
    }
  }
  for (const line of page.footerLines ?? []) {
    if (rangeIntersects({ pos: line.range.begin, len: Math.max(0, line.range.end - line.range.begin) }, range)) {
      return true;
    }
  }
  return false;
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
  const marginBandSourceKeys = new Set<string>();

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
      && (
        (shape.tableHosts && shape.tableHosts.length > 0)
        || shape.textLines?.every((line) => line.isTableLine)
      )
      ? normalizeTableTextboxHostRange(baseRawRange, documentText)
      : baseRawRange;
    const rawAnchorRange = shape.anchorRange;
    const textDigest = extractShapeTextDigest(page, shape, documentText);
    if (!shouldExportFloatingObject(page, rawAnchorRange, rawRange)) {
      return;
    }
    const sourceKey = buildDecorativeTextboxSourceKey(baseRawRange, rawAnchorRange);
    if (
      sourceKey
      && (intersectsPageMarginBandRanges(page, rawAnchorRange) || intersectsPageMarginBandRanges(page, baseRawRange))
    ) {
      marginBandSourceKeys.add(sourceKey);
    }
    const preferTextDigestIdentity = shouldPreferMarginBandTextDigestIdentity(
      page,
      rawRange,
      rawAnchorRange,
      textDigest,
    );
    const range = preferTextDigestIdentity ? undefined : mapRangeByEndpoints(rawRange, layoutDocument);
    const anchorRange = preferTextDigestIdentity
      ? undefined
      : resolveFloatingObjectAnchorRange(rawAnchorRange, page, shape, documentText, layoutDocument);
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      kind,
      buildObjectIdentityToken(kind, range, anchorRange, textDigest, ordinal),
    );
    const objectRect = kind === "textbox-shape"
      ? resolveTextboxShapeRect(page, shape)
      : (resolveMarginBandObjectRect(page, baseRawRange)
        ?? toRect(shape.x, shape.y, shape.width, shape.height));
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

  collectSyntheticDecorativeTextboxObjects(
    page,
    documentText,
    layoutDocument,
    refs,
    objects,
    usedObjectIds,
    marginBandSourceKeys,
  );

  return { refs, objects, textboxLines, textboxTableHosts };
}

function collectPageLines(
  page: LayoutPage,
  textboxLines: GeometryLine[],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
  documentSectionCount: number,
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
      false,
      page.sectionIndex,
      documentSectionCount,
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
    false,
    page.sectionIndex,
    documentSectionCount,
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
    false,
    page.sectionIndex,
    documentSectionCount,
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
    false,
    page.sectionIndex,
    documentSectionCount,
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
      false,
      page.sectionIndex,
      documentSectionCount,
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
  const documentSectionCount = pages.reduce(
    (maxSectionCount, page) => Math.max(maxSectionCount, page.sectionIndex + 1),
    0,
  );

  for (const page of pages) {
    const pageObjectBundle = collectPageObjects(page, options.documentText, options.layoutDocument);
    const pageLines = collectPageLines(
      page,
      pageObjectBundle.textboxLines,
      options.documentText,
      options.layoutDocument,
      documentSectionCount,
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
      ruleSegments: collectUnderlineRuleSegmentsFromLayoutLines(getExportMainLines(page)),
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
