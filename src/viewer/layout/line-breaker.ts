/**
 * Line breaking algorithm — matches WPS PackUpdater.
 *
 * All coordinates and widths in CSS pixels (twips / 15).
 * Document-level values (indents, spacing, tab stops) are converted from twips at use.
 */

import type { LayoutDocument } from "../document/layout-document";
import type { PropertyResolver } from "../document/property-resolver";
import type { CombineZone, DetailedFontMetrics, FontMeasurer, LayoutGlyph, LayoutLine, ResolvedFont, RubyAnnotation } from "../types";
import { twipsToPixels } from "../types";
import { addLineDxToInfo, addLineOffsetToInfo, createLineMdInfo } from "../line-md";
import { isExpectedWpsSystemFont, isWpsSimSunTier1Family, isWpsSongFamily } from "../font/wps-web-font-common";
import bidiFactory from "bidi-js";

// Initialize bidi-js singleton (factory returns reusable instance)
const bidi = bidiFactory();

/**
 * WPS kinsoku / line break rules (app-ready-common lines 14588-14656).
 *
 * typoIsLineBreakBefore(charCode, ctx):
 *   if (settings.noLineBreakBefore) return indexOf(char) > -1
 *   else return isTailPunc(charCode)
 *
 * typoIsLineBreakAfter(charCode, ctx):
 *   if (settings.noLineBreakAfter) return indexOf(char) > -1
 *   else return isHeadPunc(charCode)
 *
 * isTailPunc: chars that should NOT start a new line (closing punct)
 * isHeadPunc: chars that should NOT end a line (opening punct)
 */

// WPS isTailPunc (line 14598) — chars that should NOT start a new line
// "!%),.:;>?]}..." + full-width variants + CJK punctuation
const TAIL_PUNC_STR = "!%),.:;>?]}\u00A2\u00A8\u00B0\u00B7\u02C7\u02C9\u2015\u2016\u2019\u201D\u2026\u2030\u2032\u2033\u203A\u2103\u2236\u3001\u3002\u3003\u3005\u3009\u300B\u300D\u300F\u3011\u3015\u3017\u301E\uFE36\uFE3A\uFE3E\uFE40\uFE44\uFE5A\uFE5C\uFE5E\uFF01\uFF02\uFF05\uFF07\uFF09\uFF0C\uFF0E\uFF1A\uFF1B\uFF1F\uFF3D\uFF40\uFF5C\uFF5D\uFF5E\uFFE0";
const TAIL_PUNC = new Set(TAIL_PUNC_STR.split(""));

// WPS isHeadPunc (line 14593) — chars that should NOT end a line
const HEAD_PUNC_STR = "$([{\u00A3\u00A5\u00B7\u2018\u201C\u3008\u300A\u300C\u300E\u3010\u3014\u3016\u301D\uFE59\uFE5B\uFE5D\uFF04\uFF08\uFF0E\uFF3B\uFF5B\uFFE1\uFFE5";
const HEAD_PUNC = new Set(HEAD_PUNC_STR.split(""));

// WPS isHangPunc (app-ready-common line 14608):
// Language-specific hanging punctuation sets:
//   JPN: ",.!),:;?]}、，。"
//   KOR: ",.!),:;?]}，"
//   CHS: FE11 → ",.!),:;?]}", else → includes more CJK closing punct
//   Default (FELineBreak11=true): ",.!),:;?]}"
// We use the union of common CJK hanging punct across all EA languages.
const DEFAULT_HANG_PUNC_STR = ",.!),.:;?]}\u3001\uFF0C\u3002";  // + 、，。
const DEFAULT_HANG_PUNC = new Set(DEFAULT_HANG_PUNC_STR.split(""));
const WPS_TRAILING_HANG_PUNC = new Set([
  ...DEFAULT_HANG_PUNC,
  "\u2026",
]);

// WPS isHeadCompressPunc (app-ready-common line 14640):
// Opening CJK punctuation that can be compressed to half-width at line start.
// '\u2018\u201C\u3008\u300A\u300C\u300E\u3010\u3014\u3016\uFF08\uFF3B\uFF5B
const HEAD_COMPRESS_PUNC = new Set([
  "\u2018", "\u201C", "\u3008", "\u300A", "\u300C", "\u300E",
  "\u3010", "\u3014", "\u3016", "\uFF08", "\uFF3B", "\uFF5B",
]);

// WPS isTailCompressPunc (app-ready-common line 14645):
// Closing CJK punctuation that can be compressed to half-width at line end.
const TAIL_COMPRESS_PUNC = new Set([
  "\u00B7", "\u2019", "\u201D", "\u2236", "\u3001", "\u3002",
  "\u3003", "\u3009", "\u300B", "\u300D", "\u300F", "\u3011",
  "\u3015", "\u3017", "\uFF01", "\uFF5D", "\uFF3D", "\uFF07",
  "\uFF09", "\uFF0C", "\uFF0E", "\uFF1A", "\uFF1B",
]);

const PARA_MARK = "\r";
const TAB = "\t";
const SPACE = " ";
const FULL_WIDTH_SPACE = "\u3000";
const FIELD_BEGIN = "\x13";
const FIELD_SEP = "\x14";
const FIELD_END = "\x15";
const OBJECT_CHAR = "\x01";
const PAGE_BREAK_CHAR = "\x0B";
const COLUMN_BREAK_CHAR = "\x0E";
const PARAGRAPH_CONTROL_PREFIX_CHAR = "\x0F";
const SECTION_BREAK_CHAR = "\f";
const SOFT_HYPHEN = "\u00AD";
const OPTIONAL_BREAK_CHAR = "\u200B";
const ZERO_WIDTH_FORMAT_CHARS = new Set(["\u200C", "\u200D", "\uFEFF"]);
const LINE_FIT_EPSILON = 1e-6;
const CJK_SUBPIXEL_LINE_FIT_TOLERANCE_PX = 1 / 64;
const FANGSONG_QUOTED_TITLE_LINE_FIT_TOLERANCE_PX = 0.25;
const FANGSONG_EXPLANATORY_PAREN_LINE_FIT_TOLERANCE_PX = 0.75;
const FANGSONG_QUOTED_TITLE_LIST_PUNCT_WIDTH_RATIO = 19.98 / 21.333333333333332;
const KAITI_NOTE_WRAP_COMMA_TAIL_WIDTH_RATIO = 18.17 / 20;
const FANGSONG_INLINE_CUE_PUNCT_WIDTH_RATIO = 15.53 / 21.333333333333332;
const WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_ASCENT_EM = 16.125 / 16;
const WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_DESCENT_EM = 4.625 / 16;

interface FormCheckboxFieldData {
  type: "checkbox";
  defaultCheck?: boolean;
  checked?: boolean;
  autoSize?: boolean;
  size?: number;
}

export interface LineBreakOptions {
  /**
   * WPS preserves interior Song punctuation advance in justified table cells,
   * while still allowing terminal punctuation to use its tail-compressed width.
   */
  preserveJustifiedSongInteriorPunctuationWidth?: boolean;
  /**
   * In some table cells WPS pulls the previous CJK glyph to the next line
   * instead of hanging an extra closing punctuation after an already compressed
   * tail punctuation mark.
   */
  pullCjkBeforeTrailingPunctuationOverflow?: boolean;
}

function isFormCheckboxFieldData(data: unknown): data is FormCheckboxFieldData {
  return !!data && typeof data === "object" && (data as { type?: unknown }).type === "checkbox";
}

function computeFormCheckboxSizeTwips(
  fieldData: FormCheckboxFieldData,
  rawChpx: { fontSizeNormal?: number; characterScale?: number; spacing?: number },
): number {
  if (fieldData.autoSize === true || (fieldData.size === undefined && fieldData.autoSize !== false)) {
    const fontSize = rawChpx.fontSizeNormal ?? 200;
    const scale = rawChpx.characterScale ?? 100;
    const spacing = rawChpx.spacing ?? 0;
    return Math.trunc(fontSize * scale / 100 + 2 * spacing);
  }
  return Math.max(0, (fieldData.size ?? 10) * 20);
}

function characterSpacingToPixels(spacing: number): number {
  // WPS stores run spacing in half the line-breaker unit used by glyph width
  // accumulation. Keep checkbox autosize and line measurement on the same scale.
  return twipsToPixels(spacing * 2);
}

function extractPrimaryFontFamily(family: string): string {
  return (family.split(",")[0] ?? "").replace(/'/g, "").trim();
}

function isWpsFangsongRequestedFamily(family: string): boolean {
  const primary = extractPrimaryFontFamily(family);
  return primary.includes("仿宋")
    || primary.includes("FangSong")
    || primary.includes("Fangsong")
    || primary.includes("汉仪仿宋KW");
}

function isWpsKaitiRequestedFamily(family: string): boolean {
  const primary = extractPrimaryFontFamily(family);
  return primary.includes("楷体")
    || primary.includes("KaiTi")
    || primary.includes("Kaiti")
    || primary.includes("汉仪楷体KW");
}

function isChineseEnumerationPrefix(text: string): boolean {
  return /^[一二三四五六七八九十百千万]+$/.test(text);
}

function isZeroWidthFormatChar(char: string): boolean {
  return ZERO_WIDTH_FORMAT_CHARS.has(char);
}

function isPlainCjkBodyLine(text: string, startPos: number, endPos: number): boolean {
  for (let index = startPos; index < endPos; index += 1) {
    const char = text[index]!;
    if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
      break;
    }
    if (char === SPACE || char === TAB || /[A-Za-z0-9]/.test(char)) {
      return false;
    }
  }
  return true;
}

function getParagraphEndPos(text: string, pos: number): number {
  for (let index = pos; index < text.length; index += 1) {
    const char = text[index]!;
    if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
      return index;
    }
  }
  return text.length;
}

function getParagraphStartPos(text: string, pos: number): number {
  for (let index = pos - 1; index >= 0; index -= 1) {
    const char = text[index]!;
    if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
      return index + 1;
    }
  }
  return 0;
}

function isJustifiedKaitiInstructionLine(
  text: string,
  startPos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): boolean {
  if (alignMode !== 3 || !isWpsKaitiRequestedFamily(font.family)) {
    return false;
  }

  const paraEndPos = getParagraphEndPos(text, startPos);
  const lineText = text.slice(startPos, Math.min(endPos, paraEndPos)).trim();
  return /^[1-9][0-9]*\./.test(lineText);
}

function resolveKaitiInstructionWrappedLineFinalCommaTailWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): number | undefined {
  if (
    !isJustifiedKaitiInstructionLine(text, startPos, endPos, font, alignMode)
    || text[pos] !== "，"
  ) {
    return undefined;
  }

  const paraEndPos = getParagraphEndPos(text, pos + 1);
  if (pos >= paraEndPos - 1 || text[paraEndPos] !== PARA_MARK) {
    return undefined;
  }

  return font.sizePx * KAITI_NOTE_WRAP_COMMA_TAIL_WIDTH_RATIO;
}

function resolveKaitiInstructionParagraphTerminalPeriodTailWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): number | undefined {
  if (
    !isJustifiedKaitiInstructionLine(text, startPos, endPos, font, alignMode)
    || text[pos] !== "。"
  ) {
    return undefined;
  }

  const paraEndPos = getParagraphEndPos(text, pos + 1);
  if (pos !== paraEndPos - 1 || text[paraEndPos] !== PARA_MARK) {
    return undefined;
  }

  return font.sizePx * KAITI_NOTE_WRAP_COMMA_TAIL_WIDTH_RATIO;
}

function resolveKaitiInstructionQuoteBeforeTerminalPeriodWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): number | undefined {
  if (
    !isJustifiedKaitiInstructionLine(text, startPos, endPos, font, alignMode)
    || text[pos] !== "”"
    || text[pos + 1] !== "。"
  ) {
    return undefined;
  }

  const paraEndPos = getParagraphEndPos(text, pos + 1);
  if (paraEndPos !== pos + 2 || text[paraEndPos] !== PARA_MARK) {
    return undefined;
  }

  return font.sizePx;
}

function shouldPreserveKaitiInstructionInlineOpeningParenWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): boolean {
  if (
    !isJustifiedKaitiInstructionLine(text, startPos, endPos, font, alignMode)
    || text[pos] !== "（"
  ) {
    return false;
  }

  const prevChar = text[pos - 1];
  const nextChar = text[pos + 1];
  return isCJKChar(prevChar?.codePointAt(0) ?? -1)
    && isCJKChar(nextChar?.codePointAt(0) ?? -1);
}

function findForwardFangsongInlineCueClosePos(
  text: string,
  openPos: number,
  endPos: number,
): number | undefined {
  let charCount = 0;
  for (let index = openPos + 1; index < endPos; index += 1) {
    const char = text[index]!;
    if (char === "）") {
      return charCount >= 4 ? index : undefined;
    }
    const code = char.codePointAt(0);
    if (code === undefined || !isCJKChar(code)) {
      return undefined;
    }
    charCount += 1;
  }
  return undefined;
}

function isJustifiedFangsongContinuationLine(
  text: string,
  startPos: number,
  font: ResolvedFont,
  alignMode: number,
): boolean {
  return alignMode === 3
    && isWpsFangsongRequestedFamily(font.family)
    && startPos > getParagraphStartPos(text, startPos);
}

function hasForwardFangsongInlineCueLater(
  text: string,
  pos: number,
  endPos: number,
): boolean {
  const paraEndPos = getParagraphEndPos(text, pos + 1);
  for (let index = pos + 1; index < Math.min(endPos, paraEndPos); index += 1) {
    if (text[index] !== "（") {
      continue;
    }
    const closePos = findForwardFangsongInlineCueClosePos(text, index, Math.min(endPos, paraEndPos));
    if (closePos !== undefined && text[closePos + 1] === "，") {
      return true;
    }
  }
  return false;
}

function resolveFangsongContinuationLeadCommaWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): number | undefined {
  if (
    !isJustifiedFangsongContinuationLine(text, startPos, font, alignMode)
    || text[pos] !== "，"
  ) {
    return undefined;
  }

  for (let index = startPos; index < pos; index += 1) {
    if ("，。；：？！（）".includes(text[index] ?? "")) {
      return undefined;
    }
  }

  if (!hasForwardFangsongInlineCueLater(text, pos, endPos)) {
    return undefined;
  }

  return font.sizePx * FANGSONG_INLINE_CUE_PUNCT_WIDTH_RATIO;
}

function resolveFangsongInlineCueOpeningParenWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): number | undefined {
  if (
    !isJustifiedFangsongContinuationLine(text, startPos, font, alignMode)
    || text[pos] !== "（"
  ) {
    return undefined;
  }

  const paraEndPos = getParagraphEndPos(text, pos + 1);
  const closePos = findForwardFangsongInlineCueClosePos(text, pos, Math.min(endPos, paraEndPos));
  if (closePos === undefined || text[closePos + 1] !== "，") {
    return undefined;
  }

  return font.sizePx * FANGSONG_INLINE_CUE_PUNCT_WIDTH_RATIO;
}

function resolveFangsongInlineCueTrailingCommaWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): number | undefined {
  if (
    !isJustifiedFangsongContinuationLine(text, startPos, font, alignMode)
    || text[pos] !== "，"
    || text[pos - 1] !== "）"
  ) {
    return undefined;
  }

  let cueCharCount = 0;
  for (let index = pos - 2; index >= startPos; index -= 1) {
    const char = text[index]!;
    if (char === "（") {
      return cueCharCount >= 4 ? font.sizePx : undefined;
    }
    const code = char.codePointAt(0);
    if (code === undefined || !isCJKChar(code)) {
      return undefined;
    }
    cueCharCount += 1;
  }

  return undefined;
}

function resolveFangsongInlineClosingParenBeforeCommaWidth(
  text: string,
  startPos: number,
  pos: number,
  font: ResolvedFont,
): number | undefined {
  if (
    !isWpsFangsongRequestedFamily(font.family)
    || text[pos] !== "）"
    || text[pos + 1] !== "，"
  ) {
    return undefined;
  }

  for (let index = pos - 1; index >= startPos; index -= 1) {
    const char = text[index]!;
    if (char === "（") {
      return font.sizePx * 0.5;
    }
    if ("，。；：？！".includes(char)) {
      break;
    }
  }

  return undefined;
}

function countForwardQuotedTitleCjkChars(text: string, pos: number, endPos: number): number {
  let count = 0;
  for (let index = pos + 1; index < endPos; index += 1) {
    const char = text[index]!;
    if (char === "》") {
      return count;
    }
    const code = char.codePointAt(0);
    if (code === undefined || !isCJKChar(code)) {
      return -1;
    }
    count += 1;
  }
  return -1;
}

function countBackwardQuotedTitleCjkChars(text: string, startPos: number, pos: number): number {
  let count = 0;
  for (let index = pos - 1; index >= startPos; index -= 1) {
    const char = text[index]!;
    if (char === "《") {
      return count;
    }
    const code = char.codePointAt(0);
    if (code === undefined || !isCJKChar(code)) {
      return -1;
    }
    count += 1;
  }
  return -1;
}

function countLeadingContinuationTitleCjkChars(text: string, startPos: number, pos: number): number {
  let count = 0;
  for (let index = startPos; index < pos; index += 1) {
    const char = text[index]!;
    const code = char.codePointAt(0);
    if (code === undefined || !isCJKChar(code)) {
      return -1;
    }
    count += 1;
  }
  return count;
}

function shouldPreserveFangsongQuotedTitlePunctuationWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): boolean {
  if (
    alignMode !== 3
    || !isWpsFangsongRequestedFamily(font.family)
    || (text[pos] !== "《" && text[pos] !== "》")
    || !isPlainCjkBodyLine(text, startPos, endPos)
  ) {
    return false;
  }

  if (text[pos] === "《") {
    return countForwardQuotedTitleCjkChars(text, pos, endPos) >= 4;
  }

  const quotedTitleChars = countBackwardQuotedTitleCjkChars(text, startPos, pos);
  if (quotedTitleChars >= 4) {
    return true;
  }

  const leadingContinuationChars = countLeadingContinuationTitleCjkChars(text, startPos, pos);
  const nextChar = text[pos + 1];
  return leadingContinuationChars >= 4
    && !!nextChar
    && isCJKChar(nextChar.codePointAt(0) ?? -1);
}

function shouldPreserveJustifiedSongInteriorPunctuationWidth(
  char: string,
  font: ResolvedFont,
  alignMode: number,
): boolean {
  return alignMode === 3
    && isWpsSongFamily(font.family)
    && isCompressiblePunctuation(char);
}

function shouldUseFangsongQuotedTitleLineFitTolerance(
  text: string,
  startPos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): boolean {
  if (
    alignMode !== 3
    || !isWpsFangsongRequestedFamily(font.family)
    || !isPlainCjkBodyLine(text, startPos, endPos)
  ) {
    return false;
  }
  let quoteCount = 0;
  for (let index = startPos; index < endPos; index += 1) {
    const char = text[index]!;
    if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
      break;
    }
    if (char === "《" || char === "》") {
      quoteCount += 1;
    }
  }
  return quoteCount >= 4;
}

function shouldUseFangsongLeadingExplanatoryParenLineFitTolerance(
  text: string,
  startPos: number,
  pos: number,
  font: ResolvedFont,
): boolean {
  if (!isWpsFangsongRequestedFamily(font.family)) {
    return false;
  }

  const paraEndPos = getParagraphEndPos(text, startPos);
  let firstVisiblePos = startPos;
  while (firstVisiblePos < paraEndPos) {
    const char = text[firstVisiblePos]!;
    if (char !== SPACE && char !== TAB) {
      break;
    }
    firstVisiblePos += 1;
  }
  if (firstVisiblePos >= paraEndPos || text[firstVisiblePos] !== "（") {
    return false;
  }

  const paraText = text.slice(firstVisiblePos, paraEndPos);
  if (!paraText.includes("）")) {
    return false;
  }

  const lineText = text.slice(firstVisiblePos, Math.min(pos + 1, paraEndPos));
  return lineText.includes("，") && !lineText.includes("）");
}

function resolveFangsongQuotedTitleListPunctuationWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): number | undefined {
  if (
    alignMode !== 3
    || !isWpsFangsongRequestedFamily(font.family)
    || text[startPos] !== "《"
    || !text.slice(startPos, endPos).includes("（")
    || !text.slice(startPos, endPos).includes("）")
    || !isPlainCjkBodyLine(text, startPos, endPos)
    || !["《", "》", "（", "）"].includes(text[pos] ?? "")
  ) {
    return undefined;
  }

  const nextChar = text[pos + 1];
  if (text[pos] === "》" && (!nextChar || nextChar === PARA_MARK || nextChar === "\x07" || nextChar === SECTION_BREAK_CHAR)) {
    return undefined;
  }

  return font.sizePx * FANGSONG_QUOTED_TITLE_LIST_PUNCT_WIDTH_RATIO;
}

function shouldPreserveLeadFangsongEnumerationCommaWidth(
  text: string,
  startPos: number,
  pos: number,
  endPos: number,
  font: ResolvedFont,
  alignMode: number,
): boolean {
  if (
    alignMode !== 3
    || text[pos] !== "、"
    || pos <= startPos
    || !isWpsFangsongRequestedFamily(font.family)
  ) {
    return false;
  }

  const prefix = text.slice(startPos, pos);
  if (!isChineseEnumerationPrefix(prefix)) {
    return false;
  }

  const nextChar = text[pos + 1];
  if (!nextChar || !isCJKChar(nextChar.charCodeAt(0))) {
    return false;
  }

  for (let index = startPos; index < endPos; index += 1) {
    const char = text[index]!;
    if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
      break;
    }
    if (char === SPACE || char === TAB || /[A-Za-z0-9]/.test(char)) {
      return false;
    }
  }

  return true;
}

function shouldPreserveMeasuredDirectSongSpaceWidth(
  text: string,
  pos: number,
  allowWordWrap: boolean,
  font: ResolvedFont,
  alignMode: number,
): boolean {
  if (
    allowWordWrap
    || alignMode === 3
    || font.bold
    || font.italic
    || !isWpsSimSunTier1Family(extractPrimaryFontFamily(font.family))
  ) {
    return false;
  }
  const prevVisibleChar = text[pos - 1];
  const nextVisibleChar = text[pos + 1];
  return isMeasuredDirectSongSpaceNeighbor(prevVisibleChar)
    && isMeasuredDirectSongSpaceNeighbor(nextVisibleChar);
}

function shouldPreserveMeasuredWesternWordSpaceWidth(
  text: string,
  pos: number,
  allowWordWrap: boolean,
  font: ResolvedFont,
): boolean {
  if (
    allowWordWrap
    || font.bold
    || font.italic
    || !isExpectedWpsSystemFont(extractPrimaryFontFamily(font.family))
  ) {
    return false;
  }
  const prevVisibleChar = text[pos - 1];
  const nextVisibleChar = text[pos + 1];
  return isWestWriteLetterChar(prevVisibleChar) && isWestWriteLetterChar(nextVisibleChar);
}

function shouldUseMeasuredWesternBoundarySpaceWidth(
  text: string,
  pos: number,
  allowWordWrap: boolean,
  font: ResolvedFont,
): boolean {
  if (
    allowWordWrap
    || font.bold
    || font.italic
    || !isExpectedWpsSystemFont(extractPrimaryFontFamily(font.family))
  ) {
    return false;
  }
  const prevVisibleChar = text[pos - 1];
  const nextVisibleChar = text[pos + 1];
  return (
    (isRealAsiaNeighborChar(prevVisibleChar)
      && isAsciiLetterChar(nextVisibleChar)
      && hasMixedAsciiLetterDigitToken(text, pos + 1, 1))
    || (isAsciiLetterChar(prevVisibleChar)
      && isRealAsiaNeighborChar(nextVisibleChar)
      && hasMixedAsciiLetterDigitToken(text, pos - 1, -1))
  );
}

function isBallotBoxChar(char: string | undefined): boolean {
  return char === "□"
    || char === "☐"
    || char === "☑"
    || char === "☒"
    || char === "☓"
    || char === "\u00A3"
    || char === "\uF0A3";
}

function isMeasuredDirectSongSpaceNeighbor(char: string | undefined): boolean {
  if (char === undefined || /\s/u.test(char) || isBallotBoxChar(char)) {
    return false;
  }
  if (
    HEAD_PUNC.has(char)
    || TAIL_PUNC.has(char)
    || HEAD_COMPRESS_PUNC.has(char)
    || TAIL_COMPRESS_PUNC.has(char)
  ) {
    return false;
  }
  const code = char.codePointAt(0);
  if (code === undefined) {
    return false;
  }
  return isCJKChar(code) || isAsciiLetter(code) || (code >= 0x30 && code <= 0x39);
}

function isAsciiDigit(code: number): boolean {
  return code >= 0x30 && code <= 0x39;
}

function isWestWriteLetterChar(char: string | undefined): boolean {
  if (char === undefined || /\s/u.test(char)) {
    return false;
  }
  const code = char.codePointAt(0);
  return code !== undefined && (isAsciiLetter(code) || isAsciiDigit(code));
}

function isAsciiLetterChar(char: string | undefined): boolean {
  if (char === undefined || /\s/u.test(char)) {
    return false;
  }
  const code = char.codePointAt(0);
  return code !== undefined && isAsciiLetter(code);
}

function isAsciiLetterDigitTokenChar(char: string | undefined): boolean {
  if (char === undefined || /\s/u.test(char)) {
    return false;
  }
  const code = char.codePointAt(0);
  return code !== undefined && (isAsciiLetter(code) || isAsciiDigit(code));
}

function hasMixedAsciiLetterDigitToken(text: string, startPos: number, direction: 1 | -1): boolean {
  let sawLetter = false;
  let sawDigit = false;
  for (let pos = startPos; pos >= 0 && pos < text.length; pos += direction) {
    const char = text[pos];
    if (!isAsciiLetterDigitTokenChar(char)) {
      break;
    }
    const code = char!.codePointAt(0)!;
    if (isAsciiLetter(code)) {
      sawLetter = true;
    } else if (isAsciiDigit(code)) {
      sawDigit = true;
    }
  }
  return sawLetter && sawDigit;
}

function isRealAsiaNeighborChar(char: string | undefined): boolean {
  if (char === undefined || /\s/u.test(char)) {
    return false;
  }
  const code = char.codePointAt(0);
  return code !== undefined && isRealAsiaChar(code);
}

function normalizeWingdingsPlaceholderChar(char: string, fontFamily: string): string {
  if (char !== "\u00A3" && char !== "\uF0A3") {
    return char;
  }
  const primaryFamily = extractPrimaryFontFamily(fontFamily);
  if (primaryFamily === "Wingdings" || primaryFamily === "Wingdings 2") {
    return "(";
  }
  return char;
}

function resolveWingdingsPlaceholderAdvanceWidth(
  width: number,
  rawChar: string,
  displayChar: string,
  font: ResolvedFont,
): number {
  const primaryFamily = extractPrimaryFontFamily(font.family);
  if (primaryFamily !== "Wingdings 2") {
    return width;
  }
  if (rawChar !== "\u00A3" && rawChar !== "\uF0A3" && displayChar !== "(") {
    return width;
  }
  return font.sizePx * 0.8908333333333334;
}

function canReuseRenderWidthCompressedPunctuationCapacity(glyph: LayoutGlyph): boolean {
  return glyph.char !== TAB && getCompressionTier(glyph.char) === 1;
}

function shouldPreserveCenteredTerminalPairedPunctuationWidth(
  text: string,
  startPos: number,
  pos: number,
  alignMode: number,
): boolean {
  if (alignMode !== 1 || text[pos] !== "）") {
    return false;
  }
  let paraEndPos = -1;
  for (let index = pos + 1; index < text.length; index += 1) {
    const char = text[index]!;
    if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
      paraEndPos = index;
      break;
    }
  }
  if (paraEndPos < 0 || pos !== paraEndPos - 1 || text[paraEndPos] !== PARA_MARK) {
    return false;
  }
  const lineText = text.slice(startPos, paraEndPos).trim();
  if (lineText.length < 6 || lineText.includes(SPACE) || lineText.includes(TAB)) {
    return false;
  }
  return lineText.includes("（");
}

function shouldUseFullWidthTocLeaderEllipsisAdvance(
  text: string,
  startPos: number,
  pos: number,
): boolean {
  if (text[pos] !== "…") {
    return false;
  }
  let paraEndPos = text.length;
  for (let index = pos + 1; index < text.length; index += 1) {
    const char = text[index]!;
    if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
      paraEndPos = index;
      break;
    }
  }
  const lineText = text.slice(startPos, paraEndPos).trim();
  return /…{5,}[0-9]+$/.test(lineText);
}

type CompressionTier = 0 | 1 | 2 | -1;

function isWordSeparator(code: number): boolean {
  if (code === 0x20 || code === 0x09 || code === 0x0D || code === 0x0A) return true;
  if (code >= 0x21 && code <= 0x2F) return true;
  if (code >= 0x3A && code <= 0x40) return true;
  if (code >= 0x5B && code <= 0x60) return true;
  if (code >= 0x7B && code <= 0x7E) return true;
  return false;
}

function isAsciiLetter(code: number): boolean {
  return (code >= 0x41 && code <= 0x5A) || (code >= 0x61 && code <= 0x7A);
}

function isCJKChar(code: number): boolean {
  return (
    (code >= 0x2E80 && code <= 0x9FFF) ||
    (code >= 0xF900 && code <= 0xFAFF) ||
    (code >= 0x3040 && code <= 0x30FF) ||
    (code >= 0xAC00 && code <= 0xD7AF) ||
    (code >= 0xFF00 && code <= 0xFFEF) ||
    (code >= 0x3000 && code <= 0x303F)
  );
}

// Matches WPS isTxRealAsia (app-ready-common.js:77760): only real CJK ideographs
// and syllabaries. Used for auto-space boundary detection — U+3000 and CJK
// symbols/punctuation must NOT anchor the asiaAnsiGap boundary.
function isRealAsiaChar(code: number): boolean {
  return (
    (code >= 0x4E00 && code <= 0x9FFF) ||
    (code >= 0x3400 && code <= 0x4DBF) ||
    (code >= 0xF900 && code <= 0xFAFF) ||
    (code >= 0x3040 && code <= 0x309F) ||
    (code >= 0x30A0 && code <= 0x30FF) ||
    (code >= 0x3100 && code <= 0x312F) ||
    (code >= 0xAC00 && code <= 0xD7AF) ||
    (code >= 0x3130 && code <= 0x318F)
  );
}

function getAutoSpaceCharType(char: string, code: number): 0 | 1 | 2 | 3 {
  if (
    HEAD_PUNC.has(char)
    || TAIL_PUNC.has(char)
    || HEAD_COMPRESS_PUNC.has(char)
    || TAIL_COMPRESS_PUNC.has(char)
    || isWordSeparator(code)
  ) {
    return 0;
  }
  if (code >= 0x30 && code <= 0x39) return 3;
  if ((code >= 0x41 && code <= 0x5A) || (code >= 0x61 && code <= 0x7A)) return 2;
  if (isRealAsiaChar(code)) return 1;
  return 0;
}

function getCompressionTier(char: string): CompressionTier {
  if (char === TAB) return -1;
  if (char === SPACE || char === FULL_WIDTH_SPACE) return 0;
  if (HEAD_COMPRESS_PUNC.has(char) || TAIL_COMPRESS_PUNC.has(char)) return 1;
  return 2;
}

function getCompressionCapacity(char: string, width: number, minWidth: number): { tier: CompressionTier; capacity: number } {
  const tier = getCompressionTier(char);
  const baseCapacity = Math.max(0, width - minWidth);
  if (tier < 0 || baseCapacity <= 0) return { tier, capacity: 0 };
  return {
    tier,
    capacity: tier === 2 ? baseCapacity * 0.5 : baseCapacity,
  };
}

function normalizeEastAsiaLanguage(language: string | undefined): string {
  return (language ?? "").trim().toLowerCase();
}

const LCID_AR_SA = 1025;
const LCID_ZH_TW = 1028;
const LCID_JA_JP = 1041;

// WPS resolves east_asia_language through the locale table in module 71da
// before applying the punctuation-compression exceptions.
const EAST_ASIA_LANGUAGE_LCID = new Map<string, number>([
  ["ar-sa", LCID_AR_SA],
  ["zh-tw", LCID_ZH_TW],
  ["ja-jp", LCID_JA_JP],
]);

function getEastAsiaLanguageLcid(language: string | undefined): number {
  const normalized = normalizeEastAsiaLanguage(language);
  if (!normalized) return 0;
  return EAST_ASIA_LANGUAGE_LCID.get(normalized) ?? 0;
}

function canCompressHeadPunctuation(char: string, eastAsiaLanguage: string | undefined): boolean {
  if (!HEAD_COMPRESS_PUNC.has(char)) return false;
  return !(getEastAsiaLanguageLcid(eastAsiaLanguage) === LCID_AR_SA && char === "\u201C");
}

function canCompressTailPunctuation(char: string, eastAsiaLanguage: string | undefined): boolean {
  if (!TAIL_COMPRESS_PUNC.has(char)) return false;
  const lcid = getEastAsiaLanguageLcid(eastAsiaLanguage);
  if (char === "\uFF01") return lcid !== LCID_JA_JP && lcid !== LCID_ZH_TW;
  return lcid !== LCID_AR_SA || !"，、；。”".includes(char);
}

function isCompressiblePunctuation(char: string): boolean {
  return HEAD_COMPRESS_PUNC.has(char) || TAIL_COMPRESS_PUNC.has(char);
}

function isTrailingOverflowTailChar(char: string): boolean {
  return char === SPACE
    || char === TAB
    || char === PARA_MARK
    || char === "\n"
    || char === "\b"
    || WPS_TRAILING_HANG_PUNC.has(char);
}

function isTrailingOverflowTailRun(
  text: string,
  startPos: number,
  endPos: number,
): boolean {
  if (startPos < 0 || startPos >= endPos) {
    return false;
  }
  let sawHangingPunctuation = false;
  for (let pos = startPos; pos < endPos; pos += 1) {
    const char = text[pos]!;
    if (!isTrailingOverflowTailChar(char)) {
      return false;
    }
    if (WPS_TRAILING_HANG_PUNC.has(char)) {
      sawHangingPunctuation = true;
    }
    if (char === PARA_MARK || char === "\n" || char === "\b") {
      return sawHangingPunctuation;
    }
  }
  return false;
}

function isFarEastWordChar(char: string): boolean {
  const code = char.codePointAt(0);
  if (code === undefined) return false;
  return isRealAsiaChar(code) && !HEAD_PUNC.has(char) && !TAIL_PUNC.has(char);
}

/**
 * Apply CJK 15% leading to font metrics.
 * WPS (app-ready-common line 28010): for CJK fonts, leading = 0.15 * (tmAscent + tmDescent).
 * WPS rounds in font-unit space (Math.floor(leading + 0.5)) where the error is negligible.
 * We must NOT round in CSS px space (would cause ~0.5px/line error at small font sizes).
 * Leading is added to BOTH ascent and descent (total height grows by 2×leading).
 */
function applyCJKLeading(
  ascent: number, descent: number,
): { ascent: number; descent: number } {
  const leading = 0.15 * (ascent + descent);
  return { ascent: ascent + leading, descent: descent + leading };
}

/**
 * Check if a font is a CJK font based on its name.
 * WPS textHeightMeasurer applies CJK 15% leading based on the FONT being CJK,
 * not the character. This matters for paragraph marks (\r) which are ASCII but
 * may use a CJK font (e.g. 仿宋_GB2312 in the ASCII slot).
 */
// WPS module 9f1c: English-named CJK fonts (subset of WPS CJKSupported set)
const CJK_ENGLISH_FONTS = new Set([
  "SimSun", "SimHei", "FangSong", "KaiTi", "NSimSun",
  "FangSong_GB2312", "KaiTi_GB2312",
  "Microsoft YaHei", "Microsoft YaHei UI", "Microsoft JhengHei",
  "MingLiU", "PMingLiU", "MingLiU_HKSCS",
  "MS Mincho", "MS PMincho", "MS Gothic", "MS PGothic", "MS UI Gothic",
  "Malgun Gothic", "BatangChe", "DFKai-SB",
  "STSong", "STHeiti", "STKaiti", "STFangsong", "STHupo",
  "Arial Unicode MS", "Yu Gothic", "Yu Mincho", "Meiryo",
  "Hiragino Sans GB", "PingFang SC", "Apple LiGothic", "Apple LiSung",
  "Noto Sans CJK SC", "Noto Sans CJK TC", "Noto Sans CJK JP", "Noto Sans CJK KR",
  "Noto Serif CJK SC", "Noto Serif CJK TC", "Noto Serif CJK JP", "Noto Serif CJK KR",
  "Source Han Sans CN", "Source Han Serif CN",
]);
// WPS module 9f1c: CJK name fragments for partial matching
const CJK_NAME_FRAGMENTS = ["仿宋", "楷体", "黑体", "华文", "汉仪", "简体", "繁体", "宋体"];

function isCJKFont(fontFamily: string): boolean {
  // Handle both the current single-family path and older legacy fallback chains.
  const name = (fontFamily.split(",")[0] ?? "").replace(/'/g, "").trim();
  if (!name) return false;
  // Check by first character (CJK Unicode range)
  const code = name.charCodeAt(0);
  if (
    (code >= 0x4E00 && code <= 0x9FFF) ||  // CJK Unified Ideographs (Chinese)
    (code >= 0x3040 && code <= 0x30FF) ||  // Hiragana + Katakana (Japanese)
    (code >= 0xAC00 && code <= 0xD7AF) ||  // Hangul Syllables (Korean)
    (code >= 0x3400 && code <= 0x4DBF)     // CJK Extension A
  ) return true;
  // Check English-named CJK fonts (WPS CJKSupported set)
  if (CJK_ENGLISH_FONTS.has(name)) return true;
  // Check CJK name fragments (WPS partial match)
  for (const frag of CJK_NAME_FRAGMENTS) {
    if (name.includes(frag)) return true;
  }
  return false;
}

export interface LineBreakResult {
  line: LayoutLine;
  nextPos: number;
  isParaEnd: boolean;
  isPageBreak: boolean;
  manualBreakType?: "page" | "column";
}

interface DeferredBreakGlyph {
  glyph: LayoutGlyph;
  originalWidth: number;
  minWidth: number;
  ascent: number;
  descent: number;
  measureAscent: number;
  measureDescent: number;
}

export class LineBreaker {
  constructor(
    private doc: LayoutDocument,
    private resolver: PropertyResolver,
    private measurer: FontMeasurer,
  ) {}

  private resolveFontMetrics(
    font: ResolvedFont,
    options: { charCode?: number; preferFontCjkLeading?: boolean } = {},
  ): DetailedFontMetrics {
    const detailed = this.measurer.getDetailedFontMetrics?.(font);
    if (detailed) {
      return detailed;
    }

    const base = this.measurer.getFontMetrics(font);
    const measureAscent = base.ascent;
    const measureDescent = base.descent;

    let ascent = measureAscent;
    let descent = measureDescent;
    const shouldApplyCjkLeading = options.preferFontCjkLeading
      ? isCJKFont(font.family)
      : options.charCode !== undefined && isCJKChar(options.charCode);

    if (shouldApplyCjkLeading) {
      ({ ascent, descent } = applyCJKLeading(ascent, descent));
    }

    return {
      ascent,
      descent,
      height: ascent + descent,
      measureAscent,
      measureDescent,
      external: Math.max(0, ascent - measureAscent),
    };
  }

  private resolveScriptScale(font: ResolvedFont, scriptPos: 1 | 2): number {
    return this.measurer.getScriptScale?.(font, scriptPos) ?? 0.6;
  }

  private resolveAutoSpaceGapPx(font: ResolvedFont): number {
    if (this.doc.settings.bDiffSBMB !== false) {
      return font.sizePx * 0.25;
    }
    const avgCharWidth = this.measurer.getAvgCharWidth?.(font);
    if (!avgCharWidth || !Number.isFinite(avgCharWidth) || avgCharWidth <= 0) {
      return font.sizePx * 0.25;
    }
    const factor = Math.max(4, 2 * font.sizePx / avgCharWidth);
    return font.sizePx / factor;
  }

  private resolveWesternKerningAdjustmentPx(
    previousGlyph: LayoutGlyph | undefined,
    currentChar: string,
    font: ResolvedFont,
    kerning: number,
  ): number {
    if (
      !previousGlyph
      || previousGlyph.isInlineObject
      || kerning <= 0
      || kerning > font.sizePx * 2
      || previousGlyph.font.family !== font.family
      || previousGlyph.font.sizePx !== font.sizePx
      || previousGlyph.font.bold !== font.bold
      || previousGlyph.font.italic !== font.italic
      || !isWestWriteLetterChar(previousGlyph.char)
      || !isWestWriteLetterChar(currentChar)
    ) {
      return 0;
    }
    return this.measurer.getKerningAdjustment?.(previousGlyph.char, currentChar, font) ?? 0;
  }

  private hasExplicitEmptyLineFontProps(pos: number): boolean {
    const chpx = this.doc.getChpxAt(pos);
    return chpx.fontSizeNormal !== undefined
      || chpx.fontSizeCs !== undefined
      || chpx.fontNameAscii !== undefined
      || chpx.fontNameAsiaEast !== undefined
      || chpx.fontNameComplex !== undefined
      || chpx.fontNameFtcbi !== undefined
      || chpx.bold !== undefined
      || chpx.italic !== undefined
      || chpx.spacing !== undefined
      || chpx.characterScale !== undefined
      || chpx.language !== undefined
      || chpx.eastAsiaLanguage !== undefined
      || chpx.shareHint !== undefined;
  }

  private getEmptyLineFontSearchLowerBound(pos: number): number {
    const ranges = this.doc.subdocMap ? Object.values(this.doc.subdocMap) : [];
    for (const range of ranges) {
      if (pos >= range.pos && pos < range.pos + range.len) {
        return range.pos;
      }
    }
    return 0;
  }

  private isInMainTextSubdoc(pos: number): boolean {
    const mainText = this.doc.subdocMap?.mainText;
    if (!mainText) {
      return true;
    }
    return pos >= mainText.pos && pos < mainText.pos + mainText.len;
  }

  private findEmptyLineFontSourcePos(paraMarkPos: number): number {
    if (this.hasExplicitEmptyLineFontProps(paraMarkPos)) {
      return paraMarkPos;
    }

    const lowerBound = this.getEmptyLineFontSearchLowerBound(paraMarkPos);
    for (let candidate = paraMarkPos - 1; candidate >= lowerBound; candidate -= 1) {
      const char = this.doc.text[candidate]!;
      if (char === "\b") {
        if (this.doc.getFloatingAnchorAt(candidate)) {
          if (!this.isInMainTextSubdoc(candidate)) {
            continue;
          }
          return candidate;
        }
        break;
      }
      if (
        char === PARA_MARK
        || char === "\x07"
        || char === SECTION_BREAK_CHAR
        || char === FIELD_BEGIN
        || char === FIELD_SEP
        || char === FIELD_END
      ) {
        continue;
      }
      return candidate;
    }

    return paraMarkPos;
  }

  private resolveEmptyLineMetrics(paraMarkPos: number): DetailedFontMetrics {
    const sourcePos = this.findEmptyLineFontSourcePos(paraMarkPos);
    const chpx = this.resolver.resolveChpx(sourcePos);
    const metrics = this.resolveFontMetrics(chpx.font, { preferFontCjkLeading: true });

    if (this.shouldUseWpsHostedSongBoldEmptyAuto360Metrics(paraMarkPos)) {
      const ascent = chpx.font.sizePx * WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_ASCENT_EM;
      const descent = chpx.font.sizePx * WPS_HOSTED_SONG_BOLD_EMPTY_AUTO360_DESCENT_EM;
      return {
        ...metrics,
        ascent,
        descent,
        height: ascent + descent,
        measureAscent: ascent,
        measureDescent: descent,
        external: 0,
      };
    }

    return metrics;
  }

  private shouldUseWpsHostedSongBoldEmptyAuto360Metrics(paraMarkPos: number): boolean {
    if (this.doc.text[paraMarkPos] !== PARA_MARK) {
      return false;
    }

    const papx = this.doc.getPapxAt(paraMarkPos);
    if (
      papx.lineSpacing?.rule !== "auto"
      || papx.lineSpacing.value !== 360
      || papx.snapToGrid !== false
    ) {
      return false;
    }

    const rawChpx = this.doc.getChpxAt(paraMarkPos);
    return rawChpx.special === true
      && rawChpx.bold === 1
      && rawChpx.fontSizeNormal === 240
      && rawChpx.fontSizeCs === 240
      && rawChpx.fontNameFtcbi !== undefined
      && rawChpx.fontNameAscii === undefined
      && rawChpx.fontNameAsiaEast === undefined
      && rawChpx.fontNameComplex === undefined;
  }

  private recomputeGlyphXs(glyphs: LayoutGlyph[], gapBefore: number[]): number {
    let x = 0;
    for (let i = 0; i < glyphs.length; i++) {
      x += gapBefore[i] ?? 0;
      glyphs[i]!.x = x;
      x += glyphs[i]!.width;
    }
    return x;
  }

  private syncPunctuationDisplayOffsets(
    glyphs: LayoutGlyph[],
    papx: import("../document/property-resolver").ResolvedPapx,
    lineMdInfo: import("../types").LayoutLineMdInfo,
  ): void {
    lineMdInfo.dxList = [];
    lineMdInfo.dOffsetList = [];

    for (let idx = 0; idx < glyphs.length; idx += 1) {
      const glyph = glyphs[idx]!;
      const renderWidth = glyph.renderWidth;
      if (!renderWidth || !HEAD_COMPRESS_PUNC.has(glyph.char)) continue;

      const delta = glyph.width - renderWidth;
      if (Math.abs(delta) < LINE_FIT_EPSILON) continue;

      if (idx === 0) {
        if (!papx.topLinePunct) continue;
        addLineDxToInfo(lineMdInfo, idx, delta);
      }
      addLineOffsetToInfo(lineMdInfo, idx, delta);
    }
  }

  /**
   * Break one line of text.
   * All parameters and return values in CSS px.
   */
  breakLine(
    startPos: number,
    endPos: number,
    availableWidth: number,   // CSS px
    lineTop: number,          // CSS px
    contentLeft: number,      // CSS px
    isFirstLineInPara: boolean,
    papx: import("../document/property-resolver").ResolvedPapx,
    gridCharWidthPx: number = 0,  // character grid width (CSS px), 0 = no char grid
    options: LineBreakOptions = {},
  ): LineBreakResult {
    const text = this.doc.text;
    const glyphs: LayoutGlyph[] = [];
    // Track original (uncompressed) widths to prevent compounding compression.
    // WPS minWidth ensures glyphs never compress below their floor (50% for punc, 75% for CJK).
    const origWidths: number[] = [];
    const minWidths: number[] = [];
    const gapBefore: number[] = [];
    const lineMdInfo = createLineMdInfo();

    // Convert indentation from twips to CSS px
    // WPS updateRectByIndent (line 1046): bidi swaps left↔right indent
    const isRTL = papx.bidi;
    const leftIndent = twipsToPixels(isRTL ? papx.rightIndent : papx.leftIndent);
    const rightIndent = twipsToPixels(isRTL ? papx.leftIndent : papx.rightIndent);
    const rawFirstLineIndent = twipsToPixels(papx.firstLineIndent);

    let effectiveLeft = contentLeft + leftIndent;
    let effectiveWidth = availableWidth - leftIndent - rightIndent;
    if (isFirstLineInPara && rawFirstLineIndent > 0) {
      effectiveLeft += rawFirstLineIndent;
      effectiveWidth -= rawFirstLineIndent;
    } else if (!isFirstLineInPara && rawFirstLineIndent < 0) {
      effectiveLeft += rawFirstLineIndent;
      effectiveWidth -= rawFirstLineIndent;
    }
    effectiveWidth = Math.max(0, effectiveWidth);

    let currentX = 0;
    let pos = startPos;
    let lastBreakPos = -1;
    let lastBreakGlyphCount = 0;
    let maxAscent = 0;
    let maxDescent = 0;
    let maxMeasureAscent = 0;
    let maxMeasureDescent = 0;
    // WPS baseHeight tracking: text-only height (excludes inline images/embeds).
    // Used in auto spacing: height = maxCharHeight + baseHeight * (spacing/240 - 1)
    let textMaxAscent = 0;
    let textMaxDescent = 0;
    let hasInlineImage = false;
    let isParaEnd = false;
    let inFieldCode = false;
    let deferredBreakGlyph: DeferredBreakGlyph | null = null;
    // CJK auto-spacing: 0=unknown, 1=CJK, 2=Latin, 3=Digit
    let prevCharType = 0;
    // Two-Lines-In-One zones
    let combineZones: CombineZone[] | undefined;
    let nextCombineZoneId = 1;
    // Ruby (phonetic guide) annotations
    let rubyAnnotations: RubyAnnotation[] | undefined;
    const doAutoSpaceDE = papx.autoSpaceDE;
    const doAutoSpaceDn = papx.autoSpaceDn;
    const allowKerningPunc = (this.doc.settings.kerningPuncType ?? 1) !== 0;

    // Paragraph-level CJK layout flags (WPS papx defaults: kinsoku=true, overflowPunct=true, wordWrap=false)
    // WPS (line 1849): bidi disables hanging punct and overflow punct
    const useKinsoku = papx.kinsoku;
    const useOverflowPunct = isRTL ? false : papx.overflowPunct;
    const allowWordWrap = papx.wordWrap;

    // Tab width in CSS px
    const tabWidthPx = twipsToPixels(this.doc.settings.defaultTabWidth ?? 420);
    const paragraphLeft = contentLeft + leftIndent;
    const paragraphWidth = Math.max(0, availableWidth - leftIndent - rightIndent);

    // Kinsoku line break char sets (resolved from settings or defaults)
    const noStartChars = useKinsoku ? this.getNoStartChars() : new Set<string>();
    const noEndChars = useKinsoku ? this.getNoEndChars() : new Set<string>();
    const pushGlyph = (glyph: LayoutGlyph, originalWidth: number, minWidth: number): void => {
      const prev = glyphs[glyphs.length - 1];
      const prevRight = prev ? prev.x + prev.width : 0;
      gapBefore.push(glyph.x - prevRight);
      glyphs.push(glyph);
      origWidths.push(originalWidth);
      minWidths.push(minWidth);
    };
    const computeTrailingTailCompressionReserve = (): number => {
      let reserve = 0;
      for (let index = glyphs.length - 1; index >= 0; index -= 1) {
        const glyph = glyphs[index]!;
        const renderWidth = glyph.renderWidth;
        if (
          renderWidth === undefined
          || renderWidth <= glyph.width
          || !TAIL_COMPRESS_PUNC.has(glyph.char)
        ) {
          break;
        }
        reserve += renderWidth - glyph.width;
      }
      return reserve;
    };
    const applyDeferredBreak = (): void => {
      glyphs.length = lastBreakGlyphCount;
      origWidths.length = lastBreakGlyphCount;
      minWidths.length = lastBreakGlyphCount;
      gapBefore.length = lastBreakGlyphCount;
      currentX = this.recomputeGlyphXs(glyphs, gapBefore);
      pos = lastBreakPos;
      if (!deferredBreakGlyph) {
        return;
      }

      const deferred = deferredBreakGlyph;
      pushGlyph({
        ...deferred.glyph,
        x: currentX,
      }, deferred.originalWidth, deferred.minWidth);
      currentX += deferred.glyph.width;
      maxAscent = Math.max(maxAscent, deferred.ascent);
      maxDescent = Math.max(maxDescent, deferred.descent);
      maxMeasureAscent = Math.max(maxMeasureAscent, deferred.measureAscent);
      maxMeasureDescent = Math.max(maxMeasureDescent, deferred.measureDescent);
      textMaxAscent = Math.max(textMaxAscent, deferred.ascent);
      textMaxDescent = Math.max(textMaxDescent, deferred.descent);
    };

    while (pos < endPos) {
      const char = text[pos]!;
      const code = char.charCodeAt(0);

      if (char === "\b" && this.doc.getFloatingAnchorAt(pos)) {
        // Floating-anchor placeholders affect empty-line metrics and anchor
        // geometry, but they do not occupy inline width in WPS.
        pos++;
        continue;
      }

      if (char === PARAGRAPH_CONTROL_PREFIX_CHAR && text[pos + 1] === PARA_MARK && glyphs.length === 0) {
        const pmMetrics = this.resolveEmptyLineMetrics(pos + 1);
        maxAscent = pmMetrics.ascent;
        maxDescent = pmMetrics.descent;
        maxMeasureAscent = pmMetrics.measureAscent;
        maxMeasureDescent = pmMetrics.measureDescent;
        isParaEnd = true;
        pos += 2;
        break;
      }

      if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
        // \r = paragraph end, \x07 = cell-end mark, \f = section break replacing the
        // previous paragraph mark in the WPS text stream. All three terminate a paragraph.
        // WPS: paragraph mark's chpx determines empty line height
        if (hasInlineImage && textMaxAscent === 0 && textMaxDescent === 0) {
          const pmMetrics = this.resolveEmptyLineMetrics(pos);
          textMaxAscent = pmMetrics.ascent;
          textMaxDescent = pmMetrics.descent;
        }
        if (maxAscent === 0 && maxDescent === 0) {
          const pmMetrics = this.resolveEmptyLineMetrics(pos);
          maxAscent = pmMetrics.ascent;
          maxDescent = pmMetrics.descent;
          maxMeasureAscent = pmMetrics.measureAscent;
          maxMeasureDescent = pmMetrics.measureDescent;
        }
        isParaEnd = true;
        pos++;
        break;
      }

      // Soft line break: \n from <w:br/> → end current line, continue paragraph
      if (char === "\n") {
        pos++;
        break;
      }

      // Manual page/column breaks within paragraph text.
      if (char === PAGE_BREAK_CHAR || char === COLUMN_BREAK_CHAR) {
        // Use paragraph mark formatting for empty lines
        if (maxAscent === 0 && maxDescent === 0) {
          const pbChpx = this.resolver.resolveChpx(pos);
          const pbm = this.resolveFontMetrics(pbChpx.font, { preferFontCjkLeading: true });
          maxAscent = pbm.ascent;
          maxDescent = pbm.descent;
          maxMeasureAscent = pbm.measureAscent;
          maxMeasureDescent = pbm.measureDescent;
        }
        const consumesParagraphMark = text[pos + 1] === PARA_MARK;
        pos += consumesParagraphMark ? 2 : 1;
        const lh = maxAscent + maxDescent;
        const pbLine: LayoutLine = {
          range: { begin: startPos, end: pos },
          rect: { left: effectiveLeft, top: lineTop, width: effectiveWidth, height: lh },
          baseline: maxAscent, ascent: maxAscent, descent: maxDescent,
          measureAscent: maxMeasureAscent || maxAscent,
          measureDescent: maxMeasureDescent || maxDescent,
          glyphs, isParaFirst: isFirstLineInPara, isParaLast: false,
          alignment: papx.alignMode, beforeSpace: 0, afterSpace: 0,
          firstLineIndentPx: rawFirstLineIndent,
          baseHeight: hasInlineImage ? textMaxAscent + textMaxDescent : undefined,
          lineMdInfo,
        };
        return {
          line: pbLine,
          nextPos: pos,
          isParaEnd: consumesParagraphMark,
          isPageBreak: char === PAGE_BREAK_CHAR,
          manualBreakType: char === PAGE_BREAK_CHAR ? "page" : "column",
        };
      }

      // Field characters
      if (char === FIELD_BEGIN) {
        const field = this.doc.getFieldRangeAt(pos);
        if (field?.fieldType === "FORMCHECKBOX" && isFormCheckboxFieldData(field.data)) {
          const checkboxPos = field.separatorOffset !== undefined
            ? Math.min(pos + field.separatorOffset + 1, pos + field.len - 1)
            : pos;
          const rawChpx = this.doc.getChpxAt(checkboxPos);
          const resolved = this.resolver.resolveChpx(checkboxPos);
          const sizeTwips = computeFormCheckboxSizeTwips(field.data, rawChpx);
          const widthPx = twipsToPixels(sizeTwips + 36);
          const heightPx = twipsToPixels(sizeTwips);
          if (currentX + widthPx > effectiveWidth + LINE_FIT_EPSILON && glyphs.length > 0) {
            break;
          }
          const checkboxAscent = heightPx * 0.85;
          const checkboxDescent = heightPx * 0.15;
          pushGlyph({
            position: pos,
            char: OBJECT_CHAR,
            x: currentX,
            width: widthPx,
            measureAscent: checkboxAscent,
            measureDescent: checkboxDescent,
            font: resolved.font,
            color: resolved.color,
            isFormCheckbox: true,
            formCheckboxChecked: field.data.checked ?? field.data.defaultCheck ?? false,
            formCheckboxHeight: heightPx,
          }, widthPx, widthPx);
          maxAscent = Math.max(maxAscent, checkboxAscent);
          maxDescent = Math.max(maxDescent, checkboxDescent);
          maxMeasureAscent = Math.max(maxMeasureAscent, checkboxAscent);
          maxMeasureDescent = Math.max(maxMeasureDescent, checkboxDescent);
          textMaxAscent = Math.max(textMaxAscent, checkboxAscent);
          textMaxDescent = Math.max(textMaxDescent, checkboxDescent);
          currentX += widthPx;
          pos = field.pos + field.len;
          lastBreakPos = pos;
          lastBreakGlyphCount = glyphs.length;
          deferredBreakGlyph = null;
          inFieldCode = false;
          continue;
        }
        inFieldCode = true;
        pos++;
        continue;
      }
      if (char === FIELD_SEP) { inFieldCode = false; pos++; continue; }
      if (char === FIELD_END) { inFieldCode = false; pos++; continue; }
      if (inFieldCode) { pos++; continue; }
      if (char === OPTIONAL_BREAK_CHAR) {
        pos++;
        lastBreakPos = pos;
        lastBreakGlyphCount = glyphs.length;
        deferredBreakGlyph = null;
        continue;
      }

      // Inline objects (images, drawings)
      if (char === OBJECT_CHAR) {
        const anchors = this.doc.getInlineAnchorsInRange(pos, pos + 1);
        if (anchors.length > 0) {
          const anchor = anchors[0]!;
          const t2d = anchor.shapeData?.transform2D;
          if (t2d) {
            const widthPx = twipsToPixels(Math.round((t2d.extentCx ?? 0) / 635));
            const heightPx = twipsToPixels(Math.round((t2d.extentCy ?? 0) / 635));
            if (currentX + widthPx > effectiveWidth + LINE_FIT_EPSILON && glyphs.length > 0) break;
            pushGlyph({
              position: pos, char: OBJECT_CHAR,
              x: currentX, width: widthPx,
              measureAscent: heightPx,
              measureDescent: 0,
              font: { family: "sans-serif", sizePx: 12, bold: false, italic: false },
              color: "#000000",
              isInlineObject: true,
              objectWidth: widthPx,
              objectHeight: heightPx,
              imageDataUrl: anchor.shapeData?.imageDataUrl,
              inlineObjectLabel: anchor.shapeData?.name,
            }, widthPx, widthPx);
            // WPS processEmbedDrawing: default (bottom) alignment → ascent=height, descent=0
            if (heightPx > maxAscent) maxAscent = heightPx;
            hasInlineImage = true;
            // descent stays 0 for bottom-aligned inline images
            currentX += widthPx;
            pos++;
            continue;
          }
        }
        pos++;
        continue;
      }

      // Resolve character properties
      const resolved = this.resolver.resolveChpx(pos);
      if (resolved.vanish) { pos++; continue; }

      // Two-Lines-In-One: collect the entire combine zone as one atomic unit
      if (resolved.combine) {
        const zoneResult = this.measureCombineZone(pos, endPos);
        if (zoneResult) {
          const zoneWidth = zoneResult.totalWidth;
          if (currentX + zoneWidth > effectiveWidth + LINE_FIT_EPSILON && glyphs.length > 0) {
            // Zone doesn't fit — break before it
            if (lastBreakPos > startPos) {
              applyDeferredBreak();
            }
            break;
          }
          // Assign zone ID
          const zoneId = nextCombineZoneId++;
          const zone: CombineZone = {
            id: zoneId,
            x: currentX,
            width: zoneResult.totalWidth,
            firstLine: zoneResult.firstLine,
            secondLine: zoneResult.secondLine,
            leftBracket: zoneResult.leftBracket,
            rightBracket: zoneResult.rightBracket,
            bracketFont: zoneResult.bracketFont,
          };
          if (!combineZones) combineZones = [];
          combineZones.push(zone);
          // Emit placeholder glyphs for each char in the zone (for range tracking)
          for (let ci = 0; ci < zoneResult.charCount; ci++) {
            const ch = text[pos + ci]!;
            const zw = ci === 0 ? zoneWidth : 0;
            pushGlyph({
              position: pos + ci, char: ch,
              x: currentX, width: zw,
              font: zoneResult.firstLine.font,
              color: zoneResult.firstLine.color,
              combineZoneId: zoneId,
              combineSubLine: ci < zoneResult.firstLineLen ? 0 : 1,
            }, zw, zw);
          }
          // Update line metrics: zone height = firstLineHeight + secondLineHeight
          const zoneAscent = zoneResult.zoneHeight * 0.75;
          const zoneDescent = zoneResult.zoneHeight * 0.25;
          if (zoneAscent > maxAscent) maxAscent = zoneAscent;
          if (zoneDescent > maxDescent) maxDescent = zoneDescent;
          if (zoneAscent > maxMeasureAscent) maxMeasureAscent = zoneAscent;
          if (zoneDescent > maxMeasureDescent) maxMeasureDescent = zoneDescent;
          if (zoneAscent > textMaxAscent) textMaxAscent = zoneAscent;
          if (zoneDescent > textMaxDescent) textMaxDescent = zoneDescent;
          currentX += zoneWidth;
          pos += zoneResult.charCount;
          lastBreakPos = pos;
          lastBreakGlyphCount = glyphs.length;
          deferredBreakGlyph = null;
          continue;
        }
      }

      let font = resolved.font;

      // WPS superscript/subscript: prefer OS/2-derived size ratio, else 0.6.
      const scriptPos = resolved.scriptPos;
      let scriptScale: number | undefined;
      if (scriptPos === 1 || scriptPos === 2) {
        scriptScale = this.resolveScriptScale(font, scriptPos);
        font = { ...font, sizePx: font.sizePx * scriptScale };
      }

      // Symbol character substitution (WPS: special + symbol_char/symbol_fontname)
      // w:sym replaces the text character with a symbol from a specific font.
      let displayChar = char;
      if (resolved.symbolChar) {
        const symCode = parseInt(resolved.symbolChar, 16);
        if (!isNaN(symCode) && symCode > 0) {
          displayChar = String.fromCharCode(symCode);
        }
        if (resolved.symbolFontFamily) {
          font = { ...font, family: resolved.symbolFontFamily };
        }
      }
      displayChar = normalizeWingdingsPlaceholderChar(displayChar, font.family);

      // Caps/SmallCaps transform
      if (resolved.caps && char >= "a" && char <= "z") {
        displayChar = char.toUpperCase();
      } else if (resolved.smallCaps && char >= "a" && char <= "z") {
        displayChar = char.toUpperCase();
        // SmallCaps: use uppercase at smaller size
        font = { ...font, sizePx: font.sizePx * 0.8 };
      }

      if (isZeroWidthFormatChar(char)) {
        pushGlyph({
          position: pos,
          char: displayChar,
          x: currentX,
          width: 0,
          measureAscent: 0,
          measureDescent: 0,
          font,
          color: resolved.color,
          underline: resolved.underline,
          underlineType: resolved.underlineType,
          underlineColor: resolved.underlineColor,
          strike: resolved.strike,
          doubleStrike: resolved.doubleStrike,
          bold: resolved.font.bold,
          italic: resolved.font.italic,
          highlightColor: resolved.highlightColor,
          shadingColor: resolved.shadingColor,
          shadingPattern: resolved.shadingPattern,
          scriptPos: scriptPos === 1 ? 1 : scriptPos === 2 ? -1 : undefined,
          scriptScale,
          caps: resolved.caps || undefined,
          smallCaps: resolved.smallCaps || undefined,
          characterScale: resolved.characterScale !== 100 ? resolved.characterScale : undefined,
          emphasisType: resolved.emphasisType || undefined,
          eastAsiaLanguage: resolved.eastAsiaLanguage,
          shadow: resolved.shadow || undefined,
          outLine: resolved.outLine || undefined,
          emboss: resolved.emboss || undefined,
          imprint: resolved.imprint || undefined,
          revisionType: resolved.revisionType || undefined,
          revisionAuthor: resolved.revisionAuthor || undefined,
          charBorderType: resolved.borderType || undefined,
          charBorderColor: resolved.borderColor || undefined,
          charBorderSize: resolved.borderSize || undefined,
          verticalShift: resolved.position ? -(resolved.position / 15) : undefined,
        }, 0, 0);
        pos++;
        continue;
      }

      if (char === SOFT_HYPHEN) {
        const metrics = this.resolveFontMetrics(font, { charCode: "-".charCodeAt(0) });
        let hyphenWidth = this.measurer.measureChar("-", font);
        let hyphenMinWidth = hyphenWidth;
        if (resolved.characterScale && resolved.characterScale !== 100) {
          const scale = resolved.characterScale / 100;
          hyphenWidth *= scale;
          hyphenMinWidth *= scale;
        }
        if (resolved.spacing) {
          const spacingPx = characterSpacingToPixels(resolved.spacing);
          hyphenWidth += spacingPx;
          hyphenMinWidth += spacingPx;
        }
        if (gridCharWidthPx > 0) {
          hyphenWidth += gridCharWidthPx * 0.5;
          hyphenMinWidth += gridCharWidthPx * 0.5;
        }
        deferredBreakGlyph = {
          glyph: {
            position: pos,
            char: "-",
            x: currentX,
            width: hyphenWidth,
            measureAscent: metrics.measureAscent,
            measureDescent: metrics.measureDescent,
            font,
            color: resolved.color,
            underline: resolved.underline,
            underlineType: resolved.underlineType,
            underlineColor: resolved.underlineColor,
            strike: resolved.strike,
            doubleStrike: resolved.doubleStrike,
            bold: resolved.font.bold,
            italic: resolved.font.italic,
            highlightColor: resolved.highlightColor,
            shadingColor: resolved.shadingColor,
            shadingPattern: resolved.shadingPattern,
            scriptPos: scriptPos === 1 ? 1 : scriptPos === 2 ? -1 : undefined,
            scriptScale,
            caps: resolved.caps || undefined,
            smallCaps: resolved.smallCaps || undefined,
            characterScale: resolved.characterScale !== 100 ? resolved.characterScale : undefined,
            emphasisType: resolved.emphasisType || undefined,
            eastAsiaLanguage: resolved.eastAsiaLanguage,
            shadow: resolved.shadow || undefined,
            outLine: resolved.outLine || undefined,
            emboss: resolved.emboss || undefined,
            imprint: resolved.imprint || undefined,
            revisionType: resolved.revisionType || undefined,
            revisionAuthor: resolved.revisionAuthor || undefined,
            charBorderType: resolved.borderType || undefined,
            charBorderColor: resolved.borderColor || undefined,
            charBorderSize: resolved.borderSize || undefined,
            verticalShift: resolved.position ? -(resolved.position / 15) : undefined,
          },
          originalWidth: hyphenWidth,
          minWidth: hyphenMinWidth,
          ascent: metrics.ascent,
          descent: metrics.descent,
          measureAscent: metrics.measureAscent,
          measureDescent: metrics.measureDescent,
        };
        pos++;
        lastBreakPos = pos;
        lastBreakGlyphCount = glyphs.length;
        continue;
      }

      // Measure character (measurer returns CSS px)
      let charWidth: number;
      let charMinWidth: number;
      let charRenderWidth: number | undefined;
      let charLineHeaderWidth: number | undefined;
      let charLineTailWidth: number | undefined;
      let customLineTailWidth: number | undefined;
      let tabLeader: number | undefined;
      let tabStopType: number | undefined;
      let tabStopX: number | undefined;
      let preserveCenteredTerminalPunctuationWidth = false;
      let preserveLeadEnumerationCommaWidth = false;
      let preserveQuotedTitlePunctuationWidth = false;
      let preserveQuotedTitleListPunctuationWidth = false;
      let preserveKaitiInstructionQuoteWidth = false;
      let preserveCustomPunctuationWidth = false;
      let preserveJustifiedSongInteriorPunctuationWidth = false;
      if (char === TAB) {
        // Check for absolute position tab (pTab) from chpx
        const rawChpx = this.doc.getChpxAt(pos);
        const pTabAlign = rawChpx.pTabAlignment;

        let tabTargetX = -1;
        if (pTabAlign !== undefined && pTabAlign > 0) {
          const pTabRelativeTo = rawChpx.pTabRelativeTo ?? 0;
          const baseLeft = pTabRelativeTo === 1 ? paragraphLeft : contentLeft;
          const baseWidth = pTabRelativeTo === 1 ? paragraphWidth : availableWidth;
          tabLeader = rawChpx.pTabLeader;
          if (pTabAlign === 2) {
            tabTargetX = baseLeft + baseWidth / 2 - effectiveLeft;
            tabStopType = 1;  // center
          } else if (pTabAlign === 3) {
            tabTargetX = baseLeft + baseWidth - effectiveLeft;
            tabStopType = 2;  // right
          } else {
            tabTargetX = baseLeft - effectiveLeft;
            tabStopType = 0;
          }
        } else {
          const stops = papx.tabStops?.stops;
          if (stops) {
            for (const stop of stops) {
              const stopPx = contentLeft + twipsToPixels(stop.pos) - effectiveLeft;
              if (stopPx > currentX + 0.5) {
                tabTargetX = stopPx;
                tabLeader = stop.leadType;
                tabStopType = stop.type;  // 0=left, 1=center, 2=right, 3=decimal
                break;
              }
            }
          }
        }
        const hangingFirstTabStopX = isFirstLineInPara && rawFirstLineIndent < 0
          ? -rawFirstLineIndent
          : undefined;
        if (tabTargetX < 0) {
          const currentAbsX = effectiveLeft + currentX;
          if (hangingFirstTabStopX !== undefined && currentX < hangingFirstTabStopX) {
            tabTargetX = hangingFirstTabStopX;
          } else {
            const nextDefaultStop = Math.ceil((currentAbsX - contentLeft + 1) / tabWidthPx) * tabWidthPx;
            tabTargetX = contentLeft + nextDefaultStop - effectiveLeft;
          }
        } else if (
          hangingFirstTabStopX !== undefined
          && currentX < hangingFirstTabStopX
          && hangingFirstTabStopX < tabTargetX
        ) {
          tabTargetX = hangingFirstTabStopX;
          tabStopType = 0;
          tabLeader = undefined;
        }
        tabStopX = tabTargetX;
        // For non-left tab stops (center/right/decimal), use width=0 during layout.
        // adjustNonLeftTabs() will position the segment correctly post-layout.
        // This prevents overflow-triggered line breaks from splitting text that
        // should remain on the same line (e.g., right-aligned pTab in headers).
        if (tabStopType !== undefined && tabStopType !== 0) {
          charWidth = 0;
        } else {
          charWidth = tabTargetX - currentX;
        }
        charMinWidth = charWidth;
        charLineHeaderWidth = charWidth;
        charLineTailWidth = charWidth;
      } else {
        charWidth = this.measurer.measureChar(displayChar, font);
        charWidth = resolveWingdingsPlaceholderAdvanceWidth(charWidth, char, displayChar, font);
        charMinWidth = charWidth;
        charLineHeaderWidth = charWidth;
        charLineTailWidth = charWidth;
        if (char === SPACE) {
          const preserveMeasuredSongSpaceWidth = shouldPreserveMeasuredDirectSongSpaceWidth(
            this.doc.text,
            pos,
            allowWordWrap,
            font,
            papx.alignMode,
          );
          const preserveMeasuredWesternWordSpaceWidth = shouldPreserveMeasuredWesternWordSpaceWidth(
            this.doc.text,
            pos,
            allowWordWrap,
            font,
          );
          const useMeasuredWesternBoundarySpaceWidth = shouldUseMeasuredWesternBoundarySpaceWidth(
            this.doc.text,
            pos,
            allowWordWrap,
            font,
          );
          if (useMeasuredWesternBoundarySpaceWidth) {
            charWidth += this.resolveAutoSpaceGapPx(font);
            charMinWidth = charWidth;
            charLineHeaderWidth = charWidth;
            charLineTailWidth = charWidth;
          } else if (!preserveMeasuredSongSpaceWidth && !preserveMeasuredWesternWordSpaceWidth) {
            charWidth = font.sizePx * 0.5;
            charMinWidth = charWidth;
            charLineHeaderWidth = charWidth;
            charLineTailWidth = charWidth;
          }
        }
        // WPS measurement order (app-ready-common line 29043):
        // charScaleMeasurer runs BEFORE charSpacingMeasurer.
        // Scale multiplies width first, then spacing is added as flat amount.
        // Character scale (WPS charScaleMeasurer)
        if (resolved.characterScale && resolved.characterScale !== 100) {
          const scale = resolved.characterScale / 100;
          charWidth *= scale;
          charMinWidth *= scale;
          charLineHeaderWidth = charWidth;
          charLineTailWidth = charWidth;
        }
        // Character spacing (stored half-unit → px) (WPS charSpacingMeasurer)
        if (resolved.spacing) {
          const spacingPx = characterSpacingToPixels(resolved.spacing);
          charWidth += spacingPx;
          charMinWidth += spacingPx;
          charLineHeaderWidth = charWidth;
          charLineTailWidth = charWidth;
        }
        // Character grid snapping (WPS charAndLineGridSpacingMeasurer, app-ready-common line 28768)
        // When gridMode=charAndLine (1), adds grid width to each character width.
        // CJK chars get full grid width, Latin chars get half grid width (bDiffSBMB).
        if (gridCharWidthPx > 0) {
          const isCJKGridChar = isCJKChar(code);
          const gridWidth = isCJKGridChar ? gridCharWidthPx : gridCharWidthPx * 0.5;
          charWidth += gridWidth;
          charMinWidth += gridWidth;
          charLineHeaderWidth = charWidth;
          charLineTailWidth = charWidth;
        }
        if (shouldUseFullWidthTocLeaderEllipsisAdvance(text, startPos, pos)) {
          const targetAdvance = resolved.font.sizePx;
          if (charWidth + LINE_FIT_EPSILON < targetAdvance) {
            charWidth = targetAdvance;
            charMinWidth = targetAdvance;
            charLineHeaderWidth = targetAdvance;
            charLineTailWidth = targetAdvance;
          }
        }
        const quotedTitleListPunctuationWidth = resolveFangsongQuotedTitleListPunctuationWidth(
          text,
          startPos,
          pos,
          endPos,
          font,
          papx.alignMode,
        );
        if (quotedTitleListPunctuationWidth !== undefined) {
          charWidth = quotedTitleListPunctuationWidth;
          charMinWidth = quotedTitleListPunctuationWidth;
          charLineHeaderWidth = quotedTitleListPunctuationWidth;
          charLineTailWidth = quotedTitleListPunctuationWidth;
          preserveQuotedTitleListPunctuationWidth = true;
        }
        const fangsongInlineClosingParenBeforeCommaWidth = resolveFangsongInlineClosingParenBeforeCommaWidth(
          text,
          startPos,
          pos,
          font,
        );
        if (fangsongInlineClosingParenBeforeCommaWidth !== undefined) {
          charWidth = fangsongInlineClosingParenBeforeCommaWidth;
          charMinWidth = fangsongInlineClosingParenBeforeCommaWidth;
          charLineHeaderWidth = fangsongInlineClosingParenBeforeCommaWidth;
          charLineTailWidth = fangsongInlineClosingParenBeforeCommaWidth;
          preserveCustomPunctuationWidth = true;
        }
        const fangsongContinuationLeadCommaWidth = resolveFangsongContinuationLeadCommaWidth(
          text,
          startPos,
          pos,
          endPos,
          font,
          papx.alignMode,
        );
        if (fangsongContinuationLeadCommaWidth !== undefined) {
          charWidth = fangsongContinuationLeadCommaWidth;
          charMinWidth = fangsongContinuationLeadCommaWidth;
          charLineHeaderWidth = fangsongContinuationLeadCommaWidth;
          charLineTailWidth = fangsongContinuationLeadCommaWidth;
          preserveCustomPunctuationWidth = true;
        }
        const fangsongInlineCueOpeningParenWidth = resolveFangsongInlineCueOpeningParenWidth(
          text,
          startPos,
          pos,
          endPos,
          font,
          papx.alignMode,
        );
        if (fangsongInlineCueOpeningParenWidth !== undefined) {
          charWidth = fangsongInlineCueOpeningParenWidth;
          charMinWidth = fangsongInlineCueOpeningParenWidth;
          charLineHeaderWidth = fangsongInlineCueOpeningParenWidth;
          charLineTailWidth = fangsongInlineCueOpeningParenWidth;
          preserveCustomPunctuationWidth = true;
        }
        const fangsongInlineCueTrailingCommaWidth = resolveFangsongInlineCueTrailingCommaWidth(
          text,
          startPos,
          pos,
          endPos,
          font,
          papx.alignMode,
        );
        if (fangsongInlineCueTrailingCommaWidth !== undefined) {
          charWidth = fangsongInlineCueTrailingCommaWidth;
          charMinWidth = fangsongInlineCueTrailingCommaWidth;
          charLineHeaderWidth = fangsongInlineCueTrailingCommaWidth;
          charLineTailWidth = fangsongInlineCueTrailingCommaWidth;
          preserveCustomPunctuationWidth = true;
        }
        const kaitiInstructionQuoteWidth = resolveKaitiInstructionQuoteBeforeTerminalPeriodWidth(
          text,
          startPos,
          pos,
          endPos,
          font,
          papx.alignMode,
        );
        if (kaitiInstructionQuoteWidth !== undefined) {
          charWidth = kaitiInstructionQuoteWidth;
          charMinWidth = kaitiInstructionQuoteWidth;
          charLineHeaderWidth = kaitiInstructionQuoteWidth;
          charLineTailWidth = kaitiInstructionQuoteWidth;
          preserveKaitiInstructionQuoteWidth = true;
        }
        const kaitiInstructionWrappedLineFinalCommaTailWidth = resolveKaitiInstructionWrappedLineFinalCommaTailWidth(
          text,
          startPos,
          pos,
          endPos,
          font,
          papx.alignMode,
        );
        if (kaitiInstructionWrappedLineFinalCommaTailWidth !== undefined) {
          customLineTailWidth = kaitiInstructionWrappedLineFinalCommaTailWidth;
        }
        const kaitiInstructionParagraphTerminalPeriodTailWidth = resolveKaitiInstructionParagraphTerminalPeriodTailWidth(
          text,
          startPos,
          pos,
          endPos,
          font,
          papx.alignMode,
        );
        if (kaitiInstructionParagraphTerminalPeriodTailWidth !== undefined) {
          customLineTailWidth = kaitiInstructionParagraphTerminalPeriodTailWidth;
        }
        preserveCenteredTerminalPunctuationWidth =
          shouldPreserveCenteredTerminalPairedPunctuationWidth(text, startPos, pos, papx.alignMode);
        preserveLeadEnumerationCommaWidth =
          shouldPreserveLeadFangsongEnumerationCommaWidth(
            text,
            startPos,
            pos,
            endPos,
            font,
            papx.alignMode,
          );
        preserveQuotedTitlePunctuationWidth =
          shouldPreserveFangsongQuotedTitlePunctuationWidth(
            text,
            startPos,
            pos,
            endPos,
            font,
            papx.alignMode,
          );
        preserveCustomPunctuationWidth =
          preserveCustomPunctuationWidth
          || shouldPreserveKaitiInstructionInlineOpeningParenWidth(
            text,
            startPos,
            pos,
            endPos,
            font,
            papx.alignMode,
          );
        preserveJustifiedSongInteriorPunctuationWidth =
          options.preserveJustifiedSongInteriorPunctuationWidth === true
          && shouldPreserveJustifiedSongInteriorPunctuationWidth(char, font, papx.alignMode);
        // CJK punctuation compression (WPS adjPuncMeasurer, app-ready-common line 28845-28923)
        // Head-compress punctuation always exposes a half-width minWidth for
        // later overflow compression. Only line-start punctuation consumes that
        // narrower width immediately in normal flow.
        if (
          !preserveQuotedTitlePunctuationWidth
          && !preserveQuotedTitleListPunctuationWidth
          && !preserveCustomPunctuationWidth
          && !preserveKaitiInstructionQuoteWidth
          && !preserveJustifiedSongInteriorPunctuationWidth
          && canCompressHeadPunctuation(char, resolved.eastAsiaLanguage)
        ) {
          charMinWidth = Math.min(charMinWidth, charWidth * 0.5);
        }
        // Head compress: first char on line, if topline_punct enabled
        // WPS: lineHeaderWidth *= 0.5 → half-width at line start
        if (
          !preserveQuotedTitlePunctuationWidth
          && !preserveQuotedTitleListPunctuationWidth
          && !preserveCustomPunctuationWidth
          && !preserveKaitiInstructionQuoteWidth
          && !preserveJustifiedSongInteriorPunctuationWidth
          && glyphs.length === 0
          && papx.topLinePunct
          && canCompressHeadPunctuation(char, resolved.eastAsiaLanguage)
        ) {
          charRenderWidth = charWidth;
          charLineHeaderWidth = charWidth * 0.5;
          charWidth = charLineHeaderWidth;
          charMinWidth = Math.min(charMinWidth, charWidth);
        }
        if (
          !preserveCenteredTerminalPunctuationWidth
          && !preserveLeadEnumerationCommaWidth
          && !preserveQuotedTitlePunctuationWidth
          && !preserveQuotedTitleListPunctuationWidth
          && !preserveCustomPunctuationWidth
          && !preserveKaitiInstructionQuoteWidth
          && canCompressTailPunctuation(char, resolved.eastAsiaLanguage)
        ) {
          charLineTailWidth = Math.min(charLineTailWidth ?? charWidth, charWidth * 0.5);
          if (!preserveJustifiedSongInteriorPunctuationWidth) {
            charMinWidth = Math.min(charMinWidth, charLineTailWidth);
          }
        }
        // Adjacent punctuation kerning (WPS adjPuncMeasurer, app-ready-common line 28851-28918):
        // Tail branch: if current tail-compress punc is followed by a head or
        // tail compressible punc, halve the CURRENT width. WPS gates the entire
        // kerning block (line 28852) on a per-chpx w:kern threshold being set
        // and ≤ fontSize — without w:kern, punctuation kerning is disabled.
        // The head-compress branch (line 28864+) only fires when the previous
        // char is itself a head/JPN-spec punc; for typical Chinese text prev=
        // CJK word and WPS line 28869 early-returns, so we do not halve on the
        // head side.
        if (
          !preserveCenteredTerminalPunctuationWidth
          && !preserveLeadEnumerationCommaWidth
          && !preserveQuotedTitlePunctuationWidth
          && !preserveQuotedTitleListPunctuationWidth
          && !preserveCustomPunctuationWidth
          && !preserveKaitiInstructionQuoteWidth
          && !preserveJustifiedSongInteriorPunctuationWidth
          && allowKerningPunc
          && resolved.kerning > 0
          && resolved.kerning <= resolved.font.sizePx * 2  // kerning is half-pt, fontSize in px ≈ pt; compare half-pts
          && canCompressTailPunctuation(char, resolved.eastAsiaLanguage)
        ) {
          const nextPos = pos + 1;
          if (nextPos < endPos) {
            const nextChar = text[nextPos]!;
            if (isCompressiblePunctuation(nextChar)) {
              charRenderWidth = charRenderWidth ?? charWidth;
              charWidth = charWidth * 0.5;
              charMinWidth = charWidth;
              charLineTailWidth = charWidth;
            }
          }
        }
        if (customLineTailWidth !== undefined) {
          charLineTailWidth = customLineTailWidth;
          charMinWidth = customLineTailWidth;
        }
      }

      // CJK auto-spacing: gap at CJK↔Latin/digit boundaries
      // WPS asiaAnsiGapMeasurer (app-ready-common line 28405-28449):
      //   autoSpaceDE (bAdjAsiaAnsiSpace): gap at CJK↔Alpha boundaries
      //   autoSpaceDn (bAdjAsiaNumSpace): gap at CJK↔Digit boundaries
      // Gap size: fontSize / getAdjCalcFactor() ≈ fontSize/4 (25%) for typical fonts
      if (char !== TAB && char !== SPACE) {
        const curCharType = getAutoSpaceCharType(char, code);
        if (prevCharType !== 0 && curCharType !== 0 && prevCharType !== curCharType) {
          const prevIsCJK = prevCharType === 1;
          const curIsCJKChar = curCharType === 1;
          // CJK↔Alpha boundary (autoSpaceDE)
          const isAlphaBoundary = (prevIsCJK && curCharType === 2) || (curIsCJKChar && prevCharType === 2);
          // CJK↔Digit boundary (autoSpaceDn)
          const isDigitBoundary = (prevIsCJK && curCharType === 3) || (curIsCJKChar && prevCharType === 3);
          if ((doAutoSpaceDE && isAlphaBoundary) || (doAutoSpaceDn && isDigitBoundary)) {
            currentX += font.sizePx * 0.25;
          }
        }
        // Only direct CJK↔Latin/digit neighbors receive auto spacing.
        // Punctuation/symbols reset the state so the boundary does not carry across them.
        prevCharType = curCharType;
      } else {
        prevCharType = 0;
      }

      const metrics = this.resolveFontMetrics(font, { charCode: code });
      const westernKerningAdjustment = this.resolveWesternKerningAdjustmentPx(
        glyphs[glyphs.length - 1],
        displayChar,
        font,
        resolved.kerning,
      );
      if (Math.abs(westernKerningAdjustment) > LINE_FIT_EPSILON) {
        currentX += westernKerningAdjustment;
      }

      if (metrics.ascent > maxAscent) maxAscent = metrics.ascent;
      if (metrics.descent > maxDescent) maxDescent = metrics.descent;
      if (metrics.measureAscent > maxMeasureAscent) maxMeasureAscent = metrics.measureAscent;
      if (metrics.measureDescent > maxMeasureDescent) maxMeasureDescent = metrics.measureDescent;
      // Track text-only metrics for baseHeight (WPS: strong char height)
      if (metrics.ascent > textMaxAscent) textMaxAscent = metrics.ascent;
      if (metrics.descent > textMaxDescent) textMaxDescent = metrics.descent;

      // WPS processSpace (doc_viewupdater line 2885): spaces are allowed to
      // exceed the line end without triggering a break. The break only happens
      // when a non-space character exceeds. This is critical for correct Latin
      // text line-breaking where trailing spaces should not cause line breaks.
      // WPS (line 2892): RTL disables space overflow (isRTL → s=false).
      const isSpaceOrTab = char === SPACE || char === TAB;
      const useFangsongQuotedTitleFitTolerance = shouldUseFangsongQuotedTitleLineFitTolerance(
        text,
        startPos,
        endPos,
        font,
        papx.alignMode,
      );
      const useFangsongLeadingExplanatoryParenFitTolerance =
        shouldUseFangsongLeadingExplanatoryParenLineFitTolerance(
          text,
          startPos,
          pos,
          font,
        );
      const fitTolerancePx = !isSpaceOrTab && isFarEastWordChar(char)
        ? (
            preserveCenteredTerminalPunctuationWidth
              ? 1
              : useFangsongLeadingExplanatoryParenFitTolerance
                ? FANGSONG_EXPLANATORY_PAREN_LINE_FIT_TOLERANCE_PX
              : useFangsongQuotedTitleFitTolerance
                ? FANGSONG_QUOTED_TITLE_LINE_FIT_TOLERANCE_PX
                : CJK_SUBPIXEL_LINE_FIT_TOLERANCE_PX
          )
        : LINE_FIT_EPSILON;
      const canSpaceExceed = isSpaceOrTab && !isRTL;
      const occupiedX = currentX + computeTrailingTailCompressionReserve();
      const originalCharWidth = charWidth;
      const originalCharRenderWidth = charRenderWidth;
      let usedLineTailWidth = false;
      const canUseLineTailWidth = !preserveCenteredTerminalPunctuationWidth
        && !preserveLeadEnumerationCommaWidth
        && !preserveQuotedTitlePunctuationWidth
        && !preserveQuotedTitleListPunctuationWidth
        && !preserveCustomPunctuationWidth
        && !preserveKaitiInstructionQuoteWidth
        && !isSpaceOrTab
        && charLineTailWidth !== undefined
        && charLineTailWidth < charWidth
        && occupiedX + charLineTailWidth <= effectiveWidth + fitTolerancePx;
      if (occupiedX + charWidth > effectiveWidth + fitTolerancePx && canUseLineTailWidth) {
        usedLineTailWidth = true;
        charRenderWidth = charRenderWidth ?? charWidth;
        charWidth = charLineTailWidth!;
      }

      // Check if character fits
      if (occupiedX + charWidth > effectiveWidth + fitTolerancePx && glyphs.length > 0 && !canSpaceExceed) {
        // WPS line compression on overflow (doc_viewupdater He.doCompress, line 2415):
        // calcInitSpacing / doCompress: spaces → CJK punctuation → other chars.
        // Savings are derived from width - minWidth, and the "other" bucket only
        // gets half of that remaining range.
        let overflowAmount = occupiedX + charWidth - effectiveWidth;

        // WPS `reAdjustSpace` only lets the current overflowing glyph spend its
        // own width→minWidth range on the tail-punctuation path before the
        // historical glyph pool is compressed.
        if (
          canCompressTailPunctuation(char, resolved.eastAsiaLanguage)
          && charWidth > charMinWidth + LINE_FIT_EPSILON
          && overflowAmount > LINE_FIT_EPSILON
        ) {
          const currentSave = Math.min(overflowAmount, charWidth - charMinWidth);
          if (currentSave > 0) {
            charRenderWidth = charRenderWidth ?? charWidth;
            charWidth -= currentSave;
            overflowAmount -= currentSave;
          }
        }

        const previousVisibleGlyph = glyphs[glyphs.length - 1];
        if (
          overflowAmount > LINE_FIT_EPSILON
          && previousVisibleGlyph
          && isFarEastWordChar(char)
          && isFarEastWordChar(previousVisibleGlyph.char)
          && overflowAmount > previousVisibleGlyph.width * 0.5 + 2 / 3
        ) {
          break;
        }

        // Scan existing glyphs and classify into 3 tiers (WPS calcInitSpacing, line 2341)
        let spaceMax = 0;
        let puncMax = 0;
        let otherMax = 0;
        let compressStart = 0;
        for (let gi = glyphs.length - 1; gi >= 0; gi--) {
          if (glyphs[gi]!.char === TAB) {
            compressStart = gi + 1;
            break;
          }
        }
        const hasTabSegments = compressStart > 0;
        for (let gi = compressStart; gi < glyphs.length; gi++) {
          const g = glyphs[gi]!;
          const compression = hasTabSegments && g.char === SPACE
            ? { tier: 0 as const, capacity: g.width }
            : g.renderWidth !== undefined
              && g.width + LINE_FIT_EPSILON < g.renderWidth
              && !canReuseRenderWidthCompressedPunctuationCapacity(g)
              ? { tier: getCompressionTier(g.char), capacity: 0 }
            : getCompressionCapacity(g.char, origWidths[gi]!, minWidths[gi]!);
          if (compression.tier === 0) spaceMax += compression.capacity;
          else if (compression.tier === 1) puncMax += compression.capacity;
          else if (compression.tier === 2) otherMax += compression.capacity;
        }
        if (compressStart > 0) {
          for (let gi = 0; gi < compressStart; gi++) {
            const g = glyphs[gi]!;
            if (g.char !== SPACE && g.char !== FULL_WIDTH_SPACE) continue;
            const compression = g.char === SPACE
              ? { tier: 0 as const, capacity: g.width }
              : g.renderWidth !== undefined
                && g.width + LINE_FIT_EPSILON < g.renderWidth
                && !canReuseRenderWidthCompressedPunctuationCapacity(g)
                ? { tier: getCompressionTier(g.char), capacity: 0 }
              : getCompressionCapacity(g.char, origWidths[gi]!, minWidths[gi]!);
            if (compression.tier === 0) {
              spaceMax += compression.capacity;
            }
          }
        }
        const totalAvailable = spaceMax + puncMax + otherMax;
        if (overflowAmount <= LINE_FIT_EPSILON || totalAvailable >= overflowAmount) {
          // Distribute compression across tiers in priority order (WPS doCompress)
          let remaining = overflowAmount;
          const spaceCompress = Math.min(remaining, spaceMax);
          remaining -= spaceCompress;
          const puncCompress = Math.min(remaining, puncMax);
          remaining -= puncCompress;
          const otherCompress = Math.min(remaining, otherMax);

          // Apply compression to existing glyph widths, then rebuild x positions
          // from the stable inter-glyph offsets recorded when glyphs were added.
          for (let gi = 0; gi < glyphs.length; gi++) {
            const g = glyphs[gi]!;
            if (gi < compressStart && g.char !== SPACE && g.char !== FULL_WIDTH_SPACE) continue;
            const isCompressibleTabSpace = hasTabSegments && g.char === SPACE;
            const compression = isCompressibleTabSpace
              ? { tier: 0 as const, capacity: g.width }
              : g.renderWidth !== undefined
                && g.width + LINE_FIT_EPSILON < g.renderWidth
                && !canReuseRenderWidthCompressedPunctuationCapacity(g)
                ? { tier: getCompressionTier(g.char), capacity: 0 }
              : getCompressionCapacity(g.char, origWidths[gi]!, minWidths[gi]!);
            if (compression.capacity <= 0) continue;

            let save = 0;
            if (compression.tier === 0 && spaceMax > 0 && spaceCompress > 0) {
              save = compression.capacity * (spaceCompress / spaceMax);
            } else if (compression.tier === 1 && puncMax > 0 && puncCompress > 0) {
              save = compression.capacity * (puncCompress / puncMax);
            } else if (compression.tier === 2 && otherMax > 0 && otherCompress > 0) {
              save = compression.capacity * (otherCompress / otherMax);
            }

            if (save > 0) {
              if (g.char !== SPACE && g.char !== TAB && g.renderWidth === undefined) {
                g.renderWidth = g.width;
              }
              g.width = Math.max(isCompressibleTabSpace ? 0 : minWidths[gi]!, g.width - save);
            }
          }
          currentX = this.recomputeGlyphXs(glyphs, gapBefore);
        }
        const occupiedAfterCompression = currentX + computeTrailingTailCompressionReserve();
        if (
          usedLineTailWidth
          && occupiedAfterCompression + originalCharWidth <= effectiveWidth + fitTolerancePx
        ) {
          usedLineTailWidth = false;
          charWidth = originalCharWidth;
          charRenderWidth = originalCharRenderWidth;
        }
        // Re-check if character now fits after compression
        if (occupiedAfterCompression + charWidth > effectiveWidth + fitTolerancePx) {
          // WPS hanging punctuation (app-ready-common isHangPunc, line 14608):
          // Allow certain punctuation to extend past the right margin.
          // Controlled by papx.overflowPunct (default: true = allow hanging).
          const allowTrailingOverflowTailRun = useOverflowPunct
            && WPS_TRAILING_HANG_PUNC.has(char)
            && isTrailingOverflowTailRun(text, pos, endPos);
          const hasCompressedTrailingTail = options.pullCjkBeforeTrailingPunctuationOverflow
            && computeTrailingTailCompressionReserve() > 0;
          if (
            useOverflowPunct
            && !hasCompressedTrailingTail
            && (DEFAULT_HANG_PUNC.has(char) || allowTrailingOverflowTailRun)
          ) {
            // Include this char but break after it
            pushGlyph({
              position: pos, char: displayChar,
              x: currentX, width: charWidth,
              measureAscent: metrics.measureAscent,
              measureDescent: metrics.measureDescent,
              renderWidth: charRenderWidth,
              lineHeaderWidth: charLineHeaderWidth,
              lineTailWidth: charLineTailWidth,
              font, color: resolved.color,
              underline: resolved.underline,
              underlineType: resolved.underlineType,
              underlineColor: resolved.underlineColor,
              strike: resolved.strike,
              doubleStrike: resolved.doubleStrike,
              bold: resolved.font.bold,
              italic: resolved.font.italic,
              highlightColor: resolved.highlightColor,
              shadingColor: resolved.shadingColor,
              shadingPattern: resolved.shadingPattern,
              scriptPos: scriptPos === 1 ? 1 : scriptPos === 2 ? -1 : undefined,
              scriptScale,
              caps: resolved.caps || undefined,
              smallCaps: resolved.smallCaps || undefined,
              characterScale: resolved.characterScale !== 100 ? resolved.characterScale : undefined,
              emphasisType: resolved.emphasisType || undefined,
              eastAsiaLanguage: resolved.eastAsiaLanguage,
              shadow: resolved.shadow || undefined,
              outLine: resolved.outLine || undefined,
              emboss: resolved.emboss || undefined,
              imprint: resolved.imprint || undefined,
              revisionType: resolved.revisionType || undefined,
              revisionAuthor: resolved.revisionAuthor || undefined,
              charBorderType: resolved.borderType || undefined,
              charBorderColor: resolved.borderColor || undefined,
              charBorderSize: resolved.borderSize || undefined,
              verticalShift: resolved.position ? -(resolved.position / 15) : undefined,
              tabLeader: tabLeader || undefined,
            }, charWidth, charMinWidth);
            currentX += charWidth;
            pos++;
            if (allowTrailingOverflowTailRun) {
              continue;
            }
            break;
          }
          if (lastBreakPos > startPos) {
            applyDeferredBreak();
            break;
          }
          break;
        }
        // Compression succeeded — fall through to normal glyph processing
      }

      pushGlyph({
        position: pos, char: displayChar,
        x: currentX, width: charWidth,
        measureAscent: metrics.measureAscent,
        measureDescent: metrics.measureDescent,
        renderWidth: charRenderWidth,
        lineHeaderWidth: charLineHeaderWidth,
        lineTailWidth: charLineTailWidth,
        font, color: resolved.color,
        underline: resolved.underline,
        underlineType: resolved.underlineType,
        underlineColor: resolved.underlineColor,
        strike: resolved.strike,
        doubleStrike: resolved.doubleStrike,
        bold: resolved.font.bold,
        italic: resolved.font.italic,
        highlightColor: resolved.highlightColor,
        shadingColor: resolved.shadingColor,
        shadingPattern: resolved.shadingPattern,
        scriptPos: scriptPos === 1 ? 1 : scriptPos === 2 ? -1 : undefined,
        scriptScale,
        caps: resolved.caps || undefined,
        smallCaps: resolved.smallCaps || undefined,
        characterScale: resolved.characterScale !== 100 ? resolved.characterScale : undefined,
        emphasisType: resolved.emphasisType || undefined,
        eastAsiaLanguage: resolved.eastAsiaLanguage,
        shadow: resolved.shadow || undefined,
        outLine: resolved.outLine || undefined,
        emboss: resolved.emboss || undefined,
        imprint: resolved.imprint || undefined,
        revisionType: resolved.revisionType || undefined,
        revisionAuthor: resolved.revisionAuthor || undefined,
        charBorderType: resolved.borderType || undefined,
        charBorderColor: resolved.borderColor || undefined,
        charBorderSize: resolved.borderSize || undefined,
        verticalShift: resolved.position ? -(resolved.position / 15) : undefined,
        tabLeader: tabLeader || undefined,
        tabStopType: tabStopType,
        tabStopX: tabStopX,
        rubyText: resolved.rubyData?.rubyText,
        rubyFontFamily: resolved.rubyData?.rubyFontFamily,
        rubyFontSizePx: resolved.rubyData?.rubyFontSizePx,
        rubyAlignment: resolved.rubyData?.alignment,
      }, charWidth, charMinWidth);
      currentX += charWidth;
      pos++;

      // Break opportunities — WPS kinsoku rules
      if (char === SPACE || char === TAB) {
        lastBreakPos = pos;
        lastBreakGlyphCount = glyphs.length;
        deferredBreakGlyph = null;
      } else if (isCJKChar(code) || isWordSeparator(code)) {
        // Check next char: don't break if next char can't start a line (isTailPunc)
        const nextChar = pos < endPos ? text[pos]! : "";
        const nextIsNoStart = noStartChars.has(nextChar);
        // Check current char: don't break after opening punctuation (isHeadPunc)
        const curIsNoEnd = noEndChars.has(char);

        if (!nextIsNoStart && !curIsNoEnd) {
          lastBreakPos = pos;
          lastBreakGlyphCount = glyphs.length;
          deferredBreakGlyph = null;
        }
      } else if (allowWordWrap && isAsciiLetter(code)) {
        // wordWrap=true: allow Latin alphabetic runs to break mid-word.
        // Keep pure digit runs intact so document numbers stay on one line like WPS.
        lastBreakPos = pos;
        lastBreakGlyphCount = glyphs.length;
        deferredBreakGlyph = null;
      }
    }

    // Force at least one character
    if (glyphs.length === 0 && !isParaEnd && pos < endPos) {
      const char = text[pos]!;
      const resolved = this.resolver.resolveChpx(pos);
      let font = resolved.font;
      const scriptPos = resolved.scriptPos;
      let scriptScale: number | undefined;
      if (scriptPos === 1 || scriptPos === 2) {
        scriptScale = this.resolveScriptScale(font, scriptPos);
        font = { ...font, sizePx: font.sizePx * scriptScale };
      }
      const w = this.measurer.measureChar(char, font);
      const metrics = this.resolveFontMetrics(font, { charCode: char.charCodeAt(0) });
      pushGlyph({
        position: pos, char,
        x: 0, width: w,
        measureAscent: metrics.measureAscent,
        measureDescent: metrics.measureDescent,
        font, color: resolved.color,
        highlightColor: resolved.highlightColor,
        shadingColor: resolved.shadingColor,
        shadingPattern: resolved.shadingPattern,
        scriptPos: scriptPos === 1 ? 1 : scriptPos === 2 ? -1 : undefined,
        scriptScale,
      }, w, w);
      maxAscent = metrics.ascent;
      maxDescent = metrics.descent;
      maxMeasureAscent = metrics.measureAscent;
      maxMeasureDescent = metrics.measureDescent;
      pos++;
    }

    // Default line height for empty lines — use paragraph mark formatting
    if (maxAscent === 0 && maxDescent === 0) {
      const paraMarkPos = Math.max(startPos, pos - 1);
      const emptyMetrics = this.resolveEmptyLineMetrics(paraMarkPos);
      maxAscent = emptyMetrics.ascent;
      maxDescent = emptyMetrics.descent;
      maxMeasureAscent = emptyMetrics.measureAscent;
      maxMeasureDescent = emptyMetrics.measureDescent;
    }

    // Collect ruby annotations from glyphs
    for (let gi = 0; gi < glyphs.length; gi++) {
      const g = glyphs[gi]!;
      if (g.rubyText) {
        // Find the span of base text covered by this ruby annotation
        // The rubyData is on the first char of the base span
        const rubyData = this.resolver.resolveChpx(g.position).rubyData;
        let baseWidth = g.width;
        const rubyBaseLen = rubyData?.baseTextLen ?? 1;
        for (let j = gi + 1; j < gi + rubyBaseLen && j < glyphs.length; j++) {
          baseWidth += glyphs[j]!.width;
        }
        if (!rubyAnnotations) rubyAnnotations = [];
        rubyAnnotations.push({
          text: g.rubyText,
          x: g.x,
          baseWidth,
          fontFamily: g.rubyFontFamily ?? g.font.family,
          fontSizePx: g.rubyFontSizePx ?? g.font.sizePx * 0.5,
          color: g.color,
          alignment: g.rubyAlignment ?? 1,
          raisePx: rubyData?.raisePx,
        });
      }
    }

    // Post-adjust center/right/decimal tab stops
    // WPS: center tab → text after tab is centered at stop position
    //       right tab  → text after tab ends at stop position
    //       decimal tab → align decimal point at stop position
    this.adjustNonLeftTabs(glyphs);

    // Bidi reordering: compute embedding levels and visually reorder glyph positions.
    // WPS __calcBidiLevelForPara (app-ready-common line 80943) + orderByBidiLevel (line 95751).
    if (glyphs.length > 0) {
      this.applyBidiReorder(glyphs, isRTL);
    }
    this.syncPunctuationDisplayOffsets(glyphs, papx, lineMdInfo);

    const lineHeight = maxAscent + maxDescent;

    const line: LayoutLine = {
      range: { begin: startPos, end: pos },
      rect: {
        left: effectiveLeft,
        top: lineTop,
        width: effectiveWidth,
        height: lineHeight,
      },
      baseline: maxAscent,
      ascent: maxAscent,
      descent: maxDescent,
      measureAscent: maxMeasureAscent || maxAscent,
      measureDescent: maxMeasureDescent || maxDescent,
      glyphs,
      isParaFirst: isFirstLineInPara,
      isParaLast: isParaEnd,
      alignment: papx.alignMode,
      beforeSpace: 0,
      afterSpace: 0,
      firstLineIndentPx: rawFirstLineIndent,
      combineZones,
      rubyAnnotations,
      isRTL: isRTL || undefined,
      baseHeight: hasInlineImage ? textMaxAscent + textMaxDescent : undefined,
      lineMdInfo,
    };

    return { line, nextPos: pos, isParaEnd, isPageBreak: false };
  }

  /**
   * Adjust positions of glyphs between non-left tab stops.
   * For center tabs (type=1): text is centered at the stop position.
   * For right tabs (type=2): text ends at the stop position.
   * For decimal tabs (type=3): decimal point aligns at the stop position.
   */
  private adjustNonLeftTabs(glyphs: LayoutGlyph[]): void {
    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i]!;
      if (g.char !== TAB || !g.tabStopType || g.tabStopType === 0) continue;

      const stopX = g.tabStopX ?? 0;
      const type = g.tabStopType;

      // Find the range of glyphs after this tab (until next tab or end)
      const segStart = i + 1;
      let segEnd = glyphs.length;
      for (let j = segStart; j < glyphs.length; j++) {
        if (glyphs[j]!.char === TAB) {
          segEnd = j;
          break;
        }
      }
      if (segStart >= segEnd) continue;

      // Compute width of text in this segment
      const firstGlyph = glyphs[segStart]!;
      const lastGlyph = glyphs[segEnd - 1]!;
      const segWidth = (lastGlyph.x + lastGlyph.width) - firstGlyph.x;

      let shift = 0;
      if (type === 1) {
        // Center: text centered at stop position
        shift = stopX - firstGlyph.x - segWidth / 2;
      } else if (type === 2) {
        // Right: text ends at stop position
        shift = stopX - firstGlyph.x - segWidth;
      } else if (type === 3) {
        // Decimal: find decimal point, align it at stop position
        let decimalX = firstGlyph.x + segWidth; // default: align end (like right)
        for (let j = segStart; j < segEnd; j++) {
          if (glyphs[j]!.char === "." || glyphs[j]!.char === ",") {
            decimalX = glyphs[j]!.x;
            break;
          }
        }
        shift = stopX - decimalX;
      }

      if (Math.abs(shift) < 0.01) continue;

      // Adjust tab glyph width and shift segment glyphs
      g.width += shift;
      if (g.width < 0) g.width = 0;
      for (let j = segStart; j < segEnd; j++) {
        glyphs[j]!.x += shift;
      }
    }
  }

  /**
   * Apply Unicode Bidirectional Algorithm to reorder glyph visual positions.
   *
   * WPS uses its own bidi implementation (__calcBidiLevelForPara, line 80943)
   * that computes per-glyph bidi levels, then orderByBidiLevel (line 95751)
   * applies the L2 rule: reverse runs at each level from max down to 1.
   *
   * We use bidi-js which implements the full UBA (UAX #9).
   *
   * For RTL base direction, after bidi reordering the glyphs' X positions
   * are mirrored: the first visual glyph starts at the right margin.
   */
  private applyBidiReorder(glyphs: LayoutGlyph[], isRTL: boolean): void {
    // Build the string from glyphs for bidi analysis
    const chars = glyphs.map(g => g.char).join("");
    if (chars.length === 0) return;

    const baseDir = isRTL ? "rtl" as const : "ltr" as const;
    const embeddingResult = bidi.getEmbeddingLevels(chars, baseDir);
    const levels = embeddingResult.levels;

    // Check if any reordering is needed (any level > 0 for LTR, or mixed levels for RTL)
    let maxLevel = 0;
    let hasReorder = false;
    for (let i = 0; i < levels.length; i++) {
      const lvl = levels[i]!;
      if (lvl > maxLevel) maxLevel = lvl;
      if (lvl > 0) hasReorder = true;
    }

    // For LTR paragraphs with no RTL chars, nothing to do
    if (!isRTL && !hasReorder) return;

    // Store bidi level on each glyph (used by renderer for direction attribute)
    for (let i = 0; i < glyphs.length; i++) {
      glyphs[i]!.bidiLevel = levels[i]!;
    }

    // Apply mirrored characters (brackets swap: ( ↔ ), [ ↔ ], etc.)
    // WPS (line 80919): getBidiMirror for odd-level (RTL) chars
    const mirrorMap = bidi.getMirroredCharactersMap(chars, levels);
    if (mirrorMap.size > 0) {
      for (const [idx, mirroredChar] of mirrorMap) {
        glyphs[idx]!.char = mirroredChar;
      }
    }

    // Get visual reorder indices from bidi-js
    const reorderedIndices = bidi.getReorderedIndices(chars, embeddingResult);

    // Reorder glyph positions: assign new X positions based on visual order.
    // We keep glyphs in logical order (for text rendering) but reassign X positions
    // so they appear in visual order.
    //
    // reorderedIndices[visualPos] = logicalIndex
    // So reorderedIndices tells us: at visual position `v`, render logical glyph `reorderedIndices[v]`.

    // Collect widths in logical order
    const widths = glyphs.map(g => g.width);

    // Build visual-order X positions:
    // Walk visual positions left-to-right, accumulate X, assign to logical glyphs
    let x = 0;
    for (let v = 0; v < reorderedIndices.length; v++) {
      const logIdx = reorderedIndices[v]!;
      glyphs[logIdx]!.x = x;
      x += widths[logIdx]!;
    }
  }

  /**
   * Get the "no line break before" character set.
   * WPS typoIsLineBreakBefore: if settings.noLineBreakBefore is set, use it;
   * otherwise use default TAIL_PUNC set (chars that should not start a line).
   */
  private getNoStartChars(): Set<string> {
    const custom = this.doc.settings.noLineBreakBefore;
    if (custom) return new Set(custom.split(""));
    return TAIL_PUNC;
  }

  /**
   * Get the "no line break after" character set.
   * WPS typoIsLineBreakAfter: if settings.noLineBreakAfter is set, use it;
   * otherwise use default HEAD_PUNC set (chars that should not end a line).
   */
  private getNoEndChars(): Set<string> {
    const custom = this.doc.settings.noLineBreakAfter;
    if (custom) return new Set(custom.split(""));
    return HEAD_PUNC;
  }

  /**
   * Measure a Two-Lines-In-One combine zone starting at `pos`.
   * WPS updateZone logic (doc_viewupdater line 8438):
   *   1. Collect all consecutive chars with combine=true
   *   2. Measure total text width, split at midpoint
   *   3. Return two sub-lines with width = max(line1, line2)
   */
  private measureCombineZone(pos: number, endPos: number): {
    charCount: number;
    firstLineLen: number;
    totalWidth: number;
    zoneHeight: number;
    firstLine: { chars: string[]; xPositions: number[]; font: ResolvedFont; color: string };
    secondLine?: { chars: string[]; xPositions: number[]; font: ResolvedFont; color: string };
    leftBracket?: string;
    rightBracket?: string;
    bracketFont?: ResolvedFont;
  } | null {
    const text = this.doc.text;
    // Collect all consecutive chars with combine=true
    const chars: string[] = [];
    const widths: number[] = [];
    let zoneEnd = pos;
    let font: ResolvedFont | null = null;
    let color = "#000000";
    let brackets = 0;
    while (zoneEnd < endPos) {
      const ch = text[zoneEnd]!;
      if (ch === "\r" || ch === "\n") break;
      const r = this.resolver.resolveChpx(zoneEnd);
      if (!r.combine) break;
      if (!font) {
        font = r.font;
        color = r.color;
        brackets = r.combineBrackets;
      }
      const w = this.measurer.measureChar(ch, r.font);
      chars.push(ch);
      widths.push(w);
      zoneEnd++;
    }
    if (chars.length === 0 || !font) return null;

    // Total text width
    let totalTextWidth = 0;
    for (const w of widths) totalTextWidth += w;

    // WPS splits at the midpoint: find optimal split position
    const halfWidth = totalTextWidth / 2;
    let accum = 0;
    let splitIdx = chars.length; // default: all on first line (one-line case)
    for (let i = 0; i < chars.length; i++) {
      accum += widths[i]!;
      if (accum >= halfWidth) {
        // WPS: if closer to include this char or not
        const withoutThis = accum - widths[i]!;
        splitIdx = (halfWidth - withoutThis < accum - halfWidth) ? i : i + 1;
        break;
      }
    }

    // If split is at boundary (0 or len), render as one line
    if (splitIdx <= 0 || splitIdx >= chars.length) {
      // One line only
      let x = 0;
      const xPositions: number[] = [];
      for (let i = 0; i < chars.length; i++) {
        xPositions.push(x);
        x += widths[i]!;
      }
      const lineWidth = x;
      // Bracket sizing: for one-line case, WPS halves bracket size
      const bracketInfo = this.resolveCombineBrackets(brackets, font, true);
      const bracketWidth = bracketInfo ? bracketInfo.width : 0;
      const metrics = this.resolveFontMetrics(font, { preferFontCjkLeading: true });
      return {
        charCount: chars.length,
        firstLineLen: chars.length,
        totalWidth: lineWidth + bracketWidth * ((bracketInfo?.left ? 1 : 0) + (bracketInfo?.right ? 1 : 0)),
        zoneHeight: metrics.ascent + metrics.descent,
        firstLine: { chars, xPositions, font, color },
        leftBracket: bracketInfo?.left,
        rightBracket: bracketInfo?.right,
        bracketFont: bracketInfo?.font,
      };
    }

    // Two lines: build sub-line positions
    const firstChars = chars.slice(0, splitIdx);
    const secondChars = chars.slice(splitIdx);
    const firstWidths = widths.slice(0, splitIdx);
    const secondWidths = widths.slice(splitIdx);

    let x1 = 0;
    const xPos1: number[] = [];
    for (let i = 0; i < firstChars.length; i++) {
      xPos1.push(x1);
      x1 += firstWidths[i]!;
    }
    let x2 = 0;
    const xPos2: number[] = [];
    for (let i = 0; i < secondChars.length; i++) {
      xPos2.push(x2);
      x2 += secondWidths[i]!;
    }

    const maxLineWidth = Math.max(x1, x2);
    // Center the narrower sub-line
    if (x1 < maxLineWidth) {
      const offset = (maxLineWidth - x1) / 2;
      for (let i = 0; i < xPos1.length; i++) xPos1[i] = xPos1[i]! + offset;
    }
    if (x2 < maxLineWidth) {
      const offset = (maxLineWidth - x2) / 2;
      for (let i = 0; i < xPos2.length; i++) xPos2[i] = xPos2[i]! + offset;
    }

    const bracketInfo = this.resolveCombineBrackets(brackets, font, false);
    const bracketWidth = bracketInfo ? bracketInfo.width : 0;
    const metrics = this.resolveFontMetrics(font, { preferFontCjkLeading: true });
    const subLineHeight = metrics.ascent + metrics.descent;

    return {
      charCount: chars.length,
      firstLineLen: splitIdx,
      totalWidth: maxLineWidth + bracketWidth * ((bracketInfo?.left ? 1 : 0) + (bracketInfo?.right ? 1 : 0)),
      zoneHeight: subLineHeight * 2,
      firstLine: { chars: firstChars, xPositions: xPos1, font, color },
      secondLine: { chars: secondChars, xPositions: xPos2, font, color },
      leftBracket: bracketInfo?.left,
      rightBracket: bracketInfo?.right,
      bracketFont: bracketInfo?.font,
    };
  }

  /**
   * WPS getBracket (doc_viewupdater line 8827):
   * brackets 1-4 → "()[]<>{}", index = 2*(brackets-1)+(isLeft?0:1)
   * For one-line case: bracket font is halved (WPS _updateBracketsForOneLine).
   */
  private resolveCombineBrackets(brackets: number, font: ResolvedFont, isOneLine: boolean): {
    left?: string; right?: string; width: number; font: ResolvedFont;
  } | null {
    if (brackets < 1 || brackets > 4) return null;
    const BRACKET_CHARS = "()[]<>{}";
    const left = BRACKET_CHARS[2 * (brackets - 1)]!;
    const right = BRACKET_CHARS[2 * (brackets - 1) + 1]!;
    const bracketFont: ResolvedFont = isOneLine
      ? { ...font, sizePx: font.sizePx / 2 }
      : font;
    const w = this.measurer.measureChar(left, bracketFont);
    return { left, right, width: w, font: bracketFont };
  }
}
