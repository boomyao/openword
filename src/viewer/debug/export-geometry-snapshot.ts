import type { Range, Rect } from "../../doc_viewupdater/types";
import type { LayoutDocument } from "../document/layout-document";
import { computeRenderGlyphGeometry } from "../line-md";
import { isCJKChar } from "../render/svg-utils";
import type {
  LayoutFloatingImage,
  LayoutFloatingShape,
  LayoutFloatingTable,
  LayoutLine,
  LayoutPage,
} from "../types";

export interface GeometrySnapshot {
  sampleId: string;
  sourcePath?: string;
  producer: "openword";
  version: 1;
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
}

export interface GeometryLine {
  lineId: string;
  pageIndex: number;
  range: Range;
  rect: Rect;
  baseline?: number;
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

export interface ExportGeometrySnapshotOptions {
  sampleId: string;
  sourcePath?: string;
  documentText?: string;
  layoutDocument?: Pick<LayoutDocument, "getChpxAt" | "getChpxRunIndexAt">;
}

interface PageObjectBundle {
  refs: GeometryObjectRef[];
  objects: GeometryObject[];
  textboxLines: GeometryLine[];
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
}

const SUSPICIOUS_TEXTBOX_WIDTH_MULTIPLIER = 4;
const DECORATIVE_FIELD_LINE_HEIGHT_EM = 1.3541666667;
const DECORATIVE_FIELD_LINE_DESCENT_EM = 0.3658333333;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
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

function toRange(line: LayoutLine): Range {
  return {
    pos: line.range.begin,
    len: Math.max(0, line.range.end - line.range.begin),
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
  const range = toRange(line);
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

function resolveGeometryLineBaseline(
  line: LayoutLine,
  rect: Rect,
  source: GeometryLine["source"],
  documentText: string | undefined,
): number {
  if (isDecorativeFieldBackedLine(line, source, documentText)) {
    const fontSize = getMaxGlyphFontSize(line);
    if (fontSize) {
      return round2(rect.bottom - fontSize * DECORATIVE_FIELD_LINE_DESCENT_EM);
    }
  }
  return round2(line.rect.top + line.baseline);
}

function getGlyphRight(line: LayoutLine): number | undefined {
  if (line.glyphs.length === 0) return undefined;
  return Math.max(
    ...line.glyphs.map((glyph) =>
      glyph.x + (glyph.renderWidth ?? glyph.objectWidth ?? glyph.width)
    ),
  );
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
  let currentGroup:
    | (GeometryGlyphGroup & {
      class: GeometryGlyphClass;
      styleKey: string;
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
    const nominalX = renderGlyph.x - xOriginLeft - dispOffsetX;
    const nominalRight = nominalX + getGlyphAdvanceWidth(glyph);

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
        right: nominalRight,
      };
      glyphGroups.push(currentGroup);
      continue;
    }

    currentGroup.right = Math.max(currentGroup.right, nominalRight);
    currentGroup.widthSum = currentGroup.right - currentGroup.x;
    currentGroup.charCount = (currentGroup.charCount ?? 0) + 1;
    currentGroup.text = `${currentGroup.text ?? ""}${char}`;
  }

  const trailingChar = documentText?.slice(line.range.begin, line.range.end).at(-1);
  const shouldAddTrailingBreak = trailingChar === "\r" || trailingChar === "\n";
  if (shouldAddTrailingBreak) {
    const lastGroup = glyphGroups.at(-1);
    if (!lastGroup) {
      glyphGroups.push({
        x: line.rect.left - xOriginLeft,
        dispOffsetX: 0,
        widthSum: 0,
        charCount: 1,
        text: trailingChar,
        class: "control",
        styleKey: "",
        right: line.rect.left - xOriginLeft,
      });
    } else if (lastGroup.class !== "control" || lastGroup.text !== trailingChar) {
      glyphGroups.push({
        x: lastGroup.right,
        dispOffsetX: 0,
        widthSum: 0,
        charCount: 1,
        text: trailingChar,
        class: "control",
        styleKey: "",
        right: lastGroup.right,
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

  return glyphGroups.map(({ class: _class, styleKey: _styleKey, right: _right, ...group }) => ({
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
  context?: TextboxLineContext,
): Rect {
  const baseRect = toRectBounds(line.rect.left, line.rect.top, line.rect.width, line.rect.height);
  if (!context || !isSuspiciousTextboxWidth(rectWidth(baseRect), context.pageWidth)) {
    return rectBoundsToRect(baseRect);
  }

  const glyphBounds = getGlyphBounds(line);
  if (glyphBounds) {
    const clampedGlyphBounds = context.clipRect ? clampRect(glyphBounds, context.clipRect) : glyphBounds;
    if (clampedGlyphBounds) {
      return rectBoundsToRect(clampedGlyphBounds);
    }
  }

  const clampedBaseRect = context.clipRect ? clampRect(baseRect, context.clipRect) : undefined;
  if (clampedBaseRect) {
    return rectBoundsToRect(clampedBaseRect);
  }

  return rectBoundsToRect(baseRect);
}

function buildLineId(
  pageIndex: number,
  line: LayoutLine,
  source: GeometryLine["source"],
  documentText: string | undefined,
  hostPath?: string,
): string {
  const range = toRange(line);
  const layoutType = line.isTableLine || line.cellTransform ? "TableLine" : "TextLine";
  const textDigest = resolveDecorativeLineTextDigest(line, source, documentText) ?? "empty";
  return [
    "line",
    pageIndex,
    source ?? "main",
    range.pos,
    range.len,
    layoutType,
    hostPath ?? "root",
    textDigest,
  ].join(":");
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
): GeometryLine {
  const rect = adjustDecorativeFieldRect(
    resolveLineRect(line, textboxContext),
    line,
    source,
    documentText,
  );
  return {
    lineId: buildLineId(pageIndex, line, source, documentText, hostPath),
    pageIndex,
    range: toRange(line),
    rect,
    baseline: resolveGeometryLineBaseline(line, rect, source, documentText),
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
    .map((line) => resolveLineRect(line, { clipRect, pageWidth: page.pageWidth }))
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
  return page.lines.filter((line) => !line.floatingTableId);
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
    return rangeIntersects(anchorRange, mainRange);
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
  const usedObjectIds = new Set<string>();
  const floatingAnchorPositions = collectFloatingAnchorPositions(page);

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
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      "floating-shape",
      buildObjectIdentityToken("floating-shape", table.range, table.anchorRange, undefined, ordinal),
    );
    refs.push({ objectId });
    objects.push({
      objectId,
      pageIndex: page.pageIndex,
      kind: "floating-shape",
      rect: toRect(table.x, table.y, table.width, table.height),
      range: table.range,
      anchorRange: table.anchorRange,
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
    const anchorRange = image.anchorRange;
    const range = resolveSyntheticFloatingArtRange(page, anchorRange, floatingAnchorPositions);
    if (!shouldExportFloatingObject(page, anchorRange, range)) {
      return;
    }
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

  const shapeEntries = (page.floatingShapes ?? [])
    .map((shape, index) => ({ shape, index }))
    .sort((left, right) => {
      if (left.shape.zOrder !== right.shape.zOrder) return left.shape.zOrder - right.shape.zOrder;
      return left.index - right.index;
    });
  shapeEntries.forEach(({ shape }, ordinal) => {
    const kind = shape.textLines && shape.textLines.length > 0 ? "textbox-shape" : "floating-shape";
    const range = shape.range ?? resolveSyntheticFloatingArtRange(page, shape.anchorRange, floatingAnchorPositions);
    const anchorRange = shape.anchorRange;
    const textDigest = extractShapeTextDigest(shape, documentText);
    if (!shouldExportFloatingObject(page, anchorRange, range)) {
      return;
    }
    const objectId = buildObjectId(
      usedObjectIds,
      page.pageIndex,
      kind,
      buildObjectIdentityToken(kind, range, anchorRange, textDigest, ordinal),
    );
    const textboxContext = shape.textLines && shape.textLines.length > 0
      ? {
          clipRect: getTextboxClipRect(shape),
          pageWidth: page.pageWidth,
        }
      : undefined;
    refs.push({ objectId });
    objects.push({
      objectId,
      pageIndex: page.pageIndex,
      kind,
      rect: kind === "textbox-shape"
        ? resolveTextboxShapeRect(page, shape)
        : toRect(shape.x, shape.y, shape.width, shape.height),
      range,
      anchorRange,
      wrapMode: shape.wrapMode?.toString(),
      textDigest,
    });
    for (const line of shape.textLines ?? []) {
      textboxLines.push(toGeometryLine(
        page.pageIndex,
        line,
        "textbox",
        documentText,
        layoutDocument,
        objectId,
        textboxContext,
        textboxContext?.clipRect?.left ?? 0,
      ));
    }
  });

  return { refs, objects, textboxLines };
}

function collectPageLines(
  page: LayoutPage,
  textboxLines: GeometryLine[],
  documentText: string | undefined,
  layoutDocument: ExportGeometrySnapshotOptions["layoutDocument"],
): GeometryLine[] {
  const lines: GeometryLine[] = [];
  const duplicatedTextboxRanges = new Set(
    textboxLines.map((line) => `${line.range.pos}:${line.range.len}`),
  );
  const isDuplicatedDecorativeTextboxLine = (line: LayoutLine): boolean =>
    duplicatedTextboxRanges.has(`${line.range.begin}:${Math.max(0, line.range.end - line.range.begin)}`)
    || isSuspiciousTextboxWidth(line.rect.width, page.pageWidth);

  for (const line of page.headerLines ?? []) {
    if (isDuplicatedDecorativeTextboxLine(line)) continue;
    lines.push(toGeometryLine(page.pageIndex, line, "header", documentText, layoutDocument, undefined, undefined, page.contentRect.left));
  }
  for (const line of getExportMainLines(page)) {
    lines.push(toGeometryLine(page.pageIndex, line, "main", documentText, layoutDocument, undefined, undefined, page.contentRect.left));
  }
  for (const line of page.footnoteLines ?? []) {
    lines.push(toGeometryLine(page.pageIndex, line, "footnote", documentText, layoutDocument, undefined, undefined, page.contentRect.left));
  }
  for (const line of page.endnoteLines ?? []) {
    lines.push(toGeometryLine(page.pageIndex, line, "endnote", documentText, layoutDocument, undefined, undefined, page.contentRect.left));
  }
  for (const line of page.footerLines ?? []) {
    if (isDuplicatedDecorativeTextboxLine(line)) continue;
    lines.push(toGeometryLine(page.pageIndex, line, "footer", documentText, layoutDocument, undefined, undefined, page.contentRect.left));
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
    geometryPages.push({
      pageIndex: page.pageIndex,
      pageNum: page.pageIndex + 1,
      outerRect: toRect(0, 0, page.pageWidth, page.pageHeight),
      mainRange: inferPageMainRange(page),
      lines: pageLines,
      objects: pageObjectBundle.refs,
    });
    objects.push(...pageObjectBundle.objects);
  }

  return {
    sampleId: options.sampleId,
    sourcePath: options.sourcePath,
    producer: "openword",
    version: 1,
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
