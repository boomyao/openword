/**
 * SVG decoration rendering — underlines, strikethrough, highlights.
 *
 * Matches WPS renderSingleUnderline (doc_canvas_manager lines 512-589).
 * 18 underline types + double strikethrough + character highlight backgrounds.
 */

import type { TextRun } from "./svg-text-run";
import { getRunExtent } from "./svg-text-run";
import { generateShadingPatternSvg } from "../../ooxml/wps/shading-texture";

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
export function getUnderlineWidth(run: Pick<TextRun, "fontSizePx">, heavy: boolean): number {
  const base = run.fontSizePx * 0.03 || 1;
  return heavy ? base * 3 : base;
}

export function getUnderlineY(run: Pick<TextRun, "fontSizePx" | "measureDescent" | "yPositions">): number {
  const lineWidth = getUnderlineWidth(run, false);
  let underlineY = run.yPositions[0]! + run.measureDescent / 2;
  if (lineWidth <= 1) underlineY += 0.5;
  return underlineY;
}

function getUnderlineLineSpacing(lineWidth: number): number {
  return Math.floor(Math.max(lineWidth + 2, 3));
}

export function renderUnderlineToString(parts: string[], run: TextRun): void {
  const { x1, x2 } = getRunExtent(run);
  const color = run.underlineColor;
  const w = getUnderlineWidth(run, false);
  const wHeavy = getUnderlineWidth(run, true);
  const baseY = getUnderlineY(run);
  const spacing = getUnderlineLineSpacing(w);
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
  const strikeY = getStrikeY(run);
  const w = getStrikeLineWidth(run);

  parts.push(svgLine(x1, strikeY, x2, strikeY, run.fill, w));

  if (run.doubleStrike) {
    const spacing = getStrikeLineSpacing(w);
    parts.push(svgLine(x1, strikeY - spacing, x2, strikeY - spacing, run.fill, w));
  }
}

export function getStrikeLineWidth(run: Pick<TextRun, "fontSizePx">): number {
  return run.fontSizePx * 0.03 || 1;
}

export function getStrikeY(run: Pick<TextRun, "scriptPos" | "measureAscent" | "measureDescent" | "yPositions">): number {
  // WPS strike calcYPos (app-ready-common line 9041):
  //   scale = scriptPos ? 0.6 : 1
  //   s = measureAscent * scale
  //   c = measureDescent * scale
  //   alphabetic baseline → y - s + (s + c) / 2
  // Then doc_canvas_manager rounds to a half-pixel scanline.
  const scriptScale = run.scriptPos !== 0 ? 0.6 : 1;
  const strikeAscent = run.measureAscent * scriptScale;
  const strikeDescent = run.measureDescent * scriptScale;
  const rawStrikeY =
    run.yPositions[0]! -
    strikeAscent +
    (strikeAscent + strikeDescent) / 2;
  return Math.round(rawStrikeY) - 0.5;
}

export function getStrikeLineSpacing(lineWidth: number): number {
  return Math.max(lineWidth + 2, 3);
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
function getEmphasisInfo(
  emphasisType: number,
  lang: string | undefined,
): { kind: "dot" | "circle" | null; above: boolean } {
  const ea = lang ?? "zh-CN";
  switch (emphasisType) {
    case 1: // Dot
      if (ea === "ja-JP") return { kind: "dot", above: true };
      if (ea.startsWith("zh")) {
        return ea === "zh-CN" ? { kind: "dot", above: false } : { kind: "dot", above: true };
      }
      return { kind: "dot", above: true };
    case 2: // Circle
      return { kind: "circle", above: true };
    case 3: // UnderDot
      return (ea.startsWith("zh") && ea !== "zh-CN")
        ? { kind: "circle", above: true }
        : { kind: "dot", above: true };
    case 4: // UnderDotAlt
      return { kind: "dot", above: false };
    default:
      return { kind: null, above: true };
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
  if (!info.kind) return;

  const baseY = run.yPositions[0]!;
  const radius = info.kind === "circle"
    ? Math.max(run.fontSizePx * 0.12, 1.2)
    : Math.max(run.fontSizePx * 0.08, 0.8);
  const centerY = info.above
    ? baseY - run.measureAscent - radius * 1.25
    : baseY + run.measureDescent + radius * 1.25;
  const strokeWidth = Math.max(radius * 0.45, 0.6);

  for (let i = 0; i < run.chars.length; i++) {
    if (run.chars[i] === " " || run.chars[i] === "\t") continue;
    const charWidth = (i + 1 < run.xPositions.length)
      ? run.xPositions[i + 1]! - run.xPositions[i]!
      : run.fontSizePx * 0.6;
    const cx = run.xPositions[i]! + charWidth / 2;
    if (info.kind === "circle") {
      parts.push(
        `<circle cx="${cx.toFixed(2)}" cy="${centerY.toFixed(2)}" r="${radius.toFixed(2)}" ` +
        `fill="none" stroke="${run.fill}" stroke-width="${strokeWidth.toFixed(2)}"/>`,
      );
    } else {
      parts.push(
        `<circle cx="${cx.toFixed(2)}" cy="${centerY.toFixed(2)}" r="${radius.toFixed(2)}" fill="${run.fill}"/>`,
      );
    }
  }
}
