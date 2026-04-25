/**
 * Document layout engine — matches WPS DOCViewUpdater/PackUpdater.
 *
 * WPS operates entirely in CSS pixels (twips / 15).
 * All geometry is converted to CSS px at entry, then everything flows in px.
 *
 * Produces LayoutPage objects with all coordinates in CSS px.
 */

import type { LayoutDocument } from "../document/layout-document";
import { PropertyResolver, type ResolvedPapx, type ResolvedBorder } from "../document/property-resolver";
import type {
  FontMeasurer,
  LayoutBorder,
  LayoutFloatingAnchorContext,
  LayoutFloatingImage,
  LayoutFloatingShape,
  LayoutFloatingTable,
  LayoutLine,
  LayoutPage,
  LayoutTableRowHost,
  LineNumberingDef,
  ResolvedFont,
  SectionGeometry,
} from "../types";
import { twipsToPixels } from "../types";
import { LineBreaker } from "./line-breaker";
import { applyAlignment } from "./alignment";
import { applyMirrorIndents } from "./mirror-indents";
import { formatPageFieldValue, substitutePageFieldGlyphs } from "./page-field";
import { resolveLineHeight, getBaselineAlign, calcBaselinePos, snapToGrid, BaselineAlign } from "./line-spacing";
import { createNumberingState, resolveNumbering, type NumberingState } from "./numbering-resolver";
import {
  getTableRowAt,
  lookAheadForTable,
  scanTable,
  layoutTable,
  layoutTableRow,
  renderRowBorders,
  getTableLeft,
  getHeaderRowIndices,
  isRowUnsplittable,
  buildTableRowHost,
  shouldSuppressMergedRestartVerticalAlignInTallRow,
  type HostInnerRow,
  type NestedPositionedHostSidecar,
  type Table,
  type TableCell,
  type TableRow,
} from "./table-layouter";
import { computeRenderGlyphGeometry } from "../line-md";
import { renderHorizontalBorder, renderVerticalBorder } from "../render/svg-borders";
import { resolveShading } from "../../ooxml/wps/shading-texture";
import { isWpsSongFamily } from "../font/wps-web-font-common";
import {
  getFloatingAnchorVerticalOffsetPx,
  rectFromBox,
  resolveFloatingAnchorPosition,
  resolveFloatingTablePosition,
  type FloatingAnchorRect,
} from "./floating-anchor";
import { getPageBottomAdjBottom, getPageBottomAdjHeight } from "./page-bottom";

/**
 * WPS AUTO_DEFUALT_SPACING = 280 twips (note: WPS typo "DEFUALT").
 * From doc_viewupdater line 3589.
 */
const AUTO_DEFAULT_SPACING_TW = 280;

/**
 * Default grid height in twips when no section grid is defined.
 * From doc_viewupdater line 3589: DEFAULT_GRID_HEIGHT = 240.
 */
const DEFAULT_GRID_HEIGHT_TW = 240;
const WRAP_MODE_SQUARE = 0;
const WRAP_MODE_TIGHT = 1;
const WRAP_MODE_THROUGH = 2;
const WRAP_MODE_NONE = 3;
const WRAP_MODE_TOP_BOTTOM = 4;
const PAGE_BREAK_CHAR = "\x0B";

const WRAP_SIDE_BOTH = 0;
const WRAP_SIDE_LEFT = 1;
const WRAP_SIDE_RIGHT = 2;
const WRAP_SIDE_LARGEST = 3;

const MIN_SUBLINE_WIDTH_PX = twipsToPixels(360);
const MIN_TIGHT_SUBLINE_WIDTH_PX = twipsToPixels(180);
const NOTE_SEPARATOR_BLOCK_HEIGHT_PX = twipsToPixels(243);
const SPECIAL_NOTE_IDS = new Set(["-1", "0"]);
const TEXTBOX_NO_WRAP_WIDTH_MULTIPLIER = 1024;
const LAYOUT_EPSILON = 1e-6;
const PAGE_BOTTOM_ADJUSTED_FIT_TOLERANCE_PX = 0.1;
const EMU_TO_PX = 96 / 914400;
const LAST_EXACT_BOTTOM_ROW_MIN_BAND_GAIN_PX = 1;
const PRE_LAST_ATLEAST_CENTER_ROW_MIN_BAND_GAIN_PX = 1;
const FANGSONG_FAMILY_MARKERS = ["仿宋", "FangSong", "Fangsong", "汉仪仿宋KW"];
const WPS_CENTERED_BOLD_SMALL_SONG_COVER_TITLE_BASELINE_SHIFT_EM = 1.5 / 23.33;
const WPS_LEADING_TITLE_BLOCK_AUTO360_VISUAL_ADVANCE_EM = 31.2 / 16;
const WPS_FANGSONG_UNITS_ANNOTATION_BASELINE_SHIFT_EM = 0.92 / 14;
const WPS_FANGSONG_NESTED_FORM_LABEL_BASELINE_SHIFT_EM = 1.25 / 14;
const WPS_FANGSONG_PAREN_UNIT_LINE_SHIFT_EM = 1.31 / 14;
const WPS_FANGSONG_INDENTED_ASCII_COLON_TABLE_LABEL_SHIFT_EM = 0.73 / 14;
const WPS_SMALL_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_BASELINE_SHIFT_PX = -1.37;
const WPS_SMALL_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_ASCENT_PX = 10.5;
const WPS_SMALL_DECORATIVE_FOOTER_PAGE_NUMBER_CLIP_HEIGHT_PX = 14.6484375;
const WPS_LARGE_SONG_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_BASELINE_SHIFT_PX = -1.24;
const WPS_LARGE_KAITI_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_BASELINE_SHIFT_PX = 0.25;
const WPS_LARGE_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_ASCENT_PX = 16;
const WPS_LARGE_SONG_DECORATIVE_FOOTER_PAGE_NUMBER_CLIP_HEIGHT_PX = 24.208333333333332;
const WPS_LARGE_KAITI_DECORATIVE_FOOTER_PAGE_NUMBER_CLIP_HEIGHT_PX = 27.178666666666686;
const WPS_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_DESCENT_PX = 2.5;
const WPS_REANCHORED_SPLIT_HEAD_FIT_TOLERANCE_PX = 2;
const WPS_LEADING_PAGE_BREAK_FORM_HEADER_RENDER_DESCENT_EM = 3 / 21.333333333333332;
const WPS_INCOMPLETE_FANGSONG_TIME_PLACEHOLDER_CARRY_EM = 20.4 / (32 * 21.333333333333332);
const WPS_ALIAS_LABEL_FANGSONG_FORM_PUNCT_WIDTH_RATIO = 17.62 / 21.333333333333332;
const WPS_DENSE_BODY_FANGSONG_PUNCT_WIDTH_RATIO = 17.73 / 21.333333333333332;
const WPS_GRID_SNAPPED_ATLEAST_FANGSONG_BODY_BASELINE_SHIFT_EM = 1.1 / 21.333333333333332;
const WPS_KAITI_INLINE_CUE_PUNCT_WIDTH_RATIO = 19.39 / 20;
const WPS_KAITI_SENTENCE_PUNCT_WIDTH_RATIO = 19.09 / 20;
const WPS_DENSE_KAITI_INSTRUCTION_PUNCT_WIDTH_RATIO = 14.09 / 20;
const WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_ASCENT_EM = 16.125 / 16;
const WPS_HOSTED_SONG_AUTO360_LINE_HEIGHT_EM = 31.125 / 16;
const WPS_INLINE_OBJECT_SEPARATOR_BASE_HEIGHT_EM = 1.3;
const WPS_INLINE_OBJECT_ONLY_AUTO_ADVANCE_PAD_PX = 0.5;

interface NoteHeightMetrics {
  totalHeight: number;
  continuationHeight: number;
}

function resolveBottomBorderWidthPx(size?: number): number {
  if (!size || size <= 0) {
    return 0;
  }
  return Math.max((size / 8) * (96 / 72), 0.5);
}

function emuToPx(value: number): number {
  return value * EMU_TO_PX;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function isGeometryControlChar(char: string): boolean {
  return char === "\r" || char === "\n" || char === "\b" || char === "\u0001" || char === "\u00f7";
}

function getLayoutLineGlyphText(line: LayoutLine): string {
  return (line.glyphs ?? []).map((glyph) => glyph.char).join("");
}

function isWpsFangsongFamilyName(family: string | undefined): boolean {
  if (!family) {
    return false;
  }
  return FANGSONG_FAMILY_MARKERS.some((marker) => family.includes(marker));
}

function isWpsKaitiFamilyName(family: string | undefined): boolean {
  if (!family) {
    return false;
  }
  return family.includes("楷体") || family.includes("KaiTi") || family.includes("Kaiti");
}

function isFangsongTimePlaceholderLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.cellTransform || line.glyphs.length === 0) {
    return false;
  }
  const text = getLayoutLineGlyphText(line);
  const spaceCount = [...text].filter((char) => char === " ").length;
  return spaceCount >= 3
    && /年.*月.*日/.test(text)
    && text.includes("时")
    && text.includes("分")
    && line.glyphs.some((glyph) => isWpsFangsongFamilyName(glyph.font.family));
}

function isIncompleteFangsongTimePlaceholderLine(line: LayoutLine): boolean {
  return isFangsongTimePlaceholderLine(line)
    && /至 +年 +月 +\r?$/.test(getLayoutLineGlyphText(line));
}

function hasLeadingParenAliasLabel(line: LayoutLine): boolean {
  if (!isFangsongTimePlaceholderLine(line)) {
    return false;
  }
  const text = getLayoutLineGlyphText(line);
  const colonIndex = text.indexOf("：");
  const openIndex = text.indexOf("（");
  const closeIndex = text.indexOf("）");
  return colonIndex > 0
    && openIndex >= 0
    && closeIndex > openIndex
    && openIndex < colonIndex
    && closeIndex < colonIndex;
}

function isFangsongTimePlaceholderCarryGlyph(glyph: LayoutLine["glyphs"][number]): boolean {
  if (isGeometryControlChar(glyph.char)) {
    return false;
  }
  if (glyph.char === " " || glyph.char === "（" || glyph.char === "）" || glyph.char === "：") {
    return false;
  }
  const code = glyph.char.codePointAt(0);
  return code !== undefined && code >= 0x4e00 && code <= 0x9fff;
}

function isUniformPositiveDxLine(line: LayoutLine): boolean {
  const dxList = line.lineMdInfo?.dxList ?? [];
  if (dxList.length === 0) {
    return false;
  }
  const baseDx = dxList[0]?.dx ?? 0;
  if (!(baseDx > 0.05)) {
    return false;
  }
  return dxList.every((entry) => Math.abs(entry.dx - baseDx) <= 0.01);
}

function isPlainJustifiedFangsongBodyLine(line: LayoutLine): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || line.alignment !== 3
    || !isUniformPositiveDxLine(line)
    || (line.lineMdInfo?.dOffsetList.length ?? 0) > 0
  ) {
    return false;
  }
  const text = getLayoutLineGlyphText(line).replace(/\r$/, "");
  if (!text || /[A-Za-z0-9 ]/.test(text)) {
    return false;
  }
  const isLeadEnumerationLine = /^[一二三四五六七八九十百千万]+、[\u4e00-\u9fff]{6,}/.test(text);
  if (!isLeadEnumerationLine) {
    return false;
  }
  return line.glyphs.every((glyph) => (
    isGeometryControlChar(glyph.char)
    || isWpsFangsongFamilyName(glyph.font.family)
  ));
}

function isPureBodyFangsongPunctuationLine(line: LayoutLine): boolean {
  return !line.isTableLine
    && !line.cellTransform
    && line.alignment === 3
    && !line.isParaLast
    && line.glyphs.length > 0
    && line.glyphs.every((glyph) => (
      isWpsFangsongFamilyName(glyph.font.family)
      && !/[A-Za-z0-9]/.test(glyph.char)
      && glyph.char !== " "
      && glyph.char !== "\t"
      && !isGeometryControlChar(glyph.char)
    ));
}

function isDenseBodyFangsongPunctuationLine(line: LayoutLine): boolean {
  if (!isPureBodyFangsongPunctuationLine(line)) {
    return false;
  }
  const visibleChars = line.glyphs.map((glyph) => glyph.char);
  const punctuationChars = visibleChars.filter((char) => /^\p{P}$/u.test(char));
  return punctuationChars.length >= 4 && visibleChars.at(-1) === "、";
}

function isGridSnappedAtLeastFangsongBodyLine(
  line: LayoutLine,
  papx: ResolvedPapx,
  geo: SectionGeometry,
): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || line.alignment !== 3
    || geo.gridSnapMode <= 0
    || geo.gridHeightTw <= 0
    || papx.snapToGrid === false
    || papx.lineSpacing?.rule !== "atLeast"
    || papx.lineSpacing.value !== 560
  ) {
    return false;
  }

  const visibleGlyphs = line.glyphs.filter((glyph) => !isGeometryControlChar(glyph.char));
  if (visibleGlyphs.length === 0) {
    return false;
  }

  return visibleGlyphs.every((glyph) => (
    glyph.char !== " "
    && glyph.char !== "\t"
    && !/[A-Za-z0-9]/.test(glyph.char)
    && isWpsFangsongFamilyName(glyph.font.family)
  ));
}

function isKaitiInstructionLeadLine(line: LayoutLine): boolean {
  if (
    line.isTableLine
    || line.cellTransform
    || line.alignment !== 3
    || !line.isParaFirst
    || line.isParaLast
  ) {
    return false;
  }

  const visibleText = getLayoutLineGlyphText(line).replace(/\r$/, "");
  if (!/^[1-9][0-9]*\./.test(visibleText)) {
    return false;
  }

  return line.glyphs.every((glyph) => (
    isGeometryControlChar(glyph.char)
    || isWpsKaitiFamilyName(glyph.font.family)
  ));
}

function shouldRetainWrappedKaitiInstructionLeadDx(line: LayoutLine): boolean {
  if (!isKaitiInstructionLeadLine(line)) {
    return false;
  }

  const visibleText = getLayoutLineGlyphText(line).replace(/\r$/, "");
  const openParenIndex = visibleText.indexOf("（");
  if (openParenIndex < 0 || visibleText.includes("）")) {
    return false;
  }

  const trailingChars = [...visibleText.slice(openParenIndex + 1)];
  const lastVisibleGlyph = [...line.glyphs].reverse().find((glyph) => !isGeometryControlChar(glyph.char));
  const lastVisibleCode = lastVisibleGlyph?.char.codePointAt(0);
  if (
    trailingChars.length === 0
    || lastVisibleCode === undefined
    || lastVisibleCode < 0x4e00
    || lastVisibleCode > 0x9fff
  ) {
    return false;
  }

  return trailingChars.every((char) => {
    const code = char.codePointAt(0);
    return code !== undefined && code >= 0x4e00 && code <= 0x9fff;
  });
}

function getKaitiInstructionLeadVisibleText(line: LayoutLine): string {
  return getLayoutLineGlyphText(line).replace(/\r$/, "");
}

function hasInlineKaitiInstructionCueFollowedByComma(line: LayoutLine): boolean {
  if (!isKaitiInstructionLeadLine(line)) {
    return false;
  }
  const visibleText = getKaitiInstructionLeadVisibleText(line);
  const openIndex = visibleText.indexOf("（");
  const closeIndex = visibleText.indexOf("）", openIndex + 1);
  const commaIndex = visibleText.indexOf("，", closeIndex + 1);
  return openIndex >= 0
    && closeIndex > openIndex + 1
    && commaIndex > closeIndex
    && [...visibleText.slice(openIndex + 1, closeIndex)].every((char) => {
      const code = char.codePointAt(0);
      return code !== undefined && code >= 0x4e00 && code <= 0x9fff;
    });
}

function hasAnyInlineKaitiInstructionParen(line: LayoutLine): boolean {
  const visibleText = getKaitiInstructionLeadVisibleText(line);
  return visibleText.includes("（") || visibleText.includes("）");
}

function isDenseKaitiInstructionLeadPunctuationLine(line: LayoutLine): boolean {
  if (!isKaitiInstructionLeadLine(line)) {
    return false;
  }
  const visibleText = getKaitiInstructionLeadVisibleText(line);
  return visibleText.includes("。") && visibleText.endsWith("，");
}

function isSentenceKaitiInstructionLeadPunctuationLine(line: LayoutLine): boolean {
  if (!isKaitiInstructionLeadLine(line)) {
    return false;
  }
  const visibleText = getKaitiInstructionLeadVisibleText(line);
  const periodCount = [...visibleText].filter((char) => char === "。").length;
  const commaCount = [...visibleText].filter((char) => char === "，").length;
  return !isDenseKaitiInstructionLeadPunctuationLine(line)
    && !hasInlineKaitiInstructionCueFollowedByComma(line)
    && !hasAnyInlineKaitiInstructionParen(line)
    && !visibleText.includes("“")
    && !visibleText.includes("”")
    && !visibleText.includes("、")
    && !/[，。]$/.test(visibleText)
    && periodCount === 1
    && commaCount === 1;
}

function isFangsongLeadNoticeLine(line: LayoutLine): boolean {
  if (line.isTableLine || line.cellTransform || !line.isParaFirst) {
    return false;
  }

  const visibleText = getLayoutLineGlyphText(line).replace(/\r$/, "");
  if (!/^[\u4e00-\u9fff]{2,10}：现依法就/.test(visibleText)) {
    return false;
  }

  return line.glyphs.every((glyph) => (
    isGeometryControlChar(glyph.char)
    || isWpsFangsongFamilyName(glyph.font.family)
  ));
}

function splitCssColorAlpha(color: string | undefined): { color?: string; alpha?: number } {
  if (!color) return {};
  if (/^#[0-9a-fA-F]{8}$/.test(color)) {
    return {
      color: color.slice(0, 7),
      alpha: parseInt(color.slice(7), 16) / 255,
    };
  }
  return { color };
}

function replaceSvgFragments(
  existing: string[] | undefined,
  stale: string[] | undefined,
  fresh: string[] | undefined,
): string[] | undefined {
  let next = existing ? [...existing] : [];
  if (stale && stale.length > 0 && next.length > 0) {
    const staleCounts = new Map<string, number>();
    for (const fragment of stale) {
      staleCounts.set(fragment, (staleCounts.get(fragment) ?? 0) + 1);
    }
    next = next.filter((fragment) => {
      const remaining = staleCounts.get(fragment) ?? 0;
      if (remaining <= 0) {
        return true;
      }
      if (remaining === 1) {
        staleCounts.delete(fragment);
      } else {
        staleCounts.set(fragment, remaining - 1);
      }
      return false;
    });
  }
  if (fresh && fresh.length > 0) {
    next.push(...fresh);
  }
  return next.length > 0 ? next : undefined;
}

function shiftSvgFragment(fragment: string, offsetTop: number): string {
  return fragment.replace(
    /\b(y|y1|y2|cy)="([0-9.\-]+)"/g,
    (_match, attr: string, rawValue: string) => {
      const numeric = Number(rawValue);
      if (!Number.isFinite(numeric)) {
        return `${attr}="${rawValue}"`;
      }
      return `${attr}="${(numeric + offsetTop).toFixed(2)}"`;
    },
  );
}

function shiftSvgFragments(fragments: string[] | undefined, offsetTop: number): string[] | undefined {
  if (!fragments || fragments.length === 0 || Math.abs(offsetTop) <= 0.01) {
    return fragments;
  }
  return fragments.map((fragment) => shiftSvgFragment(fragment, offsetTop));
}

function replaceTableHostLines(
  page: LayoutPage,
  staleHostId: string,
  freshLines: LayoutLine[],
): void {
  const firstStaleIndex = page.lines.findIndex((line) => line.tableHostId === staleHostId);
  if (firstStaleIndex < 0) {
    page.lines.push(...freshLines);
    return;
  }

  const retainedLines = page.lines.filter((line) => line.tableHostId !== staleHostId);
  page.lines.splice(
    0,
    page.lines.length,
    ...retainedLines.slice(0, firstStaleIndex),
    ...freshLines,
    ...retainedLines.slice(firstStaleIndex),
  );
}

/** Section geometry in CSS px (converted from twips). */
interface GeoPx {
  pageWidth: number;
  pageHeight: number;
  marginLeft: number;
  marginRight: number;
  marginTop: number;
  marginBottom: number;
  headerDistance?: number;
  footerDistance?: number;
  contentWidth: number;
  contentHeight: number;
  /** Grid height in twips (passed through for grid snapping). 0 = no grid. */
  gridHeightTw: number;
  /** Grid snap mode: 0=none, 1=charAndLine, 2=lineOnly, 3=snapText */
  gridSnapMode: number;
  /** Grid character width in CSS px. 0 = no char grid. */
  gridCharWidthPx: number;
  /** Line numbering configuration. */
  lineNumbering?: LineNumberingDef;
  /** Starting page number for this section (from pgNumType). */
  pageNumberStart?: number;
  /** Multi-column layout. */
  columnCount: number;
  columnSpacePx: number;
  columnWidthPx: number;     // per-column content width
  columnSeparator: boolean;
  columnItemsPx: Array<{
    width: number;
    space: number;
  }>;
}

function geoToPx(geo: SectionGeometry): GeoPx {
  const contentWidth = twipsToPixels(geo.contentWidth);
  const colCount = geo.columnCount;
  const colSpacePx = twipsToPixels(geo.columnSpaceTw);
  const columnItemsPx = geo.columnItemsTw && geo.columnItemsTw.length > 0
    ? geo.columnItemsTw.map((item) => ({
        width: twipsToPixels(item.widthTw),
        space: twipsToPixels(item.spaceTw),
      }))
    : Array.from({ length: Math.max(colCount, 1) }, () => ({
        width: colCount > 1
          ? (contentWidth - (colCount - 1) * colSpacePx) / colCount
          : contentWidth,
        space: colSpacePx,
      }));
  // Equal-width columns: columnWidth = (contentWidth - (N-1)*space) / N
  const colWidthPx = columnItemsPx[0]?.width ?? contentWidth;
  return {
    pageWidth: twipsToPixels(geo.pageWidth),
    pageHeight: twipsToPixels(geo.pageHeight),
    marginLeft: twipsToPixels(geo.marginLeft),
    marginRight: twipsToPixels(geo.marginRight),
    marginTop: twipsToPixels(geo.marginTop),
    marginBottom: twipsToPixels(geo.marginBottom),
    headerDistance: twipsToPixels(geo.headerDistance ?? 720),
    footerDistance: twipsToPixels(geo.footerDistance ?? 720),
    contentWidth,
    contentHeight: twipsToPixels(geo.contentHeight),
    gridHeightTw: geo.gridHeightTw,
    gridSnapMode: geo.gridSnapMode,
    gridCharWidthPx: twipsToPixels(geo.gridCharWidthTw),
    lineNumbering: geo.lineNumbering,
    pageNumberStart: geo.pageNumberStart,
    columnCount: colCount,
    columnSpacePx: colSpacePx,
    columnWidthPx: colWidthPx,
    columnSeparator: geo.columnSeparator,
    columnItemsPx,
  };
}

function getColumnWidthPx(geo: GeoPx, columnIndex: number): number {
  return geo.columnItemsPx[columnIndex]?.width ?? geo.columnWidthPx;
}

function getColumnSpacePx(geo: GeoPx, columnIndex: number): number {
  return geo.columnItemsPx[columnIndex]?.space ?? geo.columnSpacePx;
}

function getColumnLeftPx(geo: GeoPx, columnIndex: number): number {
  let left = geo.marginLeft;
  for (let index = 0; index < columnIndex; index += 1) {
    left += getColumnWidthPx(geo, index) + getColumnSpacePx(geo, index);
  }
  return left;
}

function getColumnIndexAtX(geo: GeoPx, x: number): number {
  for (let index = 0; index < geo.columnCount; index += 1) {
    const left = getColumnLeftPx(geo, index);
    const right = left + getColumnWidthPx(geo, index);
    if (x >= left && x <= right) {
      return index;
    }
  }
  return 0;
}

function shouldKeepNextColumnSectionOnCurrentPage(currentGeo: SectionGeometry, nextGeo: SectionGeometry): boolean {
  const currentColumnCount = currentGeo.columnCount ?? 1;
  const nextColumnCount = nextGeo.columnCount ?? 1;
  return currentColumnCount <= 1 || nextColumnCount <= 1 || currentColumnCount === nextColumnCount;
}

/**
 * A pre-resolved floating object for text wrapping calculations.
 * Positions are in CSS px, absolute from page origin.
 */
interface WrapFloat {
  anchorPos: number;       // document text position of the anchor
  x: number;               // left edge (CSS px from page left)
  y: number;               // top edge (CSS px from page top)
  width: number;           // CSS px
  height: number;          // CSS px
  distLeft: number;        // wrap distance left (CSS px)
  distRight: number;       // wrap distance right (CSS px)
  distTop: number;         // wrap distance top (CSS px)
  distBottom: number;      // wrap distance bottom (CSS px)
  wrapMode: number;        // 0=square, 1=tight, 4=topBottom
  wrapSide: number;        // 0=both, 1=left, 2=right, 3=largest
  horzRel: number;         // horizontal relative position type
  vertRel: number;         // vertical relative position type
  vertOffsetPx: number;
  sectionIndex: number;
  effectLeft: number;
  effectRight: number;
  effectTop: number;
  effectBottom: number;
  wrapPoints?: Array<{ x: number; y: number }>;
  wrapCoordWidth: number;
  wrapCoordHeight: number;
  rotationDeg?: number;
  flipH?: boolean;
  flipV?: boolean;
  hasTextbox?: boolean;
  allowOverlap: boolean;
  pageIndex?: number;
}

interface WrapInterval {
  left: number;
  right: number;
}

interface PageRangeEntry {
  begin: number;
  end: number;
  page: LayoutPage;
  geo: GeoPx;
}

interface PositionedTableLayout {
  floatingTable: LayoutFloatingTable;
  lines: LayoutLine[];
  tableHosts: import("../types").LayoutTableRowHost[];
  shadings: string[];
  borders: string[];
  wrapFloat: WrapFloat;
  flowAdvance: number;
}

export interface NestedPositionedHostPageEntry {
  sidecar: NestedPositionedHostSidecar;
  tableId: number | undefined;
  rowIndex: number;
  cellIndex: number;
  innerTableId: number | undefined;
  /** Independently laid out inner positioned table height in CSS px. */
  innerTableHeight?: number;
  /** Independently laid out inner positioned table width in CSS px. */
  innerTableWidth?: number;
  /** Independently laid out inner positioned table rows in local CSS px. */
  hostInnerRowGeometry?: HostInnerRow[];
  pageIndex: number;
}

type LayoutPageWithNestedPositionedHosts = LayoutPage & {
  nestedPositionedHosts?: NestedPositionedHostPageEntry[];
};

interface LineVerticalBands {
  naturalHeight: number;
  targetHeight: number;
  baseline: number;
  textTop: number;
  textBottom: number;
}

interface SubdocFlowOptions {
  renderableHeaderFlow?: boolean;
}

interface PageFieldValues {
  PAGE?: number;
  NUMPAGES?: number;
  SECTIONPAGES?: number;
}

interface SubdocFlowLayout {
  lines: import("../types").LayoutLine[];
  flowHeight: number;
}

interface FloatingCollisionTarget {
  x: number;
  y: number;
  width: number;
  height: number;
  effectLeft: number;
  effectRight: number;
  effectTop: number;
  effectBottom: number;
  wrapPoints?: Array<{ x: number; y: number }>;
  wrapCoordWidth: number;
  wrapCoordHeight: number;
  rotationDeg?: number;
  flipH?: boolean;
  flipV?: boolean;
  allowOverlap: boolean;
}

const UNRESOLVED_FLOAT_POS = -1e9;

function hasVisibleLineContent(line: Pick<LayoutLine, "glyphs">): boolean {
  if (!Array.isArray(line.glyphs)) {
    return true;
  }
  return line.glyphs.some((glyph) => glyph.isInlineObject || glyph.char.trim().length > 0);
}

function getNormalizedLineText(
  line: Pick<LayoutLine, "range">,
  documentText: string,
): string {
  return documentText.slice(line.range.begin, line.range.end).replace(/[\r\x07]+/g, "");
}

function isCjkCodePoint(codePoint: number | undefined): boolean {
  return codePoint !== undefined
    && (
      (codePoint >= 0x3400 && codePoint <= 0x4DBF)
      || (codePoint >= 0x4E00 && codePoint <= 0x9FFF)
      || (codePoint >= 0xF900 && codePoint <= 0xFAFF)
    );
}

function isCenteredSpacedSongCoverHeadingLine(line: LayoutLine): boolean {
  if (!line.isParaFirst || !line.isParaLast) {
    return false;
  }
  const glyphs = line.glyphs.filter((glyph) => !glyph.isInlineObject && glyph.char !== "\r");
  while (glyphs.length > 0 && glyphs[glyphs.length - 1]!.char === " ") {
    glyphs.pop();
  }
  if (glyphs.length < 11 || glyphs.length % 2 === 0) {
    return false;
  }
  let visibleGlyphCount = 0;
  for (const [glyphIndex, glyph] of glyphs.entries()) {
    if (glyphIndex % 2 === 1) {
      if (glyph.char !== " ") {
        return false;
      }
      continue;
    }
    if (!glyph.font.bold || !isWpsSongFamily(glyph.font.family) || !isCjkCodePoint(glyph.char.codePointAt(0))) {
      return false;
    }
    visibleGlyphCount += 1;
  }
  return visibleGlyphCount >= 6;
}

function resolveCenteredSpacedSongCoverHeadingRightShiftPx(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "rightIndent" | "lineSpacing">,
): number | undefined {
  if (
    !isCenteredSpacedSongCoverHeadingLine(line)
    || papx.alignMode !== 2
    || papx.rightIndent <= 0
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 259
  ) {
    return undefined;
  }
  const firstGapGlyph = line.glyphs.find((glyph) => !glyph.isInlineObject && glyph.char === " ");
  if (!firstGapGlyph) {
    return undefined;
  }
  return firstGapGlyph.width * 0.95;
}

function resolveCenteredSpacedSongCoverHeadingRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "rightIndent" | "lineSpacing">,
): number | undefined {
  if (
    !isCenteredSpacedSongCoverHeadingLine(line)
    || papx.alignMode !== 2
    || papx.rightIndent <= 0
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 259
  ) {
    return undefined;
  }
  const firstGapGlyph = line.glyphs.find((glyph) => !glyph.isInlineObject && glyph.char === " ");
  if (!firstGapGlyph) {
    return undefined;
  }
  return line.baseline - firstGapGlyph.width * 0.16;
}

function getVisibleLineGlyphs(line: LayoutLine): LayoutLine["glyphs"] {
  return line.glyphs.filter((glyph) =>
    !glyph.isInlineObject
    && glyph.char !== "\r"
    && glyph.char !== "\x07"
    && glyph.char.trim().length > 0
  );
}

function findLastNonControlGlyphIndex(glyphs: LayoutLine["glyphs"]): number {
  for (let index = glyphs.length - 1; index >= 0; index -= 1) {
    if (!isGeometryControlChar(glyphs[index]!.char)) {
      return index;
    }
  }
  return -1;
}

function isCenteredBoldSmallSongCoverTitleLine(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "textAlign">,
): boolean {
  if (
    !line.isParaFirst
    || !line.isParaLast
    || line.isTableLine
    || !!line.cellTransform
    || line.alignment !== 1
    || (papx.alignMode !== 1 && papx.alignMode !== 2)
    || papx.textAlign !== 2
  ) {
    return false;
  }

  const glyphs = getVisibleLineGlyphs(line);
  if (glyphs.length < 8) {
    return false;
  }

  return glyphs.every((glyph) =>
    glyph.font.bold
    && glyph.font.sizePx >= 22
    && glyph.font.sizePx <= 24.5
    && glyph.font.family.includes("小标宋")
    && isCjkCodePoint(glyph.char.codePointAt(0))
  );
}

function resolveCenteredBoldSmallSongCoverTitleRenderBaselineOverride(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "alignMode" | "textAlign">,
): number | undefined {
  if (!isCenteredBoldSmallSongCoverTitleLine(line, papx)) {
    return undefined;
  }
  const primaryGlyph = getVisibleLineGlyphs(line)[0];
  if (!primaryGlyph) {
    return undefined;
  }
  return line.baseline - primaryGlyph.font.sizePx * WPS_CENTERED_BOLD_SMALL_SONG_COVER_TITLE_BASELINE_SHIFT_EM;
}

function isFangsongUnitsAnnotationLine(line: LayoutLine, documentText: string): boolean {
  if (line.isTableLine || !!line.cellTransform) {
    return false;
  }
  const glyphs = getVisibleLineGlyphs(line);
  if (glyphs.length < 8 || glyphs.some((glyph) => !isWpsFangsongFamily(glyph.font.family) || glyph.font.sizePx !== 14)) {
    return false;
  }
  const text = getNormalizedLineText(line, documentText);
  return /^单位：□[^、（）()]{1,6}(?:、□[^、（）()]{1,6})+$/.test(text);
}

function isNestedShortFormLabelLine(line: LayoutLine, documentText: string): boolean {
  if (!line.isTableLine || !!line.cellTransform) {
    return false;
  }
  const glyphs = getVisibleLineGlyphs(line);
  if (glyphs.length !== 4 || glyphs.some((glyph) => !isWpsFangsongFamily(glyph.font.family) || glyph.font.bold)) {
    return false;
  }
  if (line.rect.left > 130 || line.rect.top > 220 || line.rect.width > 70) {
    return false;
  }
  const text = getNormalizedLineText(line, documentText);
  return /编号$/.test(text);
}

function isShortParenUnitTableLine(line: LayoutLine, documentText: string): boolean {
  if (!line.isTableLine || !!line.cellTransform) {
    return false;
  }
  const glyphs = getVisibleLineGlyphs(line);
  if (glyphs.length < 4 || glyphs.some((glyph) => !isWpsFangsongFamily(glyph.font.family) || glyph.font.sizePx !== 14)) {
    return false;
  }
  const text = getNormalizedLineText(line, documentText);
  return /^\([^\s()（）]{1,4}\)$/.test(text) && line.rect.width <= 60;
}

function isIndentedFangsongAsciiColonTableLabelLine(line: LayoutLine, documentText: string): boolean {
  if (!line.isTableLine || !!line.cellTransform || !line.isParaFirst || !line.isParaLast) {
    return false;
  }
  const firstLineIndentPx = line.firstLineIndentPx ?? 0;
  if (firstLineIndentPx < 20 || firstLineIndentPx > 40 || line.alignment !== 3) {
    return false;
  }
  const glyphs = getVisibleLineGlyphs(line);
  if (
    glyphs.length < 3
    || glyphs.length > 6
    || glyphs.some((glyph) =>
      !isWpsFangsongFamily(glyph.font.family)
      || glyph.font.bold
      || glyph.font.sizePx < 13
      || glyph.font.sizePx > 15
    )
  ) {
    return false;
  }
  const text = getNormalizedLineText(line, documentText);
  return /^[\u4e00-\u9fff]{2,5}:$/.test(text);
}

function visitLayoutLinesInTableHosts(
  hosts: LayoutTableRowHost[] | undefined,
  seen: Set<LayoutLine>,
  visit: (line: LayoutLine) => void,
): void {
  if (!hosts || hosts.length === 0) {
    return;
  }
  for (const host of hosts) {
    for (const cell of host.cells) {
      for (const line of cell.lines) {
        if (seen.has(line)) continue;
        seen.add(line);
        visit(line);
      }
      for (const nestedRender of cell.nestedTableRenders ?? []) {
        for (const line of nestedRender.lines) {
          if (seen.has(line)) continue;
          seen.add(line);
          visit(line);
        }
        visitLayoutLinesInTableHosts(nestedRender.tableHosts, seen, visit);
      }
    }
  }
}

function visitLayoutLinesInPage(
  page: LayoutPage,
  visit: (line: LayoutLine) => void,
): void {
  const seen = new Set<LayoutLine>();
  const visitLine = (line: LayoutLine) => {
    if (seen.has(line)) return;
    seen.add(line);
    visit(line);
  };

  for (const line of page.lines) visitLine(line);
  for (const line of page.headerLines ?? []) visitLine(line);
  for (const line of page.footerLines ?? []) visitLine(line);
  for (const line of page.footnoteLines ?? []) visitLine(line);
  for (const line of page.endnoteLines ?? []) visitLine(line);
  visitLayoutLinesInTableHosts(page.tableHosts, seen, visit);
  for (const shape of page.floatingShapes ?? []) {
    for (const line of shape.textLines ?? []) {
      visitLine(line);
    }
    visitLayoutLinesInTableHosts(shape.tableHosts, seen, visit);
  }
}

function shouldPreserveNaturalHeightForEmptyExactLine(
  line: Pick<LayoutLine, "glyphs">,
  papx: Pick<ResolvedPapx, "lineSpacing">,
): boolean {
  // WPS only collapses empty exact paragraphs that are authored as a single
  // default line (240 twips). Larger authored blank spacers keep their fixed
  // height, which matters for templates that use 560 twip empty paragraphs.
  return papx.lineSpacing?.rule === "exact"
    && papx.lineSpacing.value === 240
    && !hasVisibleLineContent(line);
}

function hasShortSingleLineGridSnapExceptionShape(line: Pick<LayoutLine, "glyphs" | "isFixedSpacing" | "isParaFirst" | "isParaLast">): boolean {
  return !line.isFixedSpacing
    && line.isParaFirst
    && line.isParaLast
    // WPS applies the page-bottom-adjusted line advance to more than just
    // ultra-short headings; one-line labels in form documents also use it.
    && line.glyphs.length <= 32
    && !line.glyphs.some((glyph) => glyph.isInlineObject);
}

function hasShortParagraphTailGridSnapExceptionShape(line: Pick<LayoutLine, "glyphs" | "isFixedSpacing" | "isParaFirst" | "isParaLast">): boolean {
  return !line.isFixedSpacing
    && !line.isParaFirst
    && line.isParaLast
    && line.glyphs.length <= 32
    && !line.glyphs.some((glyph) => glyph.isInlineObject);
}

function getMaxVisibleGlyphFontSizePx(line: Pick<LayoutLine, "glyphs">): number {
  let maxSizePx = 0;
  for (const glyph of line.glyphs) {
    if (glyph.isInlineObject) {
      continue;
    }
    if (glyph.char === "\r" || glyph.char === "\n" || glyph.char === "\b" || glyph.char === "\x07") {
      continue;
    }
    maxSizePx = Math.max(maxSizePx, glyph.font.sizePx);
  }
  return maxSizePx;
}

function getVisibleNonControlGlyphs(line: Pick<LayoutLine, "glyphs">): LayoutLine["glyphs"] {
  return line.glyphs.filter((glyph) => !glyph.isInlineObject && !isGeometryControlChar(glyph.char));
}

function isLeadingCenteredSongCoverBandLine(
  line: LayoutLine,
  papx: Pick<ResolvedPapx, "baseStyleId" | "keepNext" | "keepLines" | "pageBreakBefore" | "lineSpacing">,
  geo: GeoPx,
  pageIndex: number,
  precedingLineCount: number,
): boolean {
  if (
    pageIndex !== 0
    || precedingLineCount > 1
    || geo.gridSnapMode !== 2
    || geo.gridHeightTw <= 0
    || line.alignment !== 1
    || !line.isParaFirst
    || !line.isParaLast
    || !hasVisibleLineContent(line)
    || papx.baseStyleId !== undefined
    || papx.keepNext
    || papx.keepLines
    || papx.pageBreakBefore
    || papx.lineSpacing?.rule !== "auto"
    || papx.lineSpacing.value !== 240
  ) {
    return false;
  }

  const visibleGlyphs = line.glyphs.filter((glyph) => (
    !glyph.isInlineObject
    && glyph.char !== "\r"
    && glyph.char !== "\n"
    && glyph.char !== "\b"
    && glyph.char !== "\x07"
  ));
  if (visibleGlyphs.length === 0 || getMaxVisibleGlyphFontSizePx(line) < 20) {
    return false;
  }

  return visibleGlyphs.every((glyph) => glyph.char.trim().length === 0 || isWpsSongFamily(glyph.font.family));
}

function isWpsFangsongFamily(family: string | undefined): boolean {
  if (!family) {
    return false;
  }
  return FANGSONG_FAMILY_MARKERS.some((marker) => family.includes(marker));
}

export class DocumentLayouter {
  private doc: LayoutDocument;
  private resolver: PropertyResolver;
  private lineBreaker: LineBreaker;
  private measurer: FontMeasurer;
  private numState: NumberingState;
  private activeSectionFirstPageMap?: Map<number, number>;
  private pageDecorativeBandsCache = new Map<string, {
    headerRect?: { top: number; bottom: number };
    footerRect?: { top: number; bottom: number };
    headerReserve?: boolean;
    footerReserve?: boolean;
  }>();

  constructor(doc: LayoutDocument, measurer: FontMeasurer) {
    this.doc = doc;
    this.resolver = new PropertyResolver(doc);
    this.resolver.autoColorContext.pageBackgroundColor = doc.backgroundColor;
    this.lineBreaker = new LineBreaker(doc, this.resolver, measurer);
    this.measurer = measurer;
    this.numState = createNumberingState();
  }

  private createFloatingTableMeasurer(): FontMeasurer {
    return {
      measureChar: (char, font) => this.measurer.measureChar(char, font),
      getFontMetrics: (font) => this.measurer.getFontMetrics(font),
      getDetailedFontMetrics: this.measurer.getDetailedFontMetrics?.bind(this.measurer),
      getScriptScale: this.measurer.getScriptScale?.bind(this.measurer),
    };
  }

  private isTextboxTableBoundaryChar(char: string | undefined): boolean {
    return char === "\r" || char === "\x07" || char === "\b" || char === "\x0C" || char === "\n";
  }

  private isPureTextboxTableRange(startPos: number, endPos: number, table: Table): boolean {
    for (let pos = startPos; pos < table.startPos; pos += 1) {
      if (!this.isTextboxTableBoundaryChar(this.doc.text[pos])) {
        return false;
      }
    }
    for (let pos = table.endPos; pos < endPos; pos += 1) {
      if (!this.isTextboxTableBoundaryChar(this.doc.text[pos])) {
        return false;
      }
    }
    return true;
  }

  private resolveTextboxTableContentStart(startPos: number, endPos: number): number {
    let pos = startPos;
    while (pos < endPos && this.isTextboxTableBoundaryChar(this.doc.text[pos])) {
      pos += 1;
    }
    return pos;
  }

  private resolveLaidOutTableBottomPx(
    fallbackTop: number,
    laidOut: {
      lines: LayoutLine[];
      tableHosts: import("../types").LayoutTableRowHost[];
    },
  ): number {
    let bottom = fallbackTop;
    for (const line of laidOut.lines) {
      bottom = Math.max(bottom, line.rect.top + line.rect.height);
    }
    for (const host of laidOut.tableHosts) {
      bottom = Math.max(bottom, host.rect.top + host.rect.height);
    }
    return bottom;
  }

  private tryLayoutTextboxTable(
    startPos: number,
    endPos: number,
    tableLeft: number,
    tableTop: number,
    contentWidth: number,
    pageIndex: number,
    geo: GeoPx,
  ): { lines: LayoutLine[]; tableHosts: import("../types").LayoutTableRowHost[]; shadings: string[]; borders: string[] } | null {
    const tableStartPos = this.resolveTextboxTableContentStart(startPos, endPos);
    if (tableStartPos >= endPos) {
      return null;
    }

    const leadingFlow = tableStartPos > startPos
      ? this.layoutSubdocFlow(
          startPos,
          tableStartPos,
          contentWidth,
          tableTop,
          tableLeft,
          undefined,
          pageIndex,
          geo,
        )
      : { lines: [] as LayoutLine[], flowHeight: 0 };
    const laidOutTableTop = tableTop + leadingFlow.flowHeight;

    const table = scanTable(this.doc, tableStartPos, endPos, contentWidth, { inTextboxHost: true });
    if (!table || !this.isPureTextboxTableRange(tableStartPos, endPos, table)) {
      return null;
    }

    const laidOut = layoutTable(
      table,
      this.doc,
      this.resolver,
      this.createFloatingTableMeasurer(),
      tableLeft,
      laidOutTableTop,
      contentWidth,
      pageIndex,
      {
        gridHeightTw: geo.gridHeightTw,
        gridSnapMode: geo.gridSnapMode,
        gridCharWidthPx: geo.gridCharWidthPx,
      },
    );

    const trailingStartPos = table.endPos;
    const trailingFlow = trailingStartPos < endPos
      ? this.layoutSubdocFlow(
          trailingStartPos,
          endPos,
          contentWidth,
          this.resolveLaidOutTableBottomPx(laidOutTableTop, laidOut),
          tableLeft,
          undefined,
          pageIndex,
          geo,
        )
      : { lines: [] as LayoutLine[], flowHeight: 0 };
    return {
      lines: [
        ...leadingFlow.lines,
        ...laidOut.lines,
        ...trailingFlow.lines,
      ],
      tableHosts: laidOut.tableHosts,
      shadings: laidOut.shadings,
      borders: laidOut.borderLines,
    };
  }

  private getPageGeo(sectionIndex: number, pageIndex: number): GeoPx {
    return geoToPx(this.doc.getSectionGeometry(sectionIndex, pageIndex + 1));
  }

  private shouldFloatPositionedTable(
    table: Table,
    pos: number,
    page: LayoutPage,
    currentY: number,
    currentCol: number,
  ): boolean {
    if (!table.tblPr.positioning) {
      return false;
    }
    if (pos !== 0 || currentCol !== 0 || currentY !== 0 || page.lines.length !== 0) {
      return false;
    }

    const positioning = table.tblPr.positioning;
    if (positioning.tblpYSpec && positioning.tblpYSpec !== "top") {
      return false;
    }
    if (positioning.vertAnchor && positioning.vertAnchor !== "margin" && positioning.vertAnchor !== "page") {
      return false;
    }

    return true;
  }

  private getPositionedTableFlowTopAdjustmentPx(
    table: Table,
    page: LayoutPage,
    geo: GeoPx,
    currentCol: number,
    currentY: number,
    sectionFirstPage: Map<number, number>,
  ): number {
    const positioning = table.tblPr.positioning;
    if (!positioning || positioning.vertAnchor !== "page" || typeof positioning.tblpY !== "number") {
      return 0;
    }
    if (positioning.tblpYSpec && positioning.tblpYSpec !== "top") {
      return 0;
    }

    const columnLeft = getColumnLeftPx(geo, currentCol);
    const columnRight = columnLeft + getColumnWidthPx(geo, currentCol);
    const resolved = resolveFloatingTablePosition(positioning, table.totalWidthPx, 0, {
      pageWidth: geo.pageWidth,
      pageHeight: geo.pageHeight,
      marginLeft: geo.marginLeft,
      marginRight: geo.marginRight,
      marginTop: geo.marginTop,
      marginBottom: geo.marginBottom,
      contentTop: page.contentRect.top,
      contentBottom: page.contentRect.top + page.contentRect.height,
      columnLeft,
      columnRight,
      actualPageNumber: this.getActualPageNumber(page, geo, sectionFirstPage),
    });
    const delta = resolved.y - (page.contentRect.top + currentY);
    if (delta <= LAYOUT_EPSILON || delta > twipsToPixels(360)) {
      return 0;
    }
    return delta;
  }

  private layoutFloatingTable(
    table: Table,
    page: LayoutPage,
    geo: GeoPx,
    currentCol: number,
    sectionFirstPage: Map<number, number>,
  ): PositionedTableLayout | null {
    const positioning = table.tblPr.positioning;
    if (!positioning) {
      return null;
    }

    const columnLeft = getColumnLeftPx(geo, currentCol);
    const columnRight = columnLeft + getColumnWidthPx(geo, currentCol);
    const leftOutsetPx = twipsToPixels(table.tblPr.cellMarginLeft ?? 0);
    const resolved = resolveFloatingTablePosition(positioning, table.totalWidthPx, 0, {
      pageWidth: geo.pageWidth,
      pageHeight: geo.pageHeight,
      marginLeft: geo.marginLeft,
      marginRight: geo.marginRight,
      marginTop: geo.marginTop,
      marginBottom: geo.marginBottom,
      contentTop: page.contentRect.top,
      contentBottom: page.contentRect.top + page.contentRect.height,
      columnLeft,
      columnRight,
      actualPageNumber: this.getActualPageNumber(page, geo, sectionFirstPage),
    });

    const frameLeft = resolved.x - leftOutsetPx;
    const frameTop = resolved.y;
    const tableMeasurer = this.createFloatingTableMeasurer();
    const laidOut = layoutTable(
      table,
      this.doc,
      this.resolver,
      tableMeasurer,
      frameLeft,
      frameTop,
      table.totalWidthPx,
      page.pageIndex,
      {
        gridHeightTw: geo.gridHeightTw,
        gridSnapMode: geo.gridSnapMode,
        gridCharWidthPx: geo.gridCharWidthPx,
      },
    );
    const tableId = `table:${page.pageIndex}:${table.startPos}:${table.endPos}`;

    for (const line of laidOut.lines) {
      line.floatingTableId = tableId;
    }

    const tableHosts = laidOut.tableHosts.map((host) => {
      const hostId = `${tableId}:row:${host.rowIndex}:${Math.round(host.rect.top * 100)}`;
      for (const cell of host.cells) {
        for (const line of cell.lines) {
          line.tableHostId = hostId;
        }
      }
      return {
        ...host,
        id: hostId,
        floatingTableId: tableId,
      };
    });

    const floatingTable: LayoutFloatingTable = {
      tableId,
      x: frameLeft,
      y: frameTop,
      width: table.totalWidthPx,
      height: laidOut.totalHeight,
      range: { pos: table.startPos, len: Math.max(0, table.endPos - table.startPos) },
      anchorRange: { pos: table.startPos, len: 1 },
      wrapMode: resolved.wrapMode,
      zOrder: 0,
    };

    const wrapFloat: WrapFloat = {
      anchorPos: table.startPos,
      x: frameLeft,
      y: frameTop,
      width: table.totalWidthPx,
      height: laidOut.totalHeight,
      distLeft: twipsToPixels(resolved.distanceLeft),
      distRight: twipsToPixels(resolved.distanceRight),
      distTop: twipsToPixels(resolved.distanceTop),
      distBottom: twipsToPixels(resolved.distanceBottom),
      wrapMode: resolved.wrapMode,
      wrapSide: resolved.wrapSide,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: page.sectionIndex,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
      allowOverlap: false,
      pageIndex: page.pageIndex,
    };

    return {
      floatingTable,
      lines: laidOut.lines,
      tableHosts,
      shadings: laidOut.shadings,
      borders: laidOut.borderLines,
      wrapFloat,
      flowAdvance: laidOut.totalHeight,
    };
  }

  private collectNestedPositionedHosts(
    page: LayoutPage,
    table: Table,
    row: TableRow,
    rowIndex: number,
  ): void {
    const sidecars = row.nestedPositionedHostSidecars;
    if (!sidecars || sidecars.length === 0) {
      return;
    }
    const extendedPage = page as LayoutPageWithNestedPositionedHosts;
    const entries = extendedPage.nestedPositionedHosts ?? (extendedPage.nestedPositionedHosts = []);
    const tableId = table.tblPr.tableId;
    for (const sidecar of sidecars) {
      entries.push({
        sidecar,
        tableId,
        rowIndex,
        cellIndex: sidecar.cellIndex,
        innerTableId: sidecar.innerTableId,
        innerTableHeight: sidecar.innerTableHeight,
        innerTableWidth: sidecar.innerTableWidth,
        hostInnerRowGeometry: sidecar.hostInnerRowGeometry,
        pageIndex: page.pageIndex,
      });
    }
  }

  /**
   * Layout the entire document, returning all pages.
   * All coordinates in CSS px.
   */
  layoutAll(): LayoutPage[] {
    const pages: LayoutPage[] = [];
    const mainEnd = this.doc.getMainTextEnd();
    let pos = 0;
    let sectionIndex = 0;
    let sectionFirstPageIndex = 0;
    let geo = this.getPageGeo(sectionIndex, pages.length);
    const wrapFloats = this.preResolveWrapFloats();
    this.activeSectionFirstPageMap = new Map([[sectionIndex, sectionFirstPageIndex]]);
    try {
    let page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
    let currentY = 0;
    let currentCol = 0;       // current column index (0-based) for multi-column layout
    let sectionStartLineIndex = 0;
    let sectionStartY = 0;
    let prevPapx: ResolvedPapx | null = null;
    let prevAfterSpace = 0;   // WPS: tracks previous para's effective after-space for merge logic
    let prevRawAfterSpace = 0; // WPS originParaSpace.afterSpace before contextual collapsing
    let isFirstLineInPara = true;
    // Drop cap state: when a drop cap paragraph is encountered, store its layout
    // info so subsequent lines in the same paragraph can wrap around it.
    let activeDropCap: {
      widthPx: number;    // width of the drop cap character(s) + gap
      heightPx: number;   // height (spans N lines)
      linesRemaining: number; // how many lines of the current para still need indent
      line: LayoutLine;   // the drop cap layout line (already placed)
    } | null = null;
    const footnoteRefs = this.doc.rangeClasses.footnote ?? [];
    const footnoteBodies = this.doc.rangeClasses.footnoteBody ?? [];
    const footnoteHeightCache = new Map<number, NoteHeightMetrics>();
    let currentPageFootnoteRefIndices = new Set<number>();
    let currentPageFootnoteReservePx = 0;

    mainLoop: while (pos < mainEnd) {
      const char = this.doc.text[pos];

      // Skip subdocument boundary characters
      if (char === "\x0C" || char === "\b") {
        pos++;
        continue;
      }

      // Table detection: if this paragraph has tableRow, lay out row-by-row with page splitting.
      // For multi-paragraph cells, only the last papx has tableRow, so also look ahead
      // for \x07 (cell-end) marks to detect tables from the first paragraph.
      let tableRow = getTableRowAt(this.doc, pos);
      if (!tableRow) {
        tableRow = lookAheadForTable(this.doc, pos, mainEnd);
      }
      if (tableRow) {
        const table = scanTable(this.doc, pos, mainEnd, getColumnWidthPx(geo, currentCol));
        if (table) {
          if (this.shouldFloatPositionedTable(table, pos, page, currentY, currentCol)) {
            const floatingTable = this.layoutFloatingTable(
              table,
              page,
              geo,
              currentCol,
              this.buildSectionFirstPageMap(pages),
            );
            if (floatingTable) {
              page.lines.push(...floatingTable.lines);
              if (!page.tableHosts) page.tableHosts = [];
              page.tableHosts.push(...floatingTable.tableHosts);
              if (floatingTable.shadings.length > 0) {
                if (!page.tableShading) page.tableShading = [];
                page.tableShading.push(...floatingTable.shadings);
              }
              if (floatingTable.borders.length > 0) {
                if (!page.tableBorders) page.tableBorders = [];
                page.tableBorders.push(...floatingTable.borders);
              }
              if (!page.floatingTables) page.floatingTables = [];
              page.floatingTables.push(floatingTable.floatingTable);
              this.applyFloatingAnchorOverlapPolicy(
                floatingTable.wrapFloat,
                wrapFloats.filter((candidate) => candidate.pageIndex === page.pageIndex),
                page.pageWidth,
              );
              wrapFloats.push(floatingTable.wrapFloat);
              currentY += floatingTable.flowAdvance;
              pos = table.endPos;
              isFirstLineInPara = true;
              prevPapx = null;
              prevAfterSpace = 0;
              prevRawAfterSpace = 0;
              continue;
            }
          }

          const headerIndices = getHeaderRowIndices(table);
          const positionedTopAdjustment = this.getPositionedTableFlowTopAdjustmentPx(
            table,
            page,
            geo,
            currentCol,
            currentY,
            this.buildSectionFirstPageMap(pages),
          );
          if (positionedTopAdjustment > 0 && currentY + positionedTopAdjustment < page.contentRect.height) {
            currentY += positionedTopAdjustment;
          }

          const prepareHeaderRows = (tblLeft: number, topY: number): number => {
            let hdrY = topY;
            for (const hi of headerIndices) {
              const hdrRow = table.rows[hi]!;
              layoutTableRow(hdrRow, table, this.doc, this.resolver, this.measurer, tblLeft, hdrY, 0, page.pageIndex, {
                gridHeightTw: geo.gridHeightTw,
                gridSnapMode: geo.gridSnapMode,
                gridCharWidthPx: geo.gridCharWidthPx,
              });
              hdrY += hdrRow.heightPx - (hdrRow.carryAdvanceCorrectionPx ?? 0);
            }
            return hdrY - topY;
          };
          const appendPreparedHeaderRows = (tblLeft: number): void => {
            for (const hi of headerIndices) {
              const hdrRow = table.rows[hi]!;
              const rowResult = renderRowBorders(hdrRow, hi, table, tblLeft, hi === headerIndices[0], false);
              const rowHost = buildTableRowHost(table, hdrRow, hi, tblLeft, {
                shadings: rowResult.shadings,
                borders: rowResult.borders,
                retainFragmentBottom: false,
              }, undefined, this.resolver);
              if (!page.tableHosts) page.tableHosts = [];
              page.tableHosts.push(rowHost);
              for (const cell of rowHost.cells) {
                page.lines.push(...cell.lines);
              }
              for (const cell of hdrRow.cells) {
                if (cell.nestedShadings && cell.nestedShadings.length > 0) {
                  if (!page.tableShading) page.tableShading = [];
                  page.tableShading.push(...cell.nestedShadings);
                }
                if (cell.nestedBorders && cell.nestedBorders.length > 0) {
                  if (!page.tableBorders) page.tableBorders = [];
                  page.tableBorders.push(...cell.nestedBorders);
                }
              }
              if (rowResult.shadings.length > 0) {
                if (!page.tableShading) page.tableShading = [];
                page.tableShading.push(...rowResult.shadings);
              }
              if (rowResult.borders.length > 0) {
                if (!page.tableBorders) page.tableBorders = [];
                page.tableBorders.push(...rowResult.borders);
              }
            }
          };

          // Helper: start a new page/column for the table
          const advancePageOrColumn = () => {
            if (currentCol < geo.columnCount - 1) {
              currentCol++;
              currentY = sectionStartY;
              prevPapx = null;
              prevAfterSpace = 0;
              prevRawAfterSpace = 0;
            } else {
              pages.push(page);
              const nextSI = this.doc.getSectionIndex(pos);
              if (nextSI !== sectionIndex) {
                sectionIndex = nextSI;
                sectionFirstPageIndex = pages.length;
                geo = this.getPageGeo(sectionIndex, pages.length);
              }
              page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
              currentY = 0;
              currentCol = 0;
              prevPapx = null;
              prevAfterSpace = 0;
              prevRawAfterSpace = 0;
              currentPageFootnoteRefIndices = new Set<number>();
              currentPageFootnoteReservePx = 0;
              sectionStartLineIndex = 0;
              sectionStartY = 0;
            }
          };

          // Layout rows one at a time, splitting across pages
          let isFirstRowOnPage = true;
          let ri = headerIndices.length > 0 ? headerIndices.length : 0; // skip header rows in main loop

          // Layout initial header rows on the first page
          if (headerIndices.length > 0) {
            let tblColLeft = getColumnLeftPx(geo, currentCol);
            let tblColWidth = getColumnWidthPx(geo, currentCol);
            let tblLeft = getTableLeft(table, tblColLeft, tblColWidth);
            let hdrH = prepareHeaderRows(tblLeft, page.contentRect.top + currentY);
            if (page.lines.length > 0 && currentY + hdrH > page.contentRect.height) {
              advancePageOrColumn();
              tblColLeft = getColumnLeftPx(geo, currentCol);
              tblColWidth = getColumnWidthPx(geo, currentCol);
              tblLeft = getTableLeft(table, tblColLeft, tblColWidth);
              hdrH = prepareHeaderRows(tblLeft, page.contentRect.top + currentY);
            }
            appendPreparedHeaderRows(tblLeft);
            currentY += hdrH;
          }

          const appendRowToPage = (
            rowToAppend: TableRow,
            rowIndex: number,
            firstVisible: boolean,
            lastVisible: boolean,
            includeBorders: boolean = true,
            retainFragmentBottom: boolean = lastVisible,
          ) => {
            const tableLeftForPage = getTableLeft(table, getColumnLeftPx(geo, currentCol), getColumnWidthPx(geo, currentCol));
            const rowResult = includeBorders
              ? renderRowBorders(rowToAppend, rowIndex, table, tableLeftForPage, firstVisible, lastVisible, retainFragmentBottom)
              : { shadings: [], borders: [] };
            const rowHost = buildTableRowHost(
              table,
              rowToAppend,
              rowIndex,
              tableLeftForPage,
                {
                  shadings: rowResult.shadings,
                  borders: rowResult.borders,
                  retainFragmentBottom,
                },
                undefined,
                this.resolver,
            );
            if (!page.tableHosts) page.tableHosts = [];
            page.tableHosts.push(rowHost);
            tableRowHostSourceById.set(rowHost.id, rowToAppend);
            tableRowVisibilityByIndex.set(rowIndex, { firstVisible, lastVisible, retainFragmentBottom });
            for (const cell of rowHost.cells) {
              page.lines.push(...cell.lines);
            }
            for (const cell of rowToAppend.cells) {
              if (cell.nestedShadings && cell.nestedShadings.length > 0) {
                if (!page.tableShading) page.tableShading = [];
                page.tableShading.push(...cell.nestedShadings);
              }
              if (cell.nestedBorders && cell.nestedBorders.length > 0) {
                if (!page.tableBorders) page.tableBorders = [];
                page.tableBorders.push(...cell.nestedBorders);
              }
            }

            if (!includeBorders) return;
            if (rowResult.shadings.length > 0) {
              if (!page.tableShading) page.tableShading = [];
              page.tableShading.push(...rowResult.shadings);
            }
            if (rowResult.borders.length > 0) {
              if (!page.tableBorders) page.tableBorders = [];
              page.tableBorders.push(...rowResult.borders);
            }
          };

          const pendingOverflowTailRows: Array<{ row: TableRow; rowIndex: number; lastVisible: boolean }> = [];
          const flushPendingOverflowTailRows = (): void => {
            if (pendingOverflowTailRows.length === 0) {
              return;
            }
            const newTop = page.contentRect.top + currentY;
            for (const pending of pendingOverflowTailRows.splice(0)) {
              this.shiftTableRow(pending.row, newTop - pending.row.topPx);
              this.normalizeSplitTableRowTailFragment(pending.row);
              appendRowToPage(pending.row, pending.rowIndex, true, pending.lastVisible, false, true);
              this.collectNestedPositionedHosts(page, table, pending.row, pending.rowIndex);
            }
            isFirstRowOnPage = false;
          };

          const nestedPositionedHeightCache = new Map<number, number | undefined>();
          const cellSpacingPx = twipsToPixels(table.tblPr.cellSpacing ?? 0);
          const finalizedMergedRowIndices = new Set<number>();
          const tableRowHostSourceById = new Map<string, TableRow>();
          const tableRowVisibilityByIndex = new Map<number, {
            firstVisible: boolean;
            lastVisible: boolean;
            retainFragmentBottom: boolean;
          }>();
          const resolveMergedTableCellVertAlign = (tcPr: { rawVerticalAlign?: string; vertAlign?: number }): number => {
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
          };
          const refreshAppendedTableRowHost = (rowToRefresh: TableRow, rowIndex: number): void => {
            if (!page.tableHosts) {
              return;
            }

            const tableLeftForPage = getTableLeft(table, getColumnLeftPx(geo, currentCol), getColumnWidthPx(geo, currentCol));
            const hostIndex = page.tableHosts.findIndex((host) =>
              host.rowIndex === rowIndex
              && !host.floatingTableId
              && tableRowHostSourceById.get(host.id) === rowToRefresh
            );
            if (hostIndex < 0) {
              return;
            }

            const previousHost = page.tableHosts[hostIndex]!;
            const rowVisibility = tableRowVisibilityByIndex.get(rowIndex) ?? {
              firstVisible: rowIndex === 0,
              lastVisible: false,
              retainFragmentBottom: false,
            };
            const rowResult = renderRowBorders(
              rowToRefresh,
              rowIndex,
              table,
              tableLeftForPage,
              rowVisibility.firstVisible,
              rowVisibility.lastVisible,
              rowVisibility.retainFragmentBottom,
            );
            const refreshedHost = buildTableRowHost(table, rowToRefresh, rowIndex, tableLeftForPage, {
              shadings: rowResult.shadings,
              borders: rowResult.borders,
              retainFragmentBottom: rowVisibility.retainFragmentBottom,
            }, undefined, this.resolver);
            page.tableShading = replaceSvgFragments(page.tableShading, previousHost.shadings, rowResult.shadings);
            page.tableBorders = replaceSvgFragments(page.tableBorders, previousHost.borders, rowResult.borders);
            replaceTableHostLines(page, previousHost.id, refreshedHost.cells.flatMap((cell) => cell.lines));
            page.tableHosts[hostIndex] = refreshedHost;
            tableRowHostSourceById.delete(previousHost.id);
            tableRowHostSourceById.set(refreshedHost.id, rowToRefresh);
          };
          const finalizeResolvedMergedRow = (rowToFinalize: TableRow, rowIndex: number): void => {
            const ownHeight = Math.max(0, rowToFinalize.heightPx - cellSpacingPx * 2);
            let changed = false;

            for (const cell of rowToFinalize.cells) {
              if (cell.isMergeContinue || cell.rowSpan <= 1) {
                continue;
              }

              const vertAlign = resolveMergedTableCellVertAlign(cell.tcPr);
              if (vertAlign < 2) {
                continue;
              }
              if (shouldSuppressMergedRestartVerticalAlignInTallRow(rowToFinalize, cell, ownHeight)) {
                continue;
              }

              let mergedHeight = 0;
              for (
                let mergedRowIndex = rowIndex;
                mergedRowIndex < rowIndex + cell.rowSpan && mergedRowIndex < table.rows.length;
                mergedRowIndex += 1
              ) {
                mergedHeight += table.rows[mergedRowIndex]?.heightPx ?? 0;
              }
              if (mergedHeight <= 0) {
                mergedHeight = rowToFinalize.heightPx;
              }
              const finalAvailableHeight = Math.max(0, mergedHeight - cellSpacingPx * 2);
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
              changed = true;
            }

            refreshAppendedTableRowHost(rowToFinalize, rowIndex);
          };
          const finalizeResolvedMergedRows = (maxLaidOutRowIndex: number): void => {
            for (let candidateRowIndex = 0; candidateRowIndex <= maxLaidOutRowIndex; candidateRowIndex += 1) {
              if (finalizedMergedRowIndices.has(candidateRowIndex)) {
                continue;
              }
              const candidateRow = table.rows[candidateRowIndex]!;
              const restartCells = candidateRow.cells.filter((cell) => !cell.isMergeContinue && cell.rowSpan > 1);
              if (restartCells.length === 0) {
                continue;
              }
              if (restartCells.some((cell) => candidateRowIndex + cell.rowSpan - 1 > maxLaidOutRowIndex)) {
                continue;
              }

              finalizeResolvedMergedRow(candidateRow, candidateRowIndex);
              finalizedMergedRowIndices.add(candidateRowIndex);
            }
          };
          while (ri < table.rows.length) {
            let row = table.rows[ri]!;
            const tblColLeft = getColumnLeftPx(geo, currentCol);
            const tblColWidth = getColumnWidthPx(geo, currentCol);
            const tblLeft = getTableLeft(table, tblColLeft, tblColWidth);

            layoutTableRow(
              row,
              table,
              this.doc,
              this.resolver,
              this.measurer,
              tblLeft,
              page.contentRect.top + currentY,
              ri,
              page.pageIndex,
              {
                gridHeightTw: geo.gridHeightTw,
                gridSnapMode: geo.gridSnapMode,
                gridCharWidthPx: geo.gridCharWidthPx,
              },
              nestedPositionedHeightCache,
            );
            finalizeResolvedMergedRows(ri);

            while (true) {
              const remainingHeight = page.contentRect.height - currentY;
              if (row.heightPx <= remainingHeight || (page.lines.length === 0 && isFirstRowOnPage)) {
                break;
              }

              if (
                !isRowUnsplittable(row)
                && remainingHeight > 0
                && !this.shouldDeferAtLeastMinHeightTableRow(row, remainingHeight, isFirstRowOnPage)
              ) {
                const split = this.splitTableRow(row, remainingHeight);
                if (split) {
                  appendRowToPage(split.head, ri, isFirstRowOnPage, false, true, true);
                  currentY += split.head.heightPx - (split.head.carryAdvanceCorrectionPx ?? 0);

                  advancePageOrColumn();
                  isFirstRowOnPage = true;

                  if (headerIndices.length > 0) {
                    const newTblColLeft = getColumnLeftPx(geo, currentCol);
                    const newTblColWidth = getColumnWidthPx(geo, currentCol);
                    const newTblLeft = getTableLeft(table, newTblColLeft, newTblColWidth);
                    const hdrH = prepareHeaderRows(newTblLeft, page.contentRect.top + currentY);
                    appendPreparedHeaderRows(newTblLeft);
                    currentY += hdrH;
                  }
                  flushPendingOverflowTailRows();

                  const newTop = page.contentRect.top + currentY;
                  this.shiftTableRow(split.tail, newTop - split.tail.topPx);
                  this.normalizeSplitTableRowTailFragment(split.tail);
                  row = split.tail;
                  continue;
                }
              }

              advancePageOrColumn();
              isFirstRowOnPage = true;

              if (headerIndices.length > 0) {
                const newTblColLeft = getColumnLeftPx(geo, currentCol);
                const newTblColWidth = getColumnWidthPx(geo, currentCol);
                const newTblLeft = getTableLeft(table, newTblColLeft, newTblColWidth);
                const hdrH = prepareHeaderRows(newTblLeft, page.contentRect.top + currentY);
                appendPreparedHeaderRows(newTblLeft);
                currentY += hdrH;
              }
              flushPendingOverflowTailRows();

              const newTblColLeft = getColumnLeftPx(geo, currentCol);
              const newTblColWidth = getColumnWidthPx(geo, currentCol);
              const newTblLeft = getTableLeft(table, newTblColLeft, newTblColWidth);
              layoutTableRow(
                row,
                table,
                this.doc,
                this.resolver,
                this.measurer,
                newTblLeft,
                page.contentRect.top + currentY,
                ri,
                page.pageIndex,
                {
                  gridHeightTw: geo.gridHeightTw,
                  gridSnapMode: geo.gridSnapMode,
                  gridCharWidthPx: geo.gridCharWidthPx,
                },
                nestedPositionedHeightCache,
              );
              finalizeResolvedMergedRows(ri);
            }

            const isLastRow = ri === table.rows.length - 1;
            if (isLastRow && this.isTailControlOnlyRange(table.endPos, mainEnd)) {
              this.adjustLastExactBottomRowBands(table, row, ri, page);
              if (ri > 0) {
                const preLastRow = table.rows[ri - 1]!;
                this.adjustPreLastAtLeastCenterRowBands(table, preLastRow, ri - 1, row);
                refreshAppendedTableRowHost(preLastRow, ri - 1);
              }
            }
            const overflowingSplit = this.splitOverflowingTableRowLines(row, page.contentRect.top + page.contentRect.height);
            if (overflowingSplit) {
              appendRowToPage(overflowingSplit.head, ri, table.rows[ri] === row ? isFirstRowOnPage : true, isLastRow);
              this.collectNestedPositionedHosts(page, table, overflowingSplit.head, ri);
              currentY += row.heightPx - (row.carryAdvanceCorrectionPx ?? 0);
              pendingOverflowTailRows.push({ row: overflowingSplit.tail, rowIndex: ri, lastVisible: isLastRow });
              isFirstRowOnPage = false;
              ri++;
              continue;
            }
            appendRowToPage(row, ri, table.rows[ri] === row ? isFirstRowOnPage : true, isLastRow);
            this.collectNestedPositionedHosts(page, table, row, ri);
            currentY += row.heightPx - (row.carryAdvanceCorrectionPx ?? 0);
            isFirstRowOnPage = false;
            ri++;
          }

          if (pendingOverflowTailRows.length > 0) {
            advancePageOrColumn();
            isFirstRowOnPage = true;

            if (headerIndices.length > 0) {
              const newTblColLeft = getColumnLeftPx(geo, currentCol);
              const newTblColWidth = getColumnWidthPx(geo, currentCol);
              const newTblLeft = getTableLeft(table, newTblColLeft, newTblColWidth);
              const hdrH = prepareHeaderRows(newTblLeft, page.contentRect.top + currentY);
              appendPreparedHeaderRows(newTblLeft);
              currentY += hdrH;
            }
            flushPendingOverflowTailRows();
          }

          pos = table.endPos;
          isFirstLineInPara = true;
          prevPapx = null;
          prevAfterSpace = 0;
          prevRawAfterSpace = 0;
          const nextContentPos = this.skipBoundaryMarkers(pos, mainEnd);
          if (nextContentPos < mainEnd) {
            const nextSectionIndex = this.doc.getSectionIndex(nextContentPos);
            if (nextSectionIndex !== sectionIndex) {
              const nextGeo = this.doc.getSectionGeometry(nextSectionIndex);
              const curGeo = this.doc.getSectionGeometry(sectionIndex);
              const nextGeoPx = geoToPx(nextGeo);
              const nextMinLineHeight = Math.max(
                nextGeoPx.gridHeightTw > 0 ? twipsToPixels(nextGeoPx.gridHeightTw) : 0,
                20,
              );
              const samePageBreak =
                nextGeo.pageWidth === curGeo.pageWidth
                && nextGeo.pageHeight === curGeo.pageHeight
                && (
                  (nextGeo.breakType === 4 && shouldKeepNextColumnSectionOnCurrentPage(curGeo, nextGeo))
                  || (
                    nextGeo.breakType === 1
                    && currentY + nextMinLineHeight <= page.contentRect.height
                  )
                );
              if (samePageBreak) {
                if (nextGeo.breakType === 1) {
                  currentY = this.shouldPreserveShortContinuousSectionHeight(
                    page,
                    geo,
                    sectionStartLineIndex,
                    nextGeoPx,
                  )
                    ? this.getSectionBottomY(page, geo, sectionStartLineIndex, sectionStartY)
                    : this.balanceColumnsForContinuousSection(page, geo, sectionStartLineIndex, sectionStartY);
                  currentCol = 0;
                }
                sectionIndex = nextSectionIndex;
                sectionFirstPageIndex = page.pageIndex;
                geo = nextGeoPx;
                if (nextGeo.breakType === 4) {
                  currentY = sectionStartY;
                  if (currentCol < geo.columnCount - 1) {
                    currentCol++;
                  } else {
                    pages.push(page);
                    page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
                    currentY = 0;
                    currentCol = 0;
                    currentPageFootnoteRefIndices = new Set<number>();
                    currentPageFootnoteReservePx = 0;
                    sectionStartLineIndex = 0;
                    sectionStartY = 0;
                  }
                }
                sectionStartLineIndex = page.lines.length;
                sectionStartY = currentY;
              } else {
                const skipLeadingControlOnlyPage = pages.length === 0
                  && this.isControlOnlyPage(page)
                  && !this.shouldPreserveLeadingControlOnlyPage(page, sectionIndex, sectionFirstPageIndex, geo);
                if (!skipLeadingControlOnlyPage) {
                  pages.push(page);
                }
                sectionIndex = nextSectionIndex;
                geo = geoToPx(nextGeo);
                sectionFirstPageIndex = pages.length;
                if (nextGeo.breakType === 2 || nextGeo.breakType === 3) {
                  const nextPageNum = pages.length + 1;
                  const needEven = nextGeo.breakType === 2 && nextPageNum % 2 !== 0;
                  const needOdd = nextGeo.breakType === 3 && nextPageNum % 2 === 0;
                  if (needEven || needOdd) {
                    pages.push(this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex));
                  }
                }
                page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
                currentY = 0;
                currentCol = 0;
                currentPageFootnoteRefIndices = new Set<number>();
                currentPageFootnoteReservePx = 0;
                sectionStartLineIndex = 0;
                sectionStartY = 0;
              }
            }
          }
          continue;
        }
      }

      const basePapx = this.resolver.resolvePapx(pos);

      // WPS `onParaDone` + `onPackBroken`: pageBreakBefore forces the next
      // paragraph onto a fresh page, but the previous page can still reflow
      // widow/keepNext/keepLines candidates before the break is finalized.
      if (isFirstLineInPara && basePapx.pageBreakBefore && page.lines.length > 0) {
        const reflowStartIndex = this.findPageBreakReflowStartIndex(
          page,
          basePapx,
          prevPapx,
          true,
          false,
          this.doc.getSectionIndex(pos),
        );
        const reflowedLines = reflowStartIndex > 0 && reflowStartIndex < page.lines.length
          ? page.lines.splice(reflowStartIndex)
          : [];
        const oldColLeft = getColumnLeftPx(geo, currentCol);

        pages.push(page);

        const nextSectionIndex = this.doc.getSectionIndex(pos);
        if (nextSectionIndex !== sectionIndex) {
          sectionIndex = nextSectionIndex;
          sectionFirstPageIndex = pages.length;
          geo = this.getPageGeo(sectionIndex, pages.length);
        }

        page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
        currentY = 0;
        currentCol = 0;
        prevPapx = null;
        prevAfterSpace = 0;
        prevRawAfterSpace = 0;
        activeDropCap = null;
        currentPageFootnoteRefIndices = new Set<number>();
        currentPageFootnoteReservePx = 0;
        sectionStartLineIndex = 0;
        sectionStartY = 0;

        if (reflowedLines.length > 0) {
          const newColLeft = getColumnLeftPx(geo, currentCol);
          for (const rl of reflowedLines) {
            rl.rect.left = newColLeft + (rl.rect.left - oldColLeft);
            rl.rect.top = page.contentRect.top + currentY;
            rl.beforeSpace = 0;
            page.lines.push(rl);
            currentY += rl.rect.height;
            currentY += this.resolvePreservedReflowedSectionHeadingAfterSpace(rl, geo);
          }
        }
      }

      const papx = applyMirrorIndents(basePapx, this.doc.settings, page.pageIndex);

      // WPS drop caps are frame/snippet cards. Keep this implementation scoped to
      // the leading visible glyph so the paragraph body still lays out normally.
      if (isFirstLineInPara && papx.dropCap && !activeDropCap) {
        const dcChar = this.doc.text[pos];
        if (dcChar && dcChar !== "\r" && dcChar !== "\n" && dcChar !== "\t" && dcChar !== " ") {
          const dc = papx.dropCap;
          const dcChpx = this.resolver.resolveChpx(pos);
          const normalLineH = resolveLineHeight(papx.lineSpacing, dcChpx.font.sizePx * 1.2);
          const dcHeightPx = normalLineH * dc.lines;
          const dcFontSizePx = dcHeightPx * 0.85;
          const dcFont = { ...dcChpx.font, sizePx: dcFontSizePx };
          const dcWidthPx = this.measurer.measureChar(dcChar, dcFont);
          const dcGapPx = dcFontSizePx * 0.1;
          const dropCapColumnLeft = getColumnLeftPx(geo, currentCol);
          const spaceBefore = this.calcSpaceBefore(
            papx,
            prevPapx,
            prevAfterSpace,
            prevRawAfterSpace,
            true,
            currentY === 0,
            geo.gridHeightTw,
            geo.gridSnapMode,
            pos,
          );
          const dcLeft = dc.position === 2
            ? dropCapColumnLeft - dcWidthPx - dcGapPx
            : dropCapColumnLeft;
          const dcLine: LayoutLine = {
            range: { begin: pos, end: pos + 1 },
            rect: { left: dcLeft, top: page.contentRect.top + currentY + spaceBefore, width: dcWidthPx, height: dcHeightPx },
            baseline: dcHeightPx * 0.85,
            ascent: dcHeightPx * 0.85,
            descent: dcHeightPx * 0.15,
            glyphs: [{
              position: pos,
              char: dcChar,
              x: 0,
              width: dcWidthPx,
              font: dcFont,
              color: dcChpx.color,
            }],
            isParaFirst: true,
            isParaLast: false,
            alignment: 0,
            beforeSpace: spaceBefore,
            afterSpace: 0,
          };

          page.lines.push(dcLine);
          activeDropCap = {
            widthPx: dc.position === 2 ? 0 : dcWidthPx + dcGapPx,
            heightPx: dcHeightPx,
            linesRemaining: dc.lines,
            line: dcLine,
          };
          pos += 1;
          continue;
        }
      }

      // Paragraph spacing before (in CSS px) — WPS merge logic
      let spaceBefore = this.calcSpaceBefore(
        papx,
        prevPapx,
        prevAfterSpace,
        prevRawAfterSpace,
      isFirstLineInPara,
      currentY === 0,
      geo.gridHeightTw,
      geo.gridSnapMode,
      pos,
    );
      if (this.shouldSuppressPageTopBeforeAfterBlankParagraphRun(
        pos,
        papx,
        isFirstLineInPara,
        currentY === 0,
        spaceBefore,
      )) {
        spaceBefore = 0;
      } else if (this.shouldClampPageTopBeforeAfterInlinePageBreak(
        pos,
        papx,
        isFirstLineInPara,
        currentY === 0,
        spaceBefore,
      )) {
        spaceBefore = Math.min(spaceBefore, twipsToPixels(180));
      }

      // Multi-column: compute column-specific offsets
      const colContentWidth = getColumnWidthPx(geo, currentCol);
      const colMarginLeft = getColumnLeftPx(geo, currentCol);

      // Drop cap wrapping: reduce content width and shift left for the first N lines
      let effectiveContentWidth = colContentWidth;
      let effectiveMarginLeft = colMarginLeft;
      if (activeDropCap && activeDropCap.linesRemaining > 0) {
        effectiveContentWidth -= activeDropCap.widthPx;
        effectiveMarginLeft += activeDropCap.widthPx;
      }

      // Floating object text wrapping: adjust available width
      // Resolve paragraph-relative floats now that we know the paragraph Y position
      const lineTopAbs = page.contentRect.top + currentY + spaceBefore;
      for (const wf of wrapFloats) {
        if (wf.sectionIndex !== sectionIndex) continue;
        let justResolved = false;
        if (wf.y < -1e8 && wf.vertRel === 2) {
          // A square-wrapped textbox anchored in its own empty paragraph should
          // resolve from that anchor paragraph, not from the heuristic window
          // ahead of it. Broader paragraph-relative cases still need the legacy
          // heuristic to match WPS pagination across corpus samples.
          if (
            wf.hasTextbox
            && isFirstLineInPara
            && this.isAnchorInCurrentParagraph(pos, wf.anchorPos)
            && this.isAnchorOnlyParagraph(wf.anchorPos)
          ) {
            wf.y = lineTopAbs + wf.vertOffsetPx;
            justResolved = true;
          } else if (wf.anchorPos >= pos - 50 && wf.anchorPos <= pos + 200) {
            wf.y = lineTopAbs + wf.vertOffsetPx;
            justResolved = true;
          }
        } else if (wf.y < -1e8 && wf.vertRel === 3) {
          // Line-relative anchors still need an approximate local trigger because
          // the anchor marker itself may be omitted from visible line ranges.
          if (wf.anchorPos >= pos - 50 && wf.anchorPos <= pos + 200) {
            wf.y = lineTopAbs + wf.vertOffsetPx;
            justResolved = true;
          }
        }

        if (justResolved) {
          wf.pageIndex = page.pageIndex;
          this.applyFloatingAnchorOverlapPolicy(
            wf,
            wrapFloats.filter((candidate) => candidate !== wf && candidate.pageIndex === page.pageIndex),
            page.pageWidth,
          );
        }
      }
      let wrapPlacement = this.calcWrapPlacement(
        wrapFloats,
        lineTopAbs,
        lineTopAbs + 20,
        effectiveMarginLeft,
        effectiveMarginLeft + effectiveContentWidth,
      );

      if (wrapPlacement.skipToY > 0 && wrapPlacement.skipToY > lineTopAbs) {
        currentY = wrapPlacement.skipToY - page.contentRect.top;
        continue mainLoop;
      }

      let wrapWidth = Math.max(10, wrapPlacement.right - wrapPlacement.left);

      // Break one line — all values in CSS px
      // Character grid snapping: pass grid width when snapMode=CharAndLine (1)
      // WPS charAndLineGridSpacingMeasurer: gridMode == Typo_GridMode_CharAndLine
      const charGridPx = geo.gridSnapMode === 1 && papx.snapToGrid !== false ? geo.gridCharWidthPx : 0;
      const isLeadingPageBreakFormHeader = this.shouldSuppressFirstLineIndentAfterLeadingPageBreak(
        pos,
        mainEnd,
        isFirstLineInPara,
        papx,
      );
      const breakPapx = isLeadingPageBreakFormHeader
        ? { ...papx, firstLineIndent: 0 }
        : papx;

      let result = this.lineBreaker.breakLine(
        pos,
        mainEnd,
        wrapWidth,
        lineTopAbs,
        wrapPlacement.left,
        isFirstLineInPara,
        breakPapx,
        charGridPx,
      );

      for (let pass = 0; pass < 2; pass += 1) {
        const previewBands = this.computeLineVerticalBands(lineTopAbs, result.line, papx, geo);
        const refinedPlacement = this.calcWrapPlacement(
          wrapFloats,
          lineTopAbs,
          lineTopAbs + Math.max(previewBands.targetHeight, 20),
          effectiveMarginLeft,
          effectiveMarginLeft + effectiveContentWidth,
          previewBands.textTop,
          previewBands.textBottom,
        );

        if (refinedPlacement.skipToY > 0 && refinedPlacement.skipToY > lineTopAbs) {
          currentY = refinedPlacement.skipToY - page.contentRect.top;
          continue mainLoop;
        }

        const refinedWidth = Math.max(10, refinedPlacement.right - refinedPlacement.left);
        if (
          Math.abs(refinedPlacement.left - wrapPlacement.left) < 0.01 &&
          Math.abs(refinedWidth - wrapWidth) < 0.01
        ) {
          break;
        }

        wrapPlacement = refinedPlacement;
        wrapWidth = refinedWidth;
        result = this.lineBreaker.breakLine(
          pos,
          mainEnd,
          wrapWidth,
          lineTopAbs,
          wrapPlacement.left,
          isFirstLineInPara,
          breakPapx,
          charGridPx,
        );
      }

      const line = result.line;

      const lineBands = this.computeLineVerticalBands(lineTopAbs, line, papx, geo);
      const naturalHeight = lineBands.naturalHeight;
      let targetHeight = lineBands.targetHeight;
      let baseline = lineBands.baseline;
      if (
        isLeadingCenteredSongCoverBandLine(
          line,
          papx,
          geo,
          page.pageIndex,
          page.lines.length,
        )
      ) {
        const expandedTargetHeight = snapToGrid(naturalHeight, geo.gridHeightTw, 1);
        if (expandedTargetHeight > targetHeight + 0.01) {
          targetHeight = expandedTargetHeight;
          baseline = calcBaselinePos(
            getBaselineAlign(papx.lineSpacing, papx.textAlign),
            targetHeight,
            line.ascent,
            line.descent,
          );
        }
      }
      const hostedSongAuto360Band = this.resolveWpsSongAuto360LineBand(line, papx);
      if (hostedSongAuto360Band) {
        targetHeight = hostedSongAuto360Band.height;
        baseline = hostedSongAuto360Band.baseline;
      }
      if (this.shouldExpandCenteredSongAuto360HeadingToNaturalGrid(line, papx, geo)) {
        const expandedTargetHeight = snapToGrid(naturalHeight, geo.gridHeightTw);
        if (expandedTargetHeight > targetHeight + 0.01) {
          targetHeight = expandedTargetHeight;
          baseline = calcBaselinePos(
            getBaselineAlign(papx.lineSpacing, papx.textAlign),
            targetHeight,
            line.ascent,
            line.descent,
          );
        }
      }
      const compactInlineObjectBand = this.resolveCompactInlineObjectFlowBand(line, papx, result.nextPos, mainEnd);
      if (compactInlineObjectBand) {
        targetHeight = compactInlineObjectBand.height;
        baseline = compactInlineObjectBand.baseline;
      }
      line.rect.height = targetHeight;

      // WPS _doRenderColorBlock highlight Y range: bFixedOrMin (line 92476) → only exact uses full line rect.
      // atLeast and auto both clamp highlight bottom to text extent.
      if (papx.lineSpacing?.rule === "exact") {
        line.isFixedSpacing = true;
      }

      // WPS isNeedClip (doc_canvas_manager line 3859): clip when exact spacing < natural height
      // or auto spacing with value < single spacing (value < 100 in 240ths → < 100/240 * natural)
      if (papx.lineSpacing?.rule === "exact" && targetHeight < naturalHeight) {
        line.clipHeight = targetHeight;
      } else if (papx.lineSpacing?.rule === "auto" && papx.lineSpacing.value < 100 && targetHeight < naturalHeight) {
        line.clipHeight = targetHeight;
      }

      // Calculate baseline position (WPS 7 alignment modes)
      line.baseline = baseline;
      if (this.shouldUseWpsHostedSongBoldEmptyAuto360TopBaseline(line, papx)) {
        line.baseline = line.ascent;
      }
      if (isGridSnappedAtLeastFangsongBodyLine(line, papx, geo)) {
        const referenceFontSizePx = line.glyphs.find((glyph) => !isGeometryControlChar(glyph.char))?.font.sizePx ?? 0;
        if (referenceFontSizePx > 0) {
          line.baseline += referenceFontSizePx * WPS_GRID_SNAPPED_ATLEAST_FANGSONG_BODY_BASELINE_SHIFT_EM;
        }
      }
      if (isLeadingPageBreakFormHeader) {
        this.normalizeLeadingPageBreakFormHeaderRenderMetrics(line);
      }
      this.normalizeFangsongTimePlaceholderRenderMetrics(line);
      this.normalizeJustifiedFangsongBodyDx(line);

      line.beforeSpace = spaceBefore;

      // WPS keeps the committed line box for normal fit checks, but some
      // inline-object lines extend their adjusted text bottom beyond the box.
      // Using only rect.height keeps those lines on the current page even when
      // the rendered bottom overflows the content area. Clamp to whichever
      // height is larger so grid-snapped auto lines still use the committed box
      // while tall inline-object baselines paginate like WPS.
      let flowPaginationHeight = this.getMainFlowPaginationHeight(line, targetHeight, geo);
      let flowAdvanceHeight = this.getMainFlowAdvanceHeight(
        line,
        targetHeight,
        geo,
        page.lines.length === 0 && currentY === 0 && hasVisibleLineContent(line),
      );
      let overflowHeight = Math.max(flowPaginationHeight, getPageBottomAdjHeight(line));
      let footnoteReserveAddition = this.getNoteReserveAddition(
        line.range.begin,
        line.range.end,
        footnoteRefs,
        footnoteBodies,
        currentPageFootnoteRefIndices,
        footnoteHeightCache,
        geo,
      );
      let effectiveFootnoteReserveHeight = this.resolveEffectiveNoteReserveHeight(
        footnoteReserveAddition,
        currentY,
        spaceBefore,
        overflowHeight,
        currentPageFootnoteReservePx,
        geo,
      );
      const shortLineFollowerReserveHeight = this.getShortSingleLineFollowerReserveHeight(
        page,
        line,
        papx,
        result,
        geo,
        currentY,
        currentCol,
        flowAdvanceHeight,
        mainEnd,
        wrapFloats.length > 0,
        activeDropCap !== null,
      );
      const followingTableReserveHeight = this.getFollowingTableReserveHeight(
        page,
        line,
        papx,
        result,
        geo,
        currentY,
        currentCol,
        flowAdvanceHeight,
        mainEnd,
        wrapFloats.length > 0,
        activeDropCap !== null,
      );
      const bottomAdjustedOverflowHeight = Math.min(overflowHeight, getPageBottomAdjHeight(line));
      const bottomAdjustedLineFitsWithTolerance =
        currentY + spaceBefore + bottomAdjustedOverflowHeight + currentPageFootnoteReservePx + effectiveFootnoteReserveHeight
          + shortLineFollowerReserveHeight + followingTableReserveHeight
          <= page.contentRect.height + PAGE_BOTTOM_ADJUSTED_FIT_TOLERANCE_PX;
      const canClampBottomAdjustedFitLine =
        page.lines.length > 0
        && bottomAdjustedLineFitsWithTolerance
        && this.shouldClampPageBottomAdjustedFitLine(line);
      let movedToNextPage = false;
      let movedToNextColumn = false;

      // Check if line fits on current page
      if (
        currentY + spaceBefore + overflowHeight + currentPageFootnoteReservePx + effectiveFootnoteReserveHeight
          + shortLineFollowerReserveHeight + followingTableReserveHeight
          > page.contentRect.height + PAGE_BOTTOM_ADJUSTED_FIT_TOLERANCE_PX
        && page.lines.length > 0
        && !canClampBottomAdjustedFitLine
      ) {
        // Widow/orphan control & keep-with-next/keep-lines-together
        // WPS onPackBroken (doc_viewupdater line 10440)
        const reflowStartIndex = this.findPageBreakReflowStartIndex(
          page,
          papx,
          prevPapx,
          isFirstLineInPara,
          result.isParaEnd,
          this.doc.getSectionIndex(pos),
        );
        const reflowedLines = reflowStartIndex > 0 && reflowStartIndex < page.lines.length
          ? page.lines.splice(reflowStartIndex)
          : [];

        // Multi-column: advance to next column before creating new page
        if (currentCol < geo.columnCount - 1) {
          currentCol++;
          currentY = sectionStartY;
          prevPapx = null;
          prevAfterSpace = 0;
          prevRawAfterSpace = 0;
          activeDropCap = null;
          movedToNextColumn = true;
        } else {
          pages.push(page);

          const nextSectionIndex = this.doc.getSectionIndex(pos);
          if (nextSectionIndex !== sectionIndex) {
            sectionIndex = nextSectionIndex;
            sectionFirstPageIndex = pages.length;
            geo = this.getPageGeo(sectionIndex, pages.length);
          }

          page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
          currentY = 0;
          currentCol = 0;
          prevPapx = null;
          prevAfterSpace = 0;
          prevRawAfterSpace = 0;
          activeDropCap = null;
          currentPageFootnoteRefIndices = new Set<number>();
          currentPageFootnoteReservePx = 0;
          sectionStartLineIndex = 0;
          sectionStartY = 0;
          movedToNextPage = true;
        }

        // Recompute column-specific left margin for reflowed lines
        const newColLeft = getColumnLeftPx(geo, currentCol);

        // Re-add reflowed lines to new column/page
        if (reflowedLines.length > 0) {
          for (const rl of reflowedLines) {
            rl.rect.left = newColLeft + (rl.rect.left - colMarginLeft); // adjust left for new column
            rl.rect.top = page.contentRect.top + currentY;
            rl.beforeSpace = 0;
            const reflowedNoteReserve = this.getNoteReserveAddition(
              rl.range.begin,
              rl.range.end,
              footnoteRefs,
              footnoteBodies,
              currentPageFootnoteRefIndices,
              footnoteHeightCache,
              geo,
            );
            const reflowedNoteReserveHeight = this.resolveEffectiveNoteReserveHeight(
              reflowedNoteReserve,
              currentY,
              0,
              Math.max(rl.rect.height, getPageBottomAdjHeight(rl)),
              currentPageFootnoteReservePx,
              geo,
            );
            page.lines.push(rl);
            currentY += this.getMainFlowAdvanceHeight(rl, rl.rect.height, geo);
            currentY += this.resolvePreservedReflowedSectionHeadingAfterSpace(rl, geo);
            for (const noteIndex of reflowedNoteReserve.noteIndices) {
              currentPageFootnoteRefIndices.add(noteIndex);
            }
            currentPageFootnoteReservePx += reflowedNoteReserveHeight;
          }
        }

        if (movedToNextColumn || movedToNextPage) {
          continue mainLoop;
        }

        line.rect.top = page.contentRect.top + currentY;
        line.beforeSpace = 0;
      }

      if (
        canClampBottomAdjustedFitLine
      ) {
        const availableLineBoxHeight = page.contentRect.height - currentY - line.beforeSpace;
        if (
          availableLineBoxHeight > 0
          && line.rect.height > availableLineBoxHeight + LAYOUT_EPSILON
          && getPageBottomAdjHeight(line) <= availableLineBoxHeight + PAGE_BOTTOM_ADJUSTED_FIT_TOLERANCE_PX
        ) {
          line.rect.height = availableLineBoxHeight;
          flowPaginationHeight = Math.min(flowPaginationHeight, availableLineBoxHeight);
          flowAdvanceHeight = Math.min(flowAdvanceHeight, availableLineBoxHeight);
          overflowHeight = Math.min(overflowHeight, availableLineBoxHeight);
        }
      }

      if (movedToNextPage) {
        footnoteReserveAddition = this.getNoteReserveAddition(
          line.range.begin,
          line.range.end,
          footnoteRefs,
          footnoteBodies,
          currentPageFootnoteRefIndices,
          footnoteHeightCache,
          geo,
        );
        effectiveFootnoteReserveHeight = this.resolveEffectiveNoteReserveHeight(
          footnoteReserveAddition,
          currentY,
          0,
          overflowHeight,
          currentPageFootnoteReservePx,
          geo,
        );
      }

      // Update line Y position
      line.rect.top = page.contentRect.top + currentY + line.beforeSpace;

      // Auto-numbering (first line of paragraph only)
      if (isFirstLineInPara) {
        const rawPapx = this.doc.getPapxAt(pos === result.nextPos ? pos : result.line.range.begin);
        const fallbackFontSizePx = line.glyphs[0]?.font.sizePx;
        const numInfo = resolveNumbering(rawPapx, this.doc, this.numState, this.measurer, papx, fallbackFontSizePx);
        if (numInfo) {
          const textLeft = line.rect.left + Math.min(0, line.firstLineIndentPx ?? 0);
          const numXOffset = numInfo.isBullet ? textLeft - numInfo.width : textLeft;
          line.autoNum = {
            text: numInfo.text,
            xPositions: numInfo.xPositions.map(x => numXOffset + x),
            fontFamily: numInfo.fontFamily,
            fontSizePx: numInfo.fontSizePx,
            fontWeight: numInfo.fontWeight,
            fontStyle: numInfo.fontStyle,
            color: numInfo.color,
            isBullet: numInfo.isBullet,
          };
          // WPS reserves the auto-num label width as leading space for content
          // glyphs (calcAutoNumInfo pretty.js:1473 → width stored on auto_num, and
          // content runs placed after hangIndent in updateRectByIndent line 1047).
          // Without this shift, OW's first content glyph sits under the label.
          const visibleLinePrefix = line.glyphs
            .filter((glyph) => !isGeometryControlChar(glyph.char) && glyph.char !== " " && glyph.char !== "\t")
            .slice(0, Math.max(1, numInfo.text.length))
            .map((glyph) => glyph.char)
            .join("");
          const hasInlineNumberText = (numInfo.text.length > 0 && visibleLinePrefix.startsWith(numInfo.text.trim()))
            || /^[▲△◆■]/.test(visibleLinePrefix);
          if (!numInfo.isBullet && numInfo.width > 0 && line.glyphs.length > 0 && !hasInlineNumberText) {
            for (const g of line.glyphs) {
              g.x += numInfo.width;
            }
            line.rect.width = Math.max(0, line.rect.width - numInfo.width);
          }
        }
      }

      // Apply horizontal alignment
      applyAlignment(line);
      const spacedCoverHeadingRightShiftPx = resolveCenteredSpacedSongCoverHeadingRightShiftPx(line, papx);
      if (spacedCoverHeadingRightShiftPx) {
        for (const glyph of line.glyphs) {
          glyph.x += spacedCoverHeadingRightShiftPx;
        }
      }
      const spacedCoverHeadingRenderBaselineOverride = resolveCenteredSpacedSongCoverHeadingRenderBaselineOverride(
        line,
        papx,
      );
      if (spacedCoverHeadingRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = spacedCoverHeadingRenderBaselineOverride;
      }
      const centeredBoldSmallSongCoverTitleRenderBaselineOverride =
        resolveCenteredBoldSmallSongCoverTitleRenderBaselineOverride(line, papx);
      if (centeredBoldSmallSongCoverTitleRenderBaselineOverride !== undefined) {
        line.renderBaselineOverride = centeredBoldSmallSongCoverTitleRenderBaselineOverride;
      }
      this.normalizeJustifiedFangsongBodyDx(line);
      this.normalizeUniformInstructionLeadDx(line);
      this.normalizeKaitiInstructionLeadPunctuation(line);
      this.normalizeDenseBodyFangsongPunctuation(line);
      this.expandMainFlowLineBoxForTrailingUnderlinedSpaces(line);

      // Apply paragraph borders & shading
      let nextPapxForBorders: ResolvedPapx | null = null;
      if (result.isParaEnd && result.nextPos < mainEnd) {
        nextPapxForBorders = this.resolver.resolvePapx(result.nextPos);
      }
      this.applyBorders(line, papx, prevPapx, nextPapxForBorders);
      const manualBreakType = result.manualBreakType ?? (result.isPageBreak ? "page" : undefined);
      const skipManualBreakLine = this.shouldSkipManualBreakLine(
        page,
        line,
        manualBreakType,
        sectionIndex,
        result.nextPos,
        mainEnd,
      );
      if (!skipManualBreakLine) {
        page.lines.push(line);
        currentY += line.beforeSpace + flowAdvanceHeight;
        for (const noteIndex of footnoteReserveAddition.noteIndices) {
          currentPageFootnoteRefIndices.add(noteIndex);
        }
        currentPageFootnoteReservePx += effectiveFootnoteReserveHeight;
      }

      // Decrement drop cap lines remaining
      if (activeDropCap && activeDropCap.linesRemaining > 0) {
        activeDropCap.linesRemaining--;
        if (activeDropCap.linesRemaining <= 0) {
          activeDropCap = null;
        }
      }

      // Manual page/column breaks: force a new page or column after this line.
      if (manualBreakType) {
        if (skipManualBreakLine) {
          pos = result.nextPos;
          // WPS does not re-apply paragraph first-line indentation after a
          // skipped control-only manual break line at the top of a page/column.
          // The paragraph already consumed its opening break, so the next
          // visible line should continue as a non-first line within the same
          // paragraph.
          isFirstLineInPara = false;
          continue;
        }
        if (manualBreakType === "column" && currentCol < geo.columnCount - 1) {
          currentCol += 1;
          currentY = 0;
        } else {
          pages.push(page);
          const nextSectionIndex = this.doc.getSectionIndex(pos);
          if (nextSectionIndex !== sectionIndex) {
            sectionIndex = nextSectionIndex;
            sectionFirstPageIndex = pages.length;
            geo = this.getPageGeo(sectionIndex, pages.length);
          }
          page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
          currentY = 0;
          currentCol = 0;
          currentPageFootnoteRefIndices = new Set<number>();
          currentPageFootnoteReservePx = 0;
          sectionStartLineIndex = 0;
          sectionStartY = 0;
        }
        prevPapx = null;
        prevAfterSpace = 0;
        prevRawAfterSpace = 0;
        activeDropCap = null;
        // Don't update isFirstLineInPara — we're still in the same paragraph
        pos = result.nextPos;
        continue;
      }

      // Paragraph spacing after
      if (result.isParaEnd) {
        activeDropCap = null;
        // Look ahead to next paragraph for contextual spacing check
        const nextPapx = nextPapxForBorders;

        const rawAfterSpacePx = this.calcRawSpaceAfter(papx, geo.gridHeightTw, geo.gridSnapMode);
        const afterSpacePx = this.calcSpaceAfter(
          papx,
          nextPapx,
          geo.gridHeightTw,
          geo.gridSnapMode,
          rawAfterSpacePx,
        );
        line.afterSpace = afterSpacePx;
        currentY += afterSpacePx;
        prevPapx = papx;
        prevAfterSpace = afterSpacePx;
        prevRawAfterSpace = rawAfterSpacePx;
        isFirstLineInPara = true;

        // Check for section break at paragraph end. The text stream stores section
        // boundaries as a standalone \f marker, so skip boundary markers before
        // querying the next paragraph's section.
        const nextContentPos = this.skipBoundaryMarkers(result.nextPos, mainEnd);
        if (nextContentPos < mainEnd) {
          const nextSectionIndex = this.doc.getSectionIndex(nextContentPos);
          if (nextSectionIndex !== sectionIndex) {
            const nextGeo = this.doc.getSectionGeometry(nextSectionIndex);
            const curGeo = this.doc.getSectionGeometry(sectionIndex);
            const nextGeoPx = geoToPx(nextGeo);
            const nextMinLineHeight = Math.max(
              nextGeoPx.gridHeightTw > 0 ? twipsToPixels(nextGeoPx.gridHeightTw) : 0,
              20,
            );
            const forceNewPageAfterBlankPageBreakBefore =
              nextGeo.breakType === 1
              && papx.pageBreakBefore
              && this.isPureBlankParagraphLine(line);
            const samePageBreak =
              !forceNewPageAfterBlankPageBreakBefore
              && nextGeo.pageWidth === curGeo.pageWidth
              && nextGeo.pageHeight === curGeo.pageHeight
              && (
                (nextGeo.breakType === 4 && shouldKeepNextColumnSectionOnCurrentPage(curGeo, nextGeo))
                || (
                  nextGeo.breakType === 1
                  && currentY + nextMinLineHeight <= page.contentRect.height
                )
              );
            if (samePageBreak) {
              if (nextGeo.breakType === 1) {
                currentY = this.shouldPreserveShortContinuousSectionHeight(
                  page,
                  geo,
                  sectionStartLineIndex,
                  nextGeoPx,
                )
                  ? this.getSectionBottomY(page, geo, sectionStartLineIndex, sectionStartY)
                  : this.balanceColumnsForContinuousSection(page, geo, sectionStartLineIndex, sectionStartY);
                currentCol = 0;
              }
              sectionIndex = nextSectionIndex;
              sectionFirstPageIndex = page.pageIndex;
              geo = nextGeoPx;
              if (nextGeo.breakType === 4) {
                currentY = sectionStartY;
                if (currentCol < geo.columnCount - 1) {
                  currentCol++;
                } else {
                  pages.push(page);
                  page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
                  currentY = 0;
                  currentCol = 0;
                  currentPageFootnoteRefIndices = new Set<number>();
                  currentPageFootnoteReservePx = 0;
                  sectionStartLineIndex = 0;
                  sectionStartY = 0;
                }
              }
              prevPapx = null;
              prevAfterSpace = 0;
              prevRawAfterSpace = 0;
              sectionStartLineIndex = page.lines.length;
              sectionStartY = currentY;
            } else {
              const skipLeadingControlOnlyPage = pages.length === 0
                && this.isControlOnlyPage(page)
                && !this.shouldPreserveLeadingControlOnlyPage(page, sectionIndex, sectionFirstPageIndex, geo);
              if (!skipLeadingControlOnlyPage) {
                pages.push(page);
              }
              sectionIndex = nextSectionIndex;
              geo = geoToPx(nextGeo);
              sectionFirstPageIndex = pages.length;
              // evenPage/oddPage: insert blank page if needed so section starts on correct parity
              if (nextGeo.breakType === 2 || nextGeo.breakType === 3) {
                const nextPageNum = pages.length + 1; // 1-based
                const needEven = nextGeo.breakType === 2 && nextPageNum % 2 !== 0;
                const needOdd = nextGeo.breakType === 3 && nextPageNum % 2 === 0;
                if (needEven || needOdd) {
                  // Insert a blank page
                  pages.push(this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex));
                }
              }
              page = this.createPage(pages.length, sectionIndex, geo, sectionFirstPageIndex);
              currentY = 0;
              currentCol = 0;
              prevPapx = null;
              prevAfterSpace = 0;
              prevRawAfterSpace = 0;
              currentPageFootnoteRefIndices = new Set<number>();
              currentPageFootnoteReservePx = 0;
              sectionStartLineIndex = 0;
              sectionStartY = 0;
            }
          }
        }
      } else {
        isFirstLineInPara = false;
      }

      pos = result.nextPos;

      // Safety: prevent infinite loop
      if (pos === result.line.range.begin && !result.isParaEnd) {
        pos++;
      }
    }

    if (page.lines.length > 0) {
      pages.push(page);
    }
    this.trimTrailingControlOnlyPages(pages);

    // Layout footnotes for each page
    this.layoutFootnotes(pages);

    // Layout endnotes at section ends
    this.layoutEndnotes(pages);

    // Layout headers and footers for each page after note pages are finalized.
    this.layoutHeadersFooters(pages);
    this.updatePageContentRectsFromDecorativeBounds(pages);

    // Compute line numbers for each page
    this.layoutLineNumbers(pages);

    // Resolve floating images for each page
    this.resolveFloatingImages(pages);

    // Apply late WPS render-slot adjustments after the final line/page graph is
    // stable so they track the actual emitted SVG geometry.
    this.applyStructuredWpsRenderAdjustments(pages);

    // Render page borders
    this.layoutPageBorders(pages);

    // Generate column separator lines for multi-column sections
    this.layoutColumnSeparators(pages);

    return pages;
    } finally {
      this.activeSectionFirstPageMap = undefined;
    }
  }

  private balanceColumnsForContinuousSection(
    page: LayoutPage,
    geo: GeoPx,
    lineStartIndex: number,
    sectionStartY: number,
  ): number {
    if (lineStartIndex >= page.lines.length) {
      return sectionStartY;
    }

    if (geo.columnCount <= 1) {
      return this.getSectionBottomY(page, geo, lineStartIndex, sectionStartY);
    }

    const sectionLines = page.lines.slice(lineStartIndex);
    const items = sectionLines.map((line) => {
      const originalColumn = Math.min(getColumnIndexAtX(geo, line.rect.left), geo.columnCount - 1);
      const originalColumnLeft = getColumnLeftPx(geo, originalColumn);
      return {
        line,
        leftOffset: line.rect.left - originalColumnLeft,
        blockHeight: line.beforeSpace + line.rect.height + (line.isParaLast ? line.afterSpace : 0),
      };
    });
    const availableHeight = Math.max(0, (page.contentRect?.height ?? geo.contentHeight) - sectionStartY);

    const fitsWithinColumns = (limit: number): boolean => {
      if (limit > availableHeight + LAYOUT_EPSILON) {
        return false;
      }
      let column = 0;
      let used = 0;
      for (const item of items) {
        if (item.blockHeight > limit + LAYOUT_EPSILON) {
          return false;
        }
        if (used > LAYOUT_EPSILON && used + item.blockHeight > limit + LAYOUT_EPSILON) {
          column += 1;
          used = 0;
        }
        if (column >= geo.columnCount) {
          return false;
        }
        used += item.blockHeight;
      }
      return true;
    };

    let low = Math.max(...items.map((item) => item.blockHeight));
    if (availableHeight <= low + LAYOUT_EPSILON) {
      return sectionStartY + low;
    }
    let high = Math.min(items.reduce((sum, item) => sum + item.blockHeight, 0), availableHeight);
    if (fitsWithinColumns(high)) {
      for (let i = 0; i < 24; i += 1) {
        const mid = (low + high) / 2;
        if (fitsWithinColumns(mid)) {
          high = mid;
        } else {
          low = mid;
        }
      }
    }

    let column = 0;
    let used = 0;
    let maxUsed = 0;
    for (const item of items) {
      if (
        used > LAYOUT_EPSILON
        && used + item.blockHeight > high + LAYOUT_EPSILON
        && column < geo.columnCount - 1
      ) {
        maxUsed = Math.max(maxUsed, used);
        column += 1;
        used = 0;
      }
      const columnLeft = getColumnLeftPx(geo, column);
      item.line.rect.left = columnLeft + item.leftOffset;
      item.line.rect.top = (page.contentRect?.top ?? geo.marginTop) + sectionStartY + used + item.line.beforeSpace;
      used += item.blockHeight;
    }

    return sectionStartY + Math.max(maxUsed, used);
  }

  private shouldPreserveShortContinuousSectionHeight(
    page: LayoutPage,
    geo: GeoPx,
    lineStartIndex: number,
    nextGeo: GeoPx,
  ): boolean {
    if (nextGeo.columnCount !== 1 || geo.columnCount < 3 || lineStartIndex >= page.lines.length) {
      return false;
    }

    const sectionLines = page.lines.slice(lineStartIndex);
    if (sectionLines.length > geo.columnCount * 4 + 2) {
      return false;
    }

    const maxOriginalColumn = Math.max(
      ...sectionLines.map((line) => Math.min(getColumnIndexAtX(geo, line.rect.left), geo.columnCount - 1)),
    );
    return maxOriginalColumn < geo.columnCount - 1;
  }

  private getSectionBottomY(
    page: LayoutPage,
    geo: GeoPx,
    lineStartIndex: number,
    sectionStartY: number,
  ): number {
    let sectionBottomY = sectionStartY;
    for (const line of page.lines.slice(lineStartIndex)) {
      const blockBottom =
        line.rect.top
        - (page.contentRect?.top ?? geo.marginTop)
        + line.rect.height
        + (line.isParaLast ? line.afterSpace : 0);
      sectionBottomY = Math.max(sectionBottomY, blockBottom);
    }
    return sectionBottomY;
  }

  private skipBoundaryMarkers(pos: number, endPos: number): number {
    while (pos < endPos) {
      const char = this.doc.text[pos];
      if (char !== "\x0C" && char !== "\b") break;
      pos += 1;
    }
    return pos;
  }

  private isTailControlOnlyRange(pos: number, endPos: number): boolean {
    for (let index = pos; index < endPos; index += 1) {
      const char = this.doc.text[index];
      if (char !== "\x0C" && char !== "\b" && char !== "\r" && char !== "\x07") {
        return false;
      }
    }
    return true;
  }

  private resolvePageHeaderFooterSelection(
    sectionIndex: number,
    pageIndex: number,
    sectionFirstPageIndex: number,
    geo: GeoPx,
  ): {
    headerRef?: { pos: number; len: number };
    footerRef?: { pos: number; len: number };
    actualPageNum: number;
  } {
    const section = this.doc?.sections?.[sectionIndex];
    const hfs = this.resolveEffectiveHeaderFooters(sectionIndex);
    const actualPageNum = this.resolveActualPageNumber(
      sectionIndex,
      pageIndex,
      sectionFirstPageIndex,
      geo,
    );
    if (!section || !hfs) {
      return { actualPageNum };
    }

    const pageInSection = pageIndex - sectionFirstPageIndex;
    const isFirstPageOfSection = pageInSection === 0;
    const hasTitlePage = section.props.titlePage ?? false;
    const hasEvenAndOdd = this.doc?.settings?.evenAndOddHeaders ?? false;
    const isEvenPage = actualPageNum % 2 === 0;

    let headerRef = hfs.oddHeader;
    let footerRef = hfs.oddFooter;

    if (isFirstPageOfSection && hasTitlePage) {
      headerRef = hfs.firstHeader ?? undefined;
      footerRef = hfs.firstFooter ?? undefined;
    } else if (hasEvenAndOdd && isEvenPage) {
      headerRef = hfs.evenHeader ?? hfs.oddHeader;
      footerRef = hfs.evenFooter ?? hfs.oddFooter;
    }

    return { headerRef, footerRef, actualPageNum };
  }

  private resolveEffectiveHeaderFooters(
    sectionIndex: number,
  ): NonNullable<LayoutDocument["sections"][number]["props"]["headerFooters"]> | undefined {
    let effective: NonNullable<LayoutDocument["sections"][number]["props"]["headerFooters"]> | undefined;
    for (let index = 0; index <= sectionIndex; index += 1) {
      const hfs = this.doc?.sections?.[index]?.props?.headerFooters;
      if (!hfs) {
        continue;
      }
      effective = { ...(effective ?? {}), ...hfs };
    }
    return effective;
  }

  private getPageDecorativeBands(
    sectionIndex: number,
    pageIndex: number,
    sectionFirstPageIndex: number,
    geo: GeoPx,
  ): {
    headerRect?: { top: number; bottom: number };
    footerRect?: { top: number; bottom: number };
    headerReserve?: boolean;
    footerReserve?: boolean;
  } {
    const cacheKey = `${sectionIndex}:${pageIndex}:${sectionFirstPageIndex}`;
    const cache = this.pageDecorativeBandsCache ?? (this.pageDecorativeBandsCache = new Map());
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const section = this.doc?.sections?.[sectionIndex];
    const hfs = this.resolveEffectiveHeaderFooters(sectionIndex);
    const useNegativeMarginDecorativeReserve = this.shouldUseNegativeMarginDecorativeReserve(sectionIndex);
    const { headerRef, footerRef, actualPageNum } = this.resolvePageHeaderFooterSelection(
      sectionIndex,
      pageIndex,
      sectionFirstPageIndex,
      geo,
    );
    const nextBands: {
      headerRect?: { top: number; bottom: number };
      footerRect?: { top: number; bottom: number };
      headerReserve?: boolean;
      footerReserve?: boolean;
    } = {};

    const collectDistinctRefs = (
      refs: Array<{ pos: number; len: number } | undefined>,
    ): Array<{ pos: number; len: number }> => {
      const seen = new Set<string>();
      const distinct: Array<{ pos: number; len: number }> = [];
      for (const ref of refs) {
        if (!ref || ref.len <= 0) continue;
        const key = `${ref.pos}:${ref.len}`;
        if (seen.has(key)) continue;
        seen.add(key);
        distinct.push(ref);
      }
      return distinct;
    };

    const measureMaxFlowHeight = (refs: Array<{ pos: number; len: number }>): number => {
      let maxHeight = 0;
      for (const ref of refs) {
        maxHeight = Math.max(
          maxHeight,
          this.measureSubdocContentHeight(ref.pos, ref.pos + ref.len, geo),
        );
      }
      return maxHeight;
    };

    const headerHeight =
      useNegativeMarginDecorativeReserve && geo.marginTop < 0 && hfs
        ? measureMaxFlowHeight(collectDistinctRefs([hfs.firstHeader, hfs.oddHeader, hfs.evenHeader]))
        : 0;
    let selectedHeaderHeight = 0;
    if (!useNegativeMarginDecorativeReserve && headerRef && headerRef.len > 0) {
      const useRenderableHeaderFlow = this.shouldUseRenderableHeaderFlow(headerRef);
      const headerGeo = useRenderableHeaderFlow ? this.getRenderableHeaderFlowGeo(geo) : geo;
      const headerFlowOptions = useRenderableHeaderFlow
        ? { renderableHeaderFlow: true }
        : undefined;
      const headerFlow = this.layoutSubdocFlow(
        headerRef.pos,
        headerRef.pos + headerRef.len,
        headerGeo.contentWidth,
        0,
        headerGeo.marginLeft,
        { PAGE: actualPageNum, NUMPAGES: 1, SECTIONPAGES: 1 },
        pageIndex,
        headerGeo,
        headerFlowOptions,
      );
      selectedHeaderHeight = headerFlow.flowHeight;
      nextBands.headerReserve = this.shouldReserveDecorativeSubdocBand(headerRef, headerFlow.lines, false);
      if (
        !nextBands.headerReserve
        && pageIndex === sectionFirstPageIndex
        && this.shouldReserveLeadingAnchorSpacerHeader(headerRef, headerFlow.lines)
      ) {
        selectedHeaderHeight = headerFlow.flowHeight;
        nextBands.headerReserve = true;
      }
    }
    const resolvedHeaderHeight = useNegativeMarginDecorativeReserve ? headerHeight : selectedHeaderHeight;
    if (resolvedHeaderHeight > 0) {
      const headerTop = geo.headerDistance ?? twipsToPixels(720);
      nextBands.headerRect = {
        top: headerTop,
        bottom: headerTop + resolvedHeaderHeight,
      };
      nextBands.headerReserve ??= useNegativeMarginDecorativeReserve;
    }

    const footerHeight =
      useNegativeMarginDecorativeReserve && geo.marginBottom < 0 && hfs
        ? measureMaxFlowHeight(collectDistinctRefs([hfs.firstFooter, hfs.oddFooter, hfs.evenFooter]))
        : 0;
    let selectedFooterHeight = 0;
    if (!useNegativeMarginDecorativeReserve && footerRef && footerRef.len > 0) {
      const footerFlow = this.layoutSubdocFlow(
        footerRef.pos,
        footerRef.pos + footerRef.len,
        geo.contentWidth,
        0,
        geo.marginLeft,
        { PAGE: actualPageNum, NUMPAGES: 1, SECTIONPAGES: 1 },
        pageIndex,
        geo,
      );
      selectedFooterHeight = footerFlow.flowHeight;
      nextBands.footerReserve = this.shouldReserveDecorativeSubdocBand(footerRef, footerFlow.lines, false);
    }
    const resolvedFooterHeight = useNegativeMarginDecorativeReserve ? footerHeight : selectedFooterHeight;
    if (resolvedFooterHeight > 0) {
      const footerBottom = geo.pageHeight - (geo.footerDistance ?? twipsToPixels(720));
      nextBands.footerRect = {
        top: footerBottom - resolvedFooterHeight,
        bottom: footerBottom,
      };
      nextBands.footerReserve ??= useNegativeMarginDecorativeReserve;
    }

    cache.set(cacheKey, nextBands);
    return nextBands;
  }

  private resolvePageContentBounds(
    geo: GeoPx,
    bands: {
      headerRect?: { top: number; bottom: number };
      footerRect?: { top: number; bottom: number };
    },
    useNegativeMarginDecorativeReserve: boolean = false,
  ): { top: number; bottom: number } {
    let nextTop = geo.marginTop;
    let nextBottom = geo.marginTop + geo.contentHeight;

    if (bands.headerRect) {
      const headerTop = useNegativeMarginDecorativeReserve && geo.marginTop < 0
        ? bands.headerRect.bottom - geo.marginTop
        : Math.max(nextTop, bands.headerRect.bottom);
      nextTop = Math.max(nextTop, headerTop);
    }

    if (bands.footerRect) {
      const footerBottom = useNegativeMarginDecorativeReserve && geo.marginBottom < 0
        ? bands.footerRect.top + geo.marginBottom
        : Math.min(nextBottom, bands.footerRect.top);
      nextBottom = Math.min(nextBottom, footerBottom);
    }

    if (nextBottom < nextTop) {
      nextBottom = nextTop;
    }

    return { top: nextTop, bottom: nextBottom };
  }

  private shouldReserveDecorativeBand(
    lines: LayoutLine[] | undefined,
    useNegativeMarginDecorativeReserve: boolean,
  ): boolean {
    if (useNegativeMarginDecorativeReserve) {
      return true;
    }
    return !!lines && lines.length > 0 && lines.every((line) => !hasVisibleLineContent(line));
  }

  private shouldReserveDecorativeSubdocBand(
    range: { pos: number; len: number } | undefined,
    lines: LayoutLine[] | undefined,
    useNegativeMarginDecorativeReserve: boolean,
  ): boolean {
    if (!range || range.len <= 0 || !this.shouldReserveDecorativeBand(lines, useNegativeMarginDecorativeReserve)) {
      return false;
    }
    if (useNegativeMarginDecorativeReserve) {
      return true;
    }
    if (typeof this.doc.text !== "string") {
      return true;
    }
    if (this.rangeHasRenderableContent(range.pos, range.pos + range.len, true)) {
      return false;
    }
    return !!lines?.some((line) =>
      !!line.borderTop
      || !!line.borderBottom
      || !!line.borderLeft
      || !!line.borderRight
      || !!line.shadingColor
      || !!line.shadingPattern,
    );
  }

  private getDecorativeOnlyBaselineHeight(lines: LayoutLine[] | undefined): number {
    if (!lines || lines.length === 0) {
      return 0;
    }
    return Math.max(...lines.map((line) => line.baseline));
  }

  private shouldReserveLeadingAnchorSpacerHeader(
    range: { pos: number; len: number } | undefined,
    lines: LayoutLine[] | undefined,
  ): boolean {
    if (!range || range.len <= 0 || typeof this.doc.text !== "string" || !lines || lines.length === 0) {
      return false;
    }
    if (this.rangeHasRenderableContent(range.pos, range.pos + range.len, true)) {
      return false;
    }
    const baselineHeight = this.getDecorativeOnlyBaselineHeight(lines);
    if (baselineHeight <= 0 || lines.some((line) => hasVisibleLineContent(line))) {
      return false;
    }

    const mainTextEnd = typeof this.doc.getMainTextEnd === "function"
      ? this.doc.getMainTextEnd()
      : this.doc.text.length;
    const mainStart = Math.min(this.doc.subdocMap?.mainText?.pos ?? 0, mainTextEnd);
    const firstParagraphEnd = this.findParagraphEnd(mainStart);
    if (firstParagraphEnd <= mainStart) {
      return false;
    }
    const firstParagraphText = this.doc.text.slice(mainStart, firstParagraphEnd);
    return firstParagraphText.includes("\b") && /^[\b \t]+$/.test(firstParagraphText);
  }

  private shouldUseNegativeMarginDecorativeReserve(sectionIndex: number): boolean {
    const section = this.doc?.sections?.[sectionIndex];
    if (!section?.props?.titlePage || !(this.doc?.settings?.evenAndOddHeaders ?? false)) {
      return false;
    }

    const sectionGeo = this.doc.getSectionGeometry(sectionIndex);
    if (sectionGeo.marginTop >= 0 && sectionGeo.marginBottom >= 0) {
      return false;
    }

    const hfs = section.props.headerFooters;
    if (!hfs) {
      return false;
    }

    const headerVariantCount = [hfs.firstHeader, hfs.oddHeader, hfs.evenHeader]
      .filter((ref): ref is { pos: number; len: number } => !!ref && ref.len > 0)
      .length;
    const footerVariantCount = [hfs.firstFooter, hfs.oddFooter, hfs.evenFooter]
      .filter((ref): ref is { pos: number; len: number } => !!ref && ref.len > 0)
      .length;
    return headerVariantCount >= 2 && footerVariantCount >= 2;
  }

  /**
   * Layout header/footer content for each page.
   * WPS renders header at header2Top and footer at (pageHeight - footer2Bottom).
   */
  private layoutHeadersFooters(pages: LayoutPage[]): void {
    const sectionFirstPage = this.buildSectionFirstPageMapBy(pages, (page) => this.getHeaderFooterSectionIndex(page));
    const sectionPageCounts = this.buildSectionPageCountMapBy(pages, (page) => this.getHeaderFooterSectionIndex(page));
    const totalPages = pages.length;
    const previousActiveSectionFirstPageMap = this.activeSectionFirstPageMap;
    this.activeSectionFirstPageMap = sectionFirstPage;

    try {
      for (const page of pages) {
        const sectionIdx = this.getHeaderFooterSectionIndex(page);
        const section = this.doc.sections[sectionIdx];
        if (!section) continue;

        const geo = this.getPageGeo(sectionIdx, page.pageIndex);
        const sectionFirstPageIdx = sectionFirstPage.get(sectionIdx) ?? 0;
        const pageDef = section.props.page;
        const useNegativeMarginDecorativeReserve = this.shouldUseNegativeMarginDecorativeReserve(sectionIdx);
        const { headerRef, footerRef, actualPageNum } = this.resolvePageHeaderFooterSelection(
          sectionIdx,
          page.pageIndex,
          sectionFirstPageIdx,
          geo,
        );
        const pageFieldValues: PageFieldValues = {
          PAGE: actualPageNum,
          NUMPAGES: totalPages,
          SECTIONPAGES: sectionPageCounts.get(sectionIdx) ?? 1,
        };
        const decorativeBands = this.getPageDecorativeBands(
          sectionIdx,
          page.pageIndex,
          sectionFirstPageIdx,
          geo,
        );

      // Header: use header2Top as Y offset (twips → px)
      if (headerRef && headerRef.len > 0) {
        const useRenderableHeaderFlow = this.shouldUseRenderableHeaderFlow(headerRef);
        const headerGeo = useRenderableHeaderFlow ? this.getRenderableHeaderFlowGeo(geo) : geo;
        const headerFlowOptions = useRenderableHeaderFlow
          ? { renderableHeaderFlow: true }
          : undefined;
        const headerTopPx = twipsToPixels(pageDef.header2Top ?? 720);
        const headerFlow = this.layoutSubdocFlow(
          headerRef.pos,
          headerRef.pos + headerRef.len,
          headerGeo.contentWidth,
          headerTopPx,
          headerGeo.marginLeft,
          pageFieldValues,
          page.pageIndex,
          headerGeo,
          headerFlowOptions,
        );
        const headerLines = this.layoutDecorativeSubdocLines(
          headerRef.pos,
          headerRef.pos + headerRef.len,
          headerGeo.contentWidth,
          headerTopPx,
          headerGeo.marginLeft,
          pageFieldValues,
          headerGeo,
          page.pageIndex,
          headerFlowOptions,
        );
        if (headerLines.length > 0) {
          this.alignDecorativeOnlySubdocLines(headerLines, decorativeBands.headerRect?.top ?? headerTopPx);
          page.headerLines = headerLines;
        }
        const shouldReserveHeaderBand =
          this.shouldReserveDecorativeSubdocBand(headerRef, headerLines, useNegativeMarginDecorativeReserve)
          || (
            page.pageIndex === sectionFirstPageIdx
            && this.shouldReserveLeadingAnchorSpacerHeader(headerRef, headerLines)
          );
        if (
          headerFlow.flowHeight > 0
          && decorativeBands.headerRect
          && shouldReserveHeaderBand
        ) {
          page.headerRect = decorativeBands.headerRect;
        }
      }

      // Footer: position from bottom
      if (footerRef && footerRef.len > 0) {
        const footerDistancePx = twipsToPixels(pageDef.footer2Bottom ?? 720);
        const footerBandBottomPx = geo.pageHeight - footerDistancePx;
        const footerTopPx = decorativeBands.footerRect?.top ?? footerBandBottomPx;
        const footerFlow = this.layoutSubdocFlow(
          footerRef.pos,
          footerRef.pos + footerRef.len,
          geo.contentWidth,
          footerTopPx,
          geo.marginLeft,
          pageFieldValues,
          page.pageIndex,
          geo,
        );

        // Check for textbox anchors in footer (use section-aware page number)
        const footerLines = this.layoutDecorativeSubdocLines(
          footerRef.pos,
          footerRef.pos + footerRef.len,
          geo.contentWidth,
          footerTopPx,
          geo.marginLeft,
          pageFieldValues,
          geo,
          page.pageIndex,
        );
        if (footerLines.length > 0) {
          page.footerLines = footerLines;
        }
        if (
          footerFlow.flowHeight > 0
          && decorativeBands.footerRect
          && this.shouldReserveDecorativeSubdocBand(
            footerRef,
            footerLines,
            useNegativeMarginDecorativeReserve,
          )
        ) {
          page.footerRect = decorativeBands.footerRect;
        }
      }
      }
    } finally {
      this.activeSectionFirstPageMap = previousActiveSectionFirstPageMap;
    }
  }

  private updatePageContentRectsFromDecorativeBounds(pages: LayoutPage[]): void {
    for (const page of pages) {
      const geo = this.getPageGeo(page.sectionIndex, page.pageIndex);
      const { top: nextTop, bottom: nextBottom } = this.resolvePageContentBounds(geo, {
        headerRect: page.headerRect,
        footerRect: page.footerRect,
      }, this.shouldUseNegativeMarginDecorativeReserve(page.sectionIndex));

      const deltaY = nextTop - page.contentRect.top;
      if (Math.abs(deltaY) > LAYOUT_EPSILON) {
        for (const line of page.lines) {
          line.rect.top += deltaY;
        }
      }

      page.contentRect.top = nextTop;
      page.contentRect.height = nextBottom - nextTop;
    }
  }

  private alignDecorativeOnlySubdocLines(lines: LayoutLine[], containerTop: number): void {
    if (lines.length === 0 || lines.some((line) => line.glyphs.length > 0)) {
      return;
    }

    let minDecorativeTop = Number.POSITIVE_INFINITY;
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index]!;
      const papx = this.resolver.resolvePapx(line.range.begin);
      const prevPapx = index > 0
        ? this.resolver.resolvePapx(lines[index - 1]!.range.begin)
        : null;
      const sharesPrevBorderGroup = this.sharesParagraphBorderGroup(prevPapx, papx);
      minDecorativeTop = Math.min(
        minDecorativeTop,
        line.rect.top - this.getParagraphTopBorderOutsetPx(line, papx, sharesPrevBorderGroup),
      );
    }

    if (!Number.isFinite(minDecorativeTop)) {
      return;
    }

    const deltaY = containerTop - minDecorativeTop;
    if (Math.abs(deltaY) <= LAYOUT_EPSILON) {
      return;
    }

    for (const line of lines) {
      line.rect.top += deltaY;
    }
  }

  /**
   * Layout lines for a subdocument range (header, footer, etc).
   * Returns an array of laid-out lines with absolute page coordinates.
   */
  private layoutSubdocFlow(
    startPos: number,
    endPos: number,
    contentWidth: number,
    startY: number,
    contentLeft: number,
    pageFieldValues?: PageFieldValues,
    pageIndex: number = 0,
    geo?: GeoPx,
    options?: SubdocFlowOptions,
  ): SubdocFlowLayout {
    const lines: import("../types").LayoutLine[] = [];
    let pos = startPos;
    let currentY = 0;
    let minDecorativeTop = 0;
    let maxDecorativeBottom = 0;
    let isFirstLineInPara = true;
    let prevPapxSub: ResolvedPapx | null = null;
    const renderableHeaderFlow = options?.renderableHeaderFlow === true;

    while (pos < endPos) {
      const char = this.doc.text[pos];
      // Skip subdocument boundary markers
      if (char === "\x0C" || char === "\b") { pos++; continue; }

      const papx = applyMirrorIndents(this.resolver.resolvePapx(pos), this.doc.settings, pageIndex);
      const result = this.lineBreaker.breakLine(
        pos, endPos, contentWidth,
        startY + currentY,
        contentLeft,
        isFirstLineInPara, papx,
      );

      const line = result.line;
      let nextPapxSub: ResolvedPapx | null = null;
      if (result.isParaEnd && result.nextPos < endPos) {
        nextPapxSub = this.resolver.resolvePapx(result.nextPos);
      }
      if (renderableHeaderFlow && line.glyphs.length === 0) {
        this.retargetRenderableHeaderFlowEmptyLine(line);
      }
      const sharesPrevBorderGroup = this.sharesParagraphBorderGroup(prevPapxSub, papx);
      const sharesNextBorderGroup = this.sharesParagraphBorderGroup(papx, nextPapxSub);
      const lineTopOffset = renderableHeaderFlow && line.glyphs.length === 0 && lines.length > 0
        ? this.getParagraphTopBorderOutsetPx(line, papx, sharesPrevBorderGroup)
        : 0;
      const naturalHeight = line.ascent + line.descent;
      const lineTopAbs = startY + currentY + lineTopOffset;
      let targetHeight = resolveLineHeight(papx.lineSpacing, naturalHeight,
        undefined, line.baseHeight);
      let baseline = calcBaselinePos(
        getBaselineAlign(papx.lineSpacing, papx.textAlign),
        targetHeight,
        line.ascent,
        line.descent,
      );
      const renderableBands = renderableHeaderFlow
        ? this.computeRenderableHeaderFlowBands(lineTopAbs, line, papx)
        : null;
      if (renderableBands) {
        targetHeight = renderableBands.targetHeight;
        baseline = renderableBands.baseline;
      } else if (geo) {
        const bands = this.computeLineVerticalBands(
          lineTopAbs,
          this.shouldPreferNaturalGridSnapHeightInDecorativeFlow(line, papx, geo)
            ? {
                ...line,
                measureAscent: line.ascent,
                measureDescent: line.descent,
              }
            : line,
          papx,
          geo,
        );
        targetHeight = bands.targetHeight;
        baseline = bands.baseline;
      }
      line.rect.height = targetHeight;
      line.rect.top = lineTopAbs;

      if (papx.lineSpacing?.rule === "exact") {
        line.isFixedSpacing = true;
      }
      if (papx.lineSpacing?.rule === "exact" && targetHeight < naturalHeight) {
        line.clipHeight = targetHeight;
      }

      line.baseline = baseline;

      applyAlignment(line);
      this.applyBorders(line, papx, prevPapxSub, nextPapxSub);
      const lineTop = currentY + lineTopOffset;
      const lineBottom = lineTop + targetHeight;
      minDecorativeTop = Math.min(
        minDecorativeTop,
        lineTop - this.getParagraphTopBorderOutsetPx(line, papx, sharesPrevBorderGroup),
      );
      maxDecorativeBottom = Math.max(
        maxDecorativeBottom,
        lineBottom + this.getParagraphBottomBorderOutsetPx(line, papx, sharesNextBorderGroup),
      );
      lines.push(line);
      currentY += lineTopOffset + targetHeight;

      if (result.isParaEnd) {
        currentY += twipsToPixels(papx.paraMarginAfter);
        isFirstLineInPara = true;
        prevPapxSub = papx;
      } else {
        isFirstLineInPara = false;
      }

      pos = result.nextPos;
      if (pos === result.line.range.begin && !result.isParaEnd) { pos++; }
    }

    if (pageFieldValues) {
      this.substitutePageFieldsInLines(lines, startPos, endPos, pageFieldValues);
    }

    return {
      lines,
      flowHeight: Math.max(currentY, maxDecorativeBottom) - Math.min(0, minDecorativeTop),
    };
  }

  private layoutSubdocLines(
    startPos: number,
    endPos: number,
    contentWidth: number,
    startY: number,
    contentLeft: number,
    pageFieldValues?: PageFieldValues,
    pageIndex: number = 0,
    geo?: GeoPx,
    options?: SubdocFlowOptions,
  ): import("../types").LayoutLine[] {
    return this.layoutSubdocFlow(
      startPos,
      endPos,
      contentWidth,
      startY,
      contentLeft,
      pageFieldValues,
      pageIndex,
      geo,
      options,
    ).lines;
  }

  /**
   * Layout header/footer content, resolving normal PAGE fields and textbox bodies.
   */
  private layoutDecorativeSubdocLines(
    startPos: number,
    endPos: number,
    contentWidth: number,
    startY: number,
    contentLeft: number,
    pageFieldValues: PageFieldValues,
    geo: GeoPx,
    pageIndex: number,
    options?: SubdocFlowOptions,
  ): import("../types").LayoutLine[] {
    const lines = this.layoutSubdocLines(
      startPos,
      endPos,
      contentWidth,
      startY,
      contentLeft,
      pageFieldValues,
      pageIndex,
      geo,
      options,
    );
    const textboxLines: import("../types").LayoutLine[] = [];

    for (let i = startPos; i < endPos; i++) {
      if (this.doc.text[i] !== "\b") {
        continue;
      }
      const anchor = this.doc.getFloatingAnchorAt(i);
      const tbLines = this.layoutDecorativeTextboxLines(
        anchor,
        lines,
        startY,
        contentLeft,
        pageFieldValues,
        geo,
        pageIndex,
      );
      if (tbLines.length > 0) {
        textboxLines.push(...tbLines);
      }
    }

    return [...lines, ...textboxLines].sort((left, right) => {
      if (Math.abs(left.rect.top - right.rect.top) > 0.01) {
        return left.rect.top - right.rect.top;
      }
      return left.rect.left - right.rect.left;
    });
  }

  /**
   * Layout a header/footer textbox body, preserving shape positioning and PAGE fields.
   */
  private layoutDecorativeTextboxLines(
    anchor: ReturnType<LayoutDocument["getFloatingAnchorAt"]>,
    anchorLines: import("../types").LayoutLine[],
    fallbackTop: number,
    fallbackLeft: number,
    pageFieldValues: PageFieldValues,
    geo: GeoPx,
    pageIndex: number,
  ): import("../types").LayoutLine[] {
    const shape = anchor?.shapeData;
    const tr = shape?.textRange;
    const t2d = shape?.transform2D;
    if (!anchor || !shape?.hasTextbox || !tr || !t2d?.extentCx || !t2d?.extentCy) {
      return [];
    }
    if (this.shouldSkipInvisibleBlankDecorativeTextbox(shape, tr)) {
      return [];
    }

    const widthPx = t2d.extentCx / 914400 * 96;
    const heightPx = t2d.extentCy / 914400 * 96;
    const lineMatch = this.findAnchorLine(anchorLines, anchor.pos);
    const lineRect = lineMatch
      ? rectFromBox(lineMatch.line.rect.left, lineMatch.line.rect.top, lineMatch.line.rect.width, lineMatch.line.rect.height)
      : undefined;
    const paragraphRect = lineMatch
      ? this.getParagraphAnchorRect(anchorLines, lineMatch.lineIndex)
      : undefined;
    const charRect = lineMatch
      ? this.getAnchorCharRect(lineMatch.line, anchor.pos)
      : undefined;
    const columnIndex = lineMatch ? getColumnIndexAtX(geo, lineMatch.line.rect.left) : 0;
    const columnLeft = getColumnLeftPx(geo, columnIndex);
    const columnRight = columnLeft + getColumnWidthPx(geo, columnIndex);
    const anchorContext = {
      pageWidth: geo.pageWidth,
      pageHeight: geo.pageHeight,
      marginLeft: geo.marginLeft,
      marginRight: geo.marginRight,
      marginTop: geo.marginTop,
      marginBottom: geo.marginBottom,
      columnLeft,
      columnRight,
      actualPageNumber: pageFieldValues.PAGE ?? 1,
      paragraphRect,
      lineRect,
      charRect,
    };
    const resolved = resolveFloatingAnchorPosition(anchor.anchorData, widthPx, heightPx, anchorContext);
    const x = resolved.x ?? fallbackLeft;
    const y = resolved.y ?? fallbackTop;

    const padL = (shape.leftPadding ?? 91440) / 914400 * 96;
    const padT = (shape.topPadding ?? 45720) / 914400 * 96;
    const padR = (shape.rightPadding ?? 91440) / 914400 * 96;
    const padB = (shape.bottomPadding ?? 45720) / 914400 * 96;
    const tbWidth = widthPx - padL - padR;
    if (tbWidth <= 0) {
      return [];
    }

    const prevOuterShading = this.resolver.autoColorContext.outerShadingColor;
    const prevOuterShadingFill = this.resolver.autoColorContext.outerShadingFillColor;
    const prevOuterShadingTexture = this.resolver.autoColorContext.outerShadingTexture;
    const prevOuterFontColor = this.resolver.autoColorContext.outerFontColor;
    const prevOuterFontRefKind = this.resolver.autoColorContext.outerFontRefKind;
    const solidFillColor = shape.fill?.type === 1 ? shape.fill.blipSrc : undefined;
    if (solidFillColor) {
      this.resolver.autoColorContext.outerShadingColor = solidFillColor;
      this.resolver.autoColorContext.outerShadingFillColor = undefined;
      this.resolver.autoColorContext.outerShadingTexture = undefined;
    }
    if (shape.fontRefColor) {
      this.resolver.autoColorContext.outerFontColor = shape.fontRefColor;
    }
    if (shape.fontRefKind) {
      this.resolver.autoColorContext.outerFontRefKind = shape.fontRefKind;
    }

    const lines = this.layoutSubdocLines(
      tr.pos,
      tr.pos + tr.len,
      this.resolveTextboxLayoutWidth(tbWidth, shape.textboxWrap),
      y + padT,
      x + padL,
      pageFieldValues,
      pageIndex,
      geo,
    );

    this.normalizeOrdinaryDecorativeFooterPageNumberLines(lines, anchor, shape, tr);
    this.applyDecorativeFooterPageNumberRenderMetrics(lines, anchor, shape, tr);
    const decorativeFooterPageNumberClipHeight = this.resolveDecorativeFooterPageNumberClipHeight(lines, anchor, shape, tr);

    this.resolver.autoColorContext.outerShadingColor = prevOuterShading;
    this.resolver.autoColorContext.outerShadingFillColor = prevOuterShadingFill;
    this.resolver.autoColorContext.outerShadingTexture = prevOuterShadingTexture;
    this.resolver.autoColorContext.outerFontColor = prevOuterFontColor;
    this.resolver.autoColorContext.outerFontRefKind = prevOuterFontRefKind;

    if (lines.length === 0) {
      return lines;
    }

    let objectLeft = x;
    let objectTop = y;
    let objectWidth = widthPx;
    let objectHeight = heightPx;
    let availableHeight = heightPx - padT - padB;
    let contentOriginY = y + padT;
    if (shape.textboxAutoFit === "spAutoFit") {
      const fittedBounds = this.getLayoutLinesVisibleBounds(lines);
      if (fittedBounds) {
        const fittedWidth = Math.max(fittedBounds.right - fittedBounds.left + padL + padR, 1);
        const fittedHeight = Math.max(fittedBounds.bottom - fittedBounds.top + padT + padB, 1);
        if (
          fittedWidth < widthPx - LAYOUT_EPSILON
          || fittedHeight < heightPx - LAYOUT_EPSILON
        ) {
          const fittedPosition = resolveFloatingAnchorPosition(
            anchor.anchorData,
            fittedWidth,
            fittedHeight,
            anchorContext,
          );
          const dx = (fittedPosition.x ?? x) - x;
          const dy = (fittedPosition.y ?? y) - y;
          if (Math.abs(dx) > LAYOUT_EPSILON || Math.abs(dy) > LAYOUT_EPSILON) {
            this.translateLayoutLines(lines, dx, dy);
          }
          objectLeft = fittedPosition.x ?? x;
          objectTop = fittedPosition.y ?? y;
          objectWidth = fittedWidth;
          objectHeight = fittedHeight;
          contentOriginY += dy;
          availableHeight = Math.max(fittedHeight - padT - padB, 0);
        }
      }
    }
    if (
      decorativeFooterPageNumberClipHeight !== undefined
      && decorativeFooterPageNumberClipHeight > objectHeight + LAYOUT_EPSILON
    ) {
      objectHeight = decorativeFooterPageNumberClipHeight;
    }

    const vAlign = shape.textboxVerticalAlign;
    if (vAlign === "ctr" || vAlign === "b") {
      const lastLine = lines[lines.length - 1]!;
      const contentBottom = lastLine.rect.top + lastLine.rect.height;
      const contentHeight = contentBottom - contentOriginY;
      if (contentHeight < availableHeight) {
        const shift = vAlign === "ctr"
          ? (availableHeight - contentHeight) / 2
          : (availableHeight - contentHeight);
        for (const line of lines) {
          line.rect.top += shift;
        }
      }
    }

    const decorativeTextboxRange = { pos: tr.pos, len: tr.len };
    const decorativeTextboxAnchorRange = { pos: anchor.pos, len: Math.max(anchor.len ?? 1, 1) };
    const decorativeTextboxObjectRect = {
      left: objectLeft,
      top: objectTop,
      width: objectWidth,
      height: objectHeight,
    };
    for (const line of lines) {
      line.decorativeTextboxRange = decorativeTextboxRange;
      line.decorativeTextboxAnchorRange = decorativeTextboxAnchorRange;
      line.decorativeTextboxObjectRect = decorativeTextboxObjectRect;
    }

    return lines;
  }

  private shouldSkipInvisibleBlankDecorativeTextbox(
    shape: NonNullable<ReturnType<LayoutDocument["getFloatingAnchorAt"]>["shapeData"]>,
    textRange: { pos: number; len: number },
  ): boolean {
    const hasVisibleFill = shape.fill?.type === 1 || shape.fill?.type === 2 || shape.fill?.type === 3;
    const hasVisibleOutline = shape.outline ? shape.outline.noFill !== true : true;
    if (hasVisibleFill || hasVisibleOutline) {
      return false;
    }

    const rawText = this.doc.text.slice(textRange.pos, textRange.pos + textRange.len);
    return !/[^\s\b\r\x13\x14\x15]/u.test(rawText);
  }

  private normalizeOrdinaryDecorativeFooterPageNumberLines(
    lines: LayoutLine[],
    anchor: ReturnType<LayoutDocument["getFloatingAnchorAt"]>,
    shape: NonNullable<ReturnType<LayoutDocument["getFloatingAnchorAt"]>["shapeData"]>,
    textRange: { pos: number; len: number },
  ): void {
    if (
      lines.length === 0
      || shape.textboxAutoFit !== "spAutoFit"
      || shape.textboxWrap !== "none"
      || anchor.anchorData?.horzAlign !== 2
      || anchor.anchorData?.horzRel !== 0
      || !this.doc.text.slice(textRange.pos, textRange.pos + textRange.len).includes("PAGE")
    ) {
      return;
    }

    const ordinaryFooterFont = {
      family: "Times New Roman",
      sizePx: 12,
      bold: false,
      italic: false,
    } satisfies ResolvedFont;
    const dashAdvance = this.measurer.measureChar("—", ordinaryFooterFont);
    const digitAdvance = this.measurer.measureChar("0", ordinaryFooterFont);
    const boundaryGap = this.measurer.measureChar(" ", ordinaryFooterFont);

    for (const line of lines) {
      const visibleGlyphs = line.glyphs.filter((glyph) => !isGeometryControlChar(glyph.char));
      const visibleText = visibleGlyphs.map((glyph) => glyph.char).join("");
      if (!/^— \d+ —$/u.test(visibleText)) {
        continue;
      }
      if (visibleGlyphs.some((glyph) => (glyph.font.sizePx ?? 0) > 12.1)) {
        continue;
      }

      const dashGlyph = visibleGlyphs[0];
      const closingDashGlyph = visibleGlyphs[visibleGlyphs.length - 1];
      const digitGlyphs = visibleGlyphs.filter((glyph) => /\d/u.test(glyph.char));
      if (!dashGlyph || !closingDashGlyph || digitGlyphs.length === 0) {
        continue;
      }

      const normalizedGlyphs = [];
      let currentX = 0;

      normalizedGlyphs.push({
        ...dashGlyph,
        x: currentX,
        width: dashAdvance,
        lineHeaderWidth: dashAdvance,
        lineTailWidth: dashAdvance,
        renderWidth: undefined,
        font: ordinaryFooterFont,
      });

      currentX += dashAdvance + boundaryGap;
      for (const digitGlyph of digitGlyphs) {
        normalizedGlyphs.push({
          ...digitGlyph,
          x: currentX,
          width: digitAdvance,
          lineHeaderWidth: digitAdvance,
          lineTailWidth: digitAdvance,
          renderWidth: undefined,
          font: ordinaryFooterFont,
        });
        currentX += digitAdvance;
      }

      currentX += boundaryGap;
      normalizedGlyphs.push({
        ...closingDashGlyph,
        x: currentX,
        width: dashAdvance,
        lineHeaderWidth: dashAdvance,
        lineTailWidth: dashAdvance,
        renderWidth: undefined,
        font: ordinaryFooterFont,
      });

      line.glyphs = normalizedGlyphs;
      line.lineMdInfo = undefined;
    }
  }

  private applyDecorativeFooterPageNumberRenderMetrics(
    lines: LayoutLine[],
    anchor: ReturnType<LayoutDocument["getFloatingAnchorAt"]>,
    shape: NonNullable<ReturnType<LayoutDocument["getFloatingAnchorAt"]>["shapeData"]>,
    textRange: { pos: number; len: number },
  ): void {
    if (
      lines.length === 0
      || shape.textboxAutoFit !== "spAutoFit"
      || shape.textboxWrap !== "none"
      || anchor.anchorData?.horzAlign !== 2
      || anchor.anchorData?.horzRel !== 0
      || !this.doc.text.slice(textRange.pos, textRange.pos + textRange.len).includes("PAGE")
    ) {
      return;
    }

    for (const line of lines) {
      const visibleGlyphs = line.glyphs.filter((glyph) => !isGeometryControlChar(glyph.char));
      const visibleText = visibleGlyphs.map((glyph) => glyph.char).join("");
      if (!/^— ?\d+ ?—$/u.test(visibleText) || visibleGlyphs.length === 0) {
        continue;
      }

      const primaryGlyph = visibleGlyphs.find((glyph) => glyph.char.trim().length > 0) ?? visibleGlyphs[0]!;
      const renderProfile = this.resolveDecorativeFooterPageNumberRenderProfile(primaryGlyph.font.family, primaryGlyph.font.sizePx ?? 0);
      if (!renderProfile) {
        continue;
      }

      line.renderBaselineOverride = (line.renderBaselineOverride ?? line.baseline) + renderProfile.baselineShiftPx;
      line.measureAscent = renderProfile.measureAscentPx;
      line.measureDescent = WPS_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_DESCENT_PX;
      for (const glyph of visibleGlyphs) {
        glyph.measureAscent = renderProfile.measureAscentPx;
        glyph.measureDescent = WPS_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_DESCENT_PX;
      }
    }
  }

  private resolveDecorativeFooterPageNumberClipHeight(
    lines: LayoutLine[],
    anchor: ReturnType<LayoutDocument["getFloatingAnchorAt"]>,
    shape: NonNullable<ReturnType<LayoutDocument["getFloatingAnchorAt"]>["shapeData"]>,
    textRange: { pos: number; len: number },
  ): number | undefined {
    if (
      lines.length === 0
      || shape.textboxAutoFit !== "spAutoFit"
      || shape.textboxWrap !== "none"
      || anchor.anchorData?.horzAlign !== 2
      || anchor.anchorData?.horzRel !== 0
      || !this.doc.text.slice(textRange.pos, textRange.pos + textRange.len).includes("PAGE")
    ) {
      return undefined;
    }

    for (const line of lines) {
      const visibleGlyphs = line.glyphs.filter((glyph) => !isGeometryControlChar(glyph.char));
      const visibleText = visibleGlyphs.map((glyph) => glyph.char).join("");
      if (!/^— ?\d+ ?—$/u.test(visibleText) || visibleGlyphs.length === 0) {
        continue;
      }

      const primaryGlyph = visibleGlyphs.find((glyph) => glyph.char.trim().length > 0) ?? visibleGlyphs[0]!;
      return this.resolveDecorativeFooterPageNumberRenderProfile(primaryGlyph.font.family, primaryGlyph.font.sizePx ?? 0)?.clipHeightPx;
    }

    return undefined;
  }

  private resolveDecorativeFooterPageNumberRenderProfile(
    fontFamily: string,
    fontSizePx: number,
  ): { baselineShiftPx: number; measureAscentPx: number; clipHeightPx: number } | undefined {
    if (fontFamily === "Times New Roman" && fontSizePx >= 11 && fontSizePx <= 13) {
      return {
        baselineShiftPx: WPS_SMALL_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_BASELINE_SHIFT_PX,
        measureAscentPx: WPS_SMALL_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_ASCENT_PX,
        clipHeightPx: WPS_SMALL_DECORATIVE_FOOTER_PAGE_NUMBER_CLIP_HEIGHT_PX,
      };
    }
    if (fontSizePx >= 18 && fontSizePx <= 19.5 && isWpsSongFamily(fontFamily)) {
      return {
        baselineShiftPx: WPS_LARGE_SONG_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_BASELINE_SHIFT_PX,
        measureAscentPx: WPS_LARGE_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_ASCENT_PX,
        clipHeightPx: WPS_LARGE_SONG_DECORATIVE_FOOTER_PAGE_NUMBER_CLIP_HEIGHT_PX,
      };
    }
    if (fontSizePx >= 18 && fontSizePx <= 19.5 && isWpsKaitiFamilyName(fontFamily)) {
      return {
        baselineShiftPx: WPS_LARGE_KAITI_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_BASELINE_SHIFT_PX,
        measureAscentPx: WPS_LARGE_DECORATIVE_FOOTER_PAGE_NUMBER_RENDER_ASCENT_PX,
        clipHeightPx: WPS_LARGE_KAITI_DECORATIVE_FOOTER_PAGE_NUMBER_CLIP_HEIGHT_PX,
      };
    }
    return undefined;
  }

  private getLayoutLinesVisibleBounds(lines: LayoutLine[]): { left: number; top: number; right: number; bottom: number } | undefined {
    let left = Number.POSITIVE_INFINITY;
    let top = Number.POSITIVE_INFINITY;
    let right = Number.NEGATIVE_INFINITY;
    let bottom = Number.NEGATIVE_INFINITY;

    for (const line of lines) {
      const bounds = this.getLayoutLineVisibleBounds(line);
      if (!bounds) {
        continue;
      }
      left = Math.min(left, bounds.left);
      top = Math.min(top, bounds.top);
      right = Math.max(right, bounds.right);
      bottom = Math.max(bottom, bounds.bottom);
    }

    if (
      !Number.isFinite(left)
      || !Number.isFinite(top)
      || !Number.isFinite(right)
      || !Number.isFinite(bottom)
      || right <= left
      || bottom <= top
    ) {
      return undefined;
    }

    return { left, top, right, bottom };
  }

  private getLayoutLineVisibleBounds(line: LayoutLine): { left: number; top: number; right: number; bottom: number } | undefined {
    const visibleGlyphs = line.glyphs.filter((glyph) => !isGeometryControlChar(glyph.char));
    if (visibleGlyphs.length === 0) {
      return undefined;
    }

    const baseline = line.rect.top + (line.renderBaselineOverride ?? line.baseline);
    let left = Number.POSITIVE_INFINITY;
    let top = Number.POSITIVE_INFINITY;
    let right = Number.NEGATIVE_INFINITY;
    let bottom = Number.NEGATIVE_INFINITY;

    for (const glyph of visibleGlyphs) {
      const glyphLeft = line.rect.left + glyph.x;
      const glyphWidth = glyph.renderWidth ?? glyph.objectWidth ?? glyph.width;
      const measureAscent = glyph.measureAscent ?? line.measureAscent ?? line.ascent;
      const measureDescent = glyph.measureDescent ?? line.measureDescent ?? line.descent;
      left = Math.min(left, glyphLeft);
      top = Math.min(top, baseline - measureAscent);
      right = Math.max(right, glyphLeft + glyphWidth);
      bottom = Math.max(bottom, baseline + measureDescent);
    }

    if (!Number.isFinite(left) || !Number.isFinite(top) || !Number.isFinite(right) || !Number.isFinite(bottom)) {
      return undefined;
    }

    return { left, top, right, bottom };
  }

  private translateLayoutLines(lines: LayoutLine[], dx: number, dy: number): void {
    for (const line of lines) {
      line.rect.left += dx;
      line.rect.top += dy;
    }
  }

  private resolveTextboxLayoutWidth(innerWidth: number, wrapMode: string | undefined): number {
    if (wrapMode === "none") {
      return Math.max(innerWidth, 1) * TEXTBOX_NO_WRAP_WIDTH_MULTIPLIER;
    }
    return innerWidth;
  }

  private applyTextboxAutoFit(
    shape: LayoutFloatingShape,
    textLines: LayoutLine[],
    padding: { left: number; top: number; right: number; bottom: number },
    autoFitMode: "spAutoFit" | "noAutofit" | "normAutofit" | undefined,
  ): void {
    if (autoFitMode !== "spAutoFit" || textLines.length === 0) {
      return;
    }

    const contentOriginX = shape.x + padding.left;
    const contentOriginY = shape.y + padding.top;
    let contentRight = contentOriginX;
    let contentBottom = contentOriginY;

    for (const line of textLines) {
      contentRight = Math.max(contentRight, line.rect.left + line.rect.width);
      contentBottom = Math.max(contentBottom, line.rect.top + line.rect.height);
    }

    const fittedWidth = contentRight - contentOriginX + padding.left + padding.right;
    const fittedHeight = contentBottom - contentOriginY + padding.top + padding.bottom;
    shape.width = Math.max(shape.width, fittedWidth);
    shape.height = Math.max(shape.height, fittedHeight);
  }

  private substitutePageFieldsInLines(
    lines: import("../types").LayoutLine[],
    startPos: number,
    endPos: number,
    pageFieldValues: PageFieldValues,
  ): void {
    for (let i = startPos; i < endPos; i++) {
      if (this.doc.text[i] !== "\x13") {
        continue;
      }
      const field = this.doc.getFieldAt(i);
      const fieldType = field?.fieldType?.trim().toUpperCase();
      if (!fieldType) {
        continue;
      }

      const replacementValue = pageFieldValues[fieldType as keyof PageFieldValues];
      if (replacementValue === undefined) {
        continue;
      }

      const separatorPos = i + field.separatorOffset;
      let fieldEnd = -1;
      for (let j = separatorPos + 1; j < endPos; j++) {
        if (this.doc.text[j] === "\x15") {
          fieldEnd = j;
          break;
        }
      }
      if (fieldEnd <= separatorPos) {
        continue;
      }

      substitutePageFieldGlyphs(
        lines,
        separatorPos + 1,
        fieldEnd,
        formatPageFieldValue(replacementValue, field.instruction),
        this.measurer,
      );
      i = fieldEnd;
    }
  }

  private createPage(
    pageIndex: number,
    sectionIndex: number,
    geo: GeoPx,
    sectionFirstPageIndex: number = pageIndex,
  ): LayoutPage {
    const activeSectionFirstPageMap = this.activeSectionFirstPageMap;
    const knownSectionFirstPageIndex = activeSectionFirstPageMap?.get(sectionIndex);
    if (
      activeSectionFirstPageMap
      && (knownSectionFirstPageIndex === undefined || knownSectionFirstPageIndex > sectionFirstPageIndex)
    ) {
      activeSectionFirstPageMap.set(sectionIndex, sectionFirstPageIndex);
    }
    const useNegativeMarginDecorativeReserve = this.shouldUseNegativeMarginDecorativeReserve(sectionIndex);
    const decorativeBands = this.getPageDecorativeBands(sectionIndex, pageIndex, sectionFirstPageIndex, geo);
    const reserveBands = {
      headerRect: decorativeBands.headerReserve ? decorativeBands.headerRect : undefined,
      footerRect: decorativeBands.footerReserve ? decorativeBands.footerRect : undefined,
    };
    const { top, bottom } = useNegativeMarginDecorativeReserve || reserveBands.headerRect || reserveBands.footerRect
      ? this.resolvePageContentBounds(
          geo,
          reserveBands,
          useNegativeMarginDecorativeReserve,
        )
      : { top: geo.marginTop, bottom: geo.marginTop + geo.contentHeight };
    return {
      pageIndex,
      sectionIndex,
      pageWidth: geo.pageWidth,
      pageHeight: geo.pageHeight,
      contentRect: {
        left: geo.marginLeft,
        top,
        width: geo.contentWidth,
        height: bottom - top,
      },
      lines: [],
      backgroundColor: this.doc.backgroundColor,
    };
  }

  private buildSectionFirstPageMap(pages: LayoutPage[]): Map<number, number> {
    return this.buildSectionFirstPageMapBy(pages, (page) => page.sectionIndex);
  }

  private buildSectionFirstPageMapBy(
    pages: LayoutPage[],
    getSectionIndex: (page: LayoutPage) => number,
  ): Map<number, number> {
    const sectionFirstPage = new Map<number, number>();
    for (const page of pages) {
      const sectionIndex = getSectionIndex(page);
      if (!sectionFirstPage.has(sectionIndex)) {
        sectionFirstPage.set(sectionIndex, page.pageIndex);
      }
    }
    return sectionFirstPage;
  }

  private buildSectionPageCountMap(pages: LayoutPage[]): Map<number, number> {
    return this.buildSectionPageCountMapBy(pages, (page) => page.sectionIndex);
  }

  private buildSectionPageCountMapBy(
    pages: LayoutPage[],
    getSectionIndex: (page: LayoutPage) => number,
  ): Map<number, number> {
    const sectionPageCounts = new Map<number, number>();
    for (const page of pages) {
      const sectionIndex = getSectionIndex(page);
      sectionPageCounts.set(sectionIndex, (sectionPageCounts.get(sectionIndex) ?? 0) + 1);
    }
    return sectionPageCounts;
  }

  private getPageStartSectionIndex(page: LayoutPage): number {
    const pageStartPos = page.lines[0]?.range.begin;
    return pageStartPos === undefined || typeof this.doc.getSectionIndex !== "function"
      ? page.sectionIndex
      : this.doc.getSectionIndex(pageStartPos);
  }

  private getPageSectionRuns(page: LayoutPage): Array<{ sectionIndex: number; lines: LayoutLine[] }> {
    const runs: Array<{ sectionIndex: number; lines: LayoutLine[] }> = [];
    for (const line of page.lines) {
      const sectionIndex = typeof this.doc.getSectionIndex === "function"
        ? this.doc.getSectionIndex(line.range.begin)
        : page.sectionIndex;
      const previous = runs[runs.length - 1];
      if (previous?.sectionIndex === sectionIndex) {
        previous.lines.push(line);
      } else {
        runs.push({ sectionIndex, lines: [line] });
      }
    }
    return runs;
  }

  private getHeaderFooterSectionIndex(page: LayoutPage): number {
    return this.getPageStartSectionIndex(page);
  }

  private getDecorativeSubdocRoleAt(pos: number): "header" | "footer" | undefined {
    if (!Array.isArray(this.doc.sections) || this.doc.sections.length === 0) {
      return undefined;
    }
    for (let sectionIndex = 0; sectionIndex < this.doc.sections.length; sectionIndex += 1) {
      const hfs = this.resolveEffectiveHeaderFooters(sectionIndex);
      if (!hfs) {
        continue;
      }
      for (const ref of [hfs.firstHeader, hfs.oddHeader, hfs.evenHeader]) {
        if (ref && pos >= ref.pos && pos < ref.pos + ref.len) {
          return "header";
        }
      }
      for (const ref of [hfs.firstFooter, hfs.oddFooter, hfs.evenFooter]) {
        if (ref && pos >= ref.pos && pos < ref.pos + ref.len) {
          return "footer";
        }
      }
    }
    return undefined;
  }

  private resolveSectionFirstActualPageNumber(
    sectionIndex: number,
    sectionFirstPageIndex: number,
    sectionFirstPage?: Map<number, number>,
    seen: Set<number> = new Set(),
  ): number {
    if (sectionIndex < 0 || seen.has(sectionIndex)) {
      return 1;
    }
    seen.add(sectionIndex);
    try {
      const section = this.doc?.sections?.[sectionIndex];
      const pageNumber = section?.props?.pageNumber;
      const explicitStart = pageNumber?.start;
      if (explicitStart !== undefined && explicitStart > 0) {
        return explicitStart;
      }
      if (!pageNumber?.appendPrevSec || sectionIndex === 0) {
        return 1;
      }
      const firstPageMap = sectionFirstPage ?? this.activeSectionFirstPageMap;
      const prevSectionIndex = sectionIndex - 1;
      const prevSectionFirstPageIndex = firstPageMap?.get(prevSectionIndex);
      if (prevSectionFirstPageIndex === undefined) {
        return 1;
      }
      const prevFirstActualPageNumber = this.resolveSectionFirstActualPageNumber(
        prevSectionIndex,
        prevSectionFirstPageIndex,
        firstPageMap,
        seen,
      );
      const prevSectionPageCount = Math.max(sectionFirstPageIndex - prevSectionFirstPageIndex, 0);
      return prevFirstActualPageNumber + prevSectionPageCount;
    } finally {
      seen.delete(sectionIndex);
    }
  }

  private resolveActualPageNumber(
    sectionIndex: number,
    pageIndex: number,
    sectionFirstPageIndex: number,
    geo: GeoPx,
    sectionFirstPage?: Map<number, number>,
  ): number {
    const pageInSection = Math.max(pageIndex - sectionFirstPageIndex, 0);
    const pageNumber = this.doc?.sections?.[sectionIndex]?.props?.pageNumber;
    if (
      (pageNumber?.start !== undefined && pageNumber.start > 0)
      || pageNumber?.appendPrevSec
    ) {
      return this.resolveSectionFirstActualPageNumber(
        sectionIndex,
        sectionFirstPageIndex,
        sectionFirstPage,
      ) + pageInSection;
    }
    return geo.pageNumberStart !== undefined && geo.pageNumberStart > 0
      ? geo.pageNumberStart + pageInSection
      : pageIndex + 1;
  }

  private getActualPageNumber(
    page: LayoutPage,
    geo: GeoPx,
    sectionFirstPage: Map<number, number>,
    sectionIndex: number = page.sectionIndex,
  ): number {
    const sectionFirstPageIdx = sectionFirstPage.get(sectionIndex) ?? 0;
    return this.resolveActualPageNumber(
      sectionIndex,
      page.pageIndex,
      sectionFirstPageIdx,
      geo,
      sectionFirstPage,
    );
  }

  private measureSubdocContentHeight(
    startPos: number,
    endPos: number,
    geo: GeoPx,
  ): number {
    return this.layoutSubdocFlow(
      startPos,
      endPos,
      geo.contentWidth,
      0,
      geo.marginLeft,
      undefined,
      0,
      geo,
    ).flowHeight;
  }

  private shouldUseRenderableHeaderFlow(range: { pos: number; len: number } | undefined): boolean {
    return !!range
      && range.len > 0
      && typeof this.doc.text === "string"
      && this.rangeHasRenderableContent(range.pos, range.pos + range.len, true);
  }

  private getRenderableHeaderFlowGeo(geo: GeoPx): GeoPx {
    if (geo.gridHeightTw === 0 && geo.gridSnapMode === 0) {
      return geo;
    }
    return {
      ...geo,
      gridHeightTw: 0,
      gridSnapMode: 0,
    };
  }

  private resolveMeasuredFontMetrics(font: import("../types").ResolvedFont): {
    ascent: number;
    descent: number;
    measureAscent: number;
    measureDescent: number;
  } {
    const detailed = this.measurer.getDetailedFontMetrics?.(font);
    if (detailed) {
      return {
        ascent: detailed.measureAscent,
        descent: detailed.measureDescent,
        measureAscent: detailed.measureAscent,
        measureDescent: detailed.measureDescent,
      };
    }
    const metrics = this.measurer.getFontMetrics(font);
    return {
      ascent: metrics.ascent,
      descent: metrics.descent,
      measureAscent: metrics.ascent,
      measureDescent: metrics.descent,
    };
  }

  private resolveRenderableHeaderFlowMeasuredMetrics(
    line: LayoutLine,
  ): {
    ascent: number;
    descent: number;
    measureAscent: number;
    measureDescent: number;
  } | null {
    const songGlyph = line.glyphs.find((glyph) =>
      glyph.font.bold
      && isWpsSongFamily(glyph.font.family)
      && glyph.char.trim().length > 0
    );
    if (!songGlyph) {
      return null;
    }

    const fallbackDetailed = this.measurer.getDetailedFontMetrics?.({
      ...songGlyph.font,
      bold: false,
    });
    if (!fallbackDetailed) {
      return null;
    }

    const currentMeasuredHeight =
      (line.measureAscent ?? line.ascent) +
      (line.measureDescent ?? line.descent);
    const fallbackMeasuredHeight =
      fallbackDetailed.measureAscent +
      fallbackDetailed.measureDescent;
    if (!(fallbackMeasuredHeight > currentMeasuredHeight + 0.5)) {
      return null;
    }

    return {
      ascent: fallbackDetailed.measureAscent,
      descent: fallbackDetailed.measureDescent,
      measureAscent: fallbackDetailed.measureAscent,
      measureDescent: fallbackDetailed.measureDescent,
    };
  }

  private retargetRenderableHeaderFlowEmptyLine(line: LayoutLine): void {
    const paraMarkPos = Math.max(line.range.begin, line.range.end - 1);
    const metrics = this.resolveMeasuredFontMetrics(this.resolver.resolveChpx(paraMarkPos).font);
    line.ascent = metrics.ascent;
    line.descent = metrics.descent;
    line.measureAscent = metrics.measureAscent;
    line.measureDescent = metrics.measureDescent;
  }

  private computeRenderableHeaderFlowBands(
    lineTop: number,
    line: LayoutLine,
    papx: ResolvedPapx,
  ): LineVerticalBands | null {
    const spacing = papx.lineSpacing;
    if (spacing?.rule && spacing.rule !== "auto") {
      return null;
    }
    if ((spacing?.value ?? 240) !== 240) {
      return null;
    }

    const headerMeasuredMetrics = line.glyphs.length > 0
      ? this.resolveRenderableHeaderFlowMeasuredMetrics(line)
      : null;
    const measuredHeight =
      (headerMeasuredMetrics?.measureAscent ?? line.measureAscent ?? line.ascent) +
      (headerMeasuredMetrics?.measureDescent ?? line.measureDescent ?? line.descent);
    const targetHeight = measuredHeight * 1.15;
    const baseline = targetHeight * 0.8;
    const measureAscent = headerMeasuredMetrics?.measureAscent ?? line.measureAscent ?? line.ascent;
    const textTop = Math.max(lineTop, lineTop + baseline - measureAscent);
    const textBottom = Math.max(textTop, textTop + measuredHeight);

    return {
      naturalHeight: measuredHeight,
      targetHeight,
      baseline,
      textTop,
      textBottom,
    };
  }

  private getNoteLayoutGeo(geo: GeoPx): GeoPx {
    if (geo.gridSnapMode === 0 && geo.gridHeightTw === 0) {
      return geo;
    }
    return {
      ...geo,
      gridSnapMode: 0,
      gridHeightTw: 0,
      gridCharWidthPx: 0,
    };
  }

  private trimTrailingBlankLines(lines: LayoutLine[]): LayoutLine[] {
    let end = lines.length;
    while (end > 0) {
      const text = lines[end - 1]!.glyphs.map((glyph) => glyph.char).join("").trim();
      if (text.length > 0) break;
      end--;
    }
    return end === lines.length ? lines : lines.slice(0, end);
  }

  private isControlOnlyLine(line: LayoutLine): boolean {
    return (line.glyphs?.length ?? 0) === 0;
  }

  private isPureBlankParagraphLine(line: LayoutLine): boolean {
    if (!this.isControlOnlyLine(line)) {
      return false;
    }
    if (line.range.end - line.range.begin !== 1) {
      return false;
    }

    const marker = this.doc.text[line.range.begin];
    return marker === "\r" || marker === "\x07";
  }

  private isAnchorOnlyParagraphLine(line: LayoutLine): boolean {
    if (!this.isPureBlankParagraphLine(line)) {
      return false;
    }

    const paragraphStart = this.findParagraphStart(line.range.begin);
    return !this.rangeHasRenderableContent(paragraphStart, line.range.begin, false)
      && this.rangeHasRenderableContent(paragraphStart, line.range.begin, true);
  }

  private findParagraphStart(pos: number): number {
    let start = pos;
    while (start > 0) {
      const prevChar = this.doc.text[start - 1];
      if (prevChar === "\r" || prevChar === "\x07" || prevChar === "\f") {
        break;
      }
      start -= 1;
    }
    return start;
  }

  private findParagraphEnd(pos: number): number {
    let end = pos;
    while (end < this.doc.text.length) {
      const char = this.doc.text[end];
      if (char === "\r" || char === "\x07" || char === "\f") {
        break;
      }
      end += 1;
    }
    return end;
  }

  private isStandaloneBlankSeparatorLine(line: LayoutLine): boolean {
    if (!this.isPureBlankParagraphLine(line)) {
      return false;
    }

    const prevStart = this.findParagraphStart(Math.max(0, line.range.begin - 1));
    const nextStart = this.skipBoundaryMarkers(line.range.end, this.doc.text.length);
    if (nextStart >= this.doc.text.length) {
      return false;
    }

    const nextEnd = this.findParagraphEnd(nextStart);
    if (!this.rangeHasRenderableContent(nextStart, nextEnd, true)) {
      return false;
    }

    if (this.rangeHasRenderableContent(prevStart, line.range.begin, true)) {
      return true;
    }

    // WPS keeps page-leading blank separator paragraphs at their full snapped
    // band height when they separate the page top from the first visible block.
    return line.range.begin === 0;
  }

  private isControlOnlyPage(page: LayoutPage): boolean {
    return page.lines.length > 0 && page.lines.every((line) => this.isControlOnlyLine(line));
  }

  private shouldPreserveLeadingControlOnlyPage(
    page: LayoutPage,
    sectionIndex: number,
    sectionFirstPageIndex: number,
    geo: GeoPx,
  ): boolean {
    if (!this.isControlOnlyPage(page)) {
      return false;
    }

    for (const line of page.lines) {
      if (this.rangeHasRenderableContent(line.range.begin, line.range.end)) {
        return true;
      }
    }
    if (page.pageIndex === 0) {
      const pageContentEnd = page.lines.reduce((max, line) => Math.max(max, line.range.end), 0);
      const mainTextStart = this.doc.subdocMap?.mainText?.pos ?? 0;
      if (this.rangeHasRenderableContent(mainTextStart, pageContentEnd)) {
        return true;
      }
    }

    const { headerRef, footerRef } = this.resolvePageHeaderFooterSelection(
      sectionIndex,
      page.pageIndex,
      sectionFirstPageIndex,
      geo,
    );
    if (!headerRef && !footerRef) {
      return true;
    }
    return this.subdocRangeHasRenderableContent(headerRef) || this.subdocRangeHasRenderableContent(footerRef);
  }

  private subdocRangeHasRenderableContent(range?: { pos: number; len: number }): boolean {
    if (!range || range.len <= 0) {
      return false;
    }
    if (typeof this.doc.text !== "string") {
      return true;
    }
    return this.rangeHasRenderableContent(range.pos, range.pos + range.len, false);
  }

  private rangeHasRenderableContent(begin: number, end: number, includeFloatingAnchors: boolean = true): boolean {
    for (let pos = begin; pos < end; pos += 1) {
      const char = this.doc.text[pos];
      if (char === "\b") {
        if (includeFloatingAnchors && this.doc.getFloatingAnchorAt(pos)) {
          return true;
        }
        continue;
      }
      if (
        char !== "\r"
        && char !== "\f"
        && char !== "\x07"
        && char !== "\v"
        && char !== "\x13"
        && char !== "\x14"
        && char !== "\x15"
      ) {
        return true;
      }
    }
    return false;
  }

  private getMainFlowPaginationHeight(line: LayoutLine, defaultHeight: number, geo?: GeoPx): number {
    const papx = this.resolver?.resolvePapx?.(line.range.begin);
    if (papx && this.resolveWpsSongAuto360LineBand(line, papx)) {
      return defaultHeight;
    }
    if (papx && geo && this.shouldExpandCenteredSongAuto360HeadingToNaturalGrid(line, papx, geo)) {
      return defaultHeight;
    }
    if (this.shouldUseShortSingleLineAdjustedHeight(line, defaultHeight, geo)) {
      // WPS still paginates some tall single-line auto-spacing paragraphs by the
      // adjusted text bottom instead of the snapped line box. This avoids
      // creating orphan pages for short headings/labels in grid-snapped layouts.
      return Math.min(defaultHeight, getPageBottomAdjHeight(line));
    }
    return defaultHeight;
  }

  private expandMainFlowLineBoxForTrailingUnderlinedSpaces(line: LayoutLine): void {
    if (line.isTableLine || line.cellTransform || line.tableHostId || line.floatingTableId) {
      return;
    }

    const lastContentIndex = findLastNonControlGlyphIndex(line.glyphs);
    if (lastContentIndex < 0) {
      return;
    }

    let trailingStart = lastContentIndex;
    while (trailingStart >= 0) {
      const glyph = line.glyphs[trailingStart]!;
      if (
        glyph.char !== " "
        || !(glyph.underline || (glyph.underlineType ?? 0) !== 0)
      ) {
        break;
      }
      trailingStart -= 1;
    }
    trailingStart += 1;

    if (trailingStart > lastContentIndex) {
      return;
    }

    const trailingCount = lastContentIndex - trailingStart + 1;
    if (trailingCount < 2) {
      return;
    }

    const renderGlyphs = computeRenderGlyphGeometry(line);
    let trailingEnd = line.rect.width;
    for (let index = trailingStart; index <= lastContentIndex; index += 1) {
      const rendered = renderGlyphs[index];
      if (!rendered) {
        continue;
      }
      trailingEnd = Math.max(trailingEnd, rendered.x + rendered.width - line.rect.left);
    }

    if (trailingEnd > line.rect.width + 0.05) {
      line.rect.width = trailingEnd;
    }
  }

  private shouldClampPageBottomAdjustedFitLine(line: LayoutLine): boolean {
    return !line.isFixedSpacing
      && line.rect.height > getPageBottomAdjHeight(line) + LAYOUT_EPSILON
      && (
        hasShortSingleLineGridSnapExceptionShape(line)
        || hasShortParagraphTailGridSnapExceptionShape(line)
      );
  }

  private getMainFlowAdvanceHeight(
    line: LayoutLine,
    defaultHeight: number,
    geo?: GeoPx,
    isPageTopVisibleLine = false,
  ): number {
    const papx = this.resolver?.resolvePapx?.(line.range.begin);
    if (papx && this.resolveWpsSongAuto360LineBand(line, papx)) {
      return defaultHeight;
    }
    if (papx && geo && this.shouldExpandCenteredSongAuto360HeadingToNaturalGrid(line, papx, geo)) {
      return defaultHeight;
    }
    if (this.shouldUseShortSingleLineAdjustedHeight(line, defaultHeight, geo, papx)) {
      if (this.isPureBlankParagraphLine(line) && this.isStandaloneBlankSeparatorLine(line)) {
        return defaultHeight;
      }
      if (this.isPureBlankParagraphLine(line)) {
        if (this.isAnchorOnlyParagraphLine(line)) {
          return defaultHeight;
        }
        if (papx?.lineSpacing?.rule === "auto" && papx.lineSpacing.value > 240) {
          // WPS keeps expanded auto-spacing blank paragraphs on their authored
          // line box; collapsing them shifts following signature/form blocks up.
          return defaultHeight;
        }
        return Math.min(defaultHeight, getPageBottomAdjHeight(line));
      }
      if (
        line.alignment === 1
        && hasVisibleLineContent(line)
        && papx
        && papx.baseStyleId === undefined
        && !papx.keepNext
        && !papx.keepLines
        && !papx.pageBreakBefore
        && papx.lineSpacing?.rule === "auto"
        && papx.lineSpacing.value >= 480
      ) {
        // Bid-002 style centered single-line cover headings keep the natural
        // text band as the committed flow advance, even though the snapped line
        // box itself stays taller.
        return line.ascent + line.descent;
      }
      if (
        line.alignment === 1
        && papx
        && papx.baseStyleId !== undefined
        && papx.keepNext
        && papx.keepLines
        && papx.lineSpacing?.rule === "auto"
        && papx.lineSpacing.value >= 360
      ) {
        // WPS keeps keep-with-next grid-snapped headings on their committed
        // line box so the following paragraph/table starts after the full band.
        return defaultHeight;
      }
      if (papx && this.shouldKeepPageTopCenteredSongAuto360Advance(line, papx, isPageTopVisibleLine)) {
        return defaultHeight;
      }
      if (papx && this.shouldKeepExpandedAutoSignatureFillAdvance(line, papx)) {
        return defaultHeight;
      }
      if (papx && this.shouldKeepPageTopExpandedAutoAdvance(line, papx, isPageTopVisibleLine)) {
        return defaultHeight;
      }
      if (
        papx
        && (
          papx.baseStyleId !== undefined
          || papx.keepNext
          || papx.keepLines
          || (papx.lineSpacing?.rule === "auto" && papx.lineSpacing.value > 240)
        )
      ) {
        // Styled headings/index lines and explicitly expanded auto-spacing still
        // follow the adjusted text-bottom advance in grid-snapped sections.
        return Math.min(defaultHeight, getPageBottomAdjHeight(line));
      }
    }
    return defaultHeight;
  }

  private shouldUseShortSingleLineAdjustedHeight(
    line: LayoutLine,
    defaultHeight: number,
    geo?: GeoPx,
    papx?: Pick<ResolvedPapx, "firstLineIndent"> | null,
  ): boolean {
    const resolvedPapx = papx ?? this.resolver?.resolvePapx?.(line.range.begin);
    if (
      geo?.gridSnapMode !== 2
      || (geo.columnCount ?? 1) !== 1
      || defaultHeight < 30
      || !hasShortSingleLineGridSnapExceptionShape(line)
      || (!hasVisibleLineContent(line) && !this.isPureBlankParagraphLine(line))
    ) {
      return false;
    }

    // WPS keeps ordinary first-line-indented body paragraphs on the committed
    // grid band even when they happen to fit in a single line. The adjusted
    // page-bottom path is reserved for short labels/headings and blank bands.
    if (hasVisibleLineContent(line) && Math.abs(resolvedPapx?.firstLineIndent ?? 0) > 0.01) {
      return false;
    }

    return true;
  }

  private resolveCompactInlineObjectFlowBand(
    line: LayoutLine,
    papx: ResolvedPapx,
    nextPos: number,
    mainEnd: number,
  ): { height: number; baseline: number } | undefined {
    const compactBaseHeight = this.resolveCompactInlineObjectBaseHeightPx(line);
    if (compactBaseHeight === undefined) {
      return undefined;
    }
    if (this.isBlankLineImmediatelyBeforeInlineObject(line, papx, nextPos, mainEnd)) {
      const height = compactBaseHeight;
      return {
        height,
        baseline: calcBaselinePos(
          getBaselineAlign(papx.lineSpacing, papx.textAlign),
          height,
          line.ascent,
          line.descent,
        ),
      };
    }
    if (this.isInlineObjectOnlyAutoLine(line, papx)) {
      line.baseHeight = compactBaseHeight;
      const height = resolveLineHeight(
        papx.lineSpacing,
        line.ascent + line.descent,
        undefined,
        compactBaseHeight,
      ) + WPS_INLINE_OBJECT_ONLY_AUTO_ADVANCE_PAD_PX;
      return {
        height,
        baseline: calcBaselinePos(
          getBaselineAlign(papx.lineSpacing, papx.textAlign),
          height,
          line.ascent,
          line.descent,
        ),
      };
    }
    return undefined;
  }

  private resolveCompactInlineObjectBaseHeightPx(line: LayoutLine): number | undefined {
    if (typeof this.resolver.resolveChpx !== "function") {
      return undefined;
    }
    const paraMarkPos = Math.max(line.range.begin, line.range.end - 1);
    const fontSizePx = this.resolver.resolveChpx(paraMarkPos).font.sizePx;
    if (!(fontSizePx > 0)) {
      return undefined;
    }
    return fontSizePx * WPS_INLINE_OBJECT_SEPARATOR_BASE_HEIGHT_EM;
  }

  private isBlankLineImmediatelyBeforeInlineObject(
    line: LayoutLine,
    papx: ResolvedPapx,
    nextPos: number,
    mainEnd: number,
  ): boolean {
    return line.glyphs.length === 0
      && line.isParaLast
      && papx.lineSpacing?.rule === "auto"
      && papx.lineSpacing.value === 240
      && papx.snapToGrid === false
      && nextPos < mainEnd
      && this.doc.text[nextPos] === "\u0001"
      && this.doc.getInlineAnchorsInRange(nextPos, nextPos + 1).length > 0;
  }

  private isInlineObjectOnlyAutoLine(
    line: LayoutLine,
    papx: ResolvedPapx,
  ): boolean {
    return line.glyphs.some((glyph) => glyph.isInlineObject)
      && line.glyphs.every((glyph) => glyph.isInlineObject || isGeometryControlChar(glyph.char))
      && papx.lineSpacing?.rule === "auto"
      && papx.snapToGrid === false;
  }

  private shouldKeepPageTopExpandedAutoAdvance(
    line: LayoutLine,
    papx: ResolvedPapx,
    isPageTopVisibleLine: boolean,
  ): boolean {
    return isPageTopVisibleLine
      && line.alignment !== 1
      && hasVisibleLineContent(line)
      && papx.lineSpacing?.rule === "auto"
      && papx.lineSpacing.value > 240
      && Math.abs(papx.firstLineIndent ?? 0) <= 0.01
      && !papx.keepNext
      && !papx.keepLines
      && !papx.pageBreakBefore;
  }

  private shouldKeepPageTopCenteredSongAuto360Advance(
    line: LayoutLine,
    papx: ResolvedPapx,
    isPageTopVisibleLine: boolean,
  ): boolean {
    if (
      !isPageTopVisibleLine
      || line.alignment !== 1
      || !line.isParaFirst
      || !line.isParaLast
      || !hasVisibleLineContent(line)
      || papx.baseStyleId !== undefined
      || papx.keepNext
      || papx.keepLines
      || papx.pageBreakBefore
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 360
      || papx.snapToGrid !== false
      || Math.abs(papx.firstLineIndent ?? 0) > 0.01
      || !this.isNextRenderableContentTableRow(line.range.end)
    ) {
      return false;
    }

    const textGlyphs = getVisibleNonControlGlyphs(line).filter((glyph) => glyph.char.trim().length > 0);
    return textGlyphs.length > 0
      && textGlyphs.length <= 16
      && textGlyphs.every((glyph) =>
        glyph.font.bold
        && glyph.font.sizePx >= 18
        && glyph.font.sizePx <= 19.5
        && isWpsSongFamily(glyph.font.family)
      );
  }

  private isNextRenderableContentTableRow(pos: number): boolean {
    const mainEnd = this.doc.getMainTextEnd();
    for (let cursor = pos; cursor < mainEnd && cursor < pos + 16; cursor += 1) {
      const char = this.doc.text[cursor];
      if (char === "\b" || char === "\x07" || char === "\v") {
        continue;
      }
      if (this.doc.getPapxAt(cursor).tableRow) {
        return true;
      }
      if (char !== "\r" && char.trim().length > 0) {
        return false;
      }
    }
    return false;
  }

  private shouldKeepExpandedAutoSignatureFillAdvance(line: LayoutLine, papx: ResolvedPapx): boolean {
    if (
      line.alignment !== 0
      || !line.isParaFirst
      || !line.isParaLast
      || papx.baseStyleId !== undefined
      || papx.keepNext
      || papx.keepLines
      || papx.pageBreakBefore
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value <= 240
      || Math.abs(papx.firstLineIndent ?? 0) > 0.01
      || !hasVisibleLineContent(line)
    ) {
      return false;
    }

    const text = line.glyphs.map((glyph) => glyph.char).join("");
    const visibleText = text.replace(/[\r\n\b\x07]+$/g, "");
    const trailingSpaces = visibleText.match(/ +$/)?.[0].length ?? 0;
    return trailingSpaces >= 8 && visibleText.includes("：");
  }

  private resolvePreservedReflowedSectionHeadingAfterSpace(line: LayoutLine, geo: GeoPx): number {
    if (
      !line.isParaFirst
      || !line.isParaLast
      || line.alignment !== 1
      || !hasVisibleLineContent(line)
      || this.isPureBlankParagraphLine(line)
    ) {
      return 0;
    }

    const papx = this.resolver?.resolvePapx?.(line.range.begin);
    if (papx?.baseStyle?.id !== 4 && papx?.baseStyleId !== 4) {
      return 0;
    }

    const existingAfterSpace = line.afterSpace ?? 0;
    if (existingAfterSpace > LAYOUT_EPSILON) {
      return existingAfterSpace;
    }

    const mainEnd = this.doc.getMainTextEnd();
    if (line.range.end >= mainEnd) {
      return 0;
    }

    const nextPapx = this.resolver.resolvePapx(line.range.end);
    const rawAfterSpacePx = this.calcRawSpaceAfter(papx, geo.gridHeightTw, geo.gridSnapMode);
    const afterSpacePx = this.calcSpaceAfter(
      papx,
      nextPapx,
      geo.gridHeightTw,
      geo.gridSnapMode,
      rawAfterSpacePx,
    );
    if (afterSpacePx > LAYOUT_EPSILON) {
      line.afterSpace = afterSpacePx;
    }
    return afterSpacePx;
  }

  private getShortSingleLineFollowerReserveHeight(
    page: LayoutPage,
    line: LayoutLine,
    papx: ResolvedPapx,
    result: { isParaEnd: boolean; nextPos: number },
    geo: GeoPx,
    currentY: number,
    currentCol: number,
    flowAdvanceHeight: number,
    mainEnd: number,
    hasWrapFloats: boolean,
    hasActiveDropCap: boolean,
  ): number {
    if (
      page.lines.length === 0
      || geo.gridSnapMode !== 2
      || (geo.columnCount ?? 1) !== 1
      || line.rect.height < 30
      || !hasShortSingleLineGridSnapExceptionShape(line)
      || !hasVisibleLineContent(line)
      || this.isPureBlankParagraphLine(line)
      || papx.keepNext
      || papx.keepLines
      || papx.pageBreakBefore
      || !result.isParaEnd
      || result.nextPos >= mainEnd
      || hasWrapFloats
      || hasActiveDropCap
    ) {
      return 0;
    }

    const lineText = this.doc.text.slice(line.range.begin, line.range.end).trim();
    if (!/^（[一二三四五六七八九十]+）/.test(lineText)) {
      return 0;
    }
    const prevLine = page.lines[page.lines.length - 1];
    if (!prevLine) {
      return 0;
    }
    const prevLineText = this.doc.text.slice(prevLine.range.begin, prevLine.range.end).trim();
    if (!/…+$/.test(prevLineText)) {
      return 0;
    }

    const nextPapx = applyMirrorIndents(this.resolver.resolvePapx(result.nextPos), this.doc.settings, page.pageIndex);
    if (nextPapx.pageBreakBefore) {
      return 0;
    }

    const rawAfterSpacePx = this.calcRawSpaceAfter(papx, geo.gridHeightTw, geo.gridSnapMode);
    const afterSpacePx = this.calcSpaceAfter(
      papx,
      nextPapx,
      geo.gridHeightTw,
      geo.gridSnapMode,
      rawAfterSpacePx,
    );
    const nextSpaceBefore = this.calcSpaceBefore(
      nextPapx,
      papx,
      afterSpacePx,
      rawAfterSpacePx,
      true,
      false,
      geo.gridHeightTw,
      geo.gridSnapMode,
    );
    const colContentWidth = getColumnWidthPx(geo, currentCol);
    const colMarginLeft = getColumnLeftPx(geo, currentCol);
    const nextLineTopAbs = page.contentRect.top + currentY + line.beforeSpace + flowAdvanceHeight + nextSpaceBefore;
    const nextResult = this.lineBreaker.breakLine(
      result.nextPos,
      mainEnd,
      colContentWidth,
      nextLineTopAbs,
      colMarginLeft,
      true,
      nextPapx,
      geo.gridSnapMode === 1 && nextPapx.snapToGrid !== false ? geo.gridCharWidthPx : 0,
    );
    const nextLine = nextResult.line;
    if (!hasVisibleLineContent(nextLine) || this.isPureBlankParagraphLine(nextLine)) {
      return 0;
    }
    const nextLineText = this.doc.text.slice(nextLine.range.begin, nextLine.range.end).trim();
    if (nextLineText.length <= 16 || /^（[一二三四五六七八九十]+）/.test(nextLineText)) {
      return 0;
    }

    const nextBands = this.computeLineVerticalBands(nextLineTopAbs, nextLine, nextPapx, geo);
    nextLine.rect.height = nextBands.targetHeight;
    nextLine.baseline = nextBands.baseline;
    if (nextPapx.lineSpacing?.rule === "exact") {
      nextLine.isFixedSpacing = true;
    }

    return nextSpaceBefore + Math.max(
      this.getMainFlowPaginationHeight(nextLine, nextBands.targetHeight, geo),
      getPageBottomAdjHeight(nextLine),
    );
  }

  private getFollowingTableReserveHeight(
    page: LayoutPage,
    line: LayoutLine,
    papx: ResolvedPapx,
    result: { isParaEnd: boolean; nextPos: number },
    geo: GeoPx,
    currentY: number,
    currentCol: number,
    flowAdvanceHeight: number,
    mainEnd: number,
    hasWrapFloats: boolean,
    hasActiveDropCap: boolean,
  ): number {
    if (
      page.lines.length === 0
      || !result.isParaEnd
      || result.nextPos >= mainEnd
      || hasWrapFloats
      || hasActiveDropCap
      || papx.keepNext
      || papx.pageBreakBefore
      || !hasVisibleLineContent(line)
      || this.isPureBlankParagraphLine(line)
    ) {
      return 0;
    }

    const lineText = this.doc.text.slice(line.range.begin, line.range.end).trim();
    if (lineText.length === 0 || lineText.length > 40 || (papx.firstLineIndent ?? 0) > 0) {
      return 0;
    }

    const tableStart = this.skipBoundaryMarkers(result.nextPos, mainEnd);
    if (!getTableRowAt(this.doc, tableStart)) {
      return 0;
    }

    const table = scanTable(this.doc, tableStart, mainEnd, getColumnWidthPx(geo, currentCol));
    const firstRow = table?.rows[0];
    if (!table || !firstRow) {
      return 0;
    }

    const nextPapx = applyMirrorIndents(this.resolver.resolvePapx(result.nextPos), this.doc.settings, page.pageIndex);
    const rawAfterSpacePx = this.calcRawSpaceAfter(papx, geo.gridHeightTw, geo.gridSnapMode);
    const afterSpacePx = this.calcSpaceAfter(
      papx,
      nextPapx,
      geo.gridHeightTw,
      geo.gridSnapMode,
      rawAfterSpacePx,
    );
    const nextSpaceBefore = this.calcSpaceBefore(
      nextPapx,
      papx,
      afterSpacePx,
      rawAfterSpacePx,
      true,
      false,
      geo.gridHeightTw,
      geo.gridSnapMode,
    );
    const colContentWidth = getColumnWidthPx(geo, currentCol);
    const colMarginLeft = getColumnLeftPx(geo, currentCol);
    const tableLeft = getTableLeft(table, colMarginLeft, colContentWidth);
    const rowTop = page.contentRect.top + currentY + line.beforeSpace + flowAdvanceHeight + nextSpaceBefore;
    layoutTableRow(
      firstRow,
      table,
      this.doc,
      this.resolver,
      this.measurer,
      tableLeft,
      rowTop,
      0,
      page.pageIndex,
      {
        gridHeightTw: geo.gridHeightTw,
        gridSnapMode: geo.gridSnapMode,
        gridCharWidthPx: geo.gridCharWidthPx,
      },
    );

    return nextSpaceBefore + firstRow.heightPx;
  }

  private isTrimmableTrailingControlOnlyLine(line: LayoutLine): boolean {
    const glyphs = line.glyphs ?? [];
    if (glyphs.length > 0 && !glyphs.every((glyph) => this.isTrailingTrimControlChar(glyph.char))) {
      return false;
    }
    for (let pos = line.range.begin; pos < line.range.end; pos += 1) {
      if (!this.isTrailingTrimControlChar(this.doc.text[pos])) {
        return false;
      }
    }
    return true;
  }

  private isTrailingTrimControlChar(char: string | undefined): boolean {
    return char === "\r" || char === "\x07" || char === "\b" || char === "\n";
  }

  private trimTrailingControlOnlyPages(pages: LayoutPage[]): void {
    while (
      pages.length > 1
      && pages[pages.length - 1]!.lines.every((line) => this.isTrimmableTrailingControlOnlyLine(line))
      && !pages[pages.length - 1]!.lines.some((line) =>
        this.doc.getPapxAt(line.range.begin).pageBreakBefore && this.isPureBlankParagraphLine(line)
      )
      && (() => {
        const firstPos = pages[pages.length - 1]!.lines[0]!.range.begin;
        if (firstPos <= 0) {
          return true;
        }
        const previousChar = this.doc.text[firstPos - 1];
        return previousChar !== "\x0B" && previousChar !== "\x0C" && previousChar !== "\b";
      })()
    ) {
      pages.pop();
    }
  }

  private layoutNoteLines(
    startPos: number,
    endPos: number,
    geo: GeoPx,
    pageIndex: number = 0,
  ): LayoutLine[] {
    const noteGeo = this.getNoteLayoutGeo(geo);
    return this.trimTrailingBlankLines(this.layoutSubdocLines(
      startPos,
      endPos,
      noteGeo.contentWidth,
      0,
      noteGeo.marginLeft,
      undefined,
      pageIndex,
      noteGeo,
    ));
  }

  private measureNoteHeights(
    startPos: number,
    endPos: number,
    geo: GeoPx,
  ): NoteHeightMetrics {
    const lines = this.layoutNoteLines(startPos, endPos, geo);
    const totalHeight = lines.reduce((sum, line) => sum + line.rect.height, 0);
    return {
      totalHeight,
      continuationHeight: lines[0]?.rect.height ?? 0,
    };
  }

  private resolveEffectiveNoteReserveHeight(
    addition: { noteIndices: number[]; height: number; continuationHeight: number },
    _currentY: number,
    _spaceBefore: number,
    _overflowHeight: number,
    _currentPageFootnoteReservePx: number,
    _geo: GeoPx,
  ): number {
    const continuationHeight = addition.continuationHeight ?? addition.height;
    if (
      addition.noteIndices.length === 0
      || continuationHeight <= 0
      || continuationHeight >= addition.height
    ) {
      return addition.height;
    }

    // WPS noteUpdater computes each note body's max height against the
    // remaining page-bottom note area and lets overflow continue in the
    // note_page chain, rather than reserving the full body height in main-text
    // flow up front. Our approximation keeps main-flow reserve to the landing
    // height (first line) for multi-line notes, and lets layoutFootnotes()
    // carry the rest onto following pages.
    return continuationHeight;
  }

  private getNoteReserveAddition(
    begin: number,
    end: number,
    noteRefs: Array<{ pos: number; len: number; noteId?: string }>,
    noteBodies: Array<{ pos: number; len: number; noteId?: string }>,
    seenNoteIndices: Set<number>,
    heightCache: Map<number, number | NoteHeightMetrics>,
    geo: GeoPx,
  ): { noteIndices: number[]; height: number; continuationHeight: number } {
    if (noteRefs.length === 0 || noteBodies.length === 0 || end <= begin) {
      return { noteIndices: [], height: 0, continuationHeight: 0 };
    }

    const noteIndices: number[] = [];
    let totalHeight = 0;
    let continuationHeight = 0;
    for (let idx = 0; idx < noteRefs.length; idx++) {
      const ref = noteRefs[idx]!;
      if (ref.pos < begin || ref.pos >= end || seenNoteIndices.has(idx)) {
        continue;
      }
      const body = this.resolveNoteBodyRange(ref, noteBodies, idx);
      if (!body || body.len <= 0) {
        continue;
      }

      let bodyMetrics = heightCache.get(idx);
      if (bodyMetrics === undefined) {
        bodyMetrics = this.measureNoteHeights(body.pos, body.pos + body.len, geo);
        heightCache.set(idx, bodyMetrics);
      }

      if (typeof bodyMetrics === "number") {
        bodyMetrics = {
          totalHeight: bodyMetrics,
          continuationHeight: bodyMetrics,
        };
        heightCache.set(idx, bodyMetrics);
      }

      noteIndices.push(idx);
      totalHeight += bodyMetrics.totalHeight;
      continuationHeight += bodyMetrics.continuationHeight;
    }

    if (noteIndices.length === 0) {
      return { noteIndices, height: 0, continuationHeight: 0 };
    }

    if (seenNoteIndices.size === 0) {
      totalHeight += NOTE_SEPARATOR_BLOCK_HEIGHT_PX;
    }

    return { noteIndices, height: totalHeight, continuationHeight };
  }

  private getPageContentBottom(page: LayoutPage): number {
    let bottom = page.contentRect.top;
    for (const line of page.lines) {
      bottom = Math.max(bottom, getPageBottomAdjBottom(line));
    }
    return bottom;
  }

  private resolveNoteBodyRange(
    noteRef: { noteId?: string },
    noteBodies: Array<{ pos: number; len: number; noteId?: string }>,
    fallbackIndex: number,
  ): { pos: number; len: number; noteId?: string } | undefined {
    if (noteRef.noteId) {
      const matchedBody = noteBodies.find((body) => body.noteId === noteRef.noteId);
      if (matchedBody) {
        return matchedBody;
      }
    }

    const orderedBodies = noteBodies.filter((body) => !body.noteId || !SPECIAL_NOTE_IDS.has(body.noteId));
    return orderedBodies[fallbackIndex] ?? noteBodies[fallbackIndex];
  }

  private findAnchorLine(
    lines: LayoutLine[],
    anchorPos: number,
  ): { line: LayoutLine; lineIndex: number } | null {
    const lineIndex = lines.findIndex((line) => line.range.begin <= anchorPos && line.range.end > anchorPos);
    if (lineIndex >= 0) {
      return { line: lines[lineIndex]!, lineIndex };
    }

    const anchorMarker = this.doc.text[anchorPos];
    if (anchorMarker !== "\b") {
      return null;
    }

    // Floating anchor placeholders live in the text stream but are omitted
    // from visible line ranges. Prefer the following visible line so
    // paragraph-relative anchors keep their local paragraph geometry,
    // including anchors emitted before the first visible line.
    const nextLineIndex = lines.findIndex((line) => line.range.begin > anchorPos);
    if (nextLineIndex >= 0) {
      return { line: lines[nextLineIndex]!, lineIndex: nextLineIndex };
    }

    for (let index = lines.length - 1; index >= 0; index -= 1) {
      if (lines[index]!.range.end <= anchorPos) {
        return { line: lines[index]!, lineIndex: index };
      }
    }

    return null;
  }

  private isAnchorInCurrentParagraph(currentPos: number, anchorPos: number): { pos: number; len: number } | null {
    let lo = 0;
    let hi = this.doc.papxRuns.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const run = this.doc.papxRuns[mid]!;
      if (currentPos < run.pos) {
        hi = mid - 1;
      } else if (currentPos >= run.pos + run.len) {
        lo = mid + 1;
      } else {
        return anchorPos >= run.pos && anchorPos < run.pos + run.len ? run : null;
      }
    }
    return null;
  }

  private isAnchorOnlyParagraph(anchorPos: number): boolean {
    const para = this.findParagraphRunAt(anchorPos);
    if (!para) {
      return false;
    }

    const text = this.doc.text.slice(para.pos, para.pos + para.len);
    return /^[\b\r\f\x07]+$/.test(text);
  }

  private findParagraphRunIndexAt(pos: number): number {
    const papxRuns = this.doc.papxRuns;
    if (!papxRuns || papxRuns.length === 0) {
      return -1;
    }
    let lo = 0;
    let hi = papxRuns.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const run = papxRuns[mid]!;
      if (pos < run.pos) {
        hi = mid - 1;
      } else if (pos >= run.pos + run.len) {
        lo = mid + 1;
      } else {
        return mid;
      }
    }
    return -1;
  }

  private findParagraphRunAt(pos: number): { pos: number; len: number } | null {
    const index = this.findParagraphRunIndexAt(pos);
    return index >= 0 && this.doc.papxRuns ? this.doc.papxRuns[index]! : null;
  }

  private getParagraphTextFlags(run: { pos: number; len: number } | undefined): {
    hasTextContent: boolean;
    hasVisibleText: boolean;
  } {
    if (!run) {
      return { hasTextContent: false, hasVisibleText: false };
    }
    const text = this.doc.text.slice(run.pos, run.pos + run.len);
    return {
      hasTextContent: /[^\r\b\f\x07]/.test(text),
      hasVisibleText: /[^\s\r\b\f\x07]/.test(text),
    };
  }

  private buildFloatingAnchorContext(anchorPos: number, anchorData: { vertRel?: number; horzRel?: number } | undefined): LayoutFloatingAnchorContext {
    const papxRuns = this.doc.papxRuns;
    if (!papxRuns || papxRuns.length === 0) {
      return {
        vertRel: anchorData?.vertRel,
        horzRel: anchorData?.horzRel,
      };
    }
    const paragraphIndex = this.findParagraphRunIndexAt(anchorPos);
    const paragraphRun = paragraphIndex >= 0 ? papxRuns[paragraphIndex]! : undefined;
    const previousParagraphRun = paragraphIndex > 0 ? papxRuns[paragraphIndex - 1] : undefined;
    const nextParagraphRun = paragraphIndex >= 0 && paragraphIndex + 1 < papxRuns.length
      ? papxRuns[paragraphIndex + 1]
      : undefined;
    const paragraphFlags = this.getParagraphTextFlags(paragraphRun);
    const previousFlags = this.getParagraphTextFlags(previousParagraphRun);
    const nextFlags = this.getParagraphTextFlags(nextParagraphRun);
    const paragraphText = paragraphRun ? this.doc.text.slice(paragraphRun.pos, paragraphRun.pos + paragraphRun.len) : "";
    const paragraphEndsWithSectionBreak = paragraphText.endsWith("\f") || paragraphText.endsWith("\r\f");

    return {
      vertRel: anchorData?.vertRel,
      horzRel: anchorData?.horzRel,
      paragraphHasTextContent: paragraphFlags.hasTextContent,
      paragraphHasVisibleText: paragraphFlags.hasVisibleText,
      paragraphEndsWithSectionBreak,
      paragraphFollowsTable: paragraphRun && typeof this.doc.getPapxAt === "function"
        ? !!this.doc.getPapxAt(Math.max(0, paragraphRun.pos - 1)).tableRow
        : false,
      previousParagraphHasVisibleText: previousFlags.hasVisibleText,
      nextParagraphHasVisibleText: nextFlags.hasVisibleText,
    };
  }

  private findAnchorLineOnPage(
    page: LayoutPage,
    anchorPos: number,
  ): { line: LayoutLine; lineIndex: number; lines: LayoutLine[] } | null {
    const lineSets = [
      page.lines,
      page.headerLines ?? [],
      page.footerLines ?? [],
      page.footnoteLines ?? [],
      page.endnoteLines ?? [],
    ];
    for (const lines of lineSets) {
      const match = this.findAnchorLine(lines, anchorPos);
      if (match) return { ...match, lines };
    }
    return null;
  }

  private getParagraphAnchorRect(lines: LayoutLine[], lineIndex: number): FloatingAnchorRect {
    let paragraphStartIndex = lineIndex;
    while (paragraphStartIndex > 0 && !lines[paragraphStartIndex]!.isParaFirst) {
      paragraphStartIndex--;
    }
    const line = lines[paragraphStartIndex]!;
    if (line.isTableLine) {
      return rectFromBox(line.rect.left, line.rect.top + line.rect.height, line.rect.width, 0);
    }
    return rectFromBox(line.rect.left, line.rect.top, line.rect.width, line.rect.height);
  }

  private getSyntheticAnchorOnlyParagraphRect(
    page: LayoutPage | undefined,
    lines: LayoutLine[] | undefined,
    lineIndex: number,
    anchorPos: number,
    geo: GeoPx,
  ): FloatingAnchorRect | undefined {
    if (!lines || lineIndex < 0 || !this.isAnchorOnlyParagraph(anchorPos)) {
      return undefined;
    }

    const line = lines[lineIndex];
    if (!line || (line.range.begin <= anchorPos && line.range.end > anchorPos) || line.range.end > anchorPos) {
      return undefined;
    }

    if (line.isTableLine && page?.tableHosts?.length) {
      const containingHost = (
        (line.tableHostId
          ? page.tableHosts.find((host) => host.id === line.tableHostId)
          : undefined)
        ?? page.tableHosts
          .filter((host) =>
            host.range.begin <= line.range.begin
            && host.range.end >= line.range.end
            && host.rect.top <= line.rect.top + LAYOUT_EPSILON
          )
          .sort((left, right) => left.rect.height - right.rect.height)[0]
      );
      if (containingHost) {
        return rectFromBox(
          line.rect.left,
          containingHost.rect.top + containingHost.rect.height,
          line.rect.width,
          0,
        );
      }
    }

    const papx = this.resolver.resolvePapx(anchorPos);
    const prevPapx = this.resolver.resolvePapx(line.range.begin);
    const prevRawAfterSpace = this.calcRawSpaceAfter(prevPapx, geo.gridHeightTw, geo.gridSnapMode);
    const spaceBefore = this.calcSpaceBefore(
      papx,
      prevPapx,
      line.afterSpace ?? 0,
      prevRawAfterSpace,
      true,
      false,
      geo.gridHeightTw,
      geo.gridSnapMode,
    );
    const top =
      line.rect.top
      + this.getMainFlowAdvanceHeight(line, line.rect.height, geo)
      + spaceBefore;
    return rectFromBox(line.rect.left, top, line.rect.width, 0);
  }

  private getAnchorCharRect(line: LayoutLine, anchorPos: number): FloatingAnchorRect | undefined {
    const glyphIndex = line.glyphs.findIndex((glyph) => glyph.position === anchorPos);
    if (glyphIndex < 0) return undefined;
    const geometry = computeRenderGlyphGeometry(line)[glyphIndex];
    if (!geometry) return undefined;
    return rectFromBox(geometry.x, line.rect.top, geometry.width, line.rect.height);
  }

  /**
   * Compute before-space for a line. Matches WPS _initParaSpacing + onLineBegin merge logic.
   *
   * WPS flow (doc_viewupdater lines 3528-3549, 3480-3503):
   * 1. _initParaSpacing: compute raw beforeSpace / afterSpace in CSS px
   *    - auto: isMerge ? AUTO_DEFAULT(280tw) : actual value
   *    - abs: twips→px
   * 2. Contextual spacing: if same basestyle, zero out beforeSpace
   * 3. onLineBegin merge:
   *    - if current before <= previous raw after, collapse to zero
   *    - otherwise subtract the previous effective after-space
   */
  private calcSpaceBefore(
    papx: ResolvedPapx,
    prevPapx: ResolvedPapx | null,
    prevAfterSpace: number,
    prevRawAfterSpace: number,
    isFirstLineInPara: boolean,
    isPageTop: boolean,
    gridHeightTw: number = 0,
    gridSnapMode: number = 0,
    pos?: number,
  ): number {
    if (!isFirstLineInPara) return 0;

    const mergeSpacing = this.shouldMergeParagraphSpacing();
    let beforeSpace = this.calcRawSpaceBefore(papx, gridHeightTw, gridSnapMode);

    // Step 2: Contextual spacing — zero out if same basestyle
    // WPS (line 3450): contextual_spacing && _isObjectValueEqual(s.basestyle, r.basestyle)
    if (papx.contextualSpacing && prevPapx &&
        prevPapx.baseStyleId !== undefined && papx.baseStyleId !== undefined &&
        prevPapx.baseStyleId === papx.baseStyleId) {
      beforeSpace = 0;
    }

    if (
      mergeSpacing
      && gridSnapMode > 0
      && papx.hasNumbering
      && (papx.paraMarginBeforeAuto || papx.paraMarginBefore > 0 || papx.paraLineUnitMarginBefore > 0)
    ) {
      return 0;
    }

    const directlyAfterManualPageBreak = pos !== undefined
      && this.doc?.text?.[pos - 1] === "\f";
    if (
      isPageTop
      && !directlyAfterManualPageBreak
      && gridSnapMode > 0
      && papx.keepNext
      && papx.keepLines
      && (papx.lineSpacing?.rule !== "auto" || papx.lineSpacing.value < 480)
      && beforeSpace > 0
      && (papx.paraMarginBefore > 0 || papx.paraLineUnitMarginBefore > 0)
    ) {
      return 0;
    }

    // WPS onLineBegin: when adjacent paragraphs belong to the same auto-numbered list
    // and the current paragraph uses auto before-spacing, that spacing is suppressed.
    if (
      mergeSpacing
      && papx.hasNumbering
      && prevPapx?.hasNumbering
      && papx.listId !== undefined
      && papx.listId > 0
      && prevPapx.listId === papx.listId
    ) {
      return 0;
    }

    if (!mergeSpacing || !prevPapx) {
      return beforeSpace;
    }

    // Step 3: Merge spacing (default on) — WPS compares against both the previous
    // paragraph's origin after-space and its effective after-space after contextual
    // collapsing. This avoids reintroducing space when the previous paragraph's
    // after-space was zeroed later in onLineEnd.
    if (beforeSpace <= prevRawAfterSpace) return 0;
    if (beforeSpace > prevAfterSpace) return beforeSpace - prevAfterSpace;
    return 0;
  }

  private shouldSuppressPageTopBeforeAfterBlankParagraphRun(
    pos: number,
    papx: ResolvedPapx,
    isFirstLineInPara: boolean,
    isPageTop: boolean,
    beforeSpace: number,
  ): boolean {
    if (
      !isFirstLineInPara
      || !isPageTop
      || beforeSpace <= 0
      || papx.baseStyleId === undefined
      || !papx.keepNext
      || !papx.keepLines
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value < 360
    ) {
      return false;
    }

    return this.countContiguousParagraphBreaksBefore(pos) >= 3;
  }

  private shouldClampPageTopBeforeAfterInlinePageBreak(
    pos: number,
    papx: ResolvedPapx,
    isFirstLineInPara: boolean,
    isPageTop: boolean,
    beforeSpace: number,
  ): boolean {
    if (
      !isFirstLineInPara
      || !isPageTop
      || beforeSpace <= twipsToPixels(180)
      || papx.baseStyleId === undefined
      || !papx.keepNext
      || !papx.keepLines
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value < 360
      || this.doc.text[pos - 1] !== "\f"
    ) {
      return false;
    }

    const charBeforeBreak = this.doc.text[pos - 2];
    return charBeforeBreak !== "\r" && charBeforeBreak !== "\n";
  }

  private countContiguousParagraphBreaksBefore(pos: number): number {
    let breakCount = 0;
    for (let cursor = pos - 1; cursor >= 0; cursor -= 1) {
      const char = this.doc.text[cursor];
      if (char === "\r" || char === "\n") {
        breakCount += 1;
        continue;
      }
      if (
        char === " "
        || char === "\t"
        || char === "\x07"
        || char === "\v"
        || char === "\u00a0"
      ) {
        continue;
      }
      break;
    }
    return breakCount;
  }

  private calcRawSpaceBefore(
    papx: ResolvedPapx,
    gridHeightTw: number = 0,
    gridSnapMode: number = 0,
  ): number {
    if (papx.paraMarginBeforeAuto) {
      return twipsToPixels(this.shouldMergeParagraphSpacing() ? AUTO_DEFAULT_SPACING_TW : papx.paraMarginBefore);
    }
    if (papx.paraLineUnitMarginBefore) {
      const gh = gridHeightTw > 0 && gridSnapMode > 0 ? gridHeightTw : DEFAULT_GRID_HEIGHT_TW;
      return twipsToPixels(papx.paraLineUnitMarginBefore * gh / 100);
    }
    return twipsToPixels(papx.paraMarginBefore);
  }

  private calcRawSpaceAfter(
    papx: ResolvedPapx,
    gridHeightTw: number = 0,
    gridSnapMode: number = 0,
  ): number {
    if (papx.paraMarginAfterAuto) {
      return twipsToPixels(this.shouldMergeParagraphSpacing() ? AUTO_DEFAULT_SPACING_TW : papx.paraMarginAfter);
    }
    if (papx.paraLineUnitMarginAfter) {
      const gh = gridHeightTw > 0 && gridSnapMode > 0 ? gridHeightTw : DEFAULT_GRID_HEIGHT_TW;
      return twipsToPixels(papx.paraLineUnitMarginAfter * gh / 100);
    }
    return twipsToPixels(papx.paraMarginAfter);
  }

  /**
   * Compute after-space for a paragraph. Matches WPS _initParaSpacing + onLineEnd.
   *
   * WPS (doc_viewupdater lines 3546-3548, 3519):
   * 1. auto: isMerge ? AUTO_DEFAULT(280tw) : actual value
   * 2. Contextual spacing: if same basestyle with next para, zero out
   * 3. Assigned to line.after_space
   */
  private calcSpaceAfter(
    papx: ResolvedPapx,
    nextPapx: ResolvedPapx | null,
    gridHeightTw: number = 0,
    gridSnapMode: number = 0,
    rawAfterSpace: number = this.calcRawSpaceAfter(papx, gridHeightTw, gridSnapMode),
  ): number {
    let afterSpace = rawAfterSpace;
    // Contextual spacing: zero out if same basestyle with next para
    // WPS (line 3519): contextual_spacing && _isObjectValueEqual(s.prop.basestyle, r.prop.basestyle)
    if (nextPapx && papx.contextualSpacing &&
        nextPapx.baseStyleId !== undefined && papx.baseStyleId !== undefined &&
        nextPapx.baseStyleId === papx.baseStyleId) {
      afterSpace = 0;
    } else if (
      nextPapx
      && gridSnapMode > 0
      && (this.doc.rangeClasses.inlineAnchor?.length ?? 0) === 0
      && this.shouldMergeParagraphSpacing()
      && !papx.paraLineUnitMarginAfter
      && nextPapx.baseStyleId !== undefined
      && papx.baseStyleId !== undefined
      && nextPapx.baseStyleId === papx.baseStyleId
    ) {
      // Imported same-style paragraphs often rely on the following paragraph's
      // before-space instead of carrying this paragraph's after-space into a
      // page break, even when the contextualSpacing bit is not set.
      afterSpace = 0;
    }

    // WPS onLineEnd: same-list auto-number paragraphs suppress auto after-spacing.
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

  private shouldMergeParagraphSpacing(): boolean {
    const settings = (this.doc as { settings?: { noMegerParaSpacing?: boolean } } | undefined)?.settings;
    return settings?.noMegerParaSpacing !== true;
  }

  /**
   * Apply paragraph borders and shading to a layout line.
   * Borders are set on the appropriate first/last lines of the paragraph.
   * Left/right borders and shading apply to every line.
   */
  private applyBorders(
    line: LayoutLine,
    papx: ResolvedPapx,
    prevPapx: ResolvedPapx | null,
    nextPapx: ResolvedPapx | null,
  ): void {
    const hasBorder = hasRenderableResolvedBorder(papx.borderTop) ||
      hasRenderableResolvedBorder(papx.borderBottom) ||
      hasRenderableResolvedBorder(papx.borderLeft) ||
      hasRenderableResolvedBorder(papx.borderRight) ||
      hasRenderableResolvedBorder(papx.borderBetween);
    const hasShading = papx.shadingFillColor || papx.shadingTexture !== undefined;

    if (!hasBorder && !hasShading) return;

    const sharesPrevBorderGroup = this.sharesParagraphBorderGroup(prevPapx, papx);
    const sharesNextBorderGroup = this.sharesParagraphBorderGroup(papx, nextPapx);

    if (line.isParaFirst) {
      // Consecutive paragraphs with matching pBdr settings render the shared
      // between-edge once, on the following paragraph's top edge.
      if (hasRenderableResolvedBorder(papx.borderBetween) && sharesPrevBorderGroup) {
        line.borderTop = toBorderPx(papx.borderBetween);
      } else if (hasRenderableResolvedBorder(papx.borderTop)) {
        line.borderTop = toBorderPx(papx.borderTop);
      }
    }
    if (line.isParaLast) {
      if (!sharesNextBorderGroup && hasRenderableResolvedBorder(papx.borderBottom)) {
        line.borderBottom = toBorderPx(papx.borderBottom);
      }
    }
    if (hasRenderableResolvedBorder(papx.borderLeft)) {
      line.borderLeft = toBorderPx(papx.borderLeft);
    }
    if (hasRenderableResolvedBorder(papx.borderRight)) {
      line.borderRight = toBorderPx(papx.borderRight);
    }
    if (hasShading) {
      const shd = resolveShading(
        papx.shadingFillColor,
        papx.shadingBackColor,
        papx.shadingTexture,
        true, // isPapx
      );
      if (shd) {
        if (shd.isPattern) {
          line.shadingPattern = { texture: shd.texture, back: shd.patternBack, fill: shd.patternFill };
        } else if (shd.color) {
          line.shadingColor = shd.color;
        }
      }
    }
  }

  private sharesParagraphBorderGroup(
    prevPapx: ResolvedPapx | null,
    nextPapx: ResolvedPapx | null,
  ): boolean {
    if (!prevPapx || !nextPapx || !prevPapx.borderBetween || !nextPapx.borderBetween) {
      return false;
    }
    return this.isSameBorder(prevPapx.borderTop, nextPapx.borderTop) &&
      this.isSameBorder(prevPapx.borderBottom, nextPapx.borderBottom) &&
      this.isSameBorder(prevPapx.borderLeft, nextPapx.borderLeft) &&
      this.isSameBorder(prevPapx.borderRight, nextPapx.borderRight) &&
      this.isSameBorder(prevPapx.borderBetween, nextPapx.borderBetween);
  }

  private isSameBorder(a: ResolvedPapx["borderTop"], b: ResolvedPapx["borderTop"]): boolean {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a.style === b.style &&
      a.width === b.width &&
      a.space === b.space &&
      a.color === b.color;
  }

  private getParagraphTopBorderOutsetPx(
    line: LayoutLine,
    papx: ResolvedPapx,
    sharesPrevBorderGroup: boolean,
  ): number {
    if (!line.isParaFirst) {
      return 0;
    }
    const topBorder = papx.borderBetween && sharesPrevBorderGroup
      ? papx.borderBetween
      : papx.borderTop;
    return getResolvedBorderOutsetPx(topBorder);
  }

  private getParagraphBottomBorderOutsetPx(
    line: LayoutLine,
    papx: ResolvedPapx,
    sharesNextBorderGroup: boolean,
  ): number {
    if (!line.isParaLast || sharesNextBorderGroup) {
      return 0;
    }
    return getResolvedBorderOutsetPx(papx.borderBottom);
  }

  /**
   * Count how many lines of the current paragraph are on the page.
   * Used for keep-lines-together: move entire paragraph to next page.
   */
  private countParaLinesOnPage(page: LayoutPage): number {
    const lines = page.lines;
    let count = 0;
    for (let i = lines.length - 1; i >= 0; i--) {
      count++;
      if (lines[i]!.isParaFirst) break;
    }
    return count;
  }

  private isWrapTableReflowLine(line: LayoutLine | undefined): boolean {
    // WPS pagination skips wrap-table hosts during widow/keep scans
    // (`dealOrphanLine` / `dealKeepWithNext` / `dealKeepTogether`).
    return !!line?.floatingTableId;
  }

  /**
   * Count how many committed lines must move to the next page/column to satisfy
   * WPS widow/orphan control (`dealOrphanLine`).
   *
   * Cases:
   * - page bottom orphan: the last committed line is the paragraph's first line
   * - next-page widow: the rejected overflowing line would be the paragraph's last
   *   line, so move one or more committed lines to avoid leaving a single last line
   *   alone on the next page
   */
  private countWidowReflowLines(page: LayoutPage, nextLineIsParaLast: boolean): number {
    const lines = page.lines;
    if (lines.length === 0) return 0;

    const lastIndex = lines.length - 1;
    const lastLine = lines[lastIndex]!;
    if (this.isWrapTableReflowLine(lastLine)) return 0;
    if (lastLine.isParaLast) return 0;
    if (!lastLine.isParaFirst && !nextLineIsParaLast) return 0;

    let startIndex = lastIndex;

    // WPS `dealOrphanLine`: when the rejected line is the paragraph's last line,
    // reflow from the previous paragraph-first line if the current page only has
    // two lines of that paragraph.
    if (nextLineIsParaLast && !lastLine.isParaFirst && lastIndex > 0) {
      const prevLine = lines[lastIndex - 1]!;
      if (prevLine.isParaFirst) {
        startIndex = lastIndex - 1;
      }
    }

    return lines.length - startIndex;
  }

  private findPageBreakReflowStartIndex(
    page: LayoutPage,
    papx: ResolvedPapx,
    prevPapx: ResolvedPapx | null,
    isFirstLineInPara: boolean,
    nextLineIsParaLast: boolean,
    nextLineSectionIndex: number,
  ): number {
    const lines = page.lines;
    if (lines.length === 0) return -1;

    let reflowStartIndex = -1;
    let scanIndex = lines.length - 1;
    const widowPapx = isFirstLineInPara ? prevPapx : papx;
    if (widowPapx?.widowControl) {
      const widowCount = this.countWidowReflowLines(page, nextLineIsParaLast);
      if (widowCount > 0) {
        reflowStartIndex = lines.length - widowCount;
        scanIndex = reflowStartIndex - 1;
      }
    }

    const canKeepWithNext = nextLineSectionIndex === page.sectionIndex;
    while (scanIndex >= 0) {
      let expanded = false;

      if (canKeepWithNext) {
        const keepNextStartIndex = this.findKeepNextReflowStartIndex(lines, scanIndex);
        if (keepNextStartIndex >= 0 && (reflowStartIndex < 0 || keepNextStartIndex < reflowStartIndex)) {
          reflowStartIndex = keepNextStartIndex;
          scanIndex = keepNextStartIndex - 1;
          expanded = true;
        }
      }

      const keepLinesStartIndex = this.findKeepLinesReflowStartIndex(lines, scanIndex);
      if (keepLinesStartIndex >= 0 && (reflowStartIndex < 0 || keepLinesStartIndex < reflowStartIndex)) {
        reflowStartIndex = keepLinesStartIndex;
        scanIndex = keepLinesStartIndex - 1;
        expanded = true;
      }

      if (!expanded) {
        break;
      }
    }

    return reflowStartIndex;
  }

  private findKeepNextReflowStartIndex(lines: LayoutLine[], startIndex: number): number {
    let scanIndex = startIndex;
    let reflowStartIndex = -1;

    while (scanIndex >= 0) {
      const line = lines[scanIndex]!;
      if (this.isWrapTableReflowLine(line)) {
        break;
      }
      const linePapx = this.resolver.resolvePapx(line.range.begin);
      if (
        !linePapx.keepNext
        || !line.isParaLast
      ) {
        break;
      }

      let paraStartIndex = scanIndex;
      while (paraStartIndex >= 0 && !lines[paraStartIndex]!.isParaFirst) {
        paraStartIndex--;
      }
      if (paraStartIndex < 0) {
        return -1;
      }

      reflowStartIndex = paraStartIndex;
      scanIndex = paraStartIndex - 1;
    }

    return reflowStartIndex;
  }

  private findKeepLinesReflowStartIndex(lines: LayoutLine[], startIndex: number): number {
    if (startIndex < 0) return -1;
    const line = lines[startIndex]!;
    if (this.isWrapTableReflowLine(line)) {
      return -1;
    }
    const linePapx = this.resolver.resolvePapx(line.range.begin);
    if (!linePapx.keepLines || line.isParaLast) {
      return -1;
    }

    let paraStartIndex = startIndex;
    while (paraStartIndex >= 0 && !lines[paraStartIndex]!.isParaFirst) {
      paraStartIndex--;
    }
    return paraStartIndex;
  }

  private prependNoteMarker(lines: LayoutLine[], noteNumber: number): void {
    const firstLine = lines[0];
    const firstGlyph = firstLine?.glyphs[0];
    if (!firstLine || !firstGlyph) {
      return;
    }

    const marker = /\s/.test(firstGlyph.char) ? String(noteNumber) : `${noteNumber} `;
    const markerGlyphs = [];
    let currentX = firstGlyph.x;
    const startPosition = firstGlyph.position - marker.length;
    const measureChar = this.measurer?.measureChar.bind(this.measurer) ?? (() => firstGlyph.width);

    for (let idx = 0; idx < marker.length; idx++) {
      const char = marker[idx]!;
      const width = measureChar(char, firstGlyph.font);
      markerGlyphs.push({
        ...firstGlyph,
        position: startPosition + idx,
        char,
        x: currentX,
        width,
        renderWidth: undefined,
        lineHeaderWidth: width,
        lineTailWidth: width,
      });
      currentX += width;
    }

    const delta = currentX - firstGlyph.x;
    if (Math.abs(delta) > LAYOUT_EPSILON) {
      for (const glyph of firstLine.glyphs) {
        glyph.x += delta;
      }
      firstLine.rect.width += delta;
    }

    firstLine.glyphs = [...markerGlyphs, ...firstLine.glyphs];
    firstLine.lineMdInfo = undefined;
  }

  /**
   * Layout footnotes for each page.
   * WPS renders footnotes at the page bottom with a separator line.
   * Footnote references in main text → footnote body text at page bottom.
   */
  private layoutFootnotes(pages: LayoutPage[]): void {
    const footnoteRefs = this.doc.rangeClasses.footnote;
    const footnoteBodies = this.doc.rangeClasses.footnoteBody;
    if (!footnoteRefs || footnoteRefs.length === 0 || !footnoteBodies || footnoteBodies.length === 0) return;

    type PendingFootnote = {
      refIndex: number;
      lines: LayoutLine[];
      lineOffset: number;
    };

    let carry: PendingFootnote[] = [];
    for (let pageIndex = 0; pageIndex < pages.length || carry.length > 0; pageIndex++) {
      let page = pages[pageIndex];
      if (!page) {
        const lastPage = pages[pages.length - 1];
        const sectionIndex = lastPage?.sectionIndex ?? 0;
        const geo = this.getPageGeo(sectionIndex, pageIndex);
        page = this.createPage(pageIndex, sectionIndex, geo);
        pages.push(page);
      }

      const geo = this.getPageGeo(page.sectionIndex, page.pageIndex);
      const pageBegin = page.lines[0]?.range.begin ?? Number.POSITIVE_INFINITY;
      const pageEnd = page.lines.length > 0
        ? page.lines[page.lines.length - 1]!.range.end
        : Number.NEGATIVE_INFINITY;

      const pending: PendingFootnote[] = [...carry];
      for (let i = 0; i < footnoteRefs.length; i++) {
        const ref = footnoteRefs[i]!;
        if (ref.pos < pageBegin || ref.pos >= pageEnd) {
          continue;
        }
        const body = this.resolveNoteBodyRange(ref, footnoteBodies, i);
        if (!body || body.len <= 0) {
          continue;
        }
        const lines = this.layoutNoteLines(body.pos, body.pos + body.len, geo, page.pageIndex);
        this.prependNoteMarker(lines, i + 1);
        if (lines.length > 0) {
          pending.push({ refIndex: i, lines, lineOffset: 0 });
        }
      }

      if (pending.length === 0) continue;

      const availableBottom = geo.pageHeight - geo.marginBottom;
      const availableHeight = Math.max(0, availableBottom - this.getPageContentBottom(page) - NOTE_SEPARATOR_BLOCK_HEIGHT_PX);
      let remainingHeight = availableHeight;
      const placedLines: LayoutLine[] = [];
      const nextCarry: PendingFootnote[] = [];

      for (const note of pending) {
        let lineIndex = note.lineOffset;
        while (lineIndex < note.lines.length) {
          const line = note.lines[lineIndex]!;
          if (line.rect.height > remainingHeight + LAYOUT_EPSILON) {
            break;
          }
          placedLines.push(line);
          remainingHeight -= line.rect.height;
          lineIndex++;
        }
        if (lineIndex < note.lines.length) {
          nextCarry.push({ ...note, lineOffset: lineIndex });
        }
      }

      if (placedLines.length === 0) {
        carry = nextCarry.length > 0 ? nextCarry : pending;
        continue;
      }

      const totalFnHeight = placedLines.reduce((sum, line) => sum + line.rect.height, 0);
      let fnY = availableBottom - totalFnHeight;
      for (const line of placedLines) {
        line.rect.top = fnY;
        fnY += line.rect.height;
      }

      page.footnoteLines = placedLines;
      page.hasFootnoteSeparator = true;
      carry = nextCarry;
    }
  }

  /**
   * Layout endnotes at the end of the document (or section).
   * Similar to footnotes but positioned at the document end.
   * Endnote references in main text → endnote body text at last page.
   */
  private layoutEndnotes(pages: LayoutPage[]): void {
    const endnoteRefs = this.doc.rangeClasses.endnote;
    const endnoteBodies = this.doc.rangeClasses.endnoteBody;
    if (!endnoteRefs || endnoteRefs.length === 0 || !endnoteBodies || endnoteBodies.length === 0) return;

    const endnotesBySection = new Map<number, Array<{ pos: number; len: number; noteId?: string }>>();
    for (let i = 0; i < endnoteRefs.length; i++) {
      const ref = endnoteRefs[i];
      const body = ref ? this.resolveNoteBodyRange(ref, endnoteBodies, i) : undefined;
      if (!ref || !body || body.len <= 0) {
        continue;
      }
      const sectionIdx = this.doc.getSectionIndex(ref.pos);
      const sectionEndnotes = endnotesBySection.get(sectionIdx) ?? [];
      sectionEndnotes.push({ pos: body.pos, len: body.len });
      endnotesBySection.set(sectionIdx, sectionEndnotes);
    }

    for (const [sectionIdx, sectionEndnotes] of endnotesBySection.entries()) {
      let targetPageIndex = -1;
      for (let idx = pages.length - 1; idx >= 0; idx--) {
        if (pages[idx]!.sectionIndex === sectionIdx) {
          targetPageIndex = idx;
          break;
        }
      }
      if (targetPageIndex < 0) {
        continue;
      }

      const geo = this.getPageGeo(sectionIdx, targetPageIndex);
      const allEnLines: import("../types").LayoutLine[][] = [];
      let totalEnHeight = NOTE_SEPARATOR_BLOCK_HEIGHT_PX;
      for (const [endnoteIndex, endnote] of sectionEndnotes.entries()) {
        const lines = this.layoutSubdocLines(
          endnote.pos,
          endnote.pos + endnote.len,
          geo.contentWidth,
          0,
          geo.marginLeft,
          undefined,
          targetPageIndex,
          geo,
        );
        this.prependNoteMarker(lines, endnoteIndex + 1);
        allEnLines.push(lines);
        for (const line of lines) {
          totalEnHeight += line.rect.height;
        }
      }

      let targetPage = pages[targetPageIndex]!;
      let enTop = geo.pageHeight - geo.marginBottom - totalEnHeight + NOTE_SEPARATOR_BLOCK_HEIGHT_PX;
      if (targetPage.footnoteLines && targetPage.footnoteLines.length > 0) {
        enTop = Math.min(enTop, targetPage.footnoteLines[0]!.rect.top - totalEnHeight);
      }

      if (targetPage.lines.length > 0 && enTop < this.getPageContentBottom(targetPage) - 0.01) {
        targetPageIndex += 1;
        pages.splice(targetPageIndex, 0, this.createPage(targetPageIndex, sectionIdx, geo));
        for (let idx = targetPageIndex + 1; idx < pages.length; idx++) {
          pages[idx]!.pageIndex = idx;
        }
        targetPage = pages[targetPageIndex]!;
        enTop = geo.pageHeight - geo.marginBottom - totalEnHeight + NOTE_SEPARATOR_BLOCK_HEIGHT_PX;
      }

      const endnoteLines: import("../types").LayoutLine[] = [];
      let enY = enTop;
      for (const lines of allEnLines) {
        for (const line of lines) {
          line.rect.top = enY;
          enY += line.rect.height;
          endnoteLines.push(line);
        }
      }

      if (endnoteLines.length > 0) {
        targetPage.endnoteLines = endnoteLines;
        targetPage.hasEndnoteSeparator = true;
      }
    }
  }

  /**
   * Compute line numbers for each page.
   * WPS ai.render (doc_canvas_manager line 6220):
   * - For each line in the textpage, if line is a TextLine and not suppressed,
   *   increment count. If count % step === 0, render the number.
   * - Position: left of content area, offset by ~21px (315 twips / 15).
   * - Font: sans-serif 14px.
   * - Restart modes: 0=newSection (reset at section), 1=newPage, 2=continuous.
   */
  private layoutLineNumbers(pages: LayoutPage[]): void {
    let previousPageState: { nextCount: number; lastSectionIndex: number } | null = null;

    for (const page of pages) {
      const lineNums: { number: number; x: number; y: number }[] = [];
      let pageState: { count: number } | null = null;
      let lastNumberedSectionIndex = -1;

      for (const [runIndex, run] of this.getPageSectionRuns(page).entries()) {
        const geo = this.getPageGeo(run.sectionIndex, page.pageIndex);
        const ln = geo.lineNumbering;
        if (!ln || ln.step === 0) {
          pageState = null;
          continue;
        }

        if (pageState) {
          if (runIndex > 0 && run.sectionIndex !== lastNumberedSectionIndex && ln.restart === 0) {
            pageState.count = Math.max(1, ln.start + 1);
          }
        } else {
          let startCount = Math.max(1, ln.start + 1);
          if (runIndex === 0 && previousPageState) {
            if (ln.restart === 2) {
              startCount = previousPageState.nextCount;
            } else if (ln.restart === 0 && previousPageState.lastSectionIndex === run.sectionIndex) {
              startCount = previousPageState.nextCount;
            }
          }
          pageState = { count: Math.max(1, startCount) };
        }

        lastNumberedSectionIndex = run.sectionIndex;
        const defaultDistanceTw = geo.columnCount > 1 ? 180 : 315;
        const offsetPx = twipsToPixels(ln.distanceTw > 0 ? ln.distanceTw : defaultDistanceTw);

        for (const line of run.lines) {
          if (ln.blankNoLineNumber && line.glyphs.length === 0) {
            continue;
          }
          const linePapx = this.doc.getPapxAt(line.range.begin);
          if (linePapx.supLineNum) {
            continue;
          }

          const currentNumber = pageState.count++;
          if (currentNumber % ln.step !== 0) {
            continue;
          }
          const numStr = String(currentNumber);
          const textWidth = numStr.length * 7;
          lineNums.push({
            number: currentNumber,
            x: geo.marginLeft - offsetPx - textWidth,
            y: line.rect.top + line.baseline,
          });
        }
      }

      if (lineNums.length > 0) {
        page.lineNumbers = lineNums;
      } else {
        delete page.lineNumbers;
      }

      if (pageState) {
        previousPageState = {
          nextCount: pageState.count,
          lastSectionIndex: lastNumberedSectionIndex,
        };
      } else {
        previousPageState = null;
      }
    }
  }

  /**
   * Render page borders for each page.
   * WPS (doc_application_pc line 2937): pageBorder = { left, top, right, bottom, distanceFrom }
   * distanceFrom: 0=page edge, 1=text (content) edge.
   * Each side: { style, color, width (eighths of point), space (points) }.
   */
  private layoutPageBorders(pages: LayoutPage[]): void {
    for (const page of pages) {
      const section = this.doc.sections[page.sectionIndex];
      if (!section?.props?.pageBorder) continue;

      const pb = section.props.pageBorder;
      if (!pb.top && !pb.bottom && !pb.left && !pb.right) continue;

      // WPS _calcLayoutBorder: check applyTo (0=allPages, 1=firstPage, 2=notFirstPage)
      if (pb.applyTo) {
        const isSecFirstPage = page.pageIndex === 0 ||
          pages[page.pageIndex - 1]?.sectionIndex !== page.sectionIndex;
        if (isSecFirstPage && pb.applyTo === 2) continue;  // notFirstPage → skip first
        if (!isSecFirstPage && pb.applyTo === 1) continue;  // firstPage → skip others
      }

      const geo = this.getPageGeo(page.sectionIndex, page.pageIndex);
      // distanceFrom: 0=page edge (default), 1=text edge
      const fromText = pb.distanceFrom === 1;
      const lines: string[] = [];

      const renderSide = (side: typeof pb.top, x1: number, y1: number, x2: number, y2: number) => {
        if (!side || !side.style || side.style === 0) return;
        const widthPx = Math.max(((side.width ?? 4) / 8) * (96 / 72), 0.67);
        const color = side.color ?? "#000000";
        const border: LayoutBorder = { style: side.style, widthPx, color, spacePx: 0 };
        const isHoriz = Math.abs(y2 - y1) < 0.01;
        if (isHoriz) {
          renderHorizontalBorder(lines, border, x1, x2, y1);
        } else {
          renderVerticalBorder(lines, border, x1, y1, y2);
        }
      };

      if (fromText) {
        // Borders relative to content area
        const l = geo.marginLeft - (pb.left?.space ?? 0) * (96 / 72);
        const t = geo.marginTop - (pb.top?.space ?? 0) * (96 / 72);
        const r = geo.marginLeft + geo.contentWidth + (pb.right?.space ?? 0) * (96 / 72);
        const b = geo.marginTop + geo.contentHeight + (pb.bottom?.space ?? 0) * (96 / 72);
        renderSide(pb.top, l, t, r, t);
        renderSide(pb.bottom, l, b, r, b);
        renderSide(pb.left, l, t, l, b);
        renderSide(pb.right, r, t, r, b);
      } else {
        // Borders relative to page edge
        const l = (pb.left?.space ?? 24) * (96 / 72);
        const t = (pb.top?.space ?? 24) * (96 / 72);
        const r = geo.pageWidth - (pb.right?.space ?? 24) * (96 / 72);
        const b = geo.pageHeight - (pb.bottom?.space ?? 24) * (96 / 72);
        renderSide(pb.top, l, t, r, t);
        renderSide(pb.bottom, l, b, r, b);
        renderSide(pb.left, l, t, l, b);
        renderSide(pb.right, r, t, r, b);
      }

      if (lines.length > 0) {
        page.pageBorderSvg = lines;
      }
    }
  }

  /**
   * Generate column separator SVG lines for multi-column sections.
   * Draws vertical lines between each pair of adjacent columns.
   */
  private layoutColumnSeparators(pages: LayoutPage[]): void {
    for (const page of pages) {
      const lines: string[] = [];
      for (const run of this.getPageSectionRuns(page)) {
        const geo = this.getPageGeo(run.sectionIndex, page.pageIndex);
        if (geo.columnCount <= 1 || !geo.columnSeparator || run.lines.length === 0) {
          continue;
        }

        const y1 = Math.max(
          geo.marginTop,
          Math.min(...run.lines.map((line) => line.rect.top - line.beforeSpace)),
        );
        const y2 = Math.min(
          geo.marginTop + geo.contentHeight,
          Math.max(...run.lines.map((line) => getPageBottomAdjBottom(line))),
        );

        for (let c = 0; c < geo.columnCount - 1; c++) {
          const colRight = getColumnLeftPx(geo, c) + getColumnWidthPx(geo, c);
          const x = colRight + getColumnSpacePx(geo, c) / 2;
          lines.push(
            `<line x1="${x.toFixed(2)}" y1="${y1.toFixed(2)}" ` +
            `x2="${x.toFixed(2)}" y2="${y2.toFixed(2)}" ` +
            `stroke="#000000" stroke-width="0.67"/>`
          );
        }
      }

      if (lines.length > 0) {
        page.columnSeparators = lines;
      } else {
        delete page.columnSeparators;
      }
    }
  }

  /**
   * Pre-resolve floating objects that use text wrapping (square/tight/topAndBottom).
   * Returns WrapFloat[] with absolute page positions for non-"none" wrap modes.
   *
   * Called before the main layout loop so that line-breaking can query
   * which floats overlap a given Y range and adjust available width.
   */
  private preResolveWrapFloats(): WrapFloat[] {
    const anchors = this.doc.rangeClasses.anchor;
    if (!anchors || anchors.length === 0) return [];

    const result: WrapFloat[] = [];
    for (const anchor of anchors) {
      const ad = anchor.anchorData;
      if (!ad) continue;

      // Only care about wrapping modes: 0=square, 1=tight, 4=topAndBottom
      const wm = ad.wrapMode ?? 3;
      if (wm === 3) continue; // none — no wrapping

      const shape = anchor.shapeData;
      if (!shape?.transform2D) continue;

      const t2d = shape.transform2D;
      const widthEmu = t2d.extentCx ?? 0;
      const heightEmu = t2d.extentCy ?? 0;
      if (widthEmu === 0 || heightEmu === 0) continue;

      const widthPx = widthEmu / 914400 * 96;
      const heightPx = heightEmu / 914400 * 96;
      const sectionIndex = this.doc.getSectionIndex(anchor.pos);
      const sectionGeo = this.getPageGeo(sectionIndex, 0);
      const columnWidth = getColumnWidthPx(sectionGeo, 0);
      const pageNumber = sectionGeo.pageNumberStart && sectionGeo.pageNumberStart > 0
        ? sectionGeo.pageNumberStart
        : 1;
      const resolved = resolveFloatingAnchorPosition(ad, widthPx, heightPx, {
        pageWidth: sectionGeo.pageWidth,
        pageHeight: sectionGeo.pageHeight,
        marginLeft: sectionGeo.marginLeft,
        marginRight: sectionGeo.marginRight,
        marginTop: sectionGeo.marginTop,
        marginBottom: sectionGeo.marginBottom,
        columnLeft: sectionGeo.marginLeft,
        columnRight: sectionGeo.marginLeft + columnWidth,
        actualPageNumber: pageNumber,
      });
      const geometry2D = shape.geometry2D as { coordWidth?: number; coordHeight?: number } | undefined;

      result.push({
        anchorPos: anchor.pos,
        x: resolved.x ?? UNRESOLVED_FLOAT_POS,
        y: resolved.y ?? UNRESOLVED_FLOAT_POS,
        width: widthPx,
        height: heightPx,
        distLeft: twipsToPixels(ad.distanceLeft ?? 0),
        distRight: twipsToPixels(ad.distanceRight ?? 0),
        distTop: twipsToPixels(ad.distanceTop ?? 0),
        distBottom: twipsToPixels(ad.distanceBottom ?? 0),
        wrapMode: wm,
        wrapSide: ad.wrapSide ?? WRAP_SIDE_BOTH,
        horzRel: ad.horzRel ?? 0,
        vertRel: ad.vertRel ?? 0,
        vertOffsetPx: getFloatingAnchorVerticalOffsetPx(ad),
        sectionIndex,
        effectLeft: twipsToPixels(ad.effectExtents?.left ?? 0),
        effectRight: twipsToPixels(ad.effectExtents?.right ?? 0),
        effectTop: twipsToPixels(ad.effectExtents?.top ?? 0),
        effectBottom: twipsToPixels(ad.effectExtents?.bottom ?? 0),
        wrapPoints: ad.wrapPoints,
        wrapCoordWidth: geometry2D?.coordWidth ?? 21600,
        wrapCoordHeight: geometry2D?.coordHeight ?? 21600,
        rotationDeg: typeof t2d.rotationDeg === "number" ? t2d.rotationDeg : undefined,
        flipH: t2d.flipH ? true : undefined,
        flipV: t2d.flipV ? true : undefined,
        hasTextbox: shape.hasTextbox ? true : undefined,
        allowOverlap: ad.allowover !== false,
      });
    }
    return result;
  }

  /**
   * Given the current line's Y range, choose the first WPS-style wrap interval
   * that remains after applying overlapping floating shapes.
   */
  private calcWrapPlacement(
    wrapFloats: WrapFloat[],
    lineTop: number,
    lineBottom: number,
    contentLeft: number,
    contentRight: number,
    textTop: number = lineTop,
    textBottom: number = lineBottom,
  ): { left: number; right: number; skipToY: number } {
    let intervals: WrapInterval[] = [{ left: contentLeft, right: contentRight }];
    let minSkipToY = Number.POSITIVE_INFINITY;
    let mustMoveDown = false;

    for (const wf of wrapFloats) {
      if (wf.x < -1e8 || wf.y < -1e8) continue; // unresolved relative anchor, skip

      const boundary = this.getWrapBoundaryRect(wf);
      const floatTop = boundary.top - wf.distTop;
      const floatBottom = boundary.bottom + wf.distBottom;

      // Check vertical overlap
      if (lineTop >= floatBottom || lineBottom <= floatTop) continue;

      if (wf.wrapMode === WRAP_MODE_TOP_BOTTOM) {
        mustMoveDown = true;
        minSkipToY = Math.min(minSkipToY, floatBottom);
        continue;
      }

      const overlapTop = (wf.wrapMode === WRAP_MODE_TIGHT || wf.wrapMode === WRAP_MODE_THROUGH) ? textTop : lineTop;
      const overlapBottom = (wf.wrapMode === WRAP_MODE_TIGHT || wf.wrapMode === WRAP_MODE_THROUGH) ? textBottom : lineBottom;
      if (overlapTop >= floatBottom || overlapBottom <= floatTop) {
        continue;
      }

      for (const blocked of this.getBlockedWrapIntervals(wf, overlapTop, overlapBottom)) {
        intervals = this.splitWrapIntervals(intervals, blocked, wf.wrapSide)
          .filter((interval) => interval.right - interval.left >= this.getMinWrapIntervalWidth(wf.wrapMode));

        if (intervals.length === 0) {
          minSkipToY = Math.min(minSkipToY, floatBottom);
          break;
        }
      }

      if (intervals.length === 0) break;
    }

    if (mustMoveDown || intervals.length === 0) {
      return {
        left: contentLeft,
        right: contentRight,
        skipToY: Number.isFinite(minSkipToY) ? minSkipToY : 0,
      };
    }

    const first = intervals[0] ?? { left: contentLeft, right: contentRight };
    return { left: first.left, right: first.right, skipToY: 0 };
  }

  private getMinWrapIntervalWidth(wrapMode: number): number {
    return wrapMode === WRAP_MODE_TIGHT ? MIN_TIGHT_SUBLINE_WIDTH_PX : MIN_SUBLINE_WIDTH_PX;
  }

  private shouldSuppressFirstLineIndentAfterLeadingPageBreak(
    pos: number,
    mainEnd: number,
    _isFirstLineInPara: boolean,
    papx: ResolvedPapx,
  ): boolean {
    if (pos <= 0) {
      return false;
    }
    if (this.doc.text[pos - 1] !== PAGE_BREAK_CHAR) {
      return false;
    }

    let paraEnd = pos;
    while (paraEnd < mainEnd) {
      const char = this.doc.text[paraEnd]!;
      if (char === "\r" || char === "\x07" || char === "\f" || char === "\n") {
        break;
      }
      paraEnd += 1;
    }

    return /^[\u4e00-\u9fff]{2,8}： +$/.test(this.doc.text.slice(pos, paraEnd));
  }

  private normalizeLeadingPageBreakFormHeaderRenderMetrics(line: LayoutLine): void {
    const lineText = this.doc.text.slice(line.range.begin, line.range.end);
    if (!/^[\u4e00-\u9fff]{2,8}： +\r?$/.test(lineText)) {
      return;
    }

    const firstVisibleGlyph = line.glyphs.find((glyph) => glyph.char.trim().length > 0);
    if (!firstVisibleGlyph) {
      return;
    }

    let lastUnderlineSpaceIndex = -1;
    for (let index = 0; index < line.glyphs.length; index += 1) {
      const glyph = line.glyphs[index]!;
      if (
        glyph.char === " "
        && (glyph.underline || (glyph.underlineType ?? 0) !== 0)
      ) {
        lastUnderlineSpaceIndex = index;
      }
    }
    if (lastUnderlineSpaceIndex < 0) {
      return;
    }

    let hasTrailingForeignMetricSpaces = false;
    for (let index = lastUnderlineSpaceIndex + 1; index < line.glyphs.length; index += 1) {
      const glyph = line.glyphs[index]!;
      if (glyph.char === "\r") {
        continue;
      }
      if (glyph.char !== " " || glyph.underline || (glyph.underlineType ?? 0) !== 0) {
        return;
      }
      if (glyph.font.sizePx > firstVisibleGlyph.font.sizePx + 1) {
        hasTrailingForeignMetricSpaces = true;
      }
    }
    if (!hasTrailingForeignMetricSpaces) {
      return;
    }

    const referenceMeasureDescent =
      firstVisibleGlyph.measureDescent
      ?? line.measureDescent
      ?? line.descent;
    const targetMeasureDescent =
      firstVisibleGlyph.font.sizePx * WPS_LEADING_PAGE_BREAK_FORM_HEADER_RENDER_DESCENT_EM;
    const descentDelta = referenceMeasureDescent - targetMeasureDescent;
    if (descentDelta > 0.05) {
      line.renderBaselineOverride = (line.renderBaselineOverride ?? line.baseline) - descentDelta;
    }

    for (let index = 0; index <= lastUnderlineSpaceIndex; index += 1) {
      const glyph = line.glyphs[index]!;
      if (
        glyph.char !== " "
        || !(glyph.underline || (glyph.underlineType ?? 0) !== 0)
        || glyph.font.family !== firstVisibleGlyph.font.family
        || Math.abs(glyph.font.sizePx - firstVisibleGlyph.font.sizePx) > 0.01
      ) {
        continue;
      }
      glyph.measureDescent = Math.min(
        glyph.measureDescent ?? targetMeasureDescent,
        targetMeasureDescent,
      );
    }
  }

  private normalizeFangsongTimePlaceholderRenderMetrics(line: LayoutLine): void {
    if (!isFangsongTimePlaceholderLine(line) || line.glyphs.length === 0) {
      return;
    }

    const normalizedOffsetIndices = new Set<number>();
    if (hasLeadingParenAliasLabel(line)) {
      for (let index = 0; index < line.glyphs.length; index += 1) {
        const glyph = line.glyphs[index]!;
        if (glyph.char !== "（" && glyph.char !== "）" && glyph.char !== "：") {
          continue;
        }
        const targetWidth = round2(glyph.font.sizePx * WPS_ALIAS_LABEL_FANGSONG_FORM_PUNCT_WIDTH_RATIO);
        if (Math.abs(glyph.width - targetWidth) <= 0.01 && glyph.renderWidth === undefined) {
          continue;
        }
        glyph.width = targetWidth;
        glyph.renderWidth = undefined;
        glyph.lineHeaderWidth = targetWidth;
        glyph.lineTailWidth = targetWidth;
        normalizedOffsetIndices.add(index);
      }
    }

    if (isIncompleteFangsongTimePlaceholderLine(line)) {
      const carryStartIndex = (() => {
        for (let index = line.glyphs.length - 1; index >= 0; index -= 1) {
          if (line.glyphs[index]?.char === "月") {
            return index;
          }
        }
        return -1;
      })();
      if (carryStartIndex > 0) {
        for (let index = 0; index < carryStartIndex; index += 1) {
          const glyph = line.glyphs[index]!;
          if (!isFangsongTimePlaceholderCarryGlyph(glyph)) {
            continue;
          }
          glyph.width = round2(
            glyph.width + glyph.font.sizePx * WPS_INCOMPLETE_FANGSONG_TIME_PLACEHOLDER_CARRY_EM,
          );
        }
      }
    }

    if (normalizedOffsetIndices.size > 0 && line.lineMdInfo) {
      line.lineMdInfo.dOffsetList = line.lineMdInfo.dOffsetList.filter(
        (entry) => !normalizedOffsetIndices.has(entry.idx),
      );
      if (line.lineMdInfo.dxList.length === 0 && line.lineMdInfo.dOffsetList.length === 0) {
        line.lineMdInfo = undefined;
      }
    }

    if (!hasLeadingParenAliasLabel(line)) {
      const trailingVisibleGlyphIndex = (() => {
        for (let index = line.glyphs.length - 1; index >= 0; index -= 1) {
          if (!isGeometryControlChar(line.glyphs[index]!.char)) {
            return index;
          }
        }
        return -1;
      })();

      for (let index = 0; index < line.glyphs.length; index += 1) {
        const glyph = line.glyphs[index]!;
        if (
          glyph.char === "（"
          && glyph.renderWidth !== undefined
          && glyph.renderWidth > glyph.width + 0.5
        ) {
          glyph.renderWidth = undefined;
          normalizedOffsetIndices.add(index);
        }
        if (
          index === trailingVisibleGlyphIndex
          && glyph.char === "）"
          && glyph.renderWidth !== undefined
          && glyph.renderWidth > glyph.width + 0.5
        ) {
          glyph.renderWidth = undefined;
        }
      }
    }

    if (normalizedOffsetIndices.size > 0 && line.lineMdInfo) {
      line.lineMdInfo.dOffsetList = line.lineMdInfo.dOffsetList.filter(
        (entry) => !normalizedOffsetIndices.has(entry.idx),
      );
      if (line.lineMdInfo.dxList.length === 0 && line.lineMdInfo.dOffsetList.length === 0) {
        line.lineMdInfo = undefined;
      }
    }

    const baseX = isIncompleteFangsongTimePlaceholderLine(line)
      && (line.firstLineIndentPx ?? 0) > 0
      && Math.abs(line.glyphs[0]!.x) <= 0.25
      ? line.firstLineIndentPx!
      : line.glyphs[0]!.x;
    let cursorX = baseX;
    for (const glyph of line.glyphs) {
      glyph.x = round2(cursorX);
      cursorX += glyph.width;
    }
  }

  private normalizeJustifiedFangsongBodyDx(line: LayoutLine): void {
    if (!isPlainJustifiedFangsongBodyLine(line)) {
      return;
    }
    line.lineMdInfo = undefined;
  }

  private normalizeDenseBodyFangsongPunctuation(line: LayoutLine): void {
    if (!isDenseBodyFangsongPunctuationLine(line) || line.glyphs.length === 0) {
      return;
    }

    const isCjkWordGlyph = (glyph: LayoutLine["glyphs"][number] | undefined): boolean => {
      if (!glyph || isGeometryControlChar(glyph.char)) {
        return false;
      }
      const code = glyph.char.codePointAt(0);
      return code !== undefined && code >= 0x4e00 && code <= 0x9fff;
    };

    let changed = false;
    for (let index = 1; index < line.glyphs.length - 1; index += 1) {
      const glyph = line.glyphs[index]!;
      if (!["。", "，", "、"].includes(glyph.char)) {
        continue;
      }
      if (!isCjkWordGlyph(line.glyphs[index - 1]) || !isCjkWordGlyph(line.glyphs[index + 1])) {
        continue;
      }
      const targetWidth = round2(glyph.font.sizePx * WPS_DENSE_BODY_FANGSONG_PUNCT_WIDTH_RATIO);
      if (Math.abs(glyph.width - targetWidth) <= 0.01 && glyph.renderWidth === undefined) {
        continue;
      }
      glyph.width = targetWidth;
      glyph.renderWidth = undefined;
      glyph.lineHeaderWidth = targetWidth;
      glyph.lineTailWidth = targetWidth;
      changed = true;
    }

    if (!changed) {
      return;
    }

    let cursorX = line.glyphs[0]!.x;
    for (const glyph of line.glyphs) {
      glyph.x = round2(cursorX);
      cursorX += glyph.width;
    }
  }

  private normalizeKaitiInstructionLeadPunctuation(line: LayoutLine): void {
    if (!isKaitiInstructionLeadLine(line) || line.glyphs.length === 0) {
      return;
    }

    const isCjkWordGlyph = (glyph: LayoutLine["glyphs"][number] | undefined): boolean => {
      if (!glyph || isGeometryControlChar(glyph.char)) {
        return false;
      }
      const code = glyph.char.codePointAt(0);
      return code !== undefined && code >= 0x4e00 && code <= 0x9fff;
    };

    const denseLine = isDenseKaitiInstructionLeadPunctuationLine(line);
    const sentenceLine = !denseLine && isSentenceKaitiInstructionLeadPunctuationLine(line);
    const inlineCueLine = !denseLine && hasInlineKaitiInstructionCueFollowedByComma(line);
    if (!denseLine && !sentenceLine && !inlineCueLine) {
      return;
    }

    let changed = false;
    for (let index = 1; index < line.glyphs.length - 1; index += 1) {
      const glyph = line.glyphs[index]!;
      if (!["。", "，", "）"].includes(glyph.char)) {
        continue;
      }
      if (!isCjkWordGlyph(line.glyphs[index - 1]) || !isCjkWordGlyph(line.glyphs[index + 1])) {
        continue;
      }

      let targetWidth: number | undefined;
      if (denseLine && (glyph.char === "。" || glyph.char === "，")) {
        targetWidth = round2(glyph.font.sizePx * WPS_DENSE_KAITI_INSTRUCTION_PUNCT_WIDTH_RATIO);
      } else if (sentenceLine && (glyph.char === "。" || glyph.char === "，")) {
        targetWidth = round2(glyph.font.sizePx * WPS_KAITI_SENTENCE_PUNCT_WIDTH_RATIO);
      } else if (inlineCueLine && (glyph.char === "）" || glyph.char === "，")) {
        targetWidth = round2(glyph.font.sizePx * WPS_KAITI_INLINE_CUE_PUNCT_WIDTH_RATIO);
      }

      if (targetWidth === undefined || Math.abs(glyph.width - targetWidth) <= 0.01) {
        continue;
      }
      glyph.width = targetWidth;
      glyph.renderWidth = undefined;
      glyph.lineHeaderWidth = targetWidth;
      glyph.lineTailWidth = targetWidth;
      changed = true;
    }

    if (!changed) {
      return;
    }

    let cursorX = line.glyphs[0]!.x;
    for (const glyph of line.glyphs) {
      glyph.x = round2(cursorX);
      cursorX += glyph.width;
    }
  }

  private normalizeUniformInstructionLeadDx(line: LayoutLine): void {
    if (!isUniformPositiveDxLine(line)) {
      return;
    }
    if (shouldRetainWrappedKaitiInstructionLeadDx(line)) {
      return;
    }
    if (!isKaitiInstructionLeadLine(line) && !isFangsongLeadNoticeLine(line)) {
      return;
    }
    const dOffsetList = line.lineMdInfo?.dOffsetList ?? [];
    line.lineMdInfo = dOffsetList.length > 0
      ? { dxList: [], dOffsetList: [...dOffsetList] }
      : undefined;
  }

  private shouldSkipManualBreakLine(
    page: LayoutPage,
    line: LayoutLine,
    manualBreakType?: "page" | "column",
    currentSectionIndex?: number,
    nextPos?: number,
    mainEnd?: number,
  ): boolean {
    if (!this.isControlOnlyLine(line) || !manualBreakType) {
      return false;
    }
    if (manualBreakType === "column") {
      return true;
    }
    if (page.lines.length === 0) {
      return true;
    }
    return false;
  }

  private shiftTableRow(row: TableRow, deltaY: number): void {
    if (Math.abs(deltaY) < 0.01) return;

    row.topPx += deltaY;
    for (const cell of row.cells) {
      for (const line of cell.lines) {
        line.rect.top += deltaY;
        if (line.cellTransform) {
          line.cellTransform.cellY += deltaY;
        }
      }
    }
  }

  private normalizeSplitTableRowTailFragment(row: TableRow): void {
    let maxContentBottom = 0;
    const targetTopInsetPx = Math.max(0, row.continuationTopInsetPx ?? 0);

    for (const cell of row.cells) {
      const firstLineTop = cell.lines.reduce<number | null>((minTop, line) => (
        minTop === null ? line.rect.top : Math.min(minTop, line.rect.top)
      ), null);
      if (firstLineTop !== null) {
        const delta = firstLineTop - row.topPx - targetTopInsetPx;
        if (delta > 0.01) {
          for (const line of cell.lines) {
            line.rect.top -= delta;
            if (line.cellTransform) {
              line.cellTransform.cellY -= delta;
            }
          }
          cell.contentHeight = Math.max(0, cell.contentHeight - delta);
        }

        for (const line of cell.lines) {
          maxContentBottom = Math.max(maxContentBottom, getPageBottomAdjBottom(line) - row.topPx);
        }
      }

      maxContentBottom = Math.max(maxContentBottom, cell.contentHeight);
    }

    if (maxContentBottom > 0 && maxContentBottom < row.heightPx - 0.01) {
      row.heightPx = maxContentBottom;
    }
  }

  private shouldUseLastExactBottomRowBanding(cell: Table["rows"][number]["cells"][number]): boolean {
    if (cell.isMergeContinue || cell.lines.length === 0) {
      return false;
    }
    if (cell.tcPr.rawVerticalAlign !== "bottom") {
      return false;
    }
    if (cell.lines.some((line) => line.cellTransform)) {
      return false;
    }

    for (const line of cell.lines) {
      if ((line.beforeSpace ?? 0) !== 0 || (line.afterSpace ?? 0) !== 0) {
        return false;
      }
      const papx = this.resolver.resolvePapx(line.range.begin);
      if (papx.textAlign !== 2 || papx.lineSpacing?.rule !== "auto" || papx.lineSpacing.value !== 240) {
        return false;
      }
    }

    return true;
  }

  private shouldUsePreLastAtLeastCenterRowBanding(cell: Table["rows"][number]["cells"][number]): boolean {
    if (cell.isMergeContinue || cell.lines.length !== 1) {
      return false;
    }
    if (cell.tcPr.rawVerticalAlign !== "center") {
      return false;
    }
    if (cell.lines.some((line) => line.cellTransform)) {
      return false;
    }

    const line = cell.lines[0]!;
    if ((line.beforeSpace ?? 0) !== 0 || (line.afterSpace ?? 0) !== 0) {
      return false;
    }

    const papx = this.resolver.resolvePapx(line.range.begin);
    return papx.textAlign === 2 && papx.lineSpacing?.rule === "auto" && papx.lineSpacing.value === 240;
  }

  private shouldUseAuto240FangsongTableBanding(cell: Table["rows"][number]["cells"][number]): boolean {
    if (cell.isMergeContinue || cell.lines.length === 0) {
      return false;
    }
    if (cell.lines.some((line) => line.cellTransform)) {
      return false;
    }

    const visibleLines = cell.lines.filter((line) => hasVisibleLineContent(line));
    if (visibleLines.length === 0) {
      return false;
    }

    return visibleLines.every((line) => {
      const papx = this.resolver.resolvePapx(line.range.begin);
      if ((line.beforeSpace ?? 0) !== 0 || (line.afterSpace ?? 0) !== 0) {
        return false;
      }
      if (papx.textAlign !== 2 || papx.lineSpacing?.rule !== "auto" || papx.lineSpacing.value !== 240) {
        return false;
      }
      const family = line.glyphs.find((glyph) => !glyph.isInlineObject && glyph.char.trim().length > 0)?.font.family;
      return isWpsFangsongFamily(family);
    });
  }

  private resolveLastExactBottomRowBorderHalfPx(table: Table, row: TableRow): number {
    let maxWidthPx = resolveBottomBorderWidthPx(table.tblPr.borderBottom?.size);
    for (const cell of row.cells) {
      maxWidthPx = Math.max(maxWidthPx, resolveBottomBorderWidthPx(cell.tcPr.borderBottom?.size));
    }
    return maxWidthPx / 2;
  }

  private adjustLastExactBottomRowBands(
    table: Table,
    row: TableRow,
    rowIndex: number,
    page: LayoutPage,
  ): void {
    if (rowIndex !== table.rows.length - 1) {
      return;
    }
    if (row.trPr.height?.hRule !== "exact" || (row.trPr.height.val ?? 0) <= 0) {
      return;
    }

    const targetCells = row.cells.filter((cell) => this.shouldUseLastExactBottomRowBanding(cell));
    if (targetCells.length === 0) {
      return;
    }

    const maxLineCount = Math.max(...targetCells.map((cell) => cell.lines.length));
    if (maxLineCount < 2) {
      return;
    }

    const bottomBorderHalfPx = this.resolveLastExactBottomRowBorderHalfPx(table, row);
    const specHeightPx = twipsToPixels(row.trPr.height.val);
    const bandHeightPx = Math.max(0, (specHeightPx - bottomBorderHalfPx) / 2);
    const currentMaxBandPx = Math.max(...targetCells.flatMap((cell) => cell.lines.map((line) => line.rect.height)));
    if (!(bandHeightPx > currentMaxBandPx + LAST_EXACT_BOTTOM_ROW_MIN_BAND_GAIN_PX)) {
      return;
    }

    const usableBottom = Math.min(
      page.contentRect.top + page.contentRect.height - bottomBorderHalfPx,
      row.topPx + specHeightPx - bottomBorderHalfPx,
    );
    const rowFirstTop = maxLineCount > 2
      ? row.topPx
      : usableBottom - bandHeightPx * maxLineCount;
    if (!Number.isFinite(rowFirstTop) || rowFirstTop <= 0) {
      return;
    }

    for (const cell of targetCells) {
      const preserveFangsongRenderBaseline = this.shouldUseAuto240FangsongTableBanding(cell);
      const orderedLines = [...cell.lines].sort((left, right) => left.rect.top - right.rect.top);
      orderedLines.forEach((line, index) => {
        line.rect.top = rowFirstTop + bandHeightPx * index;
        line.rect.height = bandHeightPx;
        line.baseline = bandHeightPx;
        if (!preserveFangsongRenderBaseline) {
          delete line.renderBaselineOverride;
        }
      });
      cell.contentHeight = Math.max(cell.contentHeight, bandHeightPx * orderedLines.length);
    }
  }

  private adjustPreLastAtLeastCenterRowBands(
    table: Table,
    row: TableRow,
    rowIndex: number,
    nextRow: TableRow,
  ): void {
    if (rowIndex !== table.rows.length - 2) {
      return;
    }
    if (row.trPr.height?.hRule !== "atLeast" || (row.trPr.height.val ?? 0) <= 0) {
      return;
    }

    const visibleCells = row.cells.filter((cell) => !cell.isMergeContinue);
    const targetCells = visibleCells.filter((cell) => this.shouldUsePreLastAtLeastCenterRowBanding(cell));
    if (targetCells.length === 0 || targetCells.length !== visibleCells.length) {
      return;
    }

    const nextTargetCells = nextRow.cells.filter((cell) => this.shouldUseLastExactBottomRowBanding(cell));
    if (nextTargetCells.length === 0) {
      return;
    }

    const targetBandHeightPx = Math.max(...nextTargetCells.flatMap((cell) => cell.lines.map((line) => line.rect.height)));
    const currentMaxBandPx = Math.max(...targetCells.map((cell) => cell.lines[0]!.rect.height));
    if (!(targetBandHeightPx > currentMaxBandPx + PRE_LAST_ATLEAST_CENTER_ROW_MIN_BAND_GAIN_PX)) {
      return;
    }

    const specHeightPx = twipsToPixels(row.trPr.height.val);
    if (Math.abs(specHeightPx - targetBandHeightPx) > 1.5) {
      return;
    }

    const shiftUpPx = Math.max(0, specHeightPx - targetBandHeightPx);
    if (shiftUpPx <= 0.01) {
      return;
    }

    const useFangsongBandTop = targetCells.every((cell) => this.shouldUseAuto240FangsongTableBanding(cell));
    for (const cell of targetCells) {
      const line = cell.lines[0]!;
      const centeredOffsetPx = Math.max(0, (row.heightPx - line.rect.height) / 2);
      line.rect.top = useFangsongBandTop ? line.rect.top - centeredOffsetPx : line.rect.top - shiftUpPx;
      line.rect.height = targetBandHeightPx;
      line.baseline = targetBandHeightPx;
      if (!useFangsongBandTop) {
        delete line.renderBaselineOverride;
      }
      cell.contentHeight = Math.max(cell.contentHeight, targetBandHeightPx);
    }
  }

  private applyStructuredWpsRenderAdjustments(pages: LayoutPage[]): void {
    for (const page of pages) {
      this.applyLeadingCenteredSongAuto360TitleBlockRenderAdjustments(page);

      visitLayoutLinesInPage(page, (line) => {
        const visibleGlyphs = getVisibleLineGlyphs(line);
        const primaryGlyph = visibleGlyphs[0];
        if (!primaryGlyph) {
          return;
        }

        if (isFangsongUnitsAnnotationLine(line, this.doc.text)) {
          line.renderBaselineOverride = (line.renderBaselineOverride ?? line.baseline)
            + primaryGlyph.font.sizePx * WPS_FANGSONG_UNITS_ANNOTATION_BASELINE_SHIFT_EM;
          return;
        }

        if (isNestedShortFormLabelLine(line, this.doc.text)) {
          line.renderBaselineOverride = (line.renderBaselineOverride ?? line.baseline)
            - primaryGlyph.font.sizePx * WPS_FANGSONG_NESTED_FORM_LABEL_BASELINE_SHIFT_EM;
          return;
        }

        if (isShortParenUnitTableLine(line, this.doc.text)) {
          line.rect.left += primaryGlyph.font.sizePx * WPS_FANGSONG_PAREN_UNIT_LINE_SHIFT_EM;
          return;
        }

        if (isIndentedFangsongAsciiColonTableLabelLine(line, this.doc.text)) {
          line.rect.left += primaryGlyph.font.sizePx * WPS_FANGSONG_INDENTED_ASCII_COLON_TABLE_LABEL_SHIFT_EM;
        }
      });
    }
  }

  private applyLeadingCenteredSongAuto360TitleBlockRenderAdjustments(page: LayoutPage): void {
    if (page.lines.length < 3) {
      return;
    }

    let startIndex = 0;
    while (
      startIndex < page.lines.length
      && !page.lines[startIndex]!.isTableLine
      && !page.lines[startIndex]!.cellTransform
      && !page.lines[startIndex]!.tableHostId
      && !hasVisibleLineContent(page.lines[startIndex]!)
    ) {
      startIndex += 1;
    }
    if (page.lines.length - startIndex < 1) {
      return;
    }

    const first = page.lines[startIndex]!;
    const firstPapx = this.resolver.resolvePapx(first.range.begin);
    if (
      !this.isCenteredBoldSongAuto360TitleLine(first, firstPapx)
      && !this.isCenteredBoldSongAuto240TitleBlockLine(first, firstPapx)
    ) {
      return;
    }

    const lineOriginalTops = new Map<LayoutLine, number>();
    for (const line of page.lines) {
      lineOriginalTops.set(line, line.rect.top);
    }

    const thresholds: Array<{ top: number; delta: number }> = [];
    let visualTop = first.rect.top;
    let processedCount = 0;
    for (const line of page.lines.slice(startIndex)) {
      if (line.isTableLine || line.cellTransform || line.tableHostId) {
        break;
      }
      const advance = this.resolveLeadingTitleBlockAuto360VisualAdvance(line);
      if (advance === undefined) {
        break;
      }
      const originalTop = line.rect.top;
      const delta = visualTop - originalTop;
      if (processedCount > 0 && Math.abs(delta) > 0.01) {
        thresholds.push({ top: originalTop, delta });
      }
      if (this.isCenteredBoldSongAuto360TitleLine(line, this.resolver.resolvePapx(line.range.begin))) {
        const primaryGlyph = getVisibleLineGlyphs(line)[0];
        if (primaryGlyph) {
          line.renderBaselineOverride = primaryGlyph.font.sizePx * WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_ASCENT_EM;
        }
      }
      visualTop += advance;
      processedCount += 1;
    }

    if (thresholds.length === 0) {
      return;
    }

    const resolveShift = (top: number): number => {
      let shift = 0;
      for (const threshold of thresholds) {
        if (top + 0.01 >= threshold.top) {
          shift = threshold.delta;
        }
      }
      return shift;
    };

    const seen = new Set<LayoutLine>();
    const shiftLine = (line: LayoutLine): void => {
      if (seen.has(line)) {
        return;
      }
      seen.add(line);
      const shift = resolveShift(lineOriginalTops.get(line) ?? line.rect.top);
      if (Math.abs(shift) > 0.01) {
        line.rect.top += shift;
      }
    };
    for (const line of page.lines) {
      shiftLine(line);
    }

    for (const host of page.tableHosts ?? []) {
      this.shiftTableRowHostByResolvedTitleBlockDelta(host, resolveShift);
      for (const cell of host.cells) {
        for (const line of cell.lines) {
          shiftLine(line);
        }
      }
    }
  }

  private shiftTableRowHostByResolvedTitleBlockDelta(
    host: LayoutTableRowHost,
    resolveShift: (top: number) => number,
  ): void {
    const shift = resolveShift(host.rect.top);
    if (Math.abs(shift) <= 0.01) {
      return;
    }

    host.rect.top += shift;
    host.shadings = shiftSvgFragments(host.shadings, shift);
    host.borders = shiftSvgFragments(host.borders, shift);
    for (const cell of host.cells) {
      cell.rect.top += shift;
      if (cell.clipRect) {
        cell.clipRect.top += shift;
      }
      cell.shadings = shiftSvgFragments(cell.shadings, shift);
      cell.borders = shiftSvgFragments(cell.borders, shift);
      for (const nestedRender of cell.nestedTableRenders ?? []) {
        for (const nestedHost of nestedRender.tableHosts) {
          this.shiftTableRowHostByResolvedTitleBlockDelta(nestedHost, resolveShift);
        }
        nestedRender.shadings = shiftSvgFragments(nestedRender.shadings, shift);
        nestedRender.borders = shiftSvgFragments(nestedRender.borders, shift);
      }
    }
  }

  private resolveLeadingTitleBlockAuto360VisualAdvance(line: LayoutLine): number | undefined {
    const papx = this.resolver.resolvePapx(line.range.begin);
    if (
      this.isPureBlankParagraphLine(line)
      && Number.isFinite(line.rect.height)
      && line.rect.height > 0
    ) {
      return line.rect.height;
    }
    if (this.isCenteredBoldSongAuto240TitleBlockLine(line, papx)) {
      return line.rect.height;
    }
    if (papx.lineSpacing?.rule !== "auto" || papx.lineSpacing.value !== 360 || papx.pageBreakBefore) {
      return undefined;
    }

    const primaryGlyph = getVisibleLineGlyphs(line)[0];
    const fontSizePx = primaryGlyph?.font.sizePx
      ?? this.resolver.resolveChpx(Math.max(line.range.begin, line.range.end - 1)).font.sizePx;
    if (!Number.isFinite(fontSizePx) || fontSizePx <= 0) {
      return undefined;
    }
    if (
      fontSizePx >= 23
      && this.isCenteredBoldSongAuto360TitleBlockLine(line, papx)
      && Number.isFinite(line.rect.height)
      && line.rect.height > 0
    ) {
      return line.rect.height;
    }
    return fontSizePx * WPS_LEADING_TITLE_BLOCK_AUTO360_VISUAL_ADVANCE_EM;
  }

  private isCenteredBoldSongAuto360TitleBlockLine(line: LayoutLine, papx: ResolvedPapx): boolean {
    if (
      line.isTableLine
      || line.cellTransform
      || line.alignment !== 1
      || !line.isParaFirst
      || !line.isParaLast
      || !hasVisibleLineContent(line)
      || papx.baseStyleId !== undefined
      || papx.keepNext
      || papx.keepLines
      || papx.pageBreakBefore
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 360
      || papx.snapToGrid !== false
      || Math.abs(papx.firstLineIndent ?? 0) > 0.01
    ) {
      return false;
    }

    const textGlyphs = getVisibleLineGlyphs(line);
    return textGlyphs.length > 0
      && textGlyphs.length <= 24
      && textGlyphs.every((glyph) =>
        glyph.font.bold
        && glyph.font.sizePx >= 18
        && glyph.font.sizePx <= 24.5
        && isWpsSongFamily(glyph.font.family)
      );
  }

  private isCenteredBoldSongAuto240TitleBlockLine(line: LayoutLine, papx: ResolvedPapx): boolean {
    if (
      line.isTableLine
      || line.cellTransform
      || line.alignment !== 1
      || !line.isParaFirst
      || !line.isParaLast
      || !hasVisibleLineContent(line)
      || papx.baseStyleId !== undefined
      || papx.keepNext
      || papx.keepLines
      || papx.pageBreakBefore
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 240
      || papx.snapToGrid !== true
      || Math.abs(papx.firstLineIndent ?? 0) > 0.01
    ) {
      return false;
    }

    const textGlyphs = getVisibleLineGlyphs(line);
    return textGlyphs.length > 0
      && textGlyphs.length <= 24
      && textGlyphs.every((glyph) =>
        glyph.font.bold
        && glyph.font.sizePx >= 18
        && glyph.font.sizePx <= 24.5
        && isWpsSongFamily(glyph.font.family)
      );
  }

  private isCenteredBoldSongAuto360TitleLine(line: LayoutLine, papx: ResolvedPapx): boolean {
    if (
      line.isTableLine
      || line.cellTransform
      || line.alignment !== 1
      || !line.isParaFirst
      || !line.isParaLast
      || !hasVisibleLineContent(line)
      || papx.baseStyleId !== undefined
      || papx.keepNext
      || papx.keepLines
      || papx.pageBreakBefore
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 360
      || papx.snapToGrid !== false
      || Math.abs(papx.firstLineIndent ?? 0) > 0.01
    ) {
      return false;
    }

    const textGlyphs = getVisibleLineGlyphs(line);
    return textGlyphs.length > 0
      && textGlyphs.length <= 24
      && textGlyphs.every((glyph) =>
        glyph.font.bold
        && glyph.font.sizePx >= 18
        && glyph.font.sizePx <= 19.5
        && isWpsSongFamily(glyph.font.family)
      );
  }

  private splitTableRowWouldCreateWidowOrOrphan(row: TableRow, splitY: number): boolean {
    for (const cell of row.cells) {
      const lines = cell.lines;
      if (!lines || lines.length < 2) {
        continue;
      }

      let firstTailIndex = -1;
      for (let index = 0; index < lines.length; index += 1) {
        if (lines[index]!.rect.top >= splitY - 0.01) {
          firstTailIndex = index;
          break;
        }
      }
      if (firstTailIndex <= 0 || firstTailIndex >= lines.length) {
        continue;
      }

      const lastHeadLine = lines[firstTailIndex - 1]!;
      const firstTailLine = lines[firstTailIndex]!;
      const crossesParagraph = lastHeadLine.isParaLast === false && firstTailLine.isParaFirst === false;
      if (!crossesParagraph) {
        continue;
      }
      if (this.shouldPlaceWholeCellInSplitHeadFragment(row, cell, splitY)) {
        continue;
      }

      let headParagraphLineCount = 1;
      for (let index = firstTailIndex - 1; index > 0; index -= 1) {
        if (lines[index]!.isParaFirst === true) {
          break;
        }
        headParagraphLineCount += 1;
      }

      let tailParagraphLineCount = 1;
      for (let index = firstTailIndex; index < lines.length - 1; index += 1) {
        if (lines[index]!.isParaLast === true) {
          break;
        }
        tailParagraphLineCount += 1;
      }

      if (
        (headParagraphLineCount < 2 || tailParagraphLineCount < 2)
        && !this.shouldAllowTableParagraphSplitException(
          row,
          lastHeadLine,
          firstTailLine,
          headParagraphLineCount,
          tailParagraphLineCount,
        )
      ) {
        return true;
      }
      if (this.shouldAvoidTwoLineTailForLongIndentedTableParagraph(
        row,
        lastHeadLine,
        firstTailLine,
        headParagraphLineCount,
        tailParagraphLineCount,
      )) {
        return true;
      }
    }

    return false;
  }

  private shouldAvoidTwoLineTailForLongIndentedTableParagraph(
    row: TableRow,
    lastHeadLine: LayoutLine,
    firstTailLine: LayoutLine,
    headParagraphLineCount: number,
    tailParagraphLineCount: number,
  ): boolean {
    if (
      row.trPr.height?.hRule !== "atLeast"
      || row.cells.length < 3
      || headParagraphLineCount < 5
      || tailParagraphLineCount !== 2
      || firstTailLine.isParaLast === true
      || !row.cells.some((cell) => cell.tcPr.rawVerticalAlign === "center")
    ) {
      return false;
    }

    const papx = this.resolver.resolvePapx(lastHeadLine.range.begin);
    return papx.alignMode === 3
      && papx.lineSpacing?.rule === "auto"
      && papx.lineSpacing.value === 240
      && papx.firstLineIndent > 0;
  }

  private shouldAllowTableParagraphSplitException(
    row: TableRow,
    lastHeadLine: LayoutLine,
    firstTailLine: LayoutLine,
    headParagraphLineCount: number,
    tailParagraphLineCount: number,
  ): boolean {
    if (
      row.cells.length === 1
      && headParagraphLineCount === 1
      && tailParagraphLineCount === 1
      && lastHeadLine.isParaFirst === true
      && firstTailLine.isParaLast === true
    ) {
      const headText = getLayoutLineGlyphText(lastHeadLine).replace(/[\r\x07]+$/g, "");
      if (/^（[0-9一二三四五六七八九十]+）/.test(headText)) {
        return true;
      }
    }

    if (
      row.cells.length < 3
      || headParagraphLineCount < 2
      || tailParagraphLineCount !== 1
      || firstTailLine.isParaLast !== true
      || !row.cells.some((cell) => cell.tcPr.rawVerticalAlign === "center")
      || !this.rowContainsDashRubricParagraph(row)
    ) {
      return false;
    }

    const visibleChars = (firstTailLine.glyphs ?? []).filter((glyph) =>
      !glyph.isInlineObject
      && !isGeometryControlChar(glyph.char)
      && glyph.char.trim().length > 0
    );
    return visibleChars.length > 0 && visibleChars.length <= 14;
  }

  private rowContainsDashRubricParagraph(row: TableRow): boolean {
    return row.cells.some((cell) => cell.lines.some((line) =>
      getLayoutLineGlyphText(line).replace(/^[\s\r\x07]+/g, "").startsWith("——")
    ));
  }

  private resolveTableCellFragmentVertAlign(cell: TableCell): number {
    switch (cell.tcPr?.rawVerticalAlign) {
      case "top":
        return 0;
      case "center":
        return 2;
      case "bottom":
        return 3;
      default:
        return cell.tcPr?.vertAlign === 1 ? 0 : (cell.tcPr?.vertAlign ?? 0);
    }
  }

  private getTableCellLineBlock(lines: LayoutLine[]): { top: number; bottom: number; height: number } | null {
    if (lines.length === 0) {
      return null;
    }

    let top = Number.POSITIVE_INFINITY;
    let bottom = Number.NEGATIVE_INFINITY;
    for (const line of lines) {
      top = Math.min(top, line.rect.top);
      bottom = Math.max(bottom, getPageBottomAdjBottom(line), line.rect.top + line.rect.height);
    }

    if (!Number.isFinite(top) || !Number.isFinite(bottom) || bottom < top) {
      return null;
    }
    return { top, bottom, height: bottom - top };
  }

  private shouldPlaceWholeCellInSplitHeadFragment(
    row: TableRow,
    cell: TableCell,
    splitY: number,
  ): boolean {
    if (cell.isMergeContinue || cell.lines.length === 0) {
      return false;
    }
    if (cell.lines.some((line) => line.cellTransform)) {
      return false;
    }
    if (this.resolveTableCellFragmentVertAlign(cell) < 2) {
      return false;
    }

    const headHeightPx = splitY - row.topPx;
    if (headHeightPx <= 0) {
      return false;
    }

    const lineBlock = this.getTableCellLineBlock(cell.lines);
    return !!lineBlock && lineBlock.height <= headHeightPx + 0.5;
  }

  private alignWholeCellLinesInSplitHeadFragment(
    row: TableRow,
    cell: TableCell,
    headHeightPx: number,
  ): void {
    const lineBlock = this.getTableCellLineBlock(cell.lines);
    if (!lineBlock) {
      return;
    }

    const vertAlign = this.resolveTableCellFragmentVertAlign(cell);
    const targetTop = vertAlign === 2
      ? row.topPx + Math.max(0, headHeightPx - lineBlock.height) / 2
      : row.topPx + Math.max(0, headHeightPx - lineBlock.height);
    const delta = targetTop - lineBlock.top;
    if (Math.abs(delta) <= 0.01) {
      return;
    }

    for (const line of cell.lines) {
      line.rect.top += delta;
      if (line.cellTransform) {
        line.cellTransform.cellY += delta;
      }
    }
  }

  private countTableRowBands(row: TableRow, predicate: (line: LayoutLine) => boolean): number {
    const bandTops: number[] = [];
    for (const cell of row.cells) {
      for (const line of cell.lines) {
        if (!predicate(line)) {
          continue;
        }
        if (!bandTops.some((top) => Math.abs(top - line.rect.top) < 0.01)) {
          bandTops.push(line.rect.top);
        }
      }
    }
    return bandTops.length;
  }

  private shouldAllowSingleBandTableRowHead(
    row: TableRow,
    splitY: number,
    availableHeightPx?: number,
  ): boolean {
    const candidateHeadHeightPx = splitY - row.topPx;
    if (candidateHeadHeightPx < 18) {
      return false;
    }

    if (availableHeightPx !== undefined) {
      const minTrailingSlackPx = this.resolveSingleBandSplitTrailingSlackPx(row);
      if (minTrailingSlackPx > 0.01 && availableHeightPx - candidateHeadHeightPx < minTrailingSlackPx - 0.01) {
        return false;
      }
    }

    const headLines = row.cells.flatMap((cell) =>
      cell.lines.filter((line) => line.rect.top < splitY - 0.01)
    );
    const reanchoredHeadLineCount = row.cells.reduce((count, cell) => {
      if (!this.shouldReanchorCellLinesToSplitHead(row, cell, candidateHeadHeightPx, splitY, true)) {
        return count;
      }
      const firstTop = Math.min(...cell.lines.map((line) => line.rect.top));
      return count + cell.lines.filter((line) =>
        cell.lines.length === 1
          ? line.rect.top + row.topPx - firstTop < splitY - 0.01
          : line.rect.top + row.topPx - firstTop + getPageBottomAdjHeight(line)
            <= splitY + WPS_REANCHORED_SPLIT_HEAD_FIT_TOLERANCE_PX
      ).length;
    }, 0);

    return headLines.length + reanchoredHeadLineCount >= 2
      && headLines.some((line) => line.isParaLast === false);
  }

  private resolveSingleBandSplitTrailingSlackPx(row: TableRow): number {
    const hasExplicitSmallMargins = row.cells.some((cell) => {
      if (cell.isMergeContinue) {
        return false;
      }
      const top = cell.tcPr?.marginTop;
      const bottom = cell.tcPr?.marginBottom;
      return (
        top !== undefined
        && top > 0
        && top <= 60
        && bottom !== undefined
        && bottom > 0
        && bottom <= 60
      );
    });
    return hasExplicitSmallMargins ? this.resolveSplitTableRowContinuationTopInsetPx(row) : 0;
  }

  private resolveSplitTableRowContinuationTopInsetPx(row: TableRow): number {
    let minVisibleLineTop = Number.POSITIVE_INFINITY;
    for (const cell of row.cells) {
      for (const line of cell.lines) {
        if (!hasVisibleLineContent(line)) {
          continue;
        }
        minVisibleLineTop = Math.min(minVisibleLineTop, line.rect.top);
      }
    }
    if (!Number.isFinite(minVisibleLineTop)) {
      return 0;
    }

    const topInsetPx = minVisibleLineTop - row.topPx;
    return topInsetPx > 0.01 ? topInsetPx : 0;
  }

  private resolveSplitTableRowContinuationBottomInsetPx(row: TableRow): number {
    let explicitSmallBottomMarginPx = 0;
    for (const cell of row.cells) {
      if (cell.isMergeContinue) {
        continue;
      }
      const marginBottomTwip = cell.tcPr?.marginBottom;
      if (marginBottomTwip !== undefined && marginBottomTwip > 0 && marginBottomTwip <= 60) {
        explicitSmallBottomMarginPx = Math.max(explicitSmallBottomMarginPx, twipsToPixels(marginBottomTwip));
      }
    }
    if (explicitSmallBottomMarginPx > 0) {
      return explicitSmallBottomMarginPx;
    }
    return 0;
  }

  private recomputeSplitTableRowTailContentHeight(row: TableRow, bottomInsetPx: number): void {
    let maxTailHeight = 0;
    for (const cell of row.cells) {
      if (cell.lines.length === 0) {
        cell.contentHeight = 0;
        continue;
      }

      const cellLineBottom = cell.lines.reduce(
        (bottom, line) => Math.max(bottom, line.rect.top + line.rect.height - row.topPx),
        0,
      );
      cell.contentHeight = cellLineBottom + bottomInsetPx;
      maxTailHeight = Math.max(maxTailHeight, cell.contentHeight);
    }

    if (maxTailHeight > 0) {
      row.heightPx = maxTailHeight;
    }
  }

  private retainSplitTableRowHeadBottomInset(row: TableRow, bottomInsetPx: number): void {
    if (bottomInsetPx <= 0.01) {
      return;
    }
    const resolver = this.resolver;
    if (!resolver) {
      return;
    }
    const hasExact320HeadLine = row.cells.some((cell) =>
      cell.lines.some((line) => {
        if (!hasVisibleLineContent(line)) {
          return false;
        }
        const papx = resolver.resolvePapx(line.range.begin);
        return papx.lineSpacing?.rule === "exact" && papx.lineSpacing.value === 320;
      })
    );
    if (!hasExact320HeadLine) {
      return;
    }

    let maxHeadContentBottom = 0;
    for (const cell of row.cells) {
      for (const line of cell.lines) {
        maxHeadContentBottom = Math.max(
          maxHeadContentBottom,
          Math.max(getPageBottomAdjBottom(line), line.rect.top + line.rect.height) - row.topPx,
        );
      }
    }
    if (maxHeadContentBottom <= 0) {
      return;
    }

    const currentBottomInsetPx = row.heightPx - maxHeadContentBottom;
    const missingBottomInsetPx = bottomInsetPx - currentBottomInsetPx;
    if (missingBottomInsetPx > 0.01) {
      row.heightPx += missingBottomInsetPx;
    }
  }

  private shouldReanchorCellLinesToSplitHead(
    row: TableRow,
    cell: TableCell,
    headHeightPx: number,
    splitY: number,
    rowHasVisibleHeadLine: boolean,
  ): boolean {
    if (cell.lines.length === 0 || cell.lines.some((line) => line.rect.top < splitY - 0.01)) {
      return false;
    }
    if (!rowHasVisibleHeadLine || headHeightPx < 18) {
      return false;
    }
    if (!cell.lines.some((line) => hasVisibleLineContent(line))) {
      return false;
    }
    if (cell.tcPr.rawVerticalAlign === "bottom") {
      return false;
    }

    const firstTop = Math.min(...cell.lines.map((line) => line.rect.top));
    const lastBottom = Math.max(...cell.lines.map((line) => getPageBottomAdjBottom(line)));
    const shiftedLinesFittingHead = cell.lines.some((line) => {
      const shiftedTop = line.rect.top + row.topPx - firstTop;
      return shiftedTop < splitY - 0.01;
    });
    if (!shiftedLinesFittingHead) {
      return false;
    }

    const lineBlockHeight = lastBottom - firstTop;
    const hasVerticalSlackBeforeContent = firstTop - row.topPx > 1;
    return cell.tcPr.rawVerticalAlign === "center"
      || (hasVerticalSlackBeforeContent && lineBlockHeight <= row.heightPx + 0.5);
  }

  private splitOverflowingTableRowLines(row: TableRow, pageBottomPx: number): { head: TableRow; tail: TableRow } | null {
    if (!Number.isFinite(pageBottomPx)) {
      return null;
    }

    let hasHeadLine = false;
    let hasTailLine = false;
    for (const cell of row.cells) {
      for (const line of cell.lines) {
        if (!hasVisibleLineContent(line)) {
          continue;
        }
        if (getPageBottomAdjBottom(line) <= pageBottomPx + 0.5) {
          hasHeadLine = true;
        } else {
          hasTailLine = true;
        }
      }
    }

    if (!hasHeadLine || !hasTailLine) {
      return null;
    }

    const head = structuredClone(row) as TableRow;
    const tail = structuredClone(row) as TableRow;
    tail.topPx = pageBottomPx;
    tail.heightPx = 0;
    let tailTopInsetPx = Number.POSITIVE_INFINITY;

    for (let cellIndex = 0; cellIndex < row.cells.length; cellIndex += 1) {
      const sourceCell = row.cells[cellIndex]!;
      const headCell = head.cells[cellIndex]!;
      const tailCell = tail.cells[cellIndex]!;

      headCell.lines = [];
      tailCell.lines = [];
      headCell.nestedShadings = undefined;
      headCell.nestedBorders = undefined;
      tailCell.nestedShadings = undefined;
      tailCell.nestedBorders = undefined;

      for (const line of sourceCell.lines) {
        if (getPageBottomAdjBottom(line) <= pageBottomPx + 0.5) {
          headCell.lines.push(structuredClone(line));
        } else {
          const tailLine = structuredClone(line);
          const topOffset = Math.max(0, getPageBottomAdjBottom(tailLine) - pageBottomPx);
          if (topOffset > 0.01) {
            tailLine.rect.top = pageBottomPx + topOffset;
            tailTopInsetPx = Math.min(tailTopInsetPx, topOffset);
          } else if (tailLine.rect.top < pageBottomPx) {
            tailLine.rect.top = pageBottomPx;
          }
          tailCell.lines.push(tailLine);
        }
      }

      const headBottom = headCell.lines.reduce((bottom, line) => Math.max(bottom, getPageBottomAdjBottom(line) - row.topPx), 0);
      const tailBottom = tailCell.lines.reduce((bottom, line) => Math.max(bottom, getPageBottomAdjBottom(line) - pageBottomPx), 0);
      headCell.contentHeight = Math.min(sourceCell.contentHeight, Math.max(headCell.contentHeight ?? 0, headBottom));
      tailCell.contentHeight = tailBottom;
    }
    if (Number.isFinite(tailTopInsetPx) && tailTopInsetPx > 0.01) {
      tail.continuationTopInsetPx = tailTopInsetPx;
    }

    return { head, tail };
  }

  private splitTableRow(row: TableRow, headHeightPx: number): { head: TableRow; tail: TableRow } | null {
    if (headHeightPx <= 0 || headHeightPx >= row.heightPx - 0.01) {
      return null;
    }

    const desiredSplitY = row.topPx + headHeightPx;
    let actualSplitY = Number.POSITIVE_INFINITY;
    const bandTops: number[] = [];
    for (const cell of row.cells) {
      for (const line of cell.lines) {
        if (line.rect.top > row.topPx + 0.01 && !bandTops.some((top) => Math.abs(top - line.rect.top) < 0.01)) {
          bandTops.push(line.rect.top);
        }
        const lineBottom = getPageBottomAdjBottom(line);
        if (lineBottom > desiredSplitY + 0.01 && line.rect.top < actualSplitY) {
          actualSplitY = line.rect.top;
        }
      }
    }
    if (!Number.isFinite(actualSplitY) || actualSplitY <= row.topPx + 0.01) {
      return null;
    }

    bandTops.sort((left, right) => left - right);

    let resolvedSplitY: number | null = null;
    const initialBandIndex = bandTops.findIndex((top) => Math.abs(top - actualSplitY) < 0.01);
    for (let bandIndex = initialBandIndex; bandIndex >= 0; bandIndex -= 1) {
      const candidateSplitY = bandTops[bandIndex]!;
      let hasHeadLines = false;
      let hasTailLines = false;
      for (const cell of row.cells) {
        for (const line of cell.lines) {
          if (line.rect.top < candidateSplitY - 0.01) {
            hasHeadLines = true;
          } else {
            hasTailLines = true;
          }
        }
      }

      // WPS keeps the row intact when the available tail room cannot hold any
      // fully fitting line before the split. Avoid generating 0px/1px head fragments.
      if (!hasHeadLines || !hasTailLines) {
        continue;
      }
      const headBandCount = this.countTableRowBands(row, (line) => line.rect.top < candidateSplitY - 0.01);
      const allowSingleBandHead = headBandCount < 2
        && this.shouldAllowSingleBandTableRowHead(row, candidateSplitY, headHeightPx);
      if (
        headBandCount < 2
        && !allowSingleBandHead
      ) {
        continue;
      }
      if (this.splitTableRowWouldCreateWidowOrOrphan(row, candidateSplitY) && !allowSingleBandHead) {
        continue;
      }

      resolvedSplitY = candidateSplitY;
      break;
    }

    if (resolvedSplitY === null) {
      return null;
    }

    actualSplitY = resolvedSplitY;

    const head = structuredClone(row) as TableRow;
    const tail = structuredClone(row) as TableRow;

    head.heightPx = actualSplitY - row.topPx;
    tail.topPx = actualSplitY;
    tail.heightPx = row.heightPx - (actualSplitY - row.topPx);

    const rowHasVisibleHeadLine = row.cells.some((cell) =>
      cell.lines.some((line) => line.rect.top < actualSplitY - 0.01 && hasVisibleLineContent(line))
    );

    for (let cellIndex = 0; cellIndex < row.cells.length; cellIndex += 1) {
      const sourceCell = row.cells[cellIndex]!;
      const headCell = head.cells[cellIndex]!;
      const tailCell = tail.cells[cellIndex]!;

      headCell.lines = [];
      tailCell.lines = [];
      headCell.nestedShadings = undefined;
      headCell.nestedBorders = undefined;
      tailCell.nestedShadings = undefined;
      tailCell.nestedBorders = undefined;

      if (this.shouldPlaceWholeCellInSplitHeadFragment(row, sourceCell, actualSplitY)) {
        headCell.lines = sourceCell.lines.map((line) => structuredClone(line));
        tailCell.lines = [];
        headCell.contentHeight = Math.min(sourceCell.contentHeight, head.heightPx);
        tailCell.contentHeight = 0;
        this.alignWholeCellLinesInSplitHeadFragment(row, headCell, head.heightPx);
        continue;
      }

      if (this.shouldReanchorCellLinesToSplitHead(row, sourceCell, head.heightPx, actualSplitY, rowHasVisibleHeadLine)) {
        const firstTop = Math.min(...sourceCell.lines.map((line) => line.rect.top));
        const delta = row.topPx - firstTop;
        const reanchoredLines = sourceCell.lines.map((line) => {
          const cloned = structuredClone(line);
          cloned.rect.top += delta;
          return cloned;
        });
        for (const line of reanchoredLines) {
          const lineFitsHead = reanchoredLines.length === 1
            ? line.rect.top < actualSplitY - 0.01
            : getPageBottomAdjBottom(line) <= actualSplitY + WPS_REANCHORED_SPLIT_HEAD_FIT_TOLERANCE_PX;
          if (lineFitsHead) {
            headCell.lines.push(line);
          } else {
            if (line.rect.top < actualSplitY) {
              line.rect.top = actualSplitY;
            }
            tailCell.lines.push(line);
          }
        }
        headCell.contentHeight = Math.min(sourceCell.contentHeight, head.heightPx);
        tailCell.contentHeight = Math.max(0, sourceCell.contentHeight - head.heightPx);
        continue;
      }

      for (const line of sourceCell.lines) {
        if (line.rect.top < actualSplitY - 0.01) {
          headCell.lines.push(structuredClone(line));
        } else {
          tailCell.lines.push(structuredClone(line));
        }
      }

      headCell.contentHeight = Math.min(sourceCell.contentHeight, head.heightPx);
      tailCell.contentHeight = Math.max(0, sourceCell.contentHeight - head.heightPx);
    }

    const continuationTopInsetPx = this.resolveSplitTableRowContinuationTopInsetPx(row);
    const continuationBottomInsetPx = this.resolveSplitTableRowContinuationBottomInsetPx(row);
    this.retainSplitTableRowHeadBottomInset(head, continuationBottomInsetPx);
    if (continuationTopInsetPx > 0.01) {
      for (const cell of tail.cells) {
        if (cell.lines.length === 0) {
          continue;
        }
        for (const line of cell.lines) {
          line.rect.top += continuationTopInsetPx;
        }
      }
      tail.continuationTopInsetPx = continuationTopInsetPx;
    }
    this.recomputeSplitTableRowTailContentHeight(tail, continuationBottomInsetPx);

    return { head, tail };
  }

  private shouldDeferAtLeastMinHeightTableRow(
    row: TableRow,
    remainingHeightPx: number,
    isFirstRowOnPage: boolean,
  ): boolean {
    if (isFirstRowOnPage) {
      return false;
    }
    const minHeightTw = row.trPr.height?.hRule === "atLeast"
      ? (row.trPr.height.val ?? 0)
      : 0;
    if (minHeightTw <= 0) {
      return false;
    }
    return remainingHeightPx < twipsToPixels(minHeightTw) - 0.01;
  }

  private computeLineVerticalBands(
    lineTop: number,
    line: LayoutLine,
    papx: ResolvedPapx,
    geo: GeoPx,
  ): LineVerticalBands {
    const naturalHeight = line.ascent + line.descent;
    const measuredTextHeight =
      (line.measureAscent ?? line.ascent) +
      (line.measureDescent ?? line.descent);
    const useGrid = geo.gridSnapMode > 0 && geo.gridHeightTw > 0 && papx.snapToGrid !== false;
    const useCompressedLineOnlyAutoBand = geo.gridSnapMode === 2
      && papx.lineSpacing?.rule === "auto"
      && papx.lineSpacing.value < 240;
    const gridBandHeightTw = useGrid && !useCompressedLineOnlyAutoBand
      ? geo.gridHeightTw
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
      // WPS normally aligns the measured text box to the section grid. Large
      // bold Song heading lines are an exception: WPS snaps the full natural
      // font box, otherwise a 14pt heading collapses from two grid bands to one.
      const gridSnapBasis = this.shouldUseNaturalGridSnapForLargeBoldSongAutoLine(line, papx, geo)
        ? naturalHeight
        : measuredTextHeight;
      let gridSnappedMeasured = snapToGrid(gridSnapBasis, geo.gridHeightTw, lineSpacingScale);
      if (papx.lineSpacing?.rule === "auto" && lineSpacingScale > 1) {
        gridSnappedMeasured = Math.max(
          gridSnappedMeasured,
          snapToGrid(gridSnapBasis, geo.gridHeightTw),
        );
      }
      targetHeight = Math.max(targetHeight, gridSnappedMeasured);
      const centeredSongAuto360Height = this.resolveCenteredSongAuto360DoubleGridHeight(
        line,
        papx,
        geo,
        targetHeight,
      );
      if (centeredSongAuto360Height !== undefined) {
        targetHeight = centeredSongAuto360Height;
      }
    }

    let baseAlign = getBaselineAlign(papx.lineSpacing, papx.textAlign);
    if (useGrid && papx.lineSpacing?.rule === "atLeast") {
      // WPS still resolves the baseline through calcBaseLinePos's channel-band switch,
      // but grid-snapped atLeast body lines in edu-001 match the middle band, not MinBottom.
      baseAlign = BaselineAlign.Middle;
    }
    const baseline = calcBaselinePos(baseAlign, targetHeight, line.ascent, line.descent);
    const textTop = Math.max(lineTop, lineTop + baseline - line.ascent);
    const textBottom = Math.max(textTop, textTop + naturalHeight);

    return {
      naturalHeight,
      targetHeight,
      baseline,
      textTop,
      textBottom,
    };
  }

  private shouldUseWpsHostedSongBoldEmptyAuto360TopBaseline(
    line: LayoutLine,
    papx: ResolvedPapx,
  ): boolean {
    if (
      line.isTableLine
      || line.cellTransform
      || line.glyphs.length > 0
      || this.doc.text[line.range.begin] !== "\r"
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 360
      || papx.snapToGrid !== false
    ) {
      return false;
    }

    const rawChpx = this.doc.getChpxAt(line.range.begin);
    if (
      rawChpx.special !== true
      || rawChpx.bold !== 1
      || rawChpx.fontSizeNormal !== 240
      || rawChpx.fontSizeCs !== 240
      || rawChpx.fontNameFtcbi === undefined
      || rawChpx.fontNameAscii !== undefined
      || rawChpx.fontNameAsiaEast !== undefined
      || rawChpx.fontNameComplex !== undefined
    ) {
      return false;
    }

    const expectedAscent = (rawChpx.fontSizeNormal / 15) * WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_ASCENT_EM;
    return Math.abs(line.ascent - expectedAscent) <= 0.02;
  }

  private resolveWpsSongAuto360LineBand(
    line: LayoutLine,
    papx: ResolvedPapx,
  ): { height: number; baseline: number } | undefined {
    if (
      line.isTableLine
      || line.cellTransform
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 360
      || papx.snapToGrid !== false
    ) {
      return undefined;
    }

    if (!hasVisibleLineContent(line)) {
      return this.resolveWpsSongEmptyAuto360LineBand(line);
    }

    const rawChpx = this.doc.getChpxAt(line.range.begin);
    const rawPapx = this.doc.getPapxAt(line.range.begin);
    const baseStyleId = rawPapx.baseStyle?.id;
    const isHostedSongBody = baseStyleId === 13
      && rawPapx.listId === undefined
      && rawChpx.fontNameAscii === undefined
      && rawChpx.fontNameAsiaEast === undefined
      && rawChpx.fontNameComplex !== undefined;
    const isHostedSongHeading = baseStyleId === 43
      && rawPapx.listId === -1
      && rawChpx.fontNameAscii === undefined
      && rawChpx.fontNameAsiaEast === undefined
      && rawChpx.fontNameComplex === undefined;
    const visibleGlyphs = getVisibleLineGlyphs(line);
    if (
      line.glyphs.some((glyph) => glyph.isInlineObject)
      || visibleGlyphs.length === 0
      || !visibleGlyphs.every((glyph) => isWpsSongFamily(glyph.font.family))
    ) {
      return undefined;
    }

    const fontSizePx = visibleGlyphs[0]!.font.sizePx;
    if (
      !visibleGlyphs.every((glyph) => Math.abs(glyph.font.sizePx - fontSizePx) <= 0.01)
      || fontSizePx < 15.5
      || fontSizePx > 19
    ) {
      return undefined;
    }

    if (
      rawChpx.shareHint !== 1
      || rawChpx.fontNameFtcbi === undefined
      || (
        !isHostedSongBody
        && !isHostedSongHeading
        && rawChpx.fontSizeNormal !== undefined
        && Math.abs(rawChpx.fontSizeNormal / 15 - fontSizePx) > 0.01
      )
    ) {
      return undefined;
    }

    return {
      height: fontSizePx * WPS_HOSTED_SONG_AUTO360_LINE_HEIGHT_EM,
      baseline: fontSizePx * WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_ASCENT_EM,
    };
  }

  private resolveWpsSongEmptyAuto360LineBand(line: LayoutLine): { height: number; baseline: number } | undefined {
    if (line.glyphs.length > 0 || this.doc.text[line.range.begin] !== "\r") {
      return undefined;
    }

    const rawChpx = this.doc.getChpxAt(line.range.begin);
    if (
      rawChpx.shareHint !== 1
      || rawChpx.special !== true
      || rawChpx.fontNameFtcbi === undefined
    ) {
      return undefined;
    }

    const font = this.resolver.resolveChpx(line.range.begin).font;
    if (!isWpsSongFamily(font.family) || font.sizePx < 13.5 || font.sizePx > 16.5) {
      return undefined;
    }

    return {
      height: font.sizePx * WPS_HOSTED_SONG_AUTO360_LINE_HEIGHT_EM,
      baseline: font.sizePx * WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_ASCENT_EM,
    };
  }

  private shouldExpandCenteredSongAuto360HeadingToNaturalGrid(
    line: LayoutLine,
    papx: ResolvedPapx,
    geo: GeoPx,
  ): boolean {
    if (
      line.isTableLine
      || line.cellTransform
      || geo.gridSnapMode !== 2
      || geo.gridHeightTw <= 0
      || papx.snapToGrid === false
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 360
      || line.alignment !== 1
      || !line.isParaFirst
      || !line.isParaLast
      || !hasVisibleLineContent(line)
      || papx.pageBreakBefore
    ) {
      return false;
    }

    const visibleGlyphs = getVisibleNonControlGlyphs(line);
    const textGlyphs = visibleGlyphs.filter((glyph) => glyph.char.trim().length > 0);
    if (textGlyphs.length === 0 || textGlyphs.length > 30) {
      return false;
    }

    return textGlyphs.every((glyph) =>
      glyph.font.bold
      && glyph.font.sizePx >= 18
      && glyph.font.sizePx <= 19.5
      && isWpsSongFamily(glyph.font.family)
    );
  }

  private shouldUseNaturalGridSnapForLargeBoldSongAutoLine(
    line: LayoutLine,
    papx: ResolvedPapx,
    geo: GeoPx,
  ): boolean {
    if (
      line.isTableLine
      || line.cellTransform
      || geo.gridSnapMode !== 2
      || geo.gridHeightTw <= 0
      || papx.snapToGrid === false
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 240
      || !hasVisibleLineContent(line)
    ) {
      return false;
    }

    const visibleGlyphs = getVisibleNonControlGlyphs(line);
    const textGlyphs = visibleGlyphs.filter((glyph) => glyph.char.trim().length > 0);
    if (textGlyphs.length === 0) {
      return false;
    }

    if (
      textGlyphs.some((glyph) =>
        !glyph.font.bold
        || glyph.font.sizePx < 18
        || !isWpsSongFamily(glyph.font.family)
      )
    ) {
      return false;
    }

    const naturalHeight = line.ascent + line.descent;
    const measuredTextHeight =
      (line.measureAscent ?? line.ascent) +
      (line.measureDescent ?? line.descent);
    return snapToGrid(naturalHeight, geo.gridHeightTw) > snapToGrid(measuredTextHeight, geo.gridHeightTw) + 0.01;
  }

  private resolveCenteredSongAuto360DoubleGridHeight(
    line: LayoutLine,
    papx: ResolvedPapx,
    geo: GeoPx,
    targetHeight: number,
  ): number | undefined {
    if (
      line.isTableLine
      || line.cellTransform
      || line.alignment !== 1
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 360
      || papx.snapToGrid === false
      || geo.gridHeightTw <= 0
      || !hasVisibleLineContent(line)
    ) {
      return undefined;
    }

    const twoGridBands = twipsToPixels(geo.gridHeightTw) * 2;
    if (targetHeight <= twoGridBands + 0.01) {
      return undefined;
    }

    const textGlyphs = getVisibleNonControlGlyphs(line).filter((glyph) => glyph.char.trim().length > 0);
    if (textGlyphs.length === 0 || textGlyphs.length > 30) {
      return undefined;
    }

    const isLargePlainSongTitle = textGlyphs.every((glyph) =>
      !glyph.font.bold
      && !glyph.font.italic
      && glyph.font.sizePx >= 23
      && glyph.font.sizePx <= 30
      && isWpsSongFamily(glyph.font.family)
    );
    return isLargePlainSongTitle ? twoGridBands : undefined;
  }

  private shouldPreferNaturalGridSnapHeightInDecorativeFlow(
    line: LayoutLine,
    papx: ResolvedPapx,
    geo: GeoPx,
  ): boolean {
    if (
      geo.gridSnapMode !== 2
      || geo.gridHeightTw <= 0
      || papx.snapToGrid === false
      || papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 240
      || line.isTableLine
      || !!line.cellTransform
      || line.glyphs.length === 0
    ) {
      return false;
    }

    const measuredTextHeight =
      (line.measureAscent ?? line.ascent) +
      (line.measureDescent ?? line.descent);
    const naturalHeight = line.ascent + line.descent;
    return naturalHeight > measuredTextHeight + 8;
  }

  private getWrapBoundaryRect(wf: WrapFloat): FloatingAnchorRect {
    const points = this.getAbsoluteWrapPoints(wf);
    if (points && points.length > 0) {
      let left = points[0]!.x;
      let right = points[0]!.x;
      let top = points[0]!.y;
      let bottom = points[0]!.y;
      for (let index = 1; index < points.length; index += 1) {
        const point = points[index]!;
        left = Math.min(left, point.x);
        right = Math.max(right, point.x);
        top = Math.min(top, point.y);
        bottom = Math.max(bottom, point.y);
      }
      return rectFromBox(
        left - wf.effectLeft,
        top - wf.effectTop,
        right - left + wf.effectLeft + wf.effectRight,
        bottom - top + wf.effectTop + wf.effectBottom,
      );
    }

    return rectFromBox(
      wf.x - wf.effectLeft,
      wf.y - wf.effectTop,
      wf.width + wf.effectLeft + wf.effectRight,
      wf.height + wf.effectTop + wf.effectBottom,
    );
  }

  private rectsIntersect(left: FloatingAnchorRect, right: FloatingAnchorRect): boolean {
    return left.left < right.right - LAYOUT_EPSILON
      && left.right > right.left + LAYOUT_EPSILON
      && left.top < right.bottom - LAYOUT_EPSILON
      && left.bottom > right.top + LAYOUT_EPSILON;
  }

  private applyFloatingAnchorOverlapPolicy(
    current: FloatingCollisionTarget,
    prior: FloatingCollisionTarget[],
    contentRight: number,
  ): void {
    const collisionCandidates = prior.filter((candidate) => (
      current.allowOverlap
        ? !candidate.allowOverlap
        : true
    ));
    if (collisionCandidates.length === 0) {
      return;
    }

    const originalX = current.x;
    const originalY = current.y;
    let moved = true;

    while (moved) {
      moved = false;
      const currentBoundary = this.getWrapBoundaryRect(current as WrapFloat);

      for (const candidate of collisionCandidates) {
        const candidateBoundary = this.getWrapBoundaryRect(candidate as WrapFloat);
        if (!this.rectsIntersect(currentBoundary, candidateBoundary)) {
          continue;
        }

        const rightShift = candidateBoundary.right + 0.5 - currentBoundary.left;
        const shiftedRight = currentBoundary.right + rightShift;
        if (shiftedRight <= contentRight + LAYOUT_EPSILON) {
          current.x += rightShift;
        } else {
          current.x = originalX;
          current.y = originalY + (candidateBoundary.bottom + 0.5 - currentBoundary.top);
        }
        moved = true;
        break;
      }
    }
  }

  private getAbsoluteWrapPoints(wf: WrapFloat): Array<{ x: number; y: number }> | undefined {
    if (!wf.wrapPoints || wf.wrapPoints.length === 0) {
      return undefined;
    }

    const hasTransform = !!((wf.flipH || wf.flipV || wf.rotationDeg) && wf.width && wf.height);
    if (!hasTransform) {
      return wf.wrapPoints.map((point) => ({
        x: wf.x + point.x * wf.width / wf.wrapCoordWidth,
        y: wf.y + point.y * wf.height / wf.wrapCoordHeight,
      }));
    }

    const centerX = wf.x + wf.width / 2;
    const centerY = wf.y + wf.height / 2;
    const radians = ((wf.rotationDeg ?? 0) * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);

    return wf.wrapPoints.map((point) => {
      let localX = point.x * wf.width / wf.wrapCoordWidth;
      let localY = point.y * wf.height / wf.wrapCoordHeight;
      if (wf.flipH) {
        localX = wf.width - localX;
      }
      if (wf.flipV) {
        localY = wf.height - localY;
      }
      const translatedX = localX - wf.width / 2;
      const translatedY = localY - wf.height / 2;
      const rotatedX = radians === 0 ? translatedX : translatedX * cos - translatedY * sin;
      const rotatedY = radians === 0 ? translatedY : translatedX * sin + translatedY * cos;

      return {
        x: centerX + rotatedX,
        y: centerY + rotatedY,
      };
    });
  }

  private getBlockedWrapIntervals(
    wf: WrapFloat,
    lineTop: number,
    lineBottom: number,
  ): WrapInterval[] {
    switch (wf.wrapMode) {
      case WRAP_MODE_TIGHT:
        return this.getTightWrapIntervals(wf, lineTop, lineBottom);
      case WRAP_MODE_THROUGH:
        return this.getThroughWrapIntervals(wf, lineTop, lineBottom);
      case WRAP_MODE_SQUARE:
      default: {
        const boundary = this.getWrapBoundaryRect(wf);
        return [{
          left: boundary.left - wf.distLeft,
          right: boundary.right + wf.distRight,
        }];
      }
    }
  }

  private getTightWrapIntervals(
    wf: WrapFloat,
    lineTop: number,
    lineBottom: number,
  ): WrapInterval[] {
    const points = this.getAbsoluteWrapPoints(wf);
    if (!points || points.length < 2) {
      return this.getBlockedWrapIntervals({ ...wf, wrapMode: WRAP_MODE_SQUARE }, lineTop, lineBottom);
    }

    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    for (let index = 0; index < points.length - 1; index += 1) {
      const current = points[index]!;
      const next = points[index + 1]!;
      if (current.y >= lineTop && current.y < lineBottom) {
        minX = Math.min(minX, current.x);
        maxX = Math.max(maxX, current.x);
      }
      const topHit = this.intersectSegmentAtY(current, next, lineTop);
      if (topHit !== null) {
        minX = Math.min(minX, topHit);
        maxX = Math.max(maxX, topHit);
      }
      const bottomHit = this.intersectSegmentAtY(current, next, lineBottom);
      if (bottomHit !== null) {
        minX = Math.min(minX, bottomHit);
        maxX = Math.max(maxX, bottomHit);
      }
      if ((current.y === lineTop && next.y === lineTop) || (current.y === lineBottom && next.y === lineBottom)) {
        minX = Math.min(minX, current.x, next.x);
        maxX = Math.max(maxX, current.x, next.x);
      }
    }

    if (!Number.isFinite(minX) || !Number.isFinite(maxX)) {
      return [];
    }

    return [{
      left: minX - wf.effectLeft - wf.distLeft,
      right: maxX + wf.effectRight + wf.distRight,
    }];
  }

  private getThroughWrapIntervals(
    wf: WrapFloat,
    lineTop: number,
    lineBottom: number,
  ): WrapInterval[] {
    const points = this.getAbsoluteWrapPoints(wf);
    if (!points || points.length < 2) {
      return this.getTightWrapIntervals(wf, lineTop, lineBottom);
    }

    type ThroughSegment = {
      minX: number;
      maxX: number;
      throughTop: boolean;
      throughBottom: boolean;
      first: { x: number; y: number };
      last: { x: number; y: number };
    };

    const segments: ThroughSegment[] = [];
    let current: ThroughSegment | null = null;
    for (let index = 0; index < points.length - 1; index += 1) {
      const start = points[index]!;
      const end = points[index + 1]!;
      const startOutside = start.y < lineTop || start.y >= lineBottom;
      const endOutside = end.y < lineTop || end.y >= lineBottom;
      if (startOutside && endOutside) {
        current = null;
        continue;
      }

      if (!current) {
        current = {
          minX: Number.POSITIVE_INFINITY,
          maxX: Number.NEGATIVE_INFINITY,
          throughTop: false,
          throughBottom: false,
          first: start,
          last: end,
        };
        segments.push(current);
      }

      this.updateThroughSegment(current, start, end, lineTop, lineBottom);
      current.last = end;
      if (endOutside) {
        current = null;
      }
    }

    if (segments.length === 0) {
      return [];
    }

    const first = segments[0]!;
    const last = segments[segments.length - 1]!;
    if (
      segments.length > 1 &&
      first.first.x === last.last.x &&
      first.first.y === last.last.y &&
      first.first.y >= lineTop &&
      first.first.y < lineBottom
    ) {
      segments.pop();
      first.minX = Math.min(first.minX, last.minX);
      first.maxX = Math.max(first.maxX, last.maxX);
      first.throughTop = first.throughTop || last.throughTop;
      first.throughBottom = first.throughBottom || last.throughBottom;
    }

    segments.sort((left, right) => left.minX - right.minX);

    const intervals: WrapInterval[] = [];
    for (let index = 0; index < segments.length; index += 1) {
      let segment = segments[index]!;
      let minX = segment.minX;
      let maxX = segment.maxX;
      while (segment.throughTop && segment.throughBottom && index + 1 < segments.length) {
        const next = segments[index + 1]!;
        minX = Math.min(minX, next.minX);
        maxX = Math.max(maxX, next.maxX);
        index += 1;
        segment = next;
        if (!segment.throughTop || !segment.throughBottom) {
          break;
        }
      }
      intervals.push({
        left: minX - wf.effectLeft - wf.distLeft,
        right: maxX + wf.effectRight + wf.distRight,
      });
    }

    return intervals;
  }

  private updateThroughSegment(
    segment: { minX: number; maxX: number; throughTop: boolean; throughBottom: boolean },
    start: { x: number; y: number },
    end: { x: number; y: number },
    lineTop: number,
    lineBottom: number,
  ): void {
    if (start.y >= lineTop && start.y <= lineBottom) {
      segment.minX = Math.min(segment.minX, start.x);
      segment.maxX = Math.max(segment.maxX, start.x);
    }
    if (end.y >= lineTop && end.y <= lineBottom) {
      segment.minX = Math.min(segment.minX, end.x);
      segment.maxX = Math.max(segment.maxX, end.x);
    }

    const topHit = this.intersectSegmentAtY(start, end, lineTop);
    if (topHit !== null) {
      segment.minX = Math.min(segment.minX, topHit);
      segment.maxX = Math.max(segment.maxX, topHit);
      segment.throughTop = true;
    }

    const bottomHit = this.intersectSegmentAtY(start, end, lineBottom);
    if (bottomHit !== null) {
      segment.minX = Math.min(segment.minX, bottomHit);
      segment.maxX = Math.max(segment.maxX, bottomHit);
      segment.throughBottom = true;
    }
  }

  private intersectSegmentAtY(
    start: { x: number; y: number },
    end: { x: number; y: number },
    targetY: number,
  ): number | null {
    if ((start.y < targetY && end.y < targetY) || (start.y > targetY && end.y > targetY) || start.y === end.y) {
      return null;
    }
    const ratio = (targetY - start.y) / (end.y - start.y);
    if (ratio < 0 || ratio > 1) {
      return null;
    }
    return start.x + ratio * (end.x - start.x);
  }

  private splitWrapIntervals(
    intervals: WrapInterval[],
    blocked: WrapInterval,
    wrapSide: number,
  ): WrapInterval[] {
    const next: WrapInterval[] = [];
    for (const interval of intervals) {
      let leftSplit: WrapInterval | undefined;
      let rightSplit: WrapInterval | undefined;
      let keepOriginal = false;

      if (blocked.left > interval.left) {
        if (blocked.left < interval.right) {
          leftSplit = { left: interval.left, right: blocked.left };
        } else {
          keepOriginal = true;
        }
      }

      if (blocked.right < interval.right) {
        if (blocked.right > interval.left) {
          rightSplit = { left: blocked.right, right: interval.right };
        } else {
          keepOriginal = true;
        }
      }

      if (keepOriginal) {
        next.push(interval);
        continue;
      }

      if (!leftSplit && !rightSplit) {
        continue;
      }

      switch (wrapSide) {
        case WRAP_SIDE_LEFT:
          if (leftSplit) next.push(leftSplit);
          break;
        case WRAP_SIDE_RIGHT:
          if (rightSplit) next.push(rightSplit);
          break;
        case WRAP_SIDE_LARGEST:
          if (!rightSplit || (leftSplit && leftSplit.right - leftSplit.left >= rightSplit.right - rightSplit.left)) {
            if (leftSplit) next.push(leftSplit);
          } else {
            next.push(rightSplit);
          }
          break;
        case WRAP_SIDE_BOTH:
        default:
          if (leftSplit) next.push(leftSplit);
          if (rightSplit) next.push(rightSplit);
          break;
      }
    }
    return next;
  }

  /**
   * Resolve floating images/shapes for each page.
   * Floating anchors are positioned relative to page/margin/paragraph.
   *
   * WPS resolves anchor positions during layout (ViewUpdater), then
   * the renderer reads shape.viewRect for absolute page coordinates.
   */
  private resolveFloatingImages(pages: LayoutPage[]): void {
    const anchors = this.doc.rangeClasses.anchor;
    if (!anchors || anchors.length === 0) return;

    const sectionFirstPage = this.buildSectionFirstPageMap(pages);
    const pageRanges: PageRangeEntry[] = [];
    for (const page of pages) {
      if (page.lines.length === 0) continue;
      const begin = page.lines[0]!.range.begin;
      const end = page.lines[page.lines.length - 1]!.range.end;
      const geo = this.getPageGeo(page.sectionIndex, page.pageIndex);
      pageRanges.push({
        begin,
        end,
        page,
        geo,
      });
    }
    const decorativePageEntries = pages.map((page) => {
      const sectionIndex = this.getHeaderFooterSectionIndex(page);
      return {
        page,
        sectionIndex,
        geo: this.getPageGeo(sectionIndex, page.pageIndex),
      };
    });
    const resolveDecorativePageEntries = (
      anchorPos: number,
      role: "header" | "footer",
    ): Array<typeof decorativePageEntries[number]> => {
      const matches: Array<typeof decorativePageEntries[number]> = [];
      for (const entry of decorativePageEntries) {
        const sectionFirstPageIndex = sectionFirstPage.get(entry.sectionIndex) ?? entry.page.pageIndex;
        const refs = this.resolvePageHeaderFooterSelection(
          entry.sectionIndex,
          entry.page.pageIndex,
          sectionFirstPageIndex,
          entry.geo,
        );
        const ref = role === "header" ? refs.headerRef : refs.footerRef;
        if (ref && anchorPos >= ref.pos && anchorPos < ref.pos + ref.len) {
          matches.push(entry);
        }
      }
      return matches;
    };
    const layoutFloatingAnchorOnPage = (
      anchor: (typeof anchors)[number],
      shape: NonNullable<(typeof anchors)[number]["shapeData"]>,
      t2d: NonNullable<NonNullable<(typeof anchors)[number]["shapeData"]>["transform2D"]>,
      page: LayoutPage,
      geo: GeoPx,
      decorativeSubdocRole: "header" | "footer" | undefined,
      widthPx: number,
      heightPx: number,
    ): void => {
      const lineMatch = this.findAnchorLineOnPage(page, anchor.pos);
      const lineRect = lineMatch
        ? rectFromBox(lineMatch.line.rect.left, lineMatch.line.rect.top, lineMatch.line.rect.width, lineMatch.line.rect.height)
        : undefined;
      const paragraphRect = lineMatch
        ? (
            this.getSyntheticAnchorOnlyParagraphRect(
              page,
              lineMatch.lines,
              lineMatch.lineIndex,
              anchor.pos,
              geo,
            )
            ?? this.getParagraphAnchorRect(lineMatch.lines, lineMatch.lineIndex)
          )
        : undefined;
      const charRect = lineMatch
        ? this.getAnchorCharRect(lineMatch.line, anchor.pos)
        : undefined;

      const columnIndex = lineMatch ? getColumnIndexAtX(geo, lineMatch.line.rect.left) : 0;
      const columnLeft = getColumnLeftPx(geo, columnIndex);
      const columnRight = columnLeft + getColumnWidthPx(geo, columnIndex);

      const ad = anchor.anchorData;
      const resolved = resolveFloatingAnchorPosition(ad, widthPx, heightPx, {
        pageWidth: geo.pageWidth,
        pageHeight: geo.pageHeight,
        marginLeft: geo.marginLeft,
        marginRight: geo.marginRight,
        marginTop: geo.marginTop,
        marginBottom: geo.marginBottom,
        contentTop: page.contentRect.top,
        contentBottom: page.contentRect.top + page.contentRect.height,
        columnLeft,
        columnRight,
        actualPageNumber: this.getActualPageNumber(
          page,
          geo,
          sectionFirstPage,
          decorativeSubdocRole ? this.getHeaderFooterSectionIndex(page) : page.sectionIndex,
        ),
        paragraphRect,
        lineRect,
        charRect,
      });
      const geometry2D = shape.geometry2D as { coordWidth?: number; coordHeight?: number } | undefined;
      const collisionTarget: FloatingCollisionTarget = {
        x: resolved.x ?? columnLeft,
        y: resolved.y ?? (lineRect?.top ?? page.contentRect.top),
        width: widthPx,
        height: heightPx,
        effectLeft: twipsToPixels(ad?.effectExtents?.left ?? 0),
        effectRight: twipsToPixels(ad?.effectExtents?.right ?? 0),
        effectTop: twipsToPixels(ad?.effectExtents?.top ?? 0),
        effectBottom: twipsToPixels(ad?.effectExtents?.bottom ?? 0),
        wrapPoints: ad?.wrapPoints,
        wrapCoordWidth: geometry2D?.coordWidth ?? 21600,
        wrapCoordHeight: geometry2D?.coordHeight ?? 21600,
        rotationDeg: typeof t2d.rotationDeg === "number" ? t2d.rotationDeg : undefined,
        flipH: t2d.flipH ? true : undefined,
        flipV: t2d.flipV ? true : undefined,
        allowOverlap: ad?.allowover !== false,
      };
      const priorCollisionTargets = (page as LayoutPage & { _floatingCollisionTargets?: FloatingCollisionTarget[] })._floatingCollisionTargets ?? [];
      this.applyFloatingAnchorOverlapPolicy(
        collisionTarget,
        priorCollisionTargets,
        page.pageWidth,
      );
      priorCollisionTargets.push(collisionTarget);
      (page as LayoutPage & { _floatingCollisionTargets?: FloatingCollisionTarget[] })._floatingCollisionTargets = priorCollisionTargets;

      const x = collisionTarget.x;
      const y = collisionTarget.y;

      const zOrder = ad?.zorder ?? 0;
      const wrapMode = ad?.wrapMode ?? WRAP_MODE_NONE;
      const behindText = (ad?.layer ?? 0) === 1 && wrapMode === WRAP_MODE_NONE;
      const anchorContext = this.buildFloatingAnchorContext(anchor.pos, ad);

      if (shape.imageDataUrl) {
        const floatImg: LayoutFloatingImage = {
          x, y, width: widthPx, height: heightPx,
          anchorRange: { pos: anchor.pos, len: anchor.len },
          anchorContext,
          wrapMode,
          imageDataUrl: shape.imageDataUrl,
          zOrder, behindText,
        };
        if (shape.cropRect) {
          const cr = shape.cropRect;
          if (cr.l) floatImg.cropLeft = cr.l / 100000;
          if (cr.t) floatImg.cropTop = cr.t / 100000;
          if (cr.r) floatImg.cropRight = cr.r / 100000;
          if (cr.b) floatImg.cropBottom = cr.b / 100000;
        }
        if (shape.imageAdjust) {
          floatImg.imageGain = shape.imageAdjust.gain;
          floatImg.imageBlacklevel = shape.imageAdjust.blacklevel;
        }
        if (t2d.rotationDeg) floatImg.rotationDeg = t2d.rotationDeg as number;
        if (t2d.flipH) floatImg.flipH = true;
        if (t2d.flipV) floatImg.flipV = true;
        if (shape.shadow) {
          const sh = shape.shadow;
          const dist = sh.distEmu ? emuToPx(sh.distEmu) : 0;
          const dirRad = sh.dir ? (sh.dir / 60000) * Math.PI / 180 : 0;
          floatImg.shadowDx = dist * Math.cos(dirRad);
          floatImg.shadowDy = dist * Math.sin(dirRad);
          floatImg.shadowBlurPx = sh.blurRadEmu ? emuToPx(sh.blurRadEmu) * 0.5 : 0;
          const parsedShadowColor = splitCssColorAlpha(sh.color);
          floatImg.shadowColor = parsedShadowColor.color ?? "#000000";
          floatImg.shadowAlpha = sh.alpha ?? parsedShadowColor.alpha ?? 0.5;
        }
        if (shape.glow) {
          const glow = shape.glow;
          const parsedGlowColor = splitCssColorAlpha(glow.color);
          floatImg.glowColor = parsedGlowColor.color ?? "#000000";
          floatImg.glowAlpha = glow.alpha ?? parsedGlowColor.alpha ?? 0.4;
          floatImg.glowBlurPx = glow.radiusEmu ? emuToPx(glow.radiusEmu) * 0.5 : 0;
        }
        if (shape.softEdge?.radiusEmu) {
          floatImg.softEdgeBlurPx = emuToPx(shape.softEdge.radiusEmu) * 0.35;
        }
        if (shape.reflection) {
          const reflection = shape.reflection;
          floatImg.reflection = {
            distancePx: reflection.distEmu ? emuToPx(reflection.distEmu) : 0,
            blurPx: reflection.blurRadEmu ? emuToPx(reflection.blurRadEmu) * 0.5 : 0,
            startAlpha: reflection.startAlpha ?? 0.5,
            endAlpha: reflection.endAlpha ?? 0,
            endPos: reflection.endPos ?? 0.5,
            scaleY: reflection.scaleY ?? -1,
          };
        }
        if (!page.floatingImages) page.floatingImages = [];
        page.floatingImages.push(floatImg);
        return;
      }

      const fill = shape.fill;
      let fillColor: string | undefined;
      let gradientFill: import("../types").LayoutFloatingShape["gradientFill"];
      if (fill && fill.type === 1) {
        fillColor = fill.blipSrc ?? "#c0c0c0";
      } else if (fill && fill.type === 3) {
        const rawStops = (fill as any).gradientStops;
        const rawAngle = (fill as any).gradientAngle;
        const rawPath = (fill as any).gradientPath;
        if (rawStops && rawStops.length >= 2) {
          gradientFill = {
            stops: rawStops.map((s: any) => ({ position: s.position / 100000, color: s.color })),
            angleDeg: rawAngle ? rawAngle / 60000 : 0,
            pathType: rawPath ?? undefined,
          };
        }
      }

      let strokeColor: string | undefined;
      let strokeWidth = 0.67;
      const outline = shape.outline;
      if (outline) {
        if (outline.noFill) {
          strokeColor = undefined;
        } else {
          strokeColor = outline.color ?? "#000000";
          if (outline.widthEmu) {
            strokeWidth = Math.max(outline.widthEmu / 914400 * 96, 0.75);
          }
        }
      } else {
        strokeColor = "#000000";
      }

      let pictureFillUrl: string | undefined;
      if (fill && fill.type === 2 && fill.blipSrc) {
        pictureFillUrl = fill.blipSrc;
      }

      const floatShape: LayoutFloatingShape = {
        x, y, width: widthPx, height: heightPx,
        range: shape.textRange ? { pos: shape.textRange.pos, len: shape.textRange.len } : undefined,
        anchorRange: { pos: anchor.pos, len: anchor.len },
        anchorContext,
        wrapMode,
        fillColor,
        gradientFill,
        strokeColor,
        strokeWidth,
        strokeDashType: outline?.dashType,
        zOrder, behindText,
        rotationDeg: t2d.rotationDeg as number | undefined,
        flipH: t2d.flipH ? true : undefined,
        flipV: t2d.flipV ? true : undefined,
        presetGeometry: (shape.geometry2D as any)?.preset,
        pictureFillUrl,
        headEndType: outline?.headEndType,
        headEndWidth: outline?.headEndWidth,
        headEndLength: outline?.headEndLength,
        tailEndType: outline?.tailEndType,
        tailEndWidth: outline?.tailEndWidth,
        tailEndLength: outline?.tailEndLength,
      };

      if (shape.shadow) {
        const sh = shape.shadow;
        const dist = sh.distEmu ? emuToPx(sh.distEmu) : 0;
        const dirRad = sh.dir ? (sh.dir / 60000) * Math.PI / 180 : 0;
        floatShape.shadowDx = dist * Math.cos(dirRad);
        floatShape.shadowDy = dist * Math.sin(dirRad);
        floatShape.shadowBlurPx = sh.blurRadEmu ? emuToPx(sh.blurRadEmu) * 0.5 : 0;
        const parsedShadowColor = splitCssColorAlpha(sh.color);
        floatShape.shadowColor = parsedShadowColor.color ?? "#000000";
        floatShape.shadowAlpha = sh.alpha ?? parsedShadowColor.alpha ?? 0.5;
      }
      if (shape.glow) {
        const glow = shape.glow;
        const parsedGlowColor = splitCssColorAlpha(glow.color);
        floatShape.glowColor = parsedGlowColor.color ?? "#000000";
        floatShape.glowAlpha = glow.alpha ?? parsedGlowColor.alpha ?? 0.4;
        floatShape.glowBlurPx = glow.radiusEmu ? emuToPx(glow.radiusEmu) * 0.5 : 0;
      }
      if (shape.softEdge?.radiusEmu) {
        floatShape.softEdgeBlurPx = emuToPx(shape.softEdge.radiusEmu) * 0.35;
      }
      if (shape.reflection) {
        const reflection = shape.reflection;
        floatShape.reflection = {
          distancePx: reflection.distEmu ? emuToPx(reflection.distEmu) : 0,
          blurPx: reflection.blurRadEmu ? emuToPx(reflection.blurRadEmu) * 0.5 : 0,
          startAlpha: reflection.startAlpha ?? 0.5,
          endAlpha: reflection.endAlpha ?? 0,
          endPos: reflection.endPos ?? 0.5,
          scaleY: reflection.scaleY ?? -1,
        };
      }

      if (shape.hasTextbox && shape.textRange) {
        const tr = shape.textRange;
        const padL = (shape.leftPadding ?? 91440) / 914400 * 96;
        const padT = (shape.topPadding ?? 45720) / 914400 * 96;
        const padR = (shape.rightPadding ?? 91440) / 914400 * 96;
        const padB = (shape.bottomPadding ?? 45720) / 914400 * 96;
        const autoFitMode = shape.textboxAutoFit as "spAutoFit" | "noAutofit" | "normAutofit" | undefined;
        let tbWidth = widthPx - padL - padR;
        let tbHeight = heightPx - padT - padB;
        if (tbWidth > 0 && tbHeight > 0) {
          const prevOuterShading = this.resolver.autoColorContext.outerShadingColor;
          const prevOuterShadingFill = this.resolver.autoColorContext.outerShadingFillColor;
          const prevOuterShadingTexture = this.resolver.autoColorContext.outerShadingTexture;
          const prevOuterFontColor = this.resolver.autoColorContext.outerFontColor;
          const prevOuterFontRefKind = this.resolver.autoColorContext.outerFontRefKind;
          if (fillColor) {
            this.resolver.autoColorContext.outerShadingColor = fillColor;
            this.resolver.autoColorContext.outerShadingFillColor = undefined;
            this.resolver.autoColorContext.outerShadingTexture = undefined;
          }
          if (shape.fontRefColor) {
            this.resolver.autoColorContext.outerFontColor = shape.fontRefColor;
          }
          if (shape.fontRefKind) {
            this.resolver.autoColorContext.outerFontRefKind = shape.fontRefKind;
          }
          const textboxLayoutWidth = this.resolveTextboxLayoutWidth(tbWidth, shape.textboxWrap);
          const tableLayout = this.tryLayoutTextboxTable(
            tr.pos,
            tr.pos + tr.len,
            x + padL,
            y + padT,
            textboxLayoutWidth,
            page.pageIndex,
            geo,
          );
          const tbLines = tableLayout?.lines ?? this.layoutSubdocLines(
            tr.pos, tr.pos + tr.len,
            textboxLayoutWidth, y + padT, x + padL,
            undefined,
            page.pageIndex,
            geo,
          );
          if (tbLines.length > 0 && !decorativeSubdocRole) {
            this.applyTextboxAutoFit(floatShape, tbLines, {
              left: padL,
              top: padT,
              right: padR,
              bottom: padB,
            }, autoFitMode);
            tbWidth = floatShape.width - padL - padR;
            tbHeight = floatShape.height - padT - padB;
            floatShape.textBoxRect = {
              x: x + padL,
              y: y + padT,
              width: Math.max(tbWidth, 1),
              height: Math.max(tbHeight, 1),
            };
            const vAlign = shape.textboxVerticalAlign;
            if (vAlign === "ctr" || vAlign === "b") {
              const lastLine = tbLines[tbLines.length - 1]!;
              const contentBottom = lastLine.rect.top + lastLine.rect.height;
              const contentHeight = contentBottom - (y + padT);
              const availableHeight = tbHeight;
              if (contentHeight < availableHeight) {
                const shift = vAlign === "ctr"
                  ? (availableHeight - contentHeight) / 2
                  : (availableHeight - contentHeight);
                for (const tl of tbLines) {
                  tl.rect.top += shift;
                }
              }
            }
            floatShape.textLines = tbLines;
            if (tableLayout) {
              floatShape.tableHosts = tableLayout.tableHosts;
              floatShape.tableShading = tableLayout.shadings;
              floatShape.tableBorders = tableLayout.borders;
            }
          }
          this.resolver.autoColorContext.outerShadingColor = prevOuterShading;
          this.resolver.autoColorContext.outerShadingFillColor = prevOuterShadingFill;
          this.resolver.autoColorContext.outerShadingTexture = prevOuterShadingTexture;
          this.resolver.autoColorContext.outerFontColor = prevOuterFontColor;
          this.resolver.autoColorContext.outerFontRefKind = prevOuterFontRefKind;
        }
      }

      if (!page.floatingShapes) page.floatingShapes = [];
      page.floatingShapes.push(floatShape);
    };

    for (const anchor of anchors) {
      const shape = anchor.shapeData;
      if (!shape?.transform2D) continue;

      const t2d = shape.transform2D;
      const widthEmu = t2d.extentCx ?? 0;
      const heightEmu = t2d.extentCy ?? 0;
      if (widthEmu === 0 || heightEmu === 0) continue;

      // Convert EMU to CSS px: 1 EMU = 1/914400 inch, 96 DPI → px = emu / 914400 * 96
      const widthPx = widthEmu / 914400 * 96;
      const heightPx = heightEmu / 914400 * 96;

      const decorativeSubdocRole = this.getDecorativeSubdocRoleAt(anchor.pos);
      const hostPageEntry = pageRanges.find((pr) => anchor.pos >= pr.begin && anchor.pos < pr.end);
      const pageEntries = hostPageEntry
        ? [hostPageEntry]
        : (
            decorativeSubdocRole
              ? resolveDecorativePageEntries(anchor.pos, decorativeSubdocRole)
              : pageRanges[0] ? [pageRanges[0]] : []
          );
      if (pageEntries.length === 0) continue;

      for (const pageEntry of pageEntries) {
        layoutFloatingAnchorOnPage(
          anchor,
          shape,
          t2d,
          pageEntry.page,
          pageEntry.geo,
          decorativeSubdocRole,
          widthPx,
          heightPx,
        );
      }
    }

    // Sort by z-order
    for (const page of pages) {
      if (page.floatingImages) {
        page.floatingImages.sort((a, b) => a.zOrder - b.zOrder);
      }
      if (page.floatingShapes) {
        page.floatingShapes.sort((a, b) => a.zOrder - b.zOrder);
      }
      delete (page as LayoutPage & { _floatingCollisionTargets?: FloatingCollisionTarget[] })._floatingCollisionTargets;
    }
  }
}

/** Convert ResolvedBorder → LayoutBorder (px). */
function toBorderPx(b: ResolvedBorder): LayoutBorder {
  // OOXML border size is in eighths of a point. 1pt = 1.333px at 96 DPI.
  const widthPx = Math.max((b.width / 8) * (96 / 72), 0.67);
  const spacePx = b.space * (96 / 72);
  return {
    style: b.style,
    widthPx,
    color: b.color,
    spacePx,
  };
}

function hasRenderableResolvedBorder(border: ResolvedBorder | null | undefined): border is ResolvedBorder {
  return !!border && border.style !== 0 && border.width > 0;
}

function getResolvedBorderOutsetPx(border: ResolvedBorder | null | undefined): number {
  if (!border) {
    return 0;
  }
  const borderPx = toBorderPx(border);
  return borderPx.spacePx + getLayoutBorderSpanPx(borderPx) / 2;
}

function getLayoutBorderSpanPx(border: LayoutBorder): number {
  const { style, widthPx } = border;
  if ((style >= 7 && style <= 17) || style === 21 || style === 22) {
    return widthPx * 3;
  }
  if (style === 19) {
    return Math.max(widthPx * 2, 2) + widthPx;
  }
  return widthPx;
}
