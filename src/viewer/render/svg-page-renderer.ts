/**
 * SVG page renderer — matches WPS Web SDK output format.
 *
 * WPS rendering pipeline (from doc_canvas_manager + app-ready-common):
 * - SVG root: class="text-page", version=1.1, overflow=hidden, <defs>, root <g>
 * - Positions: space-separated, toFixed(2), trailing space
 * - Font-size: toFixFontSize (truncate to 2 decimal places)
 * - Text batching: group chars with same font/color into single <text>
 * - Text styling and effects
 */

import type { LayoutFloatingImage, LayoutFloatingShape, LayoutLine, LayoutPage, LayoutTableRowHost, LayoutWatermark } from "../types";
import { isWpsSongFamily, resolveWpsRenderFamily } from "../font/wps-web-font-common";
import { computeRenderGlyphGeometry } from "../line-md";
import { toFixFontSize } from "../types";
import { SVG_NS, XLINK_NS, escapeXml, fixFontFamilyName } from "./svg-utils";
import { batchGlyphs, getRunExtent } from "./svg-text-run";
import {
  getStrikeLineWidth,
  getStrikeY,
  getUnderlineWidth,
  getUnderlineY,
  renderUnderlineToString,
  renderStrikeToString,
  renderHighlightToString,
  renderShadingToString,
  renderEmphasisToString,
  renderEnclosureToString,
} from "./svg-decorations";
import { renderBordersToString } from "./svg-borders";

// ---------------------------------------------------------------------------
// WPS revision author color palette (app-ready-common line 48831)
// ---------------------------------------------------------------------------

/**
 * WPS 30-color revision palette. Authors are mapped to colors by hashing
 * their name (sum of char codes modulo palette length).
 * Default when no author: #fc0d1b (red).
 */
const REVISION_COLORS = [
  "#0484DA", "#33A02C", "#FF7F00", "#6A3D9A", "#3D959A",
  "#AE8B00", "#9A3D84", "#5B68D0", "#7BAE00", "#f15989",
  "#155884", "#1C8015", "#9E5812", "#4E217F", "#21687F",
  "#876800", "#7F2164", "#151B84", "#708700", "#A7191A",
  "#1F78B4", "#0BBE00", "#CA6400", "#6003C3", "#009788",
  "#C38D00", "#BD006C", "#1800CC", "#A0B200", "#D20002",
];
const NOTE_SEPARATOR_BLOCK_HEIGHT_PX = 243 / 15;
const NOTE_SEPARATOR_MAX_LENGTH_PX = 2880 / 15;
const NOTE_SEPARATOR_STROKE_WIDTH_PX = 1;
const SYMBOL_FONT_FAMILIES = new Set([
  "Wingdings",
  "Wingdings 2",
  "Wingdings 3",
  "Webdings",
  "Symbol",
  "SymbolMT",
]);
const SQUARE_BULLET_CHAR = "\uF06E";
const SQUARE_BULLET_ID = "squareBullet";
const SQUARE_BULLET_DEF = `<svg id="${SQUARE_BULLET_ID}" viewBox="0 0 1036 1011" xmlns="${SVG_NS}" xmlns:xlink="${XLINK_NS}"><g><path d="M0 0v1011h1036v-1011h-1036z"></path></g></svg>`;
const SQUARE_BULLET_X_OFFSET_FACTOR = 0.0845;
const SQUARE_BULLET_SIZE_FACTOR = 0.4942;
const SQUARE_BULLET_BASELINE_OFFSET_FACTOR = 0.5412;
const INLINE_OBJECT_PLACEHOLDER_FILL = "#f5f5f5";
const INLINE_OBJECT_PLACEHOLDER_STROKE = "#808080";
const INLINE_OBJECT_PLACEHOLDER_TEXT = "#4d4d4d";
const FANGSONG_FAMILY_MARKERS = ["仿宋", "FangSong", "Fangsong", "汉仪仿宋KW"];

function isWhitespaceChar(char: string): boolean {
  return char === " " || char === "\u00a0" || char === "\u3000";
}

function buildVisibleTextPayload(
  run: import("./svg-text-run").TextRun,
): { chars: string[]; xPositions: number[]; yPositions: number[]; preserveSpace: boolean } | null {
  const hasWhitespace = run.chars.some(isWhitespaceChar);
  if (!hasWhitespace || !hasLargeAbsolutePositionJump(run)) {
    return run.chars.length > 0
      ? {
          chars: run.chars,
          xPositions: run.xPositions,
          yPositions: run.yPositions,
          preserveSpace: hasWhitespace,
        }
      : null;
  }

  const chars: string[] = [];
  const xPositions: number[] = [];
  const yPositions: number[] = [];
  for (let index = 0; index < run.chars.length; index += 1) {
    const char = run.chars[index]!;
    if (isWhitespaceChar(char)) {
      continue;
    }
    chars.push(char);
    xPositions.push(run.xPositions[index]!);
    yPositions.push(run.yPositions[index]!);
  }
  return chars.length > 0 ? { chars, xPositions, yPositions, preserveSpace: false } : null;
}

function hasLargeAbsolutePositionJump(run: import("./svg-text-run").TextRun): boolean {
  const threshold = Math.max(24, run.fontSizePx * 2);
  for (let index = 1; index < run.xPositions.length; index += 1) {
    const previousRight = run.xPositions[index - 1]! + run.widths[index - 1]!;
    if (run.xPositions[index]! - previousRight > threshold) {
      return true;
    }
  }
  return false;
}

function shouldSkipInvisibleSpaceRun(run: import("./svg-text-run").TextRun): boolean {
  if (run.chars.length === 0) return true;
  if (!run.chars.every((char) => char === " ")) return false;
  return !run.underline &&
    !run.strike &&
    !run.doubleStrike &&
    !run.highlightColor &&
    !run.shadingColor &&
    !run.shadingPattern &&
    run.charBorderType === 0 &&
    run.revisionType === null;
}

function isAllWhitespace(run: import("./svg-text-run").TextRun): boolean {
  return run.chars.length > 0 && run.chars.every(isWhitespaceChar);
}

function isVisibleRunChar(char: string): boolean {
  return !isWhitespaceChar(char) && char !== "\r" && char !== "\t" && char !== "\x01";
}

function getVisibleLineText(line: LayoutLine): string {
  return line.glyphs
    .map((glyph) => glyph.char)
    .filter((char) => char !== "\x01" && char !== "\x07")
    .join("")
    .replace(/\r$/, "");
}

function getRevisionColor(author: string | null): string {
  if (!author) return "#fc0d1b";
  let hash = 0;
  for (let i = 0; i < author.length; i++) hash += author.charCodeAt(i);
  return REVISION_COLORS[hash % REVISION_COLORS.length]!;
}

function getPageTrailingUnderlineRight(page: LayoutPage): number {
  const candidateRights = page.lines
    .filter((line) => {
      const visibleGlyphCount = line.glyphs.filter((glyph) =>
        glyph.char !== "\r" && glyph.char !== "\t" && !isWhitespaceChar(glyph.char)
      ).length;
      if (visibleGlyphCount === 0) {
        return false;
      }
      return visibleGlyphCount / Math.max(1, line.glyphs.length) >= 0.3;
    })
    .map((line) => line.rect.right)
    .filter((right) => Number.isFinite(right));
  return candidateRights.length > 0
    ? Math.max(page.contentRect.left + page.contentRect.width, ...candidateRights)
    : page.contentRect.left + page.contentRect.width;
}

function getRenderFontFamilyName(font: { family: string; bold?: boolean }): string {
  const fontFamily = font.family;
  if (isWpsSongFamily(fontFamily)) {
    return fixFontFamilyName(resolveWpsRenderFamily(fontFamily) ?? fontFamily);
  }
  if (SYMBOL_FONT_FAMILIES.has(fontFamily)) {
    return fixFontFamilyName(fontFamily);
  }
  return fixFontFamilyName(resolveWpsRenderFamily(fontFamily) ?? fontFamily);
}

function buildFontSynthesisStyle(fontWeight: string, fontStyle: string): string | undefined {
  const synthesis: string[] = [];
  if (fontWeight !== "normal") synthesis.push("weight");
  if (fontStyle !== "normal") synthesis.push("style");
  if (synthesis.length === 0) return undefined;
  return `font-synthesis: ${synthesis.join(" ")};`;
}

function formatScaledXPositions(
  xPositions: number[],
  horzScale: number,
  offset: number = 0,
): string {
  return xPositions.map((x) => ((x + offset) / horzScale).toFixed(2) + " ").join("");
}

function isWpsFangsongFamily(family: string | undefined): boolean {
  if (!family) {
    return false;
  }
  return FANGSONG_FAMILY_MARKERS.some((marker) => family.includes(marker));
}

function isSongParagraphOriginCompatibleGlyph(glyph: LayoutLine["glyphs"][number]): boolean {
  return isWpsSongFamily(glyph.font.family)
    || (/^[0-9.]$/.test(glyph.char) && /calibri/i.test(glyph.font.family ?? ""))
    || (/^[〔〕]$/.test(glyph.char) && isWpsFangsongFamily(glyph.font.family));
}

function isTemplateEnumeratedHeadingSampleLine(line: LayoutLine): boolean {
  if (
    line.isTableLine
    || !!line.cellTransform
    || !line.isParaFirst
    || !line.isParaLast
    || line.alignment !== 3
    || (line.firstLineIndentPx ?? 0) < 30
  ) {
    return false;
  }
  const visibleText = line.glyphs.map((glyph) => glyph.char).join("").replace(/\r$/, "");
  return /^[一二三四五六七八九十]+、(?:标题|正文|[\u4e00-\u9fff]{2,12}（一级标题）)$/.test(visibleText)
    || /^（[一二三四五六七八九十]）[\u4e00-\u9fff]{2,12}（二级标题）$/.test(visibleText);
}

function isPunctuatedIndentedFangsongBodyLeadLine(line: LayoutLine): boolean {
  if (
    line.isTableLine
    || !!line.cellTransform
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

function isSongFirstLineIndentRenderedFromParagraphOrigin(line: LayoutLine): boolean {
  if (line.isTableLine || !!line.cellTransform || (line.firstLineIndentPx ?? 0) <= 0) {
    return false;
  }
  const visibleGlyphs = line.glyphs.filter((glyph) => (
    glyph.char !== "\r"
    && glyph.char !== "\n"
    && glyph.char !== "\t"
    && glyph.char !== "\x01"
    && glyph.char !== "\x07"
    && glyph.char !== "\u200c"
    && glyph.char !== "\u200d"
  ));
  if (visibleGlyphs.length === 0 || (visibleGlyphs[0]?.x ?? 0) > 0.25) {
    return false;
  }
  if (!visibleGlyphs.every(isSongParagraphOriginCompatibleGlyph)) {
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

  // WPS only exposes this 480tw indent as a render-time shift for list-like
  // or form-fill lines; ordinary body text keeps the indent folded into the
  // line rect. Treating the shift as the default over-indents dense prose.
  if (
    line.alignment === 3
    && (line.firstLineIndentPx ?? 0) <= 48
    && line.rect.height > 23.9
    && line.rect.height < 24.5
    && !hasPlaceholderSpacing
    && !hasBlankPlaceholderSpacing
    && !hasFormatSpacer
    && !hasNumberedLead
  ) {
    return false;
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
  return hasPlaceholderSpacing
    || hasFormatSpacer
    || hasTrailingBlank
    || hasLeadingWarningSymbolLead
    || hasNumberedLead
    || hasChapterLead
    || (line.firstLineIndentPx ?? 0) > 96;
}

function resolveParagraphIndentRenderShift(
  line: LayoutLine,
  pageContentLeft?: number,
): number {
  const firstLineIndentPx = line.firstLineIndentPx ?? 0;
  const contentLeft = pageContentLeft ?? line.rect.left;
  const lineStartsAtPageContentOrigin = line.rect.left <= contentLeft + 0.5;
  const lineStartsAtParagraphIndent = Math.abs(
    line.rect.left - (contentLeft + Math.max(0, firstLineIndentPx)),
  ) <= 1;
  const shouldApplySongParagraphOriginIndent =
    isSongFirstLineIndentRenderedFromParagraphOrigin(line)
    && !lineStartsAtParagraphIndent;
  const shouldApplyPositiveIndent = line.isParaFirst
    && Math.max(0, firstLineIndentPx) > 0
    && !isTemplateEnumeratedHeadingSampleLine(line)
    && !isPunctuatedIndentedFangsongBodyLeadLine(line)
    && (
      lineStartsAtPageContentOrigin
      || shouldApplySongParagraphOriginIndent
    );
  const indentShift = shouldApplyPositiveIndent
    ? Math.max(0, firstLineIndentPx)
    : Math.min(0, firstLineIndentPx);
  if (
    Math.abs(indentShift) < 1e-6
    || line.isTableLine
    || !!line.cellTransform
  ) {
    return 0;
  }
  return indentShift;
}

function shouldUseUnshiftedUnderlineRunsForSongParagraphOrigin(
  line: LayoutLine,
  indentShift: number,
  pageContentLeft?: number,
): boolean {
  return indentShift > 0
    && line.rect.left > (pageContentLeft ?? line.rect.left) + 0.5
    && isSongFirstLineIndentRenderedFromParagraphOrigin(line);
}

function shouldCommitFullSongClosingPunctuationAdvance(
  line: LayoutLine,
  glyph: LayoutLine["glyphs"][number],
): boolean {
  return !line.isTableLine
    && !line.cellTransform
    && isWpsSongFamily(glyph.font.family)
    && (glyph.char === "）" || glyph.char === "》")
    && glyph.renderWidth !== undefined
    && glyph.renderWidth > (glyph.width ?? 0) + 0.5;
}

function computeWpsRenderGlyphGeometry(line: LayoutLine): ReturnType<typeof computeRenderGlyphGeometry> {
  const renderGlyphs = computeRenderGlyphGeometry(line);
  let committedAdvanceShift = 0;
  return renderGlyphs.map((renderGlyph, index) => {
    const glyph = line.glyphs[index]!;
    const shiftedGlyph = Math.abs(committedAdvanceShift) < 1e-6
      ? renderGlyph
      : { ...renderGlyph, x: renderGlyph.x + committedAdvanceShift };
    if (shouldCommitFullSongClosingPunctuationAdvance(line, glyph)) {
      committedAdvanceShift += (glyph.renderWidth ?? glyph.width ?? 0) - (glyph.width ?? 0);
    }
    return shiftedGlyph;
  });
}

function clampTailWhitespaceUnderlineRun(
  run: import("./svg-text-run").TextRun,
  trailingUnderlineRight: number | undefined,
): import("./svg-text-run").TextRun {
  if (
    !run.underline
    || !isAllWhitespace(run)
    || typeof trailingUnderlineRight !== "number"
  ) {
    return run;
  }
  const { x1, x2 } = getRunExtent(run);
  if (x2 <= trailingUnderlineRight + 0.01 || trailingUnderlineRight <= x1 + 0.01) {
    return run;
  }

  const chars: string[] = [];
  const xPositions: number[] = [];
  const yPositions: number[] = [];
  const widths: number[] = [];
  for (let index = 0; index < run.chars.length; index += 1) {
    const x = run.xPositions[index]!;
    if (x >= trailingUnderlineRight - 0.01) {
      break;
    }
    const width = Math.min(run.widths[index]!, trailingUnderlineRight - x);
    if (width <= 0.01) {
      break;
    }
    chars.push(run.chars[index]!);
    xPositions.push(x);
    yPositions.push(run.yPositions[index]!);
    widths.push(width);
    if (x + width >= trailingUnderlineRight - 0.01) {
      break;
    }
  }

  return chars.length > 0
    ? { ...run, chars, xPositions, yPositions, widths }
    : run;
}

function formatTransformNumber(value: number): string {
  const normalized = Math.abs(value) < 1e-9 ? 0 : value;
  return normalized.toFixed(6).replace(/\.?0+$/, "");
}

function buildFlipRotateMatrixTransform(
  x: number,
  y: number,
  width: number,
  height: number,
  rotationDeg = 0,
  flipH = false,
  flipV = false,
): string | undefined {
  if (rotationDeg === 0 && !flipH && !flipV) {
    return undefined;
  }

  const radians = rotationDeg * Math.PI / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const sx = flipH ? -1 : 1;
  const sy = flipV ? -1 : 1;
  const cx = x + width / 2;
  const cy = y + height / 2;

  const a = cos * sx;
  const b = sin * sx;
  const c = -sin * sy;
  const d = cos * sy;
  const e = cx - a * cx - c * cy;
  const f = cy - b * cx - d * cy;

  return `matrix(${formatTransformNumber(a)} ${formatTransformNumber(b)} ${formatTransformNumber(c)} ${formatTransformNumber(d)} ${formatTransformNumber(e)} ${formatTransformNumber(f)})`;
}

function clampUnit(value: number | undefined, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, value!));
}

function appendCombinedEffectFilterDef(
  parts: string[],
  filterId: string,
  effect: {
    shadowDx?: number;
    shadowDy?: number;
    shadowBlurPx?: number;
    shadowColor?: string;
    shadowAlpha?: number;
    glowBlurPx?: number;
    glowColor?: string;
    glowAlpha?: number;
    softEdgeBlurPx?: number;
  },
): boolean {
  const hasShadow = !!(
    effect.shadowColor &&
    (
      (effect.shadowDx && Math.abs(effect.shadowDx) > 1e-6) ||
      (effect.shadowDy && Math.abs(effect.shadowDy) > 1e-6) ||
      (effect.shadowBlurPx && effect.shadowBlurPx > 1e-6)
    )
  );
  const hasGlow = !!(effect.glowColor && effect.glowBlurPx && effect.glowBlurPx > 1e-6);
  const hasSoftEdge = !!(effect.softEdgeBlurPx && effect.softEdgeBlurPx > 1e-6);
  if (!hasShadow && !hasGlow && !hasSoftEdge) return false;

  const filterParts: string[] = [
    `<defs><filter id="${filterId}" x="-60%" y="-60%" width="220%" height="220%">`,
  ];

  if (hasShadow) {
    filterParts.push(
      `<feGaussianBlur in="SourceAlpha" stdDeviation="${(effect.shadowBlurPx ?? 0).toFixed(2)}" result="shadowBlur"/>`,
      `<feOffset in="shadowBlur" dx="${(effect.shadowDx ?? 0).toFixed(2)}" dy="${(effect.shadowDy ?? 0).toFixed(2)}" result="shadowOffset"/>`,
      `<feFlood flood-color="${effect.shadowColor}" flood-opacity="${clampUnit(effect.shadowAlpha, 0.5).toFixed(2)}" result="shadowColorFill"/>`,
      `<feComposite in="shadowColorFill" in2="shadowOffset" operator="in" result="shadow"/>`,
    );
  }

  if (hasGlow) {
    filterParts.push(
      `<feGaussianBlur in="SourceAlpha" stdDeviation="${(effect.glowBlurPx ?? 0).toFixed(2)}" result="glowBlur"/>`,
      `<feFlood flood-color="${effect.glowColor}" flood-opacity="${clampUnit(effect.glowAlpha, 0.4).toFixed(2)}" result="glowColorFill"/>`,
      `<feComposite in="glowColorFill" in2="glowBlur" operator="in" result="glow"/>`,
    );
  }

  const baseGraphicRef = hasSoftEdge ? "softGraphic" : "SourceGraphic";
  if (hasSoftEdge) {
    filterParts.push(
      `<feGaussianBlur in="SourceAlpha" stdDeviation="${(effect.softEdgeBlurPx ?? 0).toFixed(2)}" result="softAlpha"/>`,
      `<feComposite in="SourceGraphic" in2="softAlpha" operator="in" result="softGraphic"/>`,
    );
  }

  const mergeNodes: string[] = [];
  if (hasShadow) mergeNodes.push(`<feMergeNode in="shadow"/>`);
  if (hasGlow) mergeNodes.push(`<feMergeNode in="glow"/>`);
  mergeNodes.push(`<feMergeNode in="${baseGraphicRef}"/>`);
  filterParts.push(`<feMerge>${mergeNodes.join("")}</feMerge>`, `</filter></defs>`);
  parts.push(filterParts.join(""));
  return true;
}

function appendReflectionDefs(
  parts: string[],
  baseId: string,
  x: number,
  y: number,
  width: number,
  height: number,
  reflection: NonNullable<LayoutFloatingImage["reflection"]>,
): { maskId: string; filterId?: string; transform: string } {
  const scaleY = Math.max(0.1, Math.abs(reflection.scaleY ?? 1));
  const distancePx = Math.max(0, reflection.distancePx ?? 0);
  const blurPx = Math.max(0, reflection.blurPx ?? 0);
  const startAlpha = clampUnit(reflection.startAlpha, 0.5);
  const endAlpha = clampUnit(reflection.endAlpha, 0);
  const endPos = Math.max(0.05, Math.min(1, reflection.endPos ?? 0.5));
  const reflectionTop = y + height + distancePx;
  const reflectionHeight = height * scaleY;
  const gradientId = `${baseId}-gradient`;
  const maskId = `${baseId}-mask`;
  const filterId = blurPx > 1e-6 ? `${baseId}-blur` : undefined;

  const defsParts: string[] = [
    `<defs>`,
    `<linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="${x.toFixed(2)}" y1="${reflectionTop.toFixed(2)}" x2="${x.toFixed(2)}" y2="${(reflectionTop + reflectionHeight).toFixed(2)}">`,
    `<stop offset="0%" stop-color="#ffffff" stop-opacity="${startAlpha.toFixed(2)}"/>`,
    `<stop offset="${(endPos * 100).toFixed(0)}%" stop-color="#ffffff" stop-opacity="${endAlpha.toFixed(2)}"/>`,
    `<stop offset="100%" stop-color="#ffffff" stop-opacity="0.00"/>`,
    `</linearGradient>`,
    `<mask id="${maskId}" maskUnits="userSpaceOnUse">`,
    `<rect x="${x.toFixed(2)}" y="${reflectionTop.toFixed(2)}" width="${width.toFixed(2)}" height="${reflectionHeight.toFixed(2)}" fill="url(#${gradientId})"/>`,
    `</mask>`,
  ];
  if (filterId) {
    defsParts.push(
      `<filter id="${filterId}" x="-30%" y="-10%" width="160%" height="160%">`,
      `<feGaussianBlur stdDeviation="${blurPx.toFixed(2)}"/>`,
      `</filter>`,
    );
  }
  defsParts.push(`</defs>`);
  parts.push(defsParts.join(""));

  const translateY = ((1 + scaleY) * (y + height)) + distancePx;
  return {
    maskId,
    filterId,
    transform: `matrix(1 0 0 -${formatTransformNumber(scaleY)} 0 ${formatTransformNumber(translateY)})`,
  };
}

type FloatingLayerEntry =
  | { kind: "image"; zOrder: number; index: number; item: LayoutFloatingImage }
  | { kind: "shape"; zOrder: number; index: number; item: LayoutFloatingShape };

function renderFloatingLayerToString(
  parts: string[],
  page: LayoutPage,
  behindText: boolean,
): void {
  const entries: FloatingLayerEntry[] = [];
  for (const [index, img] of (page.floatingImages ?? []).entries()) {
    if (img.behindText === behindText) {
      entries.push({ kind: "image", zOrder: img.zOrder, index, item: img });
    }
  }
  for (const [index, shape] of (page.floatingShapes ?? []).entries()) {
    if (shape.behindText === behindText) {
      entries.push({ kind: "shape", zOrder: shape.zOrder, index, item: shape });
    }
  }
  entries.sort((left, right) => {
    if (left.zOrder !== right.zOrder) return left.zOrder - right.zOrder;
    if (left.kind !== right.kind) return left.kind === "image" ? -1 : 1;
    return left.index - right.index;
  });

  for (const entry of entries) {
    if (entry.kind === "image") {
      renderFloatingImageToString(parts, entry.item, entry.index);
    } else {
      renderFloatingShapeToString(parts, entry.item, entry.index);
    }
  }
}

function renderInlineObjectPlaceholderToString(
  parts: string[],
  x: number,
  y: number,
  width: number,
  height: number,
  label?: string,
): void {
  const roundedWidth = Math.max(1, Math.round(width));
  const roundedHeight = Math.max(1, Math.round(height));
  const escapedLabel = escapeXml((label ?? "").trim() || "Object");
  const placeholderFontSize = Math.max(8, Math.min(12, roundedHeight / 3));

  parts.push(`<g>`);
  parts.push(
    `<rect x="${x}" y="${y}" width="${roundedWidth}" height="${roundedHeight}" fill="${INLINE_OBJECT_PLACEHOLDER_FILL}" stroke="${INLINE_OBJECT_PLACEHOLDER_STROKE}" stroke-width="1" stroke-dasharray="4 2"/>`,
  );
  parts.push(
    `<line x1="${x}" y1="${y}" x2="${x + roundedWidth}" y2="${y + roundedHeight}" stroke="${INLINE_OBJECT_PLACEHOLDER_STROKE}" stroke-width="1"/>`,
  );
  parts.push(
    `<line x1="${x + roundedWidth}" y1="${y}" x2="${x}" y2="${y + roundedHeight}" stroke="${INLINE_OBJECT_PLACEHOLDER_STROKE}" stroke-width="1"/>`,
  );

  if (roundedWidth >= 24 && roundedHeight >= 16) {
    parts.push(
      `<text font-family="sans-serif" font-size="${toFixFontSize(placeholderFontSize)}" fill="${INLINE_OBJECT_PLACEHOLDER_TEXT}" text-anchor="middle" x="${(x + roundedWidth / 2).toFixed(2)} " y="${(y + roundedHeight / 2 + placeholderFontSize / 3).toFixed(2)} ">${escapedLabel}</text>`,
    );
  }

  parts.push(`</g>`);
}

function renderFormCheckboxToString(
  parts: string[],
  x: number,
  y: number,
  width: number,
  height: number,
  stroke: string,
  checked: boolean,
): void {
  const roundedWidth = Math.max(1, Math.round(width));
  const roundedHeight = Math.max(1, Math.round(height));
  const strokeWidth = Math.max(0.5, Math.min(roundedWidth, roundedHeight) / 28);
  const insetX = roundedWidth / 14;
  const insetY = roundedHeight / 14;
  const left = x + insetX;
  const top = y + insetY;
  const right = x + roundedWidth - insetX;
  const bottom = y + roundedHeight - insetY;

  parts.push(`<g>`);
  parts.push(
    `<rect x="${left.toFixed(2)}" y="${top.toFixed(2)}" width="${Math.max(1, right - left).toFixed(2)}" height="${Math.max(1, bottom - top).toFixed(2)}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth.toFixed(2)}"/>`,
  );
  if (checked) {
    parts.push(
      `<line x1="${left.toFixed(2)}" y1="${top.toFixed(2)}" x2="${right.toFixed(2)}" y2="${bottom.toFixed(2)}" stroke="${stroke}" stroke-width="${strokeWidth.toFixed(2)}"/>`,
    );
    parts.push(
      `<line x1="${right.toFixed(2)}" y1="${top.toFixed(2)}" x2="${left.toFixed(2)}" y2="${bottom.toFixed(2)}" stroke="${stroke}" stroke-width="${strokeWidth.toFixed(2)}"/>`,
    );
  }
  parts.push(`</g>`);
}

function renderMarginBandLines(
  parts: string[],
  lines: LayoutLine[],
): void {
  // WPS does not clip header/footer text to the page margin band — the text is
  // drawn at its absolute Y, and is allowed to extend into the body area when
  // the layout naturally places it there (e.g. a large title in the header
  // overlaps the top margin). Earlier versions clipped to contentRect.top and
  // applied opacity 0.6, which visually cut off oversized headers like the
  // 委托书 title in consulate-002. Reverse-engineered doc_viewupdater chunks
  // contain neither `clip` nor `opacity` for header/footer drawing.
  for (const line of lines) {
    renderLineToString(parts, line);
  }
}

// ---------------------------------------------------------------------------
// DOM-based renderer (browser)
// ---------------------------------------------------------------------------

/**
 * Render a single page as an SVG element (browser DOM).
 */
export function renderPage(page: LayoutPage): SVGSVGElement {
  // Use the full-featured string renderer, then parse into DOM via DOMParser.
  // DOMParser with "image/svg+xml" correctly preserves SVG namespace for all elements.
  const svgStr = renderPageToString(page);
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgStr, "image/svg+xml");
  return document.adoptNode(doc.documentElement) as unknown as SVGSVGElement;
}

// ---------------------------------------------------------------------------
// String-based renderer (server-side / export)
// ---------------------------------------------------------------------------

/**
 * Render a page to an SVG string. Matches WPS SVG output format.
 */
export function renderPageToString(page: LayoutPage): string {
  const ceilW = Math.ceil(page.pageWidth);
  const ceilH = Math.ceil(page.pageHeight);
  const trailingUnderlineRight = getPageTrailingUnderlineRight(page);

  const parts: string[] = [];
  parts.push(`<svg version="1.1" xmlns="${SVG_NS}" xmlns:xlink="${XLINK_NS}" class="text-page" width="${ceilW}" height="${ceilH}" overflow="hidden" viewBox="0 0 ${ceilW} ${ceilH}">`);
  parts.push(`<defs>`);
  parts.push(SQUARE_BULLET_DEF);
  if (page.watermark) {
    parts.push(buildWatermarkPattern(page.watermark, ceilW, ceilH));
  }
  parts.push(`</defs>`);
  parts.push(`<g>`);
  parts.push(`<rect width="${ceilW}" height="${ceilH}" fill="${page.backgroundColor ?? "white"}"/>`);

  // Watermark fill (behind all text, WPS renders in watermarkCtx layer)
  if (page.watermark) {
    parts.push(`<rect width="${ceilW}" height="${ceilH}" fill="url(#wmk-0)"/>`);
  }

  // Page borders (rendered above background, below content)
  if (page.pageBorderSvg) {
    for (const borderLine of page.pageBorderSvg) {
      parts.push(borderLine);
    }
  }

  // Behind-text floating images and shapes
  renderFloatingLayerToString(parts, page, true);

  // WPS layer order: cell-shd (0) → para-shd (1) → chp-shd (2) → highlight (3)
  //   → para-border (10) → main-content (13) → embed (15)
  //   → revision-lines (18) → table-border (24) → columnline (25) → line-numbering (26)

  const hasStructuredTableDecorations = page.tableHosts?.some((host) =>
    (host.shadings && host.shadings.length > 0)
    || (host.borders && host.borders.length > 0)
    || host.cells.some((cell) =>
      (cell.shadings && cell.shadings.length > 0)
      || (cell.borders && cell.borders.length > 0),
    ),
  ) ?? false;

  // Table cell shading (WPS cell-shd layer, behind text)
  if (page.tableShading && !hasStructuredTableDecorations) {
    for (const shd of page.tableShading) {
      parts.push(shd);
    }
  }

  // Text content: para shading/borders + char shading + highlights + text + decorations
  // (these are rendered inline per-line in renderLineToString)
  if (page.headerLines && page.headerLines.length > 0) {
    renderMarginBandLines(parts, page.headerLines);
  }
  renderLinesWithTableHosts(
    parts,
    page.lines,
    page.tableHosts,
    trailingUnderlineRight,
    page.contentRect.left,
  );
  if (page.footerLines && page.footerLines.length > 0) {
    renderMarginBandLines(parts, page.footerLines);
  }

  // Footnotes at page bottom with separator line
  if (page.footnoteLines && page.footnoteLines.length > 0) {
    if (page.hasFootnoteSeparator) {
      const sepY = page.footnoteLines[0]!.rect.top - NOTE_SEPARATOR_BLOCK_HEIGHT_PX / 2;
      const sepX1 = page.contentRect.left;
      const sepX2 = sepX1 + Math.min(page.contentRect.width, NOTE_SEPARATOR_MAX_LENGTH_PX);
      parts.push(`<line x1="${sepX1.toFixed(2)}" y1="${sepY.toFixed(2)}" x2="${sepX2.toFixed(2)}" y2="${sepY.toFixed(2)}" stroke="#000000" stroke-width="${NOTE_SEPARATOR_STROKE_WIDTH_PX.toFixed(2)}"/>`);
    }
    for (const line of page.footnoteLines) {
      renderLineToString(parts, line, trailingUnderlineRight, page.contentRect.left);
    }
  }

  // Endnotes at page bottom (similar to footnotes)
  if (page.endnoteLines && page.endnoteLines.length > 0) {
    if (page.hasEndnoteSeparator) {
      const sepY = page.endnoteLines[0]!.rect.top - NOTE_SEPARATOR_BLOCK_HEIGHT_PX / 2;
      const sepX1 = page.contentRect.left;
      const sepX2 = sepX1 + Math.min(page.contentRect.width, NOTE_SEPARATOR_MAX_LENGTH_PX);
      parts.push(`<line x1="${sepX1.toFixed(2)}" y1="${sepY.toFixed(2)}" x2="${sepX2.toFixed(2)}" y2="${sepY.toFixed(2)}" stroke="#000000" stroke-width="${NOTE_SEPARATOR_STROKE_WIDTH_PX.toFixed(2)}"/>`);
    }
    for (const line of page.endnoteLines) {
      renderLineToString(parts, line, trailingUnderlineRight, page.contentRect.left);
    }
  }

  // Table border lines (WPS table-border layer, ABOVE text — index 24)
  if (page.tableBorders && !hasStructuredTableDecorations) {
    for (const border of page.tableBorders) {
      parts.push(border);
    }
  }

  // Column separators (WPS columnline layer — index 25, above table borders)
  if (page.columnSeparators) {
    for (const sepLine of page.columnSeparators) {
      parts.push(sepLine);
    }
  }

  // Line numbers in left margin (WPS line-numbering layer — index 26, topmost)
  if (page.lineNumbers && page.lineNumbers.length > 0) {
    for (const ln of page.lineNumbers) {
      parts.push(
        `<text font-family="sans-serif" font-size="14" fill="#000000" ` +
        `x="${ln.x.toFixed(2)} " y="${ln.y.toFixed(2)} ">${ln.number}</text>`
      );
    }
  }

  // In-front-of-text floating images and shapes
  renderFloatingLayerToString(parts, page, false);

  parts.push("</g></svg>");
  return parts.join("");
}

// ---------------------------------------------------------------------------
// Line rendering
// ---------------------------------------------------------------------------

/**
 * Render lines, wrapping consecutive transposed cell lines in SVG transform groups.
 * WPS transform2Local (app-ready-common line 47856):
 *   tbRl: translate(cellX+cellW, cellY) rotate(90)
 *   btLr: translate(cellX, cellY+cellH) rotate(-90)
 */
function renderLinesWithTableHosts(
  parts: string[],
  lines: LayoutLine[],
  tableHosts: LayoutTableRowHost[] | undefined,
  trailingUnderlineRight?: number,
  pageContentLeft?: number,
  clipIdPrefix = "",
): void {
  if (!tableHosts || tableHosts.length === 0) {
    renderLinesWithTransforms(parts, lines, trailingUnderlineRight, pageContentLeft);
    return;
  }

  const hostsById = new Map<string, LayoutTableRowHost>();
  for (const host of tableHosts) {
    hostsById.set(host.id, host);
  }

  const renderedHostIds = new Set<string>();
  for (const line of lines) {
    const hostId = line.tableHostId;
    if (hostId && hostsById.has(hostId)) {
      if (!renderedHostIds.has(hostId)) {
        renderTableHostToString(parts, hostsById.get(hostId)!, clipIdPrefix);
        renderedHostIds.add(hostId);
      }
      continue;
    }
    renderLineToString(parts, line, trailingUnderlineRight, pageContentLeft);
  }

  for (const host of tableHosts) {
    if (!renderedHostIds.has(host.id)) {
      renderTableHostToString(parts, host, clipIdPrefix);
    }
  }
}

function sanitizeSvgIdPart(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]+/g, "-");
}

function localizeSvgFragment(fragment: string, offsetLeft: number, offsetTop: number): string {
  return fragment.replace(
    /\b(x|x1|x2|cx|y|y1|y2|cy)="([0-9.\-]+)"/g,
    (_match, attr: string, rawValue: string) => {
      const numeric = Number(rawValue);
      if (!Number.isFinite(numeric)) {
        return `${attr}="${rawValue}"`;
      }
      const shifted = attr.startsWith("x") || attr === "cx"
        ? numeric - offsetLeft
        : numeric - offsetTop;
      return `${attr}="${shifted.toFixed(2)}"`;
    },
  );
}

function localizeTableCellLine(
  line: LayoutLine,
  offsetLeft: number,
  offsetTop: number,
): LayoutLine {
  const shouldShiftLeft = line.rect.left >= offsetLeft - 0.5;
  const shouldShiftTop = line.rect.top >= offsetTop - 0.5;
  const localizedLeft = shouldShiftLeft ? line.rect.left - offsetLeft : line.rect.left;
  const localizedTop = shouldShiftTop ? line.rect.top - offsetTop : line.rect.top;
  return {
    ...line,
    rect: {
      ...line.rect,
      left: localizedLeft,
      top: localizedTop,
    },
    cellTransform: line.cellTransform
      ? {
          ...line.cellTransform,
          cellX: line.cellTransform.cellX >= offsetLeft - 0.5
            ? line.cellTransform.cellX - offsetLeft
            : line.cellTransform.cellX,
          cellY: line.cellTransform.cellY >= offsetTop - 0.5
            ? line.cellTransform.cellY - offsetTop
            : line.cellTransform.cellY,
        }
      : undefined,
    autoNum: line.autoNum
      ? {
          ...line.autoNum,
          xPositions: line.autoNum.xPositions.map((x) => x >= offsetLeft - 0.5 ? x - offsetLeft : x),
        }
      : undefined,
  };
}

function renderNestedTableLayoutsToString(
  parts: string[],
  nestedTableRenders: import("../types").LayoutNestedTableRender[] | undefined,
  clipIdPrefix: string,
): void {
  if (!nestedTableRenders || nestedTableRenders.length === 0) {
    return;
  }

  for (let renderIndex = 0; renderIndex < nestedTableRenders.length; renderIndex += 1) {
    const nestedTableRender = nestedTableRenders[renderIndex]!;
    const hasStructuredTableDecorations = nestedTableRender.tableHosts?.some((host) =>
      (host.shadings && host.shadings.length > 0)
      || (host.borders && host.borders.length > 0)
      || host.cells.some((cell) =>
        (cell.shadings && cell.shadings.length > 0)
        || (cell.borders && cell.borders.length > 0),
      ),
    ) ?? false;
    if (!hasStructuredTableDecorations) {
      for (const shading of nestedTableRender.shadings) {
        parts.push(shading);
      }
    }
    renderLinesWithTableHosts(
      parts,
      nestedTableRender.lines,
      nestedTableRender.tableHosts,
      undefined,
      undefined,
      `${clipIdPrefix}nested-${renderIndex}-`,
    );
    if (!hasStructuredTableDecorations) {
      for (const border of nestedTableRender.borders) {
        parts.push(border);
      }
    }
  }
}

function renderTableHostToString(parts: string[], host: LayoutTableRowHost, clipIdPrefix = ""): void {
  parts.push(
    `<g data-ow-table-host="row" data-ow-table-row="${host.rowIndex}" transform="translate(${host.rect.left.toFixed(2)}, ${host.rect.top.toFixed(2)})">`,
  );
  if (host.shadings) {
    for (const shading of host.shadings) {
      parts.push(localizeSvgFragment(shading, host.rect.left, host.rect.top));
    }
  }
  for (const cell of host.cells) {
    const localLeft = cell.rect.left - host.rect.left;
    const localTop = cell.rect.top - host.rect.top;
    parts.push(
      `<g data-ow-table-cell="${cell.cellIndex}" transform="translate(${localLeft.toFixed(2)}, ${localTop.toFixed(2)})">`,
    );
    const clipRect = cell.clipRect ?? cell.rect;
    const clipId = `table-cell-clip-${clipIdPrefix}${sanitizeSvgIdPart(host.id)}-${cell.cellIndex}`;
    parts.push(
      `<defs><clipPath id="${clipId}" clipPathUnits="userSpaceOnUse">` +
      `<rect x="${(clipRect.left - cell.rect.left).toFixed(2)}" y="${(clipRect.top - cell.rect.top).toFixed(2)}" width="${clipRect.width.toFixed(2)}" height="${clipRect.height.toFixed(2)}"/>` +
      `</clipPath></defs>`,
    );
    if (cell.shadings) {
      for (const shading of cell.shadings) {
        parts.push(localizeSvgFragment(shading, cell.rect.left, cell.rect.top));
      }
    }
    parts.push(`<g clip-path="url(#${clipId})">`);
    renderNestedTableLayoutsToString(
      parts,
      cell.nestedTableRenders,
      `${clipIdPrefix}${sanitizeSvgIdPart(host.id)}-${cell.cellIndex}-`,
    );
    const localizedLines = cell.lines.map((line) =>
      localizeTableCellLine(line, cell.rect.left, cell.rect.top),
    );
    renderLinesWithTransforms(parts, localizedLines);
    parts.push(`</g>`);
    if (cell.borders) {
      for (const border of cell.borders) {
        parts.push(localizeSvgFragment(border, cell.rect.left, cell.rect.top));
      }
    }
    parts.push(`</g>`);
  }
  if (host.borders) {
    for (const border of host.borders) {
      parts.push(localizeSvgFragment(border, host.rect.left, host.rect.top));
    }
  }
  parts.push(`</g>`);
}

function renderLinesWithTransforms(
  parts: string[],
  lines: LayoutLine[],
  trailingUnderlineRight?: number,
  pageContentLeft?: number,
): void {
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.cellTransform) {
      renderLineToString(parts, line, trailingUnderlineRight, pageContentLeft);
      i++;
      continue;
    }

    // Collect consecutive lines with the same cellTransform origin
    const ct = line.cellTransform;
    const groupLines: LayoutLine[] = [line];
    let j = i + 1;
    while (j < lines.length) {
      const next = lines[j]!;
      if (next.cellTransform &&
          next.cellTransform.cellX === ct.cellX &&
          next.cellTransform.cellY === ct.cellY &&
          next.cellTransform.type === ct.type &&
          next.cellTransform.mode === ct.mode) {
        groupLines.push(next);
        j++;
      } else {
        break;
      }
    }

    if (ct.mode === "transpose") {
      const verticalGlyphEntries = collectTransposeVerticalGlyphEntries(groupLines);
      if (verticalGlyphEntries) {
        renderTransposeVerticalGlyphColumn(parts, ct, verticalGlyphEntries);
        i = j;
        continue;
      }

      const stackTop = Math.min(...groupLines.map((groupLine) => groupLine.rect.top));
      const stackBottom = Math.max(...groupLines.map((groupLine) => groupLine.rect.top + groupLine.rect.height));
      const stackHeight = Math.max(0, stackBottom - stackTop);
      const centeredLeftOffset = groupLines.length > 1
        ? Math.max(0, (ct.cellH - stackHeight) / 2)
        : 0;

      for (const groupLine of groupLines) {
        const localTop = groupLines.length === 1 && (groupLine.beforeSpace ?? 0) <= 0
          ? groupLine.rect.left
          : groupLine.rect.top;
        const inlineLeft = groupLines.length === 1
          ? Math.max(0, (ct.cellW - groupLine.rect.height) / 2)
          : resolveTransposeColumnInlineLeft(groupLine, ct.cellW, centeredLeftOffset);
        renderLineToString(parts, {
          ...groupLine,
          rect: {
            ...groupLine.rect,
            left: ct.cellX + inlineLeft,
            top: ct.cellY + localTop,
          },
          cellTransform: undefined,
        }, trailingUnderlineRight, pageContentLeft);
      }

      i = j;
      continue;
    }

    // Emit SVG <g> with rotation transform
    if (ct.type === "tbRl") {
      // translate(cellX+cellW, cellY) rotate(90)
      parts.push(`<g transform="translate(${(ct.cellX + ct.cellW).toFixed(2)}, ${ct.cellY.toFixed(2)}) rotate(90)">`);
    } else {
      // btLr: translate(cellX, cellY+cellH) rotate(-90)
      parts.push(`<g transform="translate(${ct.cellX.toFixed(2)}, ${(ct.cellY + ct.cellH).toFixed(2)}) rotate(-90)">`);
    }

    for (const gl of groupLines) {
      renderLineToString(parts, gl, trailingUnderlineRight, pageContentLeft);
    }
    parts.push("</g>");

    i = j;
  }
}

function getLeadingVisibleGlyphX(line: LayoutLine): number {
  const glyph = line.glyphs.find((candidate) =>
    !candidate.isInlineObject
    && candidate.char !== "\r"
    && candidate.char !== "\x07"
    && candidate.char.trim().length > 0,
  );
  return glyph?.x ?? 0;
}

function isVisibleTransposeGlyph(glyph: LayoutLine["glyphs"][number]): boolean {
  return !glyph.isInlineObject
    && glyph.char !== "\r"
    && glyph.char !== "\x07"
    && glyph.char.trim().length > 0;
}

function countVisibleTransposeGlyphs(line: LayoutLine): number {
  return line.glyphs.filter(isVisibleTransposeGlyph).length;
}

function isSingleVisibleTransposeColumnLine(line: LayoutLine): boolean {
  return countVisibleTransposeGlyphs(line) === 1;
}

function resolveTransposeColumnInlineLeft(
  line: LayoutLine,
  cellWidth: number,
  centeredLeftOffset: number,
): number {
  if (!isSingleVisibleTransposeColumnLine(line)) {
    return centeredLeftOffset + line.rect.left;
  }

  const centeredColumnLeft = Math.max(0, (cellWidth - line.rect.width) / 2 - getLeadingVisibleGlyphX(line));
  return Math.max(line.rect.left, centeredColumnLeft);
}

type TransposeVerticalGlyphEntry = {
  glyph: LayoutLine["glyphs"][number];
  sourceLine: LayoutLine;
};

function collectTransposeVerticalGlyphEntries(
  groupLines: LayoutLine[],
): TransposeVerticalGlyphEntry[] | null {
  const forceVerticalGlyphColumn = groupLines[0]?.cellTransform?.forceVerticalGlyphColumn === true;
  if (!forceVerticalGlyphColumn && !groupLines.some((line) => countVisibleTransposeGlyphs(line) > 1)) {
    return null;
  }

  let styleSignature: string | null = null;
  const entries: TransposeVerticalGlyphEntry[] = [];
  for (const line of groupLines) {
    if (line.autoNum || line.combineZones || line.rubyAnnotations || line.clipHeight) {
      return null;
    }
    for (const glyph of line.glyphs) {
      if (!isVisibleTransposeGlyph(glyph)) {
        continue;
      }
      if (
        glyph.underline
        || glyph.strike
        || glyph.doubleStrike
        || glyph.highlightColor
        || glyph.shadingColor
        || glyph.shadingPattern
        || glyph.emphasisType
        || glyph.charBorderType
        || glyph.revisionType
        || glyph.scriptPos
        || glyph.verticalShift
        || glyph.characterScale !== undefined
      ) {
        return null;
      }
      const signature = [
        glyph.font.family,
        glyph.font.sizePx,
        glyph.font.bold ? "1" : "0",
        glyph.font.italic ? "1" : "0",
        glyph.color,
      ].join("|");
      if (styleSignature && signature !== styleSignature) {
        return null;
      }
      styleSignature = signature;
      entries.push({
        glyph,
        sourceLine: line,
      });
    }
  }

  return entries.length > 1 ? entries : null;
}

function renderTransposeVerticalGlyphColumn(
  parts: string[],
  cellTransform: NonNullable<LayoutLine["cellTransform"]>,
  entries: TransposeVerticalGlyphEntry[],
): void {
  const transposeTopOffsetPx = cellTransform.transposeTopOffsetPx ?? 0;
  if (cellTransform.type === "btLr") {
    for (const entry of entries) {
      const attrs: string[] = [];
      attrs.push(`font-family="${escapeXml(getRenderFontFamilyName({
        family: entry.glyph.font.family,
        bold: entry.glyph.font.bold,
      }))}"`);
      attrs.push(`font-size="${toFixFontSize(entry.glyph.font.sizePx)}"`);
      if (entry.glyph.font.italic) attrs.push(`font-style="italic"`);
      if (entry.glyph.font.bold) attrs.push(`font-weight="bold"`);
      const fontSynthesis = buildFontSynthesisStyle(
        entry.glyph.font.bold ? "bold" : "normal",
        entry.glyph.font.italic ? "italic" : "normal",
      );
      if (fontSynthesis) attrs.push(`style="${fontSynthesis}"`);
      attrs.push(`fill="${entry.glyph.color}"`);
      attrs.push(`x="${(cellTransform.cellX + entry.sourceLine.rect.top + 1.25).toFixed(2)} "`);
      attrs.push(
        `y="${(
          cellTransform.cellY
          + entry.glyph.x
          + entry.sourceLine.baseline
          - entry.sourceLine.rect.top
          + transposeTopOffsetPx
          - 1
        ).toFixed(2)} "`,
      );
      parts.push(`<text ${attrs.join(" ")}>${escapeXml(entry.glyph.char)}</text>`);
    }
    return;
  }

  const commonAdvanceBoxWidth = cellTransform.transposeAdvanceBoxWidthPx
    ?? Math.max(...entries.map((entry) => entry.sourceLine.rect.height));
  const centeredInlineX = Math.max(0, (cellTransform.cellW - commonAdvanceBoxWidth) / 2);
  const totalGlyphHeight = entries.reduce((sum, entry) => sum + entry.glyph.font.sizePx, 0);
  let currentGlyphTop = Math.max(0, (cellTransform.cellH - totalGlyphHeight) / 2) + transposeTopOffsetPx;

  for (const entry of entries) {
    const attrs: string[] = [];
    attrs.push(`font-family="${escapeXml(getRenderFontFamilyName({
      family: entry.glyph.font.family,
      bold: entry.glyph.font.bold,
    }))}"`);
    attrs.push(`font-size="${toFixFontSize(entry.glyph.font.sizePx)}"`);
    if (entry.glyph.font.italic) attrs.push(`font-style="italic"`);
    if (entry.glyph.font.bold) attrs.push(`font-weight="bold"`);
    const fontSynthesis = buildFontSynthesisStyle(
      entry.glyph.font.bold ? "bold" : "normal",
      entry.glyph.font.italic ? "italic" : "normal",
    );
    if (fontSynthesis) attrs.push(`style="${fontSynthesis}"`);
    attrs.push(`fill="${entry.glyph.color}"`);
    attrs.push(`x="${(cellTransform.cellX + centeredInlineX).toFixed(2)} "`);
    attrs.push(`y="${(cellTransform.cellY + currentGlyphTop + entry.glyph.font.sizePx).toFixed(2)} "`);
    parts.push(`<text ${attrs.join(" ")}>${escapeXml(entry.glyph.char)}</text>`);
    currentGlyphTop += entry.glyph.font.sizePx;
  }
}

function renderLineToString(
  parts: string[],
  line: LayoutLine,
  trailingUnderlineRight?: number,
  pageContentLeft?: number,
): void {
  // WPS isNeedClip (doc_canvas_manager line 3859): clip line content when exact
  // line spacing is smaller than natural text height. Uses SVG nested viewport.
  const needClip = line.clipHeight !== undefined && line.clipHeight > 0;
  if (needClip) {
    // Use a nested <svg> with overflow=hidden as clip container.
    // Extend width to include possible left-hanging content (numbering, borders).
    const clipX = line.rect.left - line.rect.width;
    const clipW = line.rect.width * 3;
    parts.push(`<svg x="${clipX.toFixed(2)}" y="${line.rect.top.toFixed(2)}" width="${clipW.toFixed(2)}" height="${line.clipHeight!.toFixed(2)}" overflow="hidden">`);
    // Shift coordinate origin so children render at correct positions
    parts.push(`<g transform="translate(${(-clipX).toFixed(2)}, ${(-line.rect.top).toFixed(2)})">`);
  }

  // Revision margin bar: WPS _renderRevisionLine (doc_canvas_manager line 7444)
  // Draw a colored vertical bar in the left margin for lines containing tracked changes
  if (line.glyphs.some(g => g.revisionType)) {
    const barX = line.rect.left - 8;  // 8px left of content
    const y1 = line.rect.top;
    const y2 = line.rect.top + line.rect.height;
    // Use the first revision glyph's author color, or default red
    const revGlyph = line.glyphs.find(g => g.revisionType);
    const barColor = revGlyph?.revisionAuthor
      ? getRevisionColor(revGlyph.revisionAuthor)
      : "#000000";
    parts.push(`<line x1="${barX.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${barX.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${barColor}" stroke-width="1.33"/>`);
  }

  // Paragraph borders and shading (rendered behind text)
  renderBordersToString(parts, line);

  // Auto-numbering (bullets/numbered lists) — rendered before text
  if (line.autoNum) {
    renderAutoNumToString(parts, line);
  }

  if (line.glyphs.length === 0) {
    if (needClip) {
      parts.push(`</g></svg>`);
    }
    return;
  }
  const baseRenderGlyphs = computeWpsRenderGlyphGeometry(line);
  const indentShift = resolveParagraphIndentRenderShift(line, pageContentLeft);
  const renderGlyphs = Math.abs(indentShift) < 1e-6
    ? baseRenderGlyphs
    : baseRenderGlyphs.map((glyph) => ({
        ...glyph,
        x: glyph.x + indentShift,
      }));

  // Render inline objects (images) first
  for (let idx = 0; idx < line.glyphs.length; idx++) {
    const glyph = line.glyphs[idx]!;
    const renderGlyph = renderGlyphs[idx]!;
    if (glyph.isFormCheckbox && glyph.formCheckboxHeight) {
      const checkboxX = Math.round(renderGlyph.x);
      const checkboxY = Math.round(line.rect.top + line.baseline - (glyph.measureAscent ?? glyph.formCheckboxHeight * 0.85));
      renderFormCheckboxToString(
        parts,
        checkboxX,
        checkboxY,
        renderGlyph.width,
        glyph.formCheckboxHeight,
        glyph.color,
        !!glyph.formCheckboxChecked,
      );
      continue;
    }
    if (glyph.isInlineObject && glyph.objectWidth && glyph.objectHeight) {
      // WPS processEmbedDrawing: bottom alignment → image top = baseline - height
      // WPS he.render / addImageNode: Math.round() for image positions
      const imgX = Math.round(renderGlyph.x);
      const imgY = Math.round(line.rect.top + line.baseline - (glyph.measureAscent ?? glyph.objectHeight));
      if (glyph.imageDataUrl) {
        parts.push(`<image x="${imgX}" y="${imgY}" width="${Math.round(glyph.objectWidth)}" height="${Math.round(glyph.objectHeight)}" href="${escapeXml(glyph.imageDataUrl)}" preserveAspectRatio="none"/>`);
      } else {
        renderInlineObjectPlaceholderToString(parts, imgX, imgY, glyph.objectWidth, glyph.objectHeight, glyph.inlineObjectLabel);
      }
    }
  }

  // Render tab leaders (dots/dashes filling tab space)
  for (let idx = 0; idx < line.glyphs.length; idx++) {
    const glyph = line.glyphs[idx]!;
    if (glyph.char === "\t" && glyph.tabLeader && glyph.tabLeader > 0) {
      renderTabLeaderToString(parts, line, glyph, renderGlyphs[idx]!);
    }
  }

  const runs = batchGlyphs(line, renderGlyphs);
  const underlineRuns = shouldUseUnshiftedUnderlineRunsForSongParagraphOrigin(
    line,
    indentShift,
    pageContentLeft,
  )
    ? batchGlyphs(line, baseRenderGlyphs)
    : runs;

  for (let runIndex = 0; runIndex < runs.length; runIndex += 1) {
    const run = runs[runIndex]!;
    if (shouldSkipInvisibleSpaceRun(run)) continue;

    const underlineRun = underlineRuns[runIndex] ?? run;
    const isTailWhitespaceRun = isAllWhitespace(run)
      && !runs.slice(runIndex + 1).some((next) => next.chars.some(isVisibleRunChar));
    const effectiveRun = isTailWhitespaceRun
      ? clampTailWhitespaceUnderlineRun(run, trailingUnderlineRight)
      : run;
    const effectiveUnderlineRun = isTailWhitespaceRun
      ? clampTailWhitespaceUnderlineRun(underlineRun, trailingUnderlineRight)
      : underlineRun;

    // Character shading background (rPr w:shd, rendered before highlight)
    if (effectiveRun.shadingColor || effectiveRun.shadingPattern) {
      renderShadingToString(parts, effectiveRun);
    }
    // Highlight background (rendered before text, on top of shading)
    if (effectiveRun.highlightColor) {
      renderHighlightToString(parts, effectiveRun);
    }

    // WPS author-based revision colors (app-ready-common line 48874)
    // Uses a 30-color palette indexed by author name hash
    const revColor = (effectiveRun.revisionType === "delete" || effectiveRun.revisionType === "insert")
      ? getRevisionColor(effectiveRun.revisionAuthor)
      : null;
    const effectiveFill = revColor ?? effectiveRun.fill;

    const attrs: string[] = [];
    attrs.push(`font-family="${escapeXml(getRenderFontFamilyName({
      family: effectiveRun.fontFamily,
      bold: effectiveRun.fontWeight !== "normal",
    }))}"`);
    attrs.push(`font-size="${toFixFontSize(effectiveRun.fontSizePx)}"`);
    if (effectiveRun.fontStyle !== "normal") attrs.push(`font-style="${effectiveRun.fontStyle}"`);
    if (effectiveRun.fontWeight !== "normal") attrs.push(`font-weight="${effectiveRun.fontWeight}"`);
    const fontSynthesis = buildFontSynthesisStyle(effectiveRun.fontWeight, effectiveRun.fontStyle);
    if (fontSynthesis) attrs.push(`style="${fontSynthesis}"`);
    attrs.push(`fill="${effectiveFill}"`);

    const visibleText = buildVisibleTextPayload(effectiveRun);

    // WPS characterScale: wrap <text> in <g transform="scale(d,1)"> (commitTextBuff line 74703)
    const horzScale = effectiveRun.characterScale !== undefined ? effectiveRun.characterScale / 100 : 1;
    const needScale = horzScale !== 1;
    // WPS emits unscaled X coordinates inside the scaled text group.
    if (visibleText) {
      const xStr = formatScaledXPositions(visibleText.xPositions, horzScale);
      const yStr = visibleText.yPositions.map(y => y.toFixed(2) + " ").join("");
      attrs.push(`x="${xStr}"`);
      attrs.push(`y="${yStr}"`);
      if (visibleText.preserveSpace) attrs.push(`xml:space="preserve"`);
    }
    const textContent = visibleText ? escapeXml(visibleText.chars.join("")) : "";

    if (!isTailWhitespaceRun && visibleText) {
      if (needScale) parts.push(`<g transform="scale(${horzScale},1)">`);

      // WPS SVG text emission keeps the main text node plain even when classic
      // run-effect flags such as shadow/outline/emboss/imprint are present.
      parts.push(`<text ${attrs.join(" ")}>${textContent}</text>`);

      if (needScale) parts.push(`</g>`);
    }

    // Underline
    if (effectiveUnderlineRun.underline) {
      renderUnderlineToString(parts, effectiveUnderlineRun);
    }
    // Strikethrough
    if (effectiveRun.strike || effectiveRun.doubleStrike) {
      renderStrikeToString(parts, effectiveRun);
    }
    // Emphasis marks (dots/circles above/below characters)
    if (effectiveRun.emphasisType > 0) {
      renderEmphasisToString(parts, effectiveRun);
    }
    // Character border / enclosure
    if (effectiveRun.charBorderType > 0) {
      renderEnclosureToString(parts, effectiveRun);
    }
    // Revision marks: delete → strikethrough, insert → underline
    if (effectiveRun.revisionType === "delete") {
      renderRevisionDeleteToString(parts, effectiveRun);
    } else if (effectiveRun.revisionType === "insert") {
      renderRevisionInsertToString(parts, effectiveRun);
    }
  }

  // Two-Lines-In-One combine zones
  if (line.combineZones) {
    for (const zone of line.combineZones) {
      renderCombineZoneToString(parts, line, zone);
    }
  }

  // Ruby (phonetic guide) annotations
  if (line.rubyAnnotations) {
    for (const ruby of line.rubyAnnotations) {
      renderRubyAnnotationToString(parts, line, ruby);
    }
  }

  // Close clip container if opened
  if (needClip) {
    parts.push(`</g></svg>`);
  }
}

/**
 * Render auto-numbering (bullets/lists) for a line.
 * WPS renderAutoNum (doc_canvas_manager line 3945).
 *
 * Numbering text is positioned at the hanging indent area before the text.
 */
function renderAutoNumToString(parts: string[], line: LayoutLine): void {
  const num = line.autoNum!;
  if (!num.text) return;

  const vectorBullet = resolveVectorAutoBullet(num, line);
  if (vectorBullet) {
    parts.push(
      `<use x="${vectorBullet.x.toFixed(2)}" y="${vectorBullet.y.toFixed(2)}" xlink:href="#${vectorBullet.id}" width="${vectorBullet.width.toFixed(2)}" height="${vectorBullet.height.toFixed(2)}" style="opacity: 1;fill: ${vectorBullet.fill};"></use>`,
    );
    return;
  }

  // Filter out tab/space from display text
  const chars: string[] = [];
  const xArr: string[] = [];

  const yPx = line.rect.top + line.baseline;
  const yStr = yPx.toFixed(2) + " ";

  for (let i = 0; i < num.text.length; i++) {
    const ch = num.text[i]!;
    if (ch === "\t" || ch === "\r" || ch === "\n") continue;
    chars.push(ch);
    xArr.push((num.xPositions[i] ?? 0).toFixed(2) + " ");
  }

  if (chars.length === 0) return;

  const attrs: string[] = [];
  attrs.push(`font-family="${escapeXml(getRenderFontFamilyName({
    family: num.fontFamily,
    bold: num.fontWeight !== "normal",
  }))}"`);
  attrs.push(`font-size="${toFixFontSize(num.fontSizePx)}"`);
  if (num.fontStyle !== "normal") attrs.push(`font-style="${num.fontStyle}"`);
  if (num.fontWeight !== "normal") attrs.push(`font-weight="${num.fontWeight}"`);
  const fontSynthesis = buildFontSynthesisStyle(num.fontWeight, num.fontStyle);
  if (fontSynthesis) attrs.push(`style="${fontSynthesis}"`);
  attrs.push(`fill="${num.color}"`);

  const xStr = xArr.join("");
  const yFullStr = chars.map(() => yStr).join("");
  attrs.push(`x="${xStr}"`);
  attrs.push(`y="${yFullStr}"`);

  parts.push(`<text ${attrs.join(" ")}>${escapeXml(chars.join(""))}</text>`);
}

function resolveVectorAutoBullet(
  num: NonNullable<LayoutLine["autoNum"]>,
  line: LayoutLine,
): { id: string; x: number; y: number; width: number; height: number; fill: string } | null {
  if (!num.isBullet) {
    return null;
  }
  const markerIndex = [...num.text].findIndex((ch) => ch !== "\t" && ch !== "\r" && ch !== "\n" && !isWhitespaceChar(ch));
  if (markerIndex < 0 || num.text[markerIndex] !== SQUARE_BULLET_CHAR) {
    return null;
  }
  const size = num.fontSizePx * SQUARE_BULLET_SIZE_FACTOR;
  return {
    id: SQUARE_BULLET_ID,
    x: (num.xPositions[markerIndex] ?? 0) + num.fontSizePx * SQUARE_BULLET_X_OFFSET_FACTOR,
    y: line.rect.top + line.baseline - num.fontSizePx * SQUARE_BULLET_BASELINE_OFFSET_FACTOR,
    width: size,
    height: size,
    fill: num.color,
  };
}

/**
 * Render ruby (phonetic guide) annotation above base text.
 * WPS Zone type 9 (EQField), processPhonetic, canvas render line 1843.
 *
 * Ruby text is rendered above the base text line, positioned according to alignment.
 * Font size is typically smaller (hps/2 * 4/3).
 */
function renderRubyAnnotationToString(
  parts: string[], line: LayoutLine, ruby: import("../types").RubyAnnotation,
): void {
  const baseLeft = line.rect.left + ruby.x;
  const baseCenterX = baseLeft + ruby.baseWidth / 2;
  const raisePx = ruby.raisePx ?? (line.ascent + ruby.fontSizePx * 0.2);
  const rubyY = line.rect.top + line.baseline - raisePx;

  // Alignment
  let textAnchor: string;
  let rubyX: number;
  let textLengthAttr = "";
  switch (ruby.alignment) {
    case 0: // left
      textAnchor = "start";
      rubyX = baseLeft;
      break;
    case 2: // right
      textAnchor = "end";
      rubyX = baseLeft + ruby.baseWidth;
      break;
    case 3: // distributed
      textAnchor = "start";
      rubyX = baseLeft;
      textLengthAttr = ` textLength="${ruby.baseWidth.toFixed(2)}" lengthAdjust="spacing"`;
      break;
    case 1: // center (default)
    default:
      textAnchor = "middle";
      rubyX = baseCenterX;
      break;
  }

  parts.push(
    `<text font-family="${escapeXml(getRenderFontFamilyName({ family: ruby.fontFamily }))}" font-size="${toFixFontSize(ruby.fontSizePx)}" ` +
    `fill="${ruby.color}" text-anchor="${textAnchor}"${textLengthAttr} ` +
    `x="${rubyX.toFixed(2)} " y="${rubyY.toFixed(2)} ">${escapeXml(ruby.text)}</text>`
  );
}

/**
 * Render Two-Lines-In-One combine zone.
 * WPS tr.render (doc_canvas_manager line 3734-3768).
 *
 * Draws two sub-lines of text within a single line height, with optional brackets.
 * First line is offset upward by -0.75 × secondLine.height;
 * second line is offset downward by +0.2 × firstLine.height.
 */
function renderCombineZoneToString(
  parts: string[], line: LayoutLine, zone: import("../types").CombineZone,
): void {
  const { firstLine, secondLine } = zone;
  const zoneLeft = line.rect.left + zone.x;
  const baseline = line.rect.top + line.baseline;
  const fontSizePx = firstLine.font.sizePx;

  // Build text attributes helper
  const buildAttrs = (sub: typeof firstLine, xOff: number, y: number) => {
    const xStr = sub.xPositions.map(x => (zoneLeft + (zone.leftBracket && zone.bracketFont ? zone.bracketFont.sizePx * 0.6 : 0) + x + xOff).toFixed(2) + " ").join("");
    const yStr = sub.chars.map(() => y.toFixed(2) + " ").join("");
    const weight = sub.font.bold ? "bold" : "normal";
    const style = sub.font.italic ? "italic" : "normal";
    const fontSynthesis = buildFontSynthesisStyle(weight, style);
    return `font-family="${escapeXml(getRenderFontFamilyName(sub.font))}" font-size="${toFixFontSize(sub.font.sizePx)}"${sub.font.bold ? ' font-weight="bold"' : ""}${sub.font.italic ? ' font-style="italic"' : ""}${fontSynthesis ? ` style="${fontSynthesis}"` : ""} fill="${sub.color}" x="${xStr}" y="${yStr}"`;
  };

  const buildBracketAttrs = (font: typeof zone.bracketFont, x: number, y: number, color: string) => {
    if (!font) return "";
    const weight = font.bold ? "bold" : "normal";
    const style = font.italic ? "italic" : "normal";
    const fontSynthesis = buildFontSynthesisStyle(weight, style);
    return `font-family="${escapeXml(getRenderFontFamilyName(font))}" font-size="${toFixFontSize(font.sizePx)}"${font.bold ? ' font-weight="bold"' : ""}${font.italic ? ' font-style="italic"' : ""}${fontSynthesis ? ` style="${fontSynthesis}"` : ""} fill="${color}" x="${x.toFixed(2)} " y="${y.toFixed(2)} "`;
  };

  const bracketOffset = zone.leftBracket && zone.bracketFont ? zone.bracketFont.sizePx * 0.6 : 0;

  if (secondLine) {
    // Two sub-lines: position with WPS vertical offsets
    // WPS _getFirstLineVertOff = -0.75 * secondLineHeight
    // WPS _getSecondLineVertOff = +0.2 * firstLineHeight
    const subLineHeight = fontSizePx * 1.2; // approximate line height
    const firstY = baseline + (-0.75 * subLineHeight);
    const secondY = baseline + (0.2 * subLineHeight);

    parts.push(`<text ${buildAttrs(firstLine, 0, firstY)}>${escapeXml(firstLine.chars.join(""))}</text>`);
    parts.push(`<text ${buildAttrs(secondLine, 0, secondY)}>${escapeXml(secondLine.chars.join(""))}</text>`);

    // Brackets at full font size, positioned at parent baseline
    if (zone.leftBracket && zone.bracketFont) {
      const bx = zoneLeft;
      parts.push(`<text ${buildBracketAttrs(zone.bracketFont, bx, baseline, firstLine.color)}>${escapeXml(zone.leftBracket)}</text>`);
    }
    if (zone.rightBracket && zone.bracketFont) {
      const bx = zoneLeft + bracketOffset + zone.width - bracketOffset;
      parts.push(`<text ${buildBracketAttrs(zone.bracketFont, bx, baseline, firstLine.color)}>${escapeXml(zone.rightBracket)}</text>`);
    }
  } else {
    // Single line: render at baseline
    parts.push(`<text ${buildAttrs(firstLine, 0, baseline)}>${escapeXml(firstLine.chars.join(""))}</text>`);

    // Brackets at halved font size (WPS _updateBracketsForOneLine)
    if (zone.leftBracket && zone.bracketFont) {
      const bx = zoneLeft;
      parts.push(`<text ${buildBracketAttrs(zone.bracketFont, bx, baseline, firstLine.color)}>${escapeXml(zone.leftBracket)}</text>`);
    }
    if (zone.rightBracket && zone.bracketFont) {
      const bx = zoneLeft + bracketOffset + zone.width - bracketOffset;
      parts.push(`<text ${buildBracketAttrs(zone.bracketFont, bx, baseline, firstLine.color)}>${escapeXml(zone.rightBracket)}</text>`);
    }
  }
}

/**
 * Render tab leader characters (dots/dashes filling tab space).
 * WPS tab leader rendering (doc_canvas_manager line 162-236, module 37e5).
 *
 * Leader types: 0=none, 1=dot, 2=hyphen, 3=underscore, 4/5=middleDot
 */
function renderTabLeaderToString(
  parts: string[],
  line: LayoutLine,
  glyph: import("../types").LayoutGlyph,
  renderGlyph: { x: number; width: number },
): void {
  const leadType = glyph.tabLeader!;

  // Get leader character (module 37e5)
  let leaderChar: string;
  switch (leadType) {
    case 1: leaderChar = "."; break;
    case 2: leaderChar = "-"; break;
    case 3: leaderChar = "_"; break;
    case 4: case 5: leaderChar = "·"; break;
    default: return;
  }

  const tabX = renderGlyph.x;
  const tabWidth = renderGlyph.width;
  const yPx = line.rect.top + line.baseline;
  const fontSize = glyph.font.sizePx;
  const horzScale = glyph.characterScale ? glyph.characterScale / 100 : 1;

  // Measure leader char width — approximate from font size
  // WPS uses the measured leader glyph width, then applies character scale
  // before emitting absolute x positions in screen coordinates.
  const charWidth = leadType === 3
    ? fontSize * 0.5 * horzScale  // underscore is wider
    : fontSize * 0.35 * horzScale;

  if (charWidth < 0.5 || tabWidth < charWidth) return;

  // Fill tab space with leader characters
  const chars: string[] = [];
  const xPositions: string[] = [];
  let x = tabX;
  while (tabWidth - (x - tabX) > charWidth && tabWidth - (x - tabX) > 0.1) {
    chars.push(leaderChar);
    xPositions.push(x.toFixed(2) + " ");
    x += charWidth;
  }

  if (chars.length === 0) return;

  const yStr = chars.map(() => yPx.toFixed(2) + " ").join("");
  const fontFamily = glyph.font.family;
  const color = glyph.color;
  const fontWeight = glyph.font.bold ? "bold" : "normal";
  const fontStyle = glyph.font.italic ? "italic" : "normal";
  const fontSynthesis = buildFontSynthesisStyle(fontWeight, fontStyle);

  parts.push(
    `<text font-family="${escapeXml(getRenderFontFamilyName({
      family: fontFamily,
      bold: fontWeight !== "normal",
    }))}" font-size="${toFixFontSize(fontSize)}"${fontWeight !== "normal" ? ` font-weight="${fontWeight}"` : ""}${fontStyle !== "normal" ? ` font-style="${fontStyle}"` : ""}${fontSynthesis ? ` style="${fontSynthesis}"` : ""} ` +
    `fill="${color}" x="${xPositions.join("")}" y="${yStr}">${escapeXml(chars.join(""))}</text>`
  );
}

/**
 * Render revision delete mark — red strikethrough line.
 * WPS renders deleted text with strikethrough in revision color.
 */
function renderRevisionDeleteToString(parts: string[], run: import("./svg-text-run").TextRun): void {
  const { x1, x2 } = getRunExtent(run);
  const strikeY = getStrikeY(run);
  const w = getStrikeLineWidth(run);
  const color = getRevisionColor(run.revisionAuthor);
  parts.push(
    `<line x1="${x1.toFixed(2)}" y1="${strikeY.toFixed(2)}" ` +
    `x2="${x2.toFixed(2)}" y2="${strikeY.toFixed(2)}" ` +
    `stroke="${color}" stroke-width="${w.toFixed(2)}"/>`
  );
}

/**
 * Render revision insert mark — colored underline.
 * WPS renders inserted text with underline in revision color.
 */
function renderRevisionInsertToString(parts: string[], run: import("./svg-text-run").TextRun): void {
  const { x1, x2 } = getRunExtent(run);
  const underY = getUnderlineY(run);
  const w = getUnderlineWidth(run, false);
  const color = getRevisionColor(run.revisionAuthor);
  parts.push(
    `<line x1="${x1.toFixed(2)}" y1="${underY.toFixed(2)}" ` +
    `x2="${x2.toFixed(2)}" y2="${underY.toFixed(2)}" ` +
    `stroke="${color}" stroke-width="${w.toFixed(2)}"/>`
  );
}

/**
 * WPS FangSong bold offset calculation (_calcFixInfo, doc_canvas_manager line 1524-1537).
 *
 * Returns offset pairs for multi-pass rendering, or null if fontSize too small.
 * Algorithm: t = 0.02 * fontSize
 *   t >= 1:    offsets at (±1, 0) and (0, 1)
 *   t >= 0.56: offsets at (±max(1,t), 0) and (0, t)
 *   else:      offsets at (±1, 0) and (±0.5, 0) — "round" mode
 */
function renderFloatingImageContentToString(parts: string[], img: LayoutFloatingImage): void {
  const hasCrop = img.cropLeft || img.cropTop || img.cropRight || img.cropBottom;
  if (hasCrop) {
    const cL = img.cropLeft ?? 0;
    const cT = img.cropTop ?? 0;
    const cR = img.cropRight ?? 0;
    const cB = img.cropBottom ?? 0;

    // The visible portion of the image after cropping
    // We use a nested <svg> with overflow=hidden and position the <image> offset within it
    const origW = img.width / (1 - cL - cR);
    const origH = img.height / (1 - cT - cB);
    const offsetX = -cL * origW;
    const offsetY = -cT * origH;

    // WPS addImageNode: Math.round() for image positions
    parts.push(
      `<svg x="${Math.round(img.x)}" y="${Math.round(img.y)}" ` +
      `width="${Math.round(img.width)}" height="${Math.round(img.height)}" overflow="hidden">` +
      `<image x="${Math.round(offsetX)}" y="${Math.round(offsetY)}" ` +
      `width="${Math.round(origW)}" height="${Math.round(origH)}" ` +
      `href="${escapeXml(img.imageDataUrl)}" preserveAspectRatio="none"/>` +
      `</svg>`
    );
  } else {
    // WPS addImageNode: Math.round() for image x, y, width, height
    parts.push(
      `<image x="${Math.round(img.x)}" y="${Math.round(img.y)}" ` +
      `width="${Math.round(img.width)}" height="${Math.round(img.height)}" ` +
      `href="${escapeXml(img.imageDataUrl)}" preserveAspectRatio="none"/>`
    );
  }
}

/**
 * Render a floating image as SVG <image>.
 * WPS renderShape → _renderImage (doc_canvas_manager line 7971).
 *
 * Supports image cropping via nested <svg> with viewBox clipping.
 * OOXML srcRect specifies crop percentages from each edge.
 */
function renderFloatingImageToString(parts: string[], img: LayoutFloatingImage, imageIndex: number): void {
  const transform = buildFlipRotateMatrixTransform(
    img.x,
    img.y,
    img.width,
    img.height,
    img.rotationDeg ?? 0,
    !!img.flipH,
    !!img.flipV,
  );
  const hasTransform = !!transform;
  const effectFilterId = `ieff-${imageIndex}-${img.x.toFixed(0)}-${img.y.toFixed(0)}`;
  const hasEffectFilter = appendCombinedEffectFilterDef(parts, effectFilterId, {
    shadowDx: img.shadowDx,
    shadowDy: img.shadowDy,
    shadowBlurPx: img.shadowBlurPx,
    shadowColor: img.shadowColor,
    shadowAlpha: img.shadowAlpha,
    glowBlurPx: img.glowBlurPx,
    glowColor: img.glowColor,
    glowAlpha: img.glowAlpha,
    softEdgeBlurPx: img.softEdgeBlurPx,
  });

  let adjustFilterId = "";
  if (img.imageGain !== undefined || img.imageBlacklevel !== undefined) {
    adjustFilterId = `iadj-${imageIndex}-${img.x.toFixed(0)}-${img.y.toFixed(0)}`;
    const slope = Math.max(0, img.imageGain ?? 1);
    const intercept = Math.min(1, Math.max(0, img.imageBlacklevel ?? 0));
    parts.push(
      `<defs><filter id="${adjustFilterId}">` +
      `<feComponentTransfer color-interpolation-filters="sRGB">` +
      `<feFuncR type="linear" slope="${slope.toFixed(5)}" intercept="${intercept.toFixed(5)}"/>` +
      `<feFuncG type="linear" slope="${slope.toFixed(5)}" intercept="${intercept.toFixed(5)}"/>` +
      `<feFuncB type="linear" slope="${slope.toFixed(5)}" intercept="${intercept.toFixed(5)}"/>` +
      `</feComponentTransfer></filter></defs>`
    );
  }

  if (img.reflection) {
    const reflection = appendReflectionDefs(
      parts,
      `irefl-${imageIndex}-${img.x.toFixed(0)}-${img.y.toFixed(0)}`,
      img.x,
      img.y,
      img.width,
      img.height,
      img.reflection,
    );
    if (hasTransform) parts.push(`<g transform="${transform}">`);
    parts.push(`<g transform="${reflection.transform}" mask="url(#${reflection.maskId})"`);
    if (reflection.filterId) {
      parts.push(` filter="url(#${reflection.filterId})"`);
    }
    parts.push(`>`);
    if (adjustFilterId) parts.push(`<g filter="url(#${adjustFilterId})">`);
    renderFloatingImageContentToString(parts, img);
    if (adjustFilterId) parts.push(`</g>`);
    parts.push(`</g>`);
    if (hasTransform) parts.push(`</g>`);
  }

  if (hasEffectFilter) parts.push(`<g filter="url(#${effectFilterId})">`);
  if (adjustFilterId) parts.push(`<g filter="url(#${adjustFilterId})">`);
  if (transform) parts.push(`<g transform="${transform}">`);
  renderFloatingImageContentToString(parts, img);
  if (hasTransform) parts.push(`</g>`);
  if (adjustFilterId) parts.push(`</g>`);
  if (hasEffectFilter) parts.push(`</g>`);
}

function renderFloatingShapeContentToString(
  parts: string[],
  shape: LayoutFloatingShape,
  shapeIndex: number,
  idSuffix: string,
): void {
  const suffix = idSuffix ? `-${idSuffix}` : "";
  const defsParts: string[] = [];
  const bodyParts: string[] = [];

  const pushDef = (fragment: string): void => {
    defsParts.push(fragment);
  };
  const pushBody = (fragment: string): void => {
    bodyParts.push(fragment);
  };

  let gradientId = "";
  if (shape.gradientFill) {
    gradientId = `grad-${shape.x.toFixed(0)}-${shape.y.toFixed(0)}${suffix}`;
    const stopsStr = shape.gradientFill.stops
      .map(s => `<stop offset="${(s.position * 100).toFixed(0)}%" stop-color="${s.color}"/>`)
      .join("");

    if (shape.gradientFill.pathType) {
      const cx = shape.x + shape.width / 2;
      const cy = shape.y + shape.height / 2;
      const radius = Math.sqrt(shape.width * shape.width + shape.height * shape.height) / 2;
      pushDef(
        `<defs><radialGradient id="${gradientId}" gradientUnits="userSpaceOnUse" ` +
        `cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${radius.toFixed(2)}" ` +
        `fx="${cx.toFixed(2)}" fy="${cy.toFixed(2)}">` +
        stopsStr + `</radialGradient></defs>`
      );
    } else {
      const vector = getWpsLinearGradientVector(shape, shape.gradientFill.angleDeg);
      pushDef(
        `<defs><linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" ` +
        `x1="${vector.x1.toFixed(2)}" y1="${vector.y1.toFixed(2)}" ` +
        `x2="${vector.x2.toFixed(2)}" y2="${vector.y2.toFixed(2)}">` +
        stopsStr + `</linearGradient></defs>`
      );
    }
  }

  let patternId = "";
  if (shape.pictureFillUrl) {
    patternId = `picfill-${shape.x.toFixed(0)}-${shape.y.toFixed(0)}${suffix}`;
    pushDef(
      `<defs><pattern id="${patternId}" patternUnits="objectBoundingBox" width="1" height="1">` +
      `<image href="${shape.pictureFillUrl}" width="${shape.width.toFixed(2)}" height="${shape.height.toFixed(2)}" preserveAspectRatio="none"/>` +
      `</pattern></defs>`
    );
  }

  const fillAttr = patternId ? `url(#${patternId})` : gradientId ? `url(#${gradientId})` : (shape.fillColor ?? "none");
  const dashMap: Record<string, string> = {
    dash: "4,3", dot: "1,3", dashDot: "4,3,1,3", lgDash: "8,3",
    lgDashDot: "8,3,1,3", lgDashDotDot: "8,3,1,3,1,3", sysDash: "3,1",
    sysDot: "1,1", sysDashDot: "3,1,1,1", sysDashDotDot: "3,1,1,1,1,1",
  };
  const dashArr = shape.strokeDashType ? dashMap[shape.strokeDashType] : undefined;
  let strokeAttr = shape.strokeColor ? ` stroke="${shape.strokeColor}" stroke-width="${(shape.strokeWidth ?? 0.67).toFixed(2)}"` : "";
  if (dashArr && shape.strokeColor) strokeAttr += ` stroke-dasharray="${dashArr}"`;

  const buildConnectorMarkerAttr = (): string => {
    let markerAttr = "";
    const strokeWidth = shape.strokeWidth ?? 0.67;
    const strokeColor = shape.strokeColor ?? "#000000";
    if (shape.headEndType && shape.headEndType !== "none") {
      const markerId = `mh-${shapeIndex}${suffix}`;
      pushDef(renderArrowMarkerDef(
        markerId,
        shape.headEndType,
        shape.headEndWidth,
        shape.headEndLength,
        strokeWidth,
        strokeColor,
        true,
      ));
      markerAttr += ` marker-start="url(#${markerId})"`;
    }
    if (shape.tailEndType && shape.tailEndType !== "none") {
      const markerId = `mt-${shapeIndex}${suffix}`;
      pushDef(renderArrowMarkerDef(
        markerId,
        shape.tailEndType,
        shape.tailEndWidth,
        shape.tailEndLength,
        strokeWidth,
        strokeColor,
        false,
      ));
      markerAttr += ` marker-end="url(#${markerId})"`;
    }
    return markerAttr;
  };

  const geo = shape.presetGeometry ?? "rect";
  if (geo.startsWith("text")) {
    // WordArt/text-effect presets do not render a normal enclosing shape path.
  } else if (geo === "ellipse" || geo === "circle") {
    const cx = shape.x + shape.width / 2;
    const cy = shape.y + shape.height / 2;
    const rx = shape.width / 2;
    const ry = shape.height / 2;
    pushBody(`<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "roundRect") {
    const r = Math.min(shape.width, shape.height) * 0.1;
    pushBody(`<rect x="${shape.x.toFixed(2)}" y="${shape.y.toFixed(2)}" width="${shape.width.toFixed(2)}" height="${shape.height.toFixed(2)}" rx="${r.toFixed(2)}" ry="${r.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "triangle" || geo === "isoscelesTriangle") {
    const x1 = shape.x + shape.width / 2;
    const y1 = shape.y;
    const x2 = shape.x;
    const y2 = shape.y + shape.height;
    const x3 = shape.x + shape.width;
    const y3 = shape.y + shape.height;
    pushBody(`<polygon points="${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)} ${x3.toFixed(2)},${y3.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "line" || geo === "straightConnector1") {
    const markerAttr = buildConnectorMarkerAttr();
    pushBody(`<line x1="${shape.x.toFixed(2)}" y1="${shape.y.toFixed(2)}" x2="${(shape.x + shape.width).toFixed(2)}" y2="${(shape.y + shape.height).toFixed(2)}"${strokeAttr || ` stroke="#000000" stroke-width="0.67"`}${markerAttr}/>`);
  } else if (geo === "rightArrow" || geo === "leftArrow") {
    const w = shape.width, h = shape.height;
    const headW = Math.min(w * 0.4, h);
    const bodyH = h * 0.4;
    const bodyY1 = shape.y + (h - bodyH) / 2;
    const bodyY2 = shape.y + (h + bodyH) / 2;
    const isRight = geo === "rightArrow";
    let points: string;
    if (isRight) {
      const arrowX = shape.x + w - headW;
      points = `${shape.x.toFixed(2)},${bodyY1.toFixed(2)} ${arrowX.toFixed(2)},${bodyY1.toFixed(2)} ${arrowX.toFixed(2)},${shape.y.toFixed(2)} ${(shape.x+w).toFixed(2)},${(shape.y+h/2).toFixed(2)} ${arrowX.toFixed(2)},${(shape.y+h).toFixed(2)} ${arrowX.toFixed(2)},${bodyY2.toFixed(2)} ${shape.x.toFixed(2)},${bodyY2.toFixed(2)}`;
    } else {
      const arrowX = shape.x + headW;
      points = `${(shape.x+w).toFixed(2)},${bodyY1.toFixed(2)} ${arrowX.toFixed(2)},${bodyY1.toFixed(2)} ${arrowX.toFixed(2)},${shape.y.toFixed(2)} ${shape.x.toFixed(2)},${(shape.y+h/2).toFixed(2)} ${arrowX.toFixed(2)},${(shape.y+h).toFixed(2)} ${arrowX.toFixed(2)},${bodyY2.toFixed(2)} ${(shape.x+w).toFixed(2)},${bodyY2.toFixed(2)}`;
    }
    pushBody(`<polygon points="${points}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "upArrow" || geo === "downArrow") {
    const w = shape.width, h = shape.height;
    const headH = Math.min(h * 0.4, w);
    const bodyW = w * 0.4;
    const bodyX1 = shape.x + (w - bodyW) / 2;
    const bodyX2 = shape.x + (w + bodyW) / 2;
    const isUp = geo === "upArrow";
    let points: string;
    if (isUp) {
      const arrowY = shape.y + headH;
      points = `${(shape.x+w/2).toFixed(2)},${shape.y.toFixed(2)} ${(shape.x+w).toFixed(2)},${arrowY.toFixed(2)} ${bodyX2.toFixed(2)},${arrowY.toFixed(2)} ${bodyX2.toFixed(2)},${(shape.y+h).toFixed(2)} ${bodyX1.toFixed(2)},${(shape.y+h).toFixed(2)} ${bodyX1.toFixed(2)},${arrowY.toFixed(2)} ${shape.x.toFixed(2)},${arrowY.toFixed(2)}`;
    } else {
      const arrowY = shape.y + h - headH;
      points = `${bodyX1.toFixed(2)},${shape.y.toFixed(2)} ${bodyX2.toFixed(2)},${shape.y.toFixed(2)} ${bodyX2.toFixed(2)},${arrowY.toFixed(2)} ${(shape.x+w).toFixed(2)},${arrowY.toFixed(2)} ${(shape.x+w/2).toFixed(2)},${(shape.y+h).toFixed(2)} ${shape.x.toFixed(2)},${arrowY.toFixed(2)} ${bodyX1.toFixed(2)},${arrowY.toFixed(2)}`;
    }
    pushBody(`<polygon points="${points}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "diamond") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    const pts = `${cx.toFixed(2)},${shape.y.toFixed(2)} ${(shape.x+shape.width).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(shape.y+shape.height).toFixed(2)} ${shape.x.toFixed(2)},${cy.toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "pentagon") {
    const cx = shape.x + shape.width / 2;
    const pts = [
      `${cx.toFixed(2)},${shape.y.toFixed(2)}`,
      `${(shape.x+shape.width).toFixed(2)},${(shape.y+shape.height*0.38).toFixed(2)}`,
      `${(shape.x+shape.width*0.81).toFixed(2)},${(shape.y+shape.height).toFixed(2)}`,
      `${(shape.x+shape.width*0.19).toFixed(2)},${(shape.y+shape.height).toFixed(2)}`,
      `${shape.x.toFixed(2)},${(shape.y+shape.height*0.38).toFixed(2)}`,
    ].join(" ");
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "hexagon") {
    const w = shape.width, h = shape.height, x = shape.x, y = shape.y;
    const inset = w * 0.25;
    const pts = `${(x+inset).toFixed(2)},${y.toFixed(2)} ${(x+w-inset).toFixed(2)},${y.toFixed(2)} ${(x+w).toFixed(2)},${(y+h/2).toFixed(2)} ${(x+w-inset).toFixed(2)},${(y+h).toFixed(2)} ${(x+inset).toFixed(2)},${(y+h).toFixed(2)} ${x.toFixed(2)},${(y+h/2).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "parallelogram") {
    const w = shape.width, h = shape.height, x = shape.x, y = shape.y;
    const offset = w * 0.25;
    const pts = `${(x+offset).toFixed(2)},${y.toFixed(2)} ${(x+w).toFixed(2)},${y.toFixed(2)} ${(x+w-offset).toFixed(2)},${(y+h).toFixed(2)} ${x.toFixed(2)},${(y+h).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "trapezoid") {
    const w = shape.width, h = shape.height, x = shape.x, y = shape.y;
    const offset = w * 0.2;
    const pts = `${(x+offset).toFixed(2)},${y.toFixed(2)} ${(x+w-offset).toFixed(2)},${y.toFixed(2)} ${(x+w).toFixed(2)},${(y+h).toFixed(2)} ${x.toFixed(2)},${(y+h).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "star5" || geo === "star4") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    const outerR = Math.min(shape.width, shape.height) / 2;
    const innerR = outerR * 0.4;
    const points = geo === "star4" ? 8 : 10;
    const angleOffset = -Math.PI / 2;
    const starPts: string[] = [];
    for (let i = 0; i < points; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = angleOffset + (2 * Math.PI * i) / points;
      starPts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
    }
    pushBody(`<polygon points="${starPts.join(" ")}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "plus" || geo === "cross") {
    const w = shape.width, h = shape.height, x = shape.x, y = shape.y;
    const t = Math.min(w, h) * 0.3;
    const pts = [
      `${(x+(w-t)/2).toFixed(2)},${y.toFixed(2)}`, `${(x+(w+t)/2).toFixed(2)},${y.toFixed(2)}`,
      `${(x+(w+t)/2).toFixed(2)},${(y+(h-t)/2).toFixed(2)}`, `${(x+w).toFixed(2)},${(y+(h-t)/2).toFixed(2)}`,
      `${(x+w).toFixed(2)},${(y+(h+t)/2).toFixed(2)}`, `${(x+(w+t)/2).toFixed(2)},${(y+(h+t)/2).toFixed(2)}`,
      `${(x+(w+t)/2).toFixed(2)},${(y+h).toFixed(2)}`, `${(x+(w-t)/2).toFixed(2)},${(y+h).toFixed(2)}`,
      `${(x+(w-t)/2).toFixed(2)},${(y+(h+t)/2).toFixed(2)}`, `${x.toFixed(2)},${(y+(h+t)/2).toFixed(2)}`,
      `${x.toFixed(2)},${(y+(h-t)/2).toFixed(2)}`, `${(x+(w-t)/2).toFixed(2)},${(y+(h-t)/2).toFixed(2)}`,
    ].join(" ");
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "bentConnector2" || geo === "bentConnector3") {
    const x1 = shape.x, y1 = shape.y;
    const x2 = shape.x + shape.width, y2 = shape.y + shape.height;
    const midX = shape.x + shape.width / 2;
    const s = strokeAttr || ` stroke="#000000" stroke-width="0.67"`;
    pushBody(
      `<polyline points="${x1.toFixed(2)},${y1.toFixed(2)} ${midX.toFixed(2)},${y1.toFixed(2)} ${midX.toFixed(2)},${y2.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)}" fill="none"${s}${buildConnectorMarkerAttr()}/>`
    );
  } else if (geo === "curvedConnector3") {
    const x1 = shape.x, y1 = shape.y;
    const x2 = shape.x + shape.width, y2 = shape.y + shape.height;
    const midX = shape.x + shape.width / 2;
    const quarterX = shape.x + shape.width * 0.25;
    const threeQuarterX = shape.x + shape.width * 0.75;
    const quarterY = shape.y + shape.height * 0.25;
    const midY = shape.y + shape.height / 2;
    const threeQuarterY = shape.y + shape.height * 0.75;
    const s = strokeAttr || ` stroke="#000000" stroke-width="0.67"`;
    pushBody(
      `<path d="M ${x1.toFixed(2)} ${y1.toFixed(2)} C ${quarterX.toFixed(2)} ${y1.toFixed(2)}, ${midX.toFixed(2)} ${quarterY.toFixed(2)}, ${midX.toFixed(2)} ${midY.toFixed(2)} C ${midX.toFixed(2)} ${threeQuarterY.toFixed(2)}, ${threeQuarterX.toFixed(2)} ${y2.toFixed(2)}, ${x2.toFixed(2)} ${y2.toFixed(2)}" fill="none"${s}${buildConnectorMarkerAttr()}/>`
    );
  } else if (geo === "heart") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const cx = x + w / 2;
    pushBody(`<path d="M ${cx.toFixed(2)} ${(y + h * 0.25).toFixed(2)} ` +
      `C ${(x + w * 0.15).toFixed(2)} ${y.toFixed(2)}, ${x.toFixed(2)} ${y.toFixed(2)}, ${x.toFixed(2)} ${(y + h * 0.35).toFixed(2)} ` +
      `C ${x.toFixed(2)} ${(y + h * 0.55).toFixed(2)}, ${cx.toFixed(2)} ${(y + h * 0.8).toFixed(2)}, ${cx.toFixed(2)} ${(y + h).toFixed(2)} ` +
      `C ${cx.toFixed(2)} ${(y + h * 0.8).toFixed(2)}, ${(x + w).toFixed(2)} ${(y + h * 0.55).toFixed(2)}, ${(x + w).toFixed(2)} ${(y + h * 0.35).toFixed(2)} ` +
      `C ${(x + w).toFixed(2)} ${y.toFixed(2)}, ${(x + w * 0.85).toFixed(2)} ${y.toFixed(2)}, ${cx.toFixed(2)} ${(y + h * 0.25).toFixed(2)} Z" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "chevron") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const notch = Math.min(w * 0.25, h);
    const pts = `${x.toFixed(2)},${y.toFixed(2)} ${(x + w - notch).toFixed(2)},${y.toFixed(2)} ${(x + w).toFixed(2)},${(y + h / 2).toFixed(2)} ${(x + w - notch).toFixed(2)},${(y + h).toFixed(2)} ${x.toFixed(2)},${(y + h).toFixed(2)} ${(x + notch).toFixed(2)},${(y + h / 2).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "octagon") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const d = Math.min(w, h) * 0.29;
    const pts = `${(x + d).toFixed(2)},${y.toFixed(2)} ${(x + w - d).toFixed(2)},${y.toFixed(2)} ${(x + w).toFixed(2)},${(y + d).toFixed(2)} ${(x + w).toFixed(2)},${(y + h - d).toFixed(2)} ${(x + w - d).toFixed(2)},${(y + h).toFixed(2)} ${(x + d).toFixed(2)},${(y + h).toFixed(2)} ${x.toFixed(2)},${(y + h - d).toFixed(2)} ${x.toFixed(2)},${(y + d).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "flowChartProcess") {
    pushBody(`<rect x="${shape.x.toFixed(2)}" y="${shape.y.toFixed(2)}" width="${shape.width.toFixed(2)}" height="${shape.height.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "flowChartDecision") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    const pts = `${cx.toFixed(2)},${shape.y.toFixed(2)} ${(shape.x + shape.width).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(shape.y + shape.height).toFixed(2)} ${shape.x.toFixed(2)},${cy.toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "flowChartTerminator") {
    const rx = Math.min(shape.width * 0.2, shape.height / 2);
    pushBody(`<rect x="${shape.x.toFixed(2)}" y="${shape.y.toFixed(2)}" width="${shape.width.toFixed(2)}" height="${shape.height.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${(shape.height / 2).toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "flowChartDelay") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    pushBody(`<path d="M ${x.toFixed(2)} ${y.toFixed(2)} L ${(x + w * 0.6).toFixed(2)} ${y.toFixed(2)} ` +
      `A ${(w * 0.4).toFixed(2)} ${(h / 2).toFixed(2)} 0 0 1 ${(x + w * 0.6).toFixed(2)} ${(y + h).toFixed(2)} ` +
      `L ${x.toFixed(2)} ${(y + h).toFixed(2)} Z" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "flowChartAlternateProcess") {
    const r = Math.min(shape.width, shape.height) * 0.15;
    pushBody(`<rect x="${shape.x.toFixed(2)}" y="${shape.y.toFixed(2)}" width="${shape.width.toFixed(2)}" height="${shape.height.toFixed(2)}" rx="${r.toFixed(2)}" ry="${r.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "flowChartConnector") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    const rx = shape.width / 2, ry = shape.height / 2;
    pushBody(`<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "leftRightArrow") {
    const w = shape.width, h = shape.height, x = shape.x, y = shape.y;
    const headW = Math.min(w * 0.25, h);
    const bodyH = h * 0.4;
    const by1 = y + (h - bodyH) / 2, by2 = y + (h + bodyH) / 2;
    const pts = `${x.toFixed(2)},${(y + h / 2).toFixed(2)} ${(x + headW).toFixed(2)},${y.toFixed(2)} ${(x + headW).toFixed(2)},${by1.toFixed(2)} ${(x + w - headW).toFixed(2)},${by1.toFixed(2)} ${(x + w - headW).toFixed(2)},${y.toFixed(2)} ${(x + w).toFixed(2)},${(y + h / 2).toFixed(2)} ${(x + w - headW).toFixed(2)},${(y + h).toFixed(2)} ${(x + w - headW).toFixed(2)},${by2.toFixed(2)} ${(x + headW).toFixed(2)},${by2.toFixed(2)} ${(x + headW).toFixed(2)},${(y + h).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "upDownArrow") {
    const w = shape.width, h = shape.height, x = shape.x, y = shape.y;
    const headH = Math.min(h * 0.25, w);
    const bodyW = w * 0.4;
    const bx1 = x + (w - bodyW) / 2, bx2 = x + (w + bodyW) / 2;
    const pts = `${(x + w / 2).toFixed(2)},${y.toFixed(2)} ${(x + w).toFixed(2)},${(y + headH).toFixed(2)} ${bx2.toFixed(2)},${(y + headH).toFixed(2)} ${bx2.toFixed(2)},${(y + h - headH).toFixed(2)} ${(x + w).toFixed(2)},${(y + h - headH).toFixed(2)} ${(x + w / 2).toFixed(2)},${(y + h).toFixed(2)} ${x.toFixed(2)},${(y + h - headH).toFixed(2)} ${bx1.toFixed(2)},${(y + h - headH).toFixed(2)} ${bx1.toFixed(2)},${(y + headH).toFixed(2)} ${x.toFixed(2)},${(y + headH).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "wedgeRoundRectCallout" || geo === "callout1" || geo === "callout2" || geo === "callout3") {
    const r = Math.min(shape.width, shape.height) * 0.08;
    pushBody(`<rect x="${shape.x.toFixed(2)}" y="${shape.y.toFixed(2)}" width="${shape.width.toFixed(2)}" height="${shape.height.toFixed(2)}" rx="${r.toFixed(2)}" ry="${r.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "wedgeEllipseCallout" || geo === "cloudCallout") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    pushBody(`<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${(shape.width / 2).toFixed(2)}" ry="${(shape.height / 2).toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "smileyFace") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    const rx = shape.width / 2, ry = shape.height / 2;
    pushBody(`<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
    const eyeR = Math.min(rx, ry) * 0.08;
    pushBody(`<circle cx="${(cx - rx * 0.35).toFixed(2)}" cy="${(cy - ry * 0.2).toFixed(2)}" r="${eyeR.toFixed(2)}" fill="${shape.strokeColor ?? "#000000"}"/>`);
    pushBody(`<circle cx="${(cx + rx * 0.35).toFixed(2)}" cy="${(cy - ry * 0.2).toFixed(2)}" r="${eyeR.toFixed(2)}" fill="${shape.strokeColor ?? "#000000"}"/>`);
    pushBody(`<path d="M ${(cx - rx * 0.45).toFixed(2)} ${(cy + ry * 0.2).toFixed(2)} Q ${cx.toFixed(2)} ${(cy + ry * 0.65).toFixed(2)} ${(cx + rx * 0.45).toFixed(2)} ${(cy + ry * 0.2).toFixed(2)}" fill="none" stroke="${shape.strokeColor ?? "#000000"}" stroke-width="${(shape.strokeWidth ?? 0.67).toFixed(2)}"/>`);
  } else if (geo === "lightningBolt") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const pts = `${(x + w * 0.37).toFixed(2)},${y.toFixed(2)} ${(x + w * 0.63).toFixed(2)},${(y + h * 0.36).toFixed(2)} ${(x + w * 0.52).toFixed(2)},${(y + h * 0.36).toFixed(2)} ${(x + w * 0.73).toFixed(2)},${(y + h * 0.62).toFixed(2)} ${(x + w * 0.58).toFixed(2)},${(y + h * 0.62).toFixed(2)} ${(x + w * 0.82).toFixed(2)},${(y + h).toFixed(2)} ${(x + w * 0.26).toFixed(2)},${(y + h * 0.57).toFixed(2)} ${(x + w * 0.41).toFixed(2)},${(y + h * 0.57).toFixed(2)} ${(x + w * 0.18).toFixed(2)},${(y + h * 0.34).toFixed(2)} ${(x + w * 0.33).toFixed(2)},${(y + h * 0.34).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "ribbon" || geo === "ribbon2") {
    const r = Math.min(shape.width, shape.height) * 0.05;
    pushBody(`<rect x="${shape.x.toFixed(2)}" y="${shape.y.toFixed(2)}" width="${shape.width.toFixed(2)}" height="${shape.height.toFixed(2)}" rx="${r.toFixed(2)}" ry="${r.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "cloud") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    const rx = shape.width / 2, ry = shape.height / 2;
    pushBody(`<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "rightTriangle" || geo === "rtTriangle") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const pts = `${x.toFixed(2)},${(y + h).toFixed(2)} ${(x + w).toFixed(2)},${(y + h).toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "homePlate") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const inset = w * 0.75;
    const pts = `${(x + inset).toFixed(2)},${y.toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)} ${x.toFixed(2)},${(y + h).toFixed(2)} ${(x + inset).toFixed(2)},${(y + h).toFixed(2)} ${(x + w).toFixed(2)},${(y + h / 2).toFixed(2)}`;
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "bevel") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const inset = Math.min(w, h) * 0.125;
    const pts = [
      `${(x + inset).toFixed(2)},${y.toFixed(2)}`,
      `${(x + w - inset).toFixed(2)},${y.toFixed(2)}`,
      `${(x + w).toFixed(2)},${(y + inset).toFixed(2)}`,
      `${(x + w).toFixed(2)},${(y + h - inset).toFixed(2)}`,
      `${(x + w - inset).toFixed(2)},${(y + h).toFixed(2)}`,
      `${(x + inset).toFixed(2)},${(y + h).toFixed(2)}`,
      `${x.toFixed(2)},${(y + h - inset).toFixed(2)}`,
      `${x.toFixed(2)},${(y + inset).toFixed(2)}`,
    ].join(" ");
    pushBody(`<polygon points="${pts}" fill="${fillAttr}"${strokeAttr}/>`);
  } else if (geo === "can") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const rim = h * 0.125;
    const top = y + rim;
    const bottom = y + h - rim;
    pushBody(
      `<path d="M ${x.toFixed(2)} ${top.toFixed(2)} ` +
      `Q ${(x + w / 2).toFixed(2)} ${y.toFixed(2)} ${(x + w).toFixed(2)} ${top.toFixed(2)} ` +
      `L ${(x + w).toFixed(2)} ${bottom.toFixed(2)} ` +
      `Q ${(x + w / 2).toFixed(2)} ${(y + h).toFixed(2)} ${x.toFixed(2)} ${bottom.toFixed(2)} Z" ` +
      `fill="${fillAttr}"${strokeAttr}/>`
    );
    if (shape.strokeColor) {
      pushBody(
        `<path d="M ${x.toFixed(2)} ${top.toFixed(2)} ` +
        `Q ${(x + w / 2).toFixed(2)} ${(y + rim * 0.25).toFixed(2)} ${(x + w).toFixed(2)} ${top.toFixed(2)}" ` +
        `fill="none"${strokeAttr || ` stroke="${shape.strokeColor ?? "#000000"}" stroke-width="${(shape.strokeWidth ?? 0.67).toFixed(2)}"`}/>`
      );
    }
  } else if (geo === "noSmoking") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    const rx = shape.width / 2, ry = shape.height / 2;
    pushBody(`<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
    const sc = shape.strokeColor ?? "#000000";
    const thick = Math.min(rx, ry) * 0.15;
    const dx = rx * 0.707, dy = ry * 0.707;
    pushBody(`<line x1="${(cx - dx).toFixed(2)}" y1="${(cy - dy).toFixed(2)}" x2="${(cx + dx).toFixed(2)}" y2="${(cy + dy).toFixed(2)}" stroke="${sc}" stroke-width="${thick.toFixed(2)}"/>`);
  } else if (geo === "donut") {
    const cx = shape.x + shape.width / 2, cy = shape.y + shape.height / 2;
    const rx = shape.width / 2, ry = shape.height / 2;
    const irx = rx * 0.5, iry = ry * 0.5;
    pushBody(`<path d="M ${(cx + rx).toFixed(2)} ${cy.toFixed(2)} A ${rx.toFixed(2)} ${ry.toFixed(2)} 0 1 0 ${(cx - rx).toFixed(2)} ${cy.toFixed(2)} A ${rx.toFixed(2)} ${ry.toFixed(2)} 0 1 0 ${(cx + rx).toFixed(2)} ${cy.toFixed(2)} Z M ${(cx + irx).toFixed(2)} ${cy.toFixed(2)} A ${irx.toFixed(2)} ${iry.toFixed(2)} 0 1 1 ${(cx - irx).toFixed(2)} ${cy.toFixed(2)} A ${irx.toFixed(2)} ${iry.toFixed(2)} 0 1 1 ${(cx + irx).toFixed(2)} ${cy.toFixed(2)} Z" fill="${fillAttr}" fill-rule="evenodd"${strokeAttr}/>`);
  } else if (geo === "blockArc" || geo === "arc") {
    const cx = shape.x + shape.width / 2;
    const rx = shape.width / 2, ry = shape.height / 2;
    pushBody(`<path d="M ${cx.toFixed(2)} ${shape.y.toFixed(2)} A ${rx.toFixed(2)} ${ry.toFixed(2)} 0 1 1 ${cx.toFixed(2)} ${(shape.y + shape.height).toFixed(2)}" fill="${geo === "arc" ? "none" : fillAttr}" stroke="${shape.strokeColor ?? "#000000"}" stroke-width="${(shape.strokeWidth ?? 0.67).toFixed(2)}"/>`);
  } else if (geo === "frame") {
    const x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    const t = Math.min(w, h) * 0.12;
    pushBody(`<path d="M ${x.toFixed(2)} ${y.toFixed(2)} L ${(x + w).toFixed(2)} ${y.toFixed(2)} L ${(x + w).toFixed(2)} ${(y + h).toFixed(2)} L ${x.toFixed(2)} ${(y + h).toFixed(2)} Z M ${(x + t).toFixed(2)} ${(y + t).toFixed(2)} L ${(x + t).toFixed(2)} ${(y + h - t).toFixed(2)} L ${(x + w - t).toFixed(2)} ${(y + h - t).toFixed(2)} L ${(x + w - t).toFixed(2)} ${(y + t).toFixed(2)} Z" fill="${fillAttr}" fill-rule="evenodd"${strokeAttr}/>`);
  } else {
    pushBody(`<rect x="${shape.x.toFixed(2)}" y="${shape.y.toFixed(2)}" width="${shape.width.toFixed(2)}" height="${shape.height.toFixed(2)}" fill="${fillAttr}"${strokeAttr}/>`);
  }

  const hasStructuredTableDecorations = shape.tableHosts?.some((host) =>
    (host.shadings && host.shadings.length > 0)
    || (host.borders && host.borders.length > 0)
    || host.cells.some((cell) =>
      (cell.shadings && cell.shadings.length > 0)
      || (cell.borders && cell.borders.length > 0),
    ),
  ) ?? false;

  if (shape.tableShading && !hasStructuredTableDecorations) {
    for (const shading of shape.tableShading) {
      pushBody(shading);
    }
  }

  if (shape.textLines && shape.textLines.length > 0) {
    const textRect = shape.textBoxRect ?? {
      x: shape.x,
      y: shape.y,
      width: shape.width,
      height: shape.height,
    };
    const clipId = `textbox-clip-${shapeIndex}${suffix}`;
    pushDef(
      `<defs><clipPath id="${clipId}" clipPathUnits="userSpaceOnUse">` +
      `<rect x="${textRect.x.toFixed(2)}" y="${textRect.y.toFixed(2)}" width="${textRect.width.toFixed(2)}" height="${textRect.height.toFixed(2)}"/>` +
      `</clipPath></defs>`,
    );
    pushBody(`<g clip-path="url(#${clipId})">`);
    renderLinesWithTableHosts(
      bodyParts,
      shape.textLines,
      shape.tableHosts,
      undefined,
      textRect.x,
    );
    pushBody(`</g>`);
  }

  if (shape.tableBorders && !hasStructuredTableDecorations) {
    for (const border of shape.tableBorders) {
      pushBody(border);
    }
  }

  parts.push(...defsParts, ...bodyParts);
}

function normalizeGradientAngle(angleDeg: number): number {
  const rounded = Math.round(angleDeg) % 360;
  return rounded < 0 ? rounded + 360 : rounded;
}

function getGradientFoldedAngle(angleDeg: number): number {
  if (angleDeg <= 90) return angleDeg;
  if (angleDeg <= 180) return 180 - angleDeg;
  if (angleDeg <= 270) return angleDeg - 180;
  return 360 - angleDeg;
}

function getFlippedCoordinate(value: number, center: number, distance: number): number {
  return value < center ? center + distance : center - distance;
}

function getGradientIntersectionPoint(
  shape: LayoutFloatingShape,
  angleDeg: number,
  convert = true,
): { x: number; y: number } {
  let angle = angleDeg;
  if (convert) {
    angle = Math.atan((shape.width / shape.height) * Math.tan((angle * Math.PI) / 180)) * 180 / Math.PI;
  }
  const tan = Math.tan((angle * Math.PI) / 180);
  const lineIntercept = shape.y - tan * shape.x;
  const orthoSlope = -Math.tan(((90 - angle) * Math.PI) / 180);
  const orthoIntercept = (shape.y + shape.height) - orthoSlope * (shape.x + shape.width);
  const x = (orthoIntercept - lineIntercept) / (tan - orthoSlope);
  return { x, y: tan * x + lineIntercept };
}

function getWpsLinearGradientVector(shape: LayoutFloatingShape, angleDeg: number): {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
} {
  const normalized = normalizeGradientAngle(angleDeg);
  const quadrant = Math.floor(normalized / 90);
  if (normalized % 90 === 0) {
    const corners = [
      { x: shape.x, y: shape.y },
      { x: shape.x + shape.width, y: shape.y },
      { x: shape.x + shape.width, y: shape.y + shape.height },
      { x: shape.x, y: shape.y + shape.height },
    ];
    const start = corners[quadrant]!;
    const end = corners[(quadrant + 1) % 4]!;
    return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
  }

  const folded = getGradientFoldedAngle(normalized);
  const intersection = getGradientIntersectionPoint(shape, folded, true);
  const centerX = shape.x + shape.width / 2;
  const centerY = shape.y + shape.height / 2;
  const flipX = quadrant === 1 || quadrant === 2;
  const flipY = quadrant === 2 || quadrant === 3;

  const x1 = flipX ? getFlippedCoordinate(shape.x, centerX, Math.abs(centerX - shape.x)) : shape.x;
  const y1 = flipY ? getFlippedCoordinate(shape.y, centerY, Math.abs(centerY - shape.y)) : shape.y;
  const x2 = flipX ? getFlippedCoordinate(intersection.x, centerX, Math.abs(centerX - intersection.x)) : intersection.x;
  const y2 = flipY ? getFlippedCoordinate(intersection.y, centerY, Math.abs(centerY - intersection.y)) : intersection.y;
  return { x1, y1, x2, y2 };
}

function mapLineEndSize(value: string | undefined): 0 | 1 | 2 {
  switch (value) {
    case "sm":
      return 0;
    case "lg":
      return 2;
    default:
      return 1;
  }
}

function getArrowCrossScale(type: string, widthSize: 0 | 1 | 2): number {
  if (type === "arrow") {
    return [2.5, 3.5, 5][widthSize]!;
  }
  return [2, 3, 5][widthSize]!;
}

function getArrowLengthScale(type: string, lengthSize: 0 | 1 | 2): number {
  if (type === "arrow") {
    return [2, 3, 4.5][lengthSize]!;
  }
  return [2, 3, 5][lengthSize]!;
}

function scaleArrowPoint(
  point: { x: number; y: number },
  lengthPx: number,
  widthPx: number,
): string {
  const x = (point.y + 1) * lengthPx;
  const y = (point.x + 0.5) * widthPx;
  return `${x.toFixed(2)},${y.toFixed(2)}`;
}

function buildArrowPoints(type: string, lengthPx: number, widthPx: number): string {
  const pointSets: Record<string, Array<{ x: number; y: number }>> = {
    triangle: [
      { x: -0.5, y: -1 },
      { x: 0, y: -1 },
      { x: 0.5, y: -1 },
      { x: 0, y: 0 },
      { x: -0.5, y: -1 },
    ],
    stealth: [
      { x: -0.5, y: -1 },
      { x: 0, y: -0.5 },
      { x: 0.5, y: -1 },
      { x: 0, y: 0 },
      { x: -0.5, y: -1 },
    ],
    diamond: [
      { x: -0.5, y: 0 },
      { x: 0, y: -0.5 },
      { x: 0.5, y: 0 },
      { x: 0, y: 0.5 },
      { x: -0.5, y: 0 },
    ],
    arrow: [
      { x: -0.5, y: -1 },
      { x: 0, y: 0 },
      { x: 0.5, y: -1 },
    ],
  };
  return (pointSets[type] ?? []).map((point) => scaleArrowPoint(point, lengthPx, widthPx)).join(" ");
}

/**
 * Render a non-image floating shape as SVG <rect>.
 * WPS renders basic shapes (rectangles, etc.) with fill and stroke.
 */
function renderFloatingShapeToString(parts: string[], shape: LayoutFloatingShape, shapeIndex: number): void {
  const transform = buildFlipRotateMatrixTransform(
    shape.x,
    shape.y,
    shape.width,
    shape.height,
    shape.rotationDeg ?? 0,
    !!shape.flipH,
    !!shape.flipV,
  );
  const hasTransform = !!transform;
  const effectFilterId = `seff-${shapeIndex}-${shape.x.toFixed(0)}-${shape.y.toFixed(0)}`;
  const hasEffectFilter = appendCombinedEffectFilterDef(parts, effectFilterId, {
    shadowDx: shape.shadowDx,
    shadowDy: shape.shadowDy,
    shadowBlurPx: shape.shadowBlurPx,
    shadowColor: shape.shadowColor,
    shadowAlpha: shape.shadowAlpha,
    glowBlurPx: shape.glowBlurPx,
    glowColor: shape.glowColor,
    glowAlpha: shape.glowAlpha,
    softEdgeBlurPx: shape.softEdgeBlurPx,
  });

  if (shape.reflection) {
    const reflection = appendReflectionDefs(
      parts,
      `srefl-${shapeIndex}-${shape.x.toFixed(0)}-${shape.y.toFixed(0)}`,
      shape.x,
      shape.y,
      shape.width,
      shape.height,
      shape.reflection,
    );
    if (hasTransform) parts.push(`<g transform="${transform}">`);
    parts.push(`<g transform="${reflection.transform}" mask="url(#${reflection.maskId})"`);
    if (reflection.filterId) {
      parts.push(` filter="url(#${reflection.filterId})"`);
    }
    parts.push(`>`);
    renderFloatingShapeContentToString(parts, shape, shapeIndex, "refl");
    parts.push(`</g>`);
    if (hasTransform) parts.push(`</g>`);
  }

  if (hasTransform) parts.push(`<g transform="${transform}">`);
  if (hasEffectFilter) parts.push(`<g filter="url(#${effectFilterId})">`);
  renderFloatingShapeContentToString(parts, shape, shapeIndex, "");
  if (hasEffectFilter) parts.push(`</g>`);
  if (hasTransform) parts.push(`</g>`);
}

/**
 * Build an SVG <pattern> element for a text watermark.
 *
 * WPS module f04d: creates a pattern with rotated text tiles.
 * The pattern uses patternUnits="userSpaceOnUse" and patternTransform for rotation.
 * Each tile contains centered text with the watermark string.
 */
function buildWatermarkPattern(wm: LayoutWatermark, _pageW: number, _pageH: number): string {
  const fontSizeMatch = wm.font.match(/([\d.]+)px/);
  const fontSize = fontSizeMatch ? parseFloat(fontSizeMatch[1]!) : 48;
  const lineHeight = fontSize * 1.2;
  const lines = wm.text.replace(/\r\n?/g, "\n").split("\n");
  const measuredLines = lines.map((line) => ({
    text: line,
    height: lineHeight,
    width: line.length * fontSize * 0.6,
  }));
  const textHeight = measuredLines.reduce((sum, line) => sum + line.height, 0);
  const textWidth = measuredLines.reduce((max, line) => Math.max(max, line.width), 0);
  const tileW = textWidth + (wm.horizontalGap || 50);
  const tileH = textHeight + (wm.verticalGap || 100);

  const innerTextParts: string[] = [];
  let currentY = 0;
  for (const line of measuredLines) {
    innerTextParts.push(
      `<text style="font: ${escapeXml(wm.font)}; fill: ${wm.color}; text-anchor: middle; dominant-baseline: text-before-edge; white-space: pre;" ` +
      `x="${(tileW / 2).toFixed(2)}" y="${(currentY + (tileH - line.height) / 2).toFixed(2)}">${escapeXml(line.text)}</text>`
    );
    currentY += line.height;
  }

  const encodedInnerSvg = Buffer.from(
    `<svg xmlns="${SVG_NS}" height="${tileH}px" width="${tileW}px">${innerTextParts.join("")}</svg>`,
    "utf8",
  ).toString("base64");

  return (
    `<pattern id="wmk-0" width="${tileW.toFixed(2)}" height="${tileH.toFixed(2)}" ` +
    `patternUnits="userSpaceOnUse" patternTransform="rotate(${wm.rotateDeg} 0 0)">` +
    `<image x="0" y="0" width="${tileW.toFixed(2)}" height="${tileH.toFixed(2)}" preserveAspectRatio="none" ` +
    `xlink:href="data:image/svg+xml;base64,${encodedInnerSvg}" transform="translate(0 0)"/>` +
    `</pattern>`
  );
}

// ---------------------------------------------------------------------------
// Arrow marker definitions (WPS sr() function, pc chunk line 40364)
// Arrow types: none=0, triangle=1, stealth=2, diamond=3, oval=4, arrow=5
// Width/length use scale arrays [2, 3, 5] (default medium=index 1 → 3)
// ---------------------------------------------------------------------------
function renderArrowMarkerDef(
  id: string,
  type: string,
  width: string | undefined,
  length: string | undefined,
  strokeWidth: number,
  color: string,
  isHead: boolean,
): string {
  const widthSize = mapLineEndSize(width);
  const lengthSize = mapLineEndSize(length);
  const safeStrokeWidth = Math.max(strokeWidth, 0.75);
  const markerWidth = getArrowCrossScale(type, widthSize) * safeStrokeWidth;
  const markerLength = getArrowLengthScale(type, lengthSize) * safeStrokeWidth;
  const orient = isHead ? "auto-start-reverse" : "auto";
  const refX = isHead ? "0.00" : markerLength.toFixed(2);
  const refY = (markerWidth / 2).toFixed(2);
  switch (type) {
    case "triangle": {
      return `<defs><marker id="${id}" viewBox="0 0 ${markerLength.toFixed(2)} ${markerWidth.toFixed(2)}" ` +
        `refX="${refX}" refY="${refY}" markerUnits="userSpaceOnUse" ` +
        `markerWidth="${markerLength.toFixed(2)}" markerHeight="${markerWidth.toFixed(2)}" orient="${orient}">` +
        `<polygon points="${buildArrowPoints(type, markerLength, markerWidth)}" fill="${color}"/></marker></defs>`;
    }
    case "stealth": {
      return `<defs><marker id="${id}" viewBox="0 0 ${markerLength.toFixed(2)} ${markerWidth.toFixed(2)}" ` +
        `refX="${refX}" refY="${refY}" markerUnits="userSpaceOnUse" ` +
        `markerWidth="${markerLength.toFixed(2)}" markerHeight="${markerWidth.toFixed(2)}" orient="${orient}">` +
        `<polygon points="${buildArrowPoints(type, markerLength, markerWidth)}" fill="${color}"/></marker></defs>`;
    }
    case "diamond": {
      const diamondRefX = (markerLength / 2).toFixed(2);
      return `<defs><marker id="${id}" viewBox="0 0 ${markerLength.toFixed(2)} ${markerWidth.toFixed(2)}" ` +
        `refX="${diamondRefX}" refY="${refY}" markerUnits="userSpaceOnUse" ` +
        `markerWidth="${markerLength.toFixed(2)}" markerHeight="${markerWidth.toFixed(2)}" orient="auto">` +
        `<polygon points="${buildArrowPoints(type, markerLength, markerWidth)}" fill="${color}"/></marker></defs>`;
    }
    case "oval": {
      const cx = markerLength / 2;
      const cy = markerWidth / 2;
      return `<defs><marker id="${id}" viewBox="0 0 ${markerLength.toFixed(2)} ${markerWidth.toFixed(2)}" ` +
        `refX="${cx.toFixed(2)}" refY="${cy.toFixed(2)}" markerUnits="userSpaceOnUse" ` +
        `markerWidth="${markerLength.toFixed(2)}" markerHeight="${markerWidth.toFixed(2)}" orient="auto">` +
        `<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${cx.toFixed(2)}" ry="${cy.toFixed(2)}" fill="${color}"/></marker></defs>`;
    }
    case "arrow": {
      return `<defs><marker id="${id}" viewBox="0 0 ${markerLength.toFixed(2)} ${markerWidth.toFixed(2)}" ` +
        `refX="${refX}" refY="${refY}" markerUnits="userSpaceOnUse" ` +
        `markerWidth="${markerLength.toFixed(2)}" markerHeight="${markerWidth.toFixed(2)}" orient="${orient}">` +
        `<polyline points="${buildArrowPoints(type, markerLength, markerWidth)}" fill="none" ` +
        `stroke="${color}" stroke-width="${Math.max(safeStrokeWidth * 0.75, 1).toFixed(2)}" ` +
        `stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
    }
    default:
      return "";
  }
}
