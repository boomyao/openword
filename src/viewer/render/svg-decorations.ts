/**
 * SVG decoration rendering — underlines, strikethrough, highlights.
 *
 * Matches WPS renderSingleUnderline (doc_canvas_manager lines 512-589).
 * 18 underline types + double strikethrough + character highlight backgrounds.
 */

import type { TextRun } from "./svg-text-run";
import { getRunExtent } from "./svg-text-run";
import { generateShadingPatternSvg } from "../../ooxml/wps/shading-texture";
import { resolveWpsRenderFamily } from "../font/wps-web-font-common";
import { fixFontFamilyName } from "./svg-utils";

// ---------------------------------------------------------------------------
// Primitive SVG element builders
// ---------------------------------------------------------------------------

export function svgLine(
  x1: number, y1: number, x2: number, y2: number,
  color: string, width: number, dashArray?: string,
): string {
  let s = `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${color}" stroke-width="${width.toFixed(2)}"`;
  if (dashArray) s += ` stroke-dasharray="${dashArray}"`;
  s += "/>";
  return s;
}

/**
 * WPS wavy underline uses quadratic bezier curves.
 * Matches WPS K() function (doc_canvas_manager line 332):
 *   moveTo(x+1, y+1), then q 1.5,2 3,0 followed by t 3,0 repeating.
 * Wavelength = 3px, control point amplitude = 2px.
 */
export function svgWavyLine(x1: number, y: number, x2: number, color: string, width: number): string {
  const sx = Math.round(x1) + 1;
  const sy = Math.round(y) + 1;
  let d = `M${sx},${sy} q1.5,2 3,0`;
  let remaining = (x2 - x1) - 3;
  while (remaining > 3) {
    d += " t3,0";
    remaining -= 3;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
}

// ---------------------------------------------------------------------------
// Underline rendering — 18 WPS types
// ---------------------------------------------------------------------------

/**
 * WPS underline width (doc_canvas_manager line 761):
 *   ee = 0.04 * fontSizePt  (where fontSizePt = fontSizeNormal / 20, i.e. twips/20)
 * In CSS px: 0.04 * (fontSizePx * 15 / 20) = fontSizePx * 0.03
 * Heavy variants use 3× base width (WPS: e.lineWidth = 3 * e.lineWidth).
 */
function getUnderlineWidth(run: TextRun, heavy: boolean): number {
  const base = run.fontSizePx * 0.03 || 1;
  return heavy ? base * 3 : base;
}

export function renderUnderlineToString(parts: string[], run: TextRun): void {
  const { x1, x2 } = getRunExtent(run);
  const color = run.underlineColor;
  // WPS underline calcYPos (app-ready-common line 13137-13155):
  //   Y = baseline + measureDescent / 2
  // Then renderSingleUnderline (doc_canvas_manager line 524): if width <= 1, Y += 0.5
  const w = getUnderlineWidth(run, false);
  const wHeavy = getUnderlineWidth(run, true);
  let baseY = run.yPositions[0]! + run.measureDescent / 2;
  if (w <= 1) baseY += 0.5; // WPS pixel alignment: r <= 1 && (d += .5)
  const spacing = Math.floor(Math.max(w + 2, 3));
  const t = run.underlineType;

  switch (t) {
    case 0: // None
      return;
    case 1: // Single
    default:
      parts.push(svgLine(x1, baseY, x2, baseY, color, w));
      break;
    case 2: // Words — dotted [1,1] 3x width
      parts.push(svgLine(x1, baseY, x2, baseY, color, wHeavy, "1,1"));
      break;
    case 3: // Double — two parallel lines
      parts.push(svgLine(x1, baseY, x2, baseY, color, w));
      parts.push(svgLine(x1, baseY + spacing, x2, baseY + spacing, color, w));
      break;
    case 4: // Dotted [1,2]
      parts.push(svgLine(x1, baseY, x2, baseY, color, w, "1,2"));
      break;
    case 6: // Thick — 3x width
      parts.push(svgLine(x1, baseY, x2, baseY, color, wHeavy));
      break;
    case 7: // Dash [8,4]
      parts.push(svgLine(x1, baseY, x2, baseY, color, w, "8,4"));
      break;
    case 9: // DashDot [8,2,2,2]
      parts.push(svgLine(x1, baseY, x2, baseY, color, w, "8,2,2,2"));
      break;
    case 10: // DashDotDot [8,3,2,3,2,3]
      parts.push(svgLine(x1, baseY, x2, baseY, color, w, "8,3,2,3,2,3"));
      break;
    case 11: // Wave — SVG path
      parts.push(svgWavyLine(x1, baseY, x2, color, 1));
      break;
    case 12: // DottedHeavy [2,2] 3x width
      parts.push(svgLine(x1, baseY, x2, baseY, color, wHeavy, "2,2"));
      break;
    case 13: // DashedHeavy [8,4] 3x width
      parts.push(svgLine(x1, baseY, x2, baseY, color, wHeavy, "8,4"));
      break;
    case 14: // LongDash [12,4]
      parts.push(svgLine(x1, baseY, x2, baseY, color, w, "12,4"));
      break;
    case 15: // LongDashHeavy [12,3] 3x width
      parts.push(svgLine(x1, baseY, x2, baseY, color, wHeavy, "12,3"));
      break;
    case 16: // DashDotHeavy [8,3,2,3] 3x width
      parts.push(svgLine(x1, baseY, x2, baseY, color, wHeavy, "8,3,2,3"));
      break;
    case 17: // DashDotDotHeavy [8,3,2,3,2,3] 3x width
      parts.push(svgLine(x1, baseY, x2, baseY, color, wHeavy, "8,3,2,3,2,3"));
      break;
    case 18: // WavyHeavy — SVG path, width=2
      parts.push(svgWavyLine(x1, baseY, x2, color, 2));
      break;
    case 19: // WavyDouble — double SVG path
      parts.push(svgWavyLine(x1, baseY, x2, color, 1));
      parts.push(svgWavyLine(x1, baseY + spacing, x2, color, 1));
      break;
  }
}

// ---------------------------------------------------------------------------
// Strikethrough rendering
// ---------------------------------------------------------------------------

export function renderStrikeToString(parts: string[], run: TextRun): void {
  const { x1, x2 } = getRunExtent(run);
  // WPS strike calcYPos (app-ready-common line 9041):
  //   alphabetic baseline → y - measureAscent + (measureAscent + measureDescent) / 2
  // Then doc_canvas_manager rounds to a half-pixel scanline.
  const rawStrikeY =
    run.yPositions[0]! -
    run.measureAscent +
    (run.measureAscent + run.measureDescent) / 2;
  const strikeY = Math.round(rawStrikeY) - 0.5;
  // WPS: strikeLineWidth = 0.04 * fontSizePt = fontSizePx * 0.03 (same as underline)
  const w = run.fontSizePx * 0.03 || 1;

  parts.push(svgLine(x1, strikeY, x2, strikeY, run.fill, w));

  if (run.doubleStrike) {
    const spacing = Math.max(w + 2, 3);
    parts.push(svgLine(x1, strikeY - spacing, x2, strikeY - spacing, run.fill, w));
  }
}

// ---------------------------------------------------------------------------
// Highlight background rendering
// ---------------------------------------------------------------------------

export function renderHighlightToString(parts: string[], run: TextRun): void {
  if (!run.highlightColor) return;
  const { x1, x2 } = getRunExtent(run);
  // WPS _doRenderColorBlock (line 7330-7347): highlight Y range depends on line spacing mode.
  // Fixed/atLeast spacing → use full line rect (R=lineTop, M=lineBottom).
  // Auto spacing → clamp bottom to text extent (baseline + descent).
  const hlTop = run.lineTop;
  const hlBottom = run.isFixedSpacing
    ? run.lineBottom
    : Math.min(run.lineBottom, run.lineBaseline + run.lineDescent);
  const h = hlBottom - hlTop;
  parts.push(`<rect x="${x1.toFixed(2)}" y="${hlTop.toFixed(2)}" width="${(x2 - x1).toFixed(2)}" height="${h.toFixed(2)}" fill="${run.highlightColor}"/>`);
}

// ---------------------------------------------------------------------------
// Character shading background rendering (rPr w:shd)
// ---------------------------------------------------------------------------

/**
 * Render character shading background (rPr w:shd).
 * Distinct from highlight — shading comes from w:rPr/w:shd vs w:highlight.
 * Rendered identically as a background rect behind the text.
 */
export function renderShadingToString(parts: string[], run: TextRun): void {
  if (!run.shadingColor && !run.shadingPattern) return;
  const { x1, x2 } = getRunExtent(run);
  // WPS _doRenderColorBlock uses the glyph-group metrics rather than the nominal
  // font size: padding = metrics.height * 1/8, top = baselineY - (ascent + padding).
  const metricHeight = Math.max(run.measureAscent + run.measureDescent, run.fontSizePx * 1.2);
  const padding = metricHeight / 8;
  const y = run.yPositions[0]! - (run.measureAscent + padding);
  const h = metricHeight + padding * 2;

  if (run.shadingPattern) {
    const pat = generateShadingPatternSvg(
      run.shadingPattern.texture,
      run.shadingPattern.back,
      run.shadingPattern.fill,
    );
    if (pat) {
      parts.push(`<defs>${pat.defsSvg}</defs>`);
      parts.push(`<rect x="${x1.toFixed(2)}" y="${y.toFixed(2)}" width="${(x2 - x1).toFixed(2)}" height="${h.toFixed(2)}" fill="url(#${pat.patternId})"/>`);
      return;
    }
  }

  if (run.shadingColor) {
    parts.push(`<rect x="${x1.toFixed(2)}" y="${y.toFixed(2)}" width="${(x2 - x1).toFixed(2)}" height="${h.toFixed(2)}" fill="${run.shadingColor}"/>`);
  }
}

// ---------------------------------------------------------------------------
// Emphasis marks rendering
// ---------------------------------------------------------------------------

/**
 * WPS emphasis type enum (module 965c):
 * 0=None, 1=Dot, 2=Circle, 3=UnderDot, 4=UnderDotAlt
 *
 * Emphasis text resolution (module 7ed4):
 * Returns { renderText, renderAbove } based on emphasis type + east_asia_language.
 */
function getEmphasisInfo(emphasisType: number, lang: string | undefined): { text: string | null; above: boolean } {
  const ea = lang ?? "zh-CN";
  switch (emphasisType) {
    case 1: // Dot
      if (ea === "ja-JP") return { text: "．", above: true };
      if (ea.startsWith("zh")) {
        return ea === "zh-CN" ? { text: "．", above: false } : { text: "‧", above: true };
      }
      return { text: "˙", above: true };
    case 2: // Circle
      return (ea === "zh-TW" || ea === "zh-HK" || ea === "zh-MO" || ea === "ko-KR")
        ? { text: "。", above: true }
        : { text: "、", above: true };
    case 3: // UnderDot
      return (ea.startsWith("zh") && ea !== "zh-CN")
        ? { text: "。", above: true }
        : { text: "˚", above: true };
    case 4: // UnderDotAlt
      return { text: "．", above: false };
    default:
      return { text: null, above: true };
  }
}

// ---------------------------------------------------------------------------
// Character enclosure / border rendering
// ---------------------------------------------------------------------------

/**
 * Render character border (enclosure) for a text run.
 * WPS renderEnclosure (doc_canvas_manager line 3302).
 *
 * Draws a rectangle around bordered characters.
 * borderSize is in eighths of a point → convert to px: size * 96 / (72 * 8) = size / 6
 */
export function renderEnclosureToString(parts: string[], run: TextRun): void {
  if (run.charBorderType === 0) return;

  const { x1, x2 } = getRunExtent(run);
  const strokeWidth = Math.max(Math.round(run.charBorderSize / 6), 1);
  const color = run.charBorderColor ?? run.fill;
  const oddPixelAdjust = strokeWidth % 2 === 0 ? 0 : 0.5;
  const top = run.yPositions[0]! - run.measureAscent;
  const bottom = run.yPositions[0]! + run.measureDescent;
  const y = top + oddPixelAdjust - strokeWidth;
  const height = Math.max(bottom - top + strokeWidth * 2 - oddPixelAdjust, strokeWidth);

  parts.push(
    `<rect x="${(x1 - strokeWidth).toFixed(2)}" y="${y.toFixed(2)}" ` +
    `width="${(x2 - x1 + strokeWidth * 2).toFixed(2)}" height="${height.toFixed(2)}" ` +
    `fill="none" stroke="${color}" stroke-width="${strokeWidth.toFixed(2)}"/>`
  );
}

// ---------------------------------------------------------------------------
// Emphasis marks rendering
// ---------------------------------------------------------------------------

/**
 * Render emphasis marks for a text run.
 * WPS pe.render (doc_canvas_manager line 1028).
 *
 * Emphasis marks are dots/circles placed above or below each character,
 * centered horizontally on each character's width.
 */
export function renderEmphasisToString(parts: string[], run: TextRun): void {
  if (run.emphasisType === 0) return;

  const info = getEmphasisInfo(run.emphasisType, run.eastAsiaLanguage);
  if (!info.text) return;

  const baseY = run.yPositions[0]!;
  const fontSize = run.fontSizePx;
  // WPS emphasis mark Y (pe.render line 1044):
  // Above: originY - ascent + measureAscent + external - fontSize
  //   ≈ baseline - fontSize * 0.85 (ascent proxy) - fontSize * 0.15 gap
  // Below: originY - ascent + measureAscent + external + fontSize/5 + 35/15
  const emphY = info.above
    ? baseY - fontSize * 1.0
    : baseY + fontSize * 0.35;

  // Build emphasis marks as <text text-anchor="middle">
  const emphChars: string[] = [];
  const emphX: string[] = [];
  const emphYArr: string[] = [];

  for (let i = 0; i < run.chars.length; i++) {
    if (run.chars[i] === " " || run.chars[i] === "\t") continue;
    const charWidth = (i + 1 < run.xPositions.length)
      ? run.xPositions[i + 1]! - run.xPositions[i]!
      : fontSize * 0.6;
    const cx = run.xPositions[i]! + charWidth / 2;
    emphChars.push(info.text);
    emphX.push(cx.toFixed(2) + " ");
    emphYArr.push(emphY.toFixed(2) + " ");
  }

  if (emphChars.length === 0) return;

  // Emphasis font size is smaller than the text — roughly 50% per WPS
  const emphFontSize = fontSize * 0.5;
  const emphFontFamily = fixFontFamilyName(resolveWpsRenderFamily(run.fontFamily) ?? run.fontFamily);
  parts.push(
    `<text font-family="${emphFontFamily}" font-size="${emphFontSize.toFixed(2)}" fill="${run.fill}" ` +
    `text-anchor="middle" x="${emphX.join("")}" y="${emphYArr.join("")}">${emphChars.join("")}</text>`
  );
}
