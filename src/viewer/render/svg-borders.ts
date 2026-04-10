/**
 * SVG paragraph border and shading rendering.
 *
 * Matches WPS renderPapxBorder (doc_canvas_manager lines 6349-6600).
 * Renders all 25 WPS border styles (module 968d) as SVG elements.
 *
 * WPS 968d module style IDs (verified from WPS UI: pc.d51969ce line 93940-93953):
 * 0=none, 1=single/thick, 3=dotted, 4=dashed, 5=dotDash,
 * 6=dotDotDash, 7=double, 8=triple,
 * 9=thinThickSmallGap, 10=thickThinSmallGap,
 * 11=thinThickThinSmallGap, 12=thinThickMediumGap,
 * 13=thickThinMediumGap, 14=thinThickThinMediumGap,
 * 15=thinThickLargeGap, 16=thickThinLargeGap,
 * 17=thinThickThinLargeGap, 18=wave, 19=doubleWave,
 * 20=dashSmallGap, 21=dashDotStroked, 22=threeDEmboss,
 * 23=threeDEngrave, 24=outset/inset
 */

import type { LayoutBorder, LayoutLine } from "../types";
import { generateShadingPatternSvg } from "../../ooxml/wps/shading-texture";

/**
 * Render paragraph borders for a line to SVG string parts.
 * Called per-line during SVG generation.
 */
export function renderBordersToString(parts: string[], line: LayoutLine): void {
  const { rect } = line;
  const beforeSpace = line.isParaFirst ? line.beforeSpace : 0;
  const afterSpace = line.isParaLast ? line.afterSpace : 0;
  const borderAndShadingTop = rect.top - (line.borderTop ? 0 : beforeSpace);
  const borderAndShadingBottom = rect.top + rect.height + (line.borderBottom ? 0 : afterSpace);

  // WPS borderAndShdRect (app-ready-common line 68404): extends border/shading rect
  // to cover full paragraph width when first-line indent is set.
  // Positive indent on first line → extend left; negative (hanging) on non-first → extend left.
  const fli = line.firstLineIndentPx ?? 0;
  let bsrLeft = rect.left;
  let bsrWidth = rect.width;
  if (fli > 0 && line.isParaFirst) {
    bsrLeft -= fli;
    bsrWidth += fli;
  } else if (fli < 0 && !line.isParaFirst) {
    bsrLeft += fli; // fli is negative, so this extends left
    bsrWidth -= fli;
  }

  // Shading background (render behind text)
  // WPS _doRenderColorBlock (line 7262): extends shading rect by 5.5px left/right when
  // paragraph has borders (fi() check), and adds +1px to bottom.
  if (line.shadingPattern || line.shadingColor) {
    const hasBorder = !!(line.borderTop || line.borderBottom || line.borderLeft || line.borderRight);
    const shdExt = hasBorder ? 5.5 : 0;
    const shdLeft = bsrLeft - shdExt;
    const shdWidth = bsrWidth + shdExt * 2;
    const shdBottom = borderAndShadingBottom + 1; // WPS: d.bottom += 1

    if (line.shadingPattern) {
      const pat = generateShadingPatternSvg(
        line.shadingPattern.texture,
        line.shadingPattern.back,
        line.shadingPattern.fill,
      );
      if (pat) {
        parts.push(`<defs>${pat.defsSvg}</defs>`);
        parts.push(
          `<rect x="${shdLeft.toFixed(2)}" y="${borderAndShadingTop.toFixed(2)}" ` +
          `width="${shdWidth.toFixed(2)}" height="${(shdBottom - borderAndShadingTop).toFixed(2)}" ` +
          `fill="url(#${pat.patternId})"/>`,
        );
      }
    } else if (line.shadingColor) {
      parts.push(
        `<rect x="${shdLeft.toFixed(2)}" y="${borderAndShadingTop.toFixed(2)}" ` +
        `width="${shdWidth.toFixed(2)}" height="${(shdBottom - borderAndShadingTop).toFixed(2)}" ` +
        `fill="${line.shadingColor}"/>`,
      );
    }
  }

  // Top border (first line of paragraph)
  if (line.borderTop) {
    const y = borderAndShadingTop - line.borderTop.spacePx - getRenderedBorderSpanPx(line.borderTop) / 2;
    renderHorizontalBorder(parts, line.borderTop, bsrLeft, bsrLeft + bsrWidth, y);
  }

  // Bottom border (last line of paragraph)
  if (line.borderBottom) {
    const y = borderAndShadingBottom + line.borderBottom.spacePx + getRenderedBorderSpanPx(line.borderBottom) / 2;
    renderHorizontalBorder(parts, line.borderBottom, bsrLeft, bsrLeft + bsrWidth, y);
  }

  // Left border
  if (line.borderLeft) {
    const x = bsrLeft - line.borderLeft.spacePx - getRenderedBorderSpanPx(line.borderLeft) / 2;
    renderVerticalBorder(parts, line.borderLeft, x, borderAndShadingTop, borderAndShadingBottom);
  }

  // Right border
  if (line.borderRight) {
    const x = bsrLeft + bsrWidth + line.borderRight.spacePx + getRenderedBorderSpanPx(line.borderRight) / 2;
    renderVerticalBorder(parts, line.borderRight, x, borderAndShadingTop, borderAndShadingBottom);
  }
}

function getRenderedBorderSpanPx(border: LayoutBorder): number {
  const { style, widthPx } = border;
  if (style >= 7 && style <= 17) {
    const subs = computeSubWidths(style, widthPx);
    const count = SUB_COUNT[style] ?? 1;
    let total = 0;
    for (let i = 0; i < count; i++) total += subs[i] ?? 0;
    return total || widthPx;
  }
  if (style === 19) {
    return Math.max(widthPx * 2, 2) + widthPx;
  }
  if (style === 21 || style === 22) {
    const subs = computeSubWidths(style, widthPx);
    const count = SUB_COUNT[style] ?? 1;
    let total = 0;
    for (let i = 0; i < count; i++) total += subs[i] ?? 0;
    return total || widthPx;
  }
  return widthPx;
}

// ---------------------------------------------------------------------------
// Multi-line sub-width patterns (from WPS dn() function, module 968d)
//
// Each border style has up to 5 sub-lines. The arrays define:
// - subWidths: relative width of each sub-line/gap position
// - drawMask: which positions are lines (true) vs gaps (false)
//
// For styles with sub-widths that depend on the total width,
// the function computes them dynamically.
// ---------------------------------------------------------------------------

/** Number of sub-entries per style (WPS en[] array). */
const SUB_COUNT = [0, 1, 1, 1, 1, 1, 1, 3, 5, 3, 3, 5, 3, 3, 5, 3, 3, 5, 1, 1, 1, 3, 3, 1, 1, 1];

/** Which sub-positions are drawn (WPS tn[][] array). */
const DRAW_MASK: boolean[][] = [
  [true, false, false, false, false],  // 0  none
  [true, false, false, false, false],  // 1  single-line
  [true, false, false, false, false],  // 2  single-line
  [true, false, false, false, false],  // 3  single-line
  [true, false, false, false, false],  // 4  single-line
  [true, false, false, false, false],  // 5  single-line
  [true, false, false, false, false],  // 6  single-line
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
  [true, false, false, false, false],  // 18 wave
  [true, false, false, false, false],  // 19 doubleWave
  [true, false, false, false, false],  // 20 dashSmallGap
  [true, true, true, false, false],    // 21 dashDotStroked
  [true, true, true, false, false],    // 22 threeDEmboss
  [true, false, false, false, false],  // 23 threeDEngrave
  [true, false, false, false, false],  // 24 outset
  [true, false, false, false, false],  // 25 inset
];

const DASH_SMALL_GAP_TEXTURE_TILE = 8;
const DASH_SMALL_GAP_TEXTURE_SUMS = new Set([1, 3, 4, 5, 6, 7, 9, 11, 12, 13, 14]);

function buildDashSmallGapPatternId(
  color: string,
  start: number,
  center: number,
  end: number,
  isVertical: boolean,
): string {
  const normalizedColor = color.replace(/[^a-zA-Z0-9_-]/g, "");
  return `ltx-${normalizedColor}-${Math.round(start * 100)}-${Math.round(center * 100)}-${Math.round(end * 100)}-${isVertical ? "v" : "h"}`;
}

function pushDashSmallGapPattern(parts: string[], patternId: string, color: string): void {
  let pixels = "";
  for (let y = 0; y < DASH_SMALL_GAP_TEXTURE_TILE; y += 1) {
    for (let x = 0; x < DASH_SMALL_GAP_TEXTURE_TILE; x += 1) {
      if (DASH_SMALL_GAP_TEXTURE_SUMS.has(x + y)) {
        pixels += `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`;
      }
    }
  }

  parts.push(
    `<defs><pattern id="${patternId}" width="${DASH_SMALL_GAP_TEXTURE_TILE}" height="${DASH_SMALL_GAP_TEXTURE_TILE}" ` +
    `patternTransform="rotate(0)" patternUnits="userSpaceOnUse">` +
    `<rect width="${DASH_SMALL_GAP_TEXTURE_TILE}" height="${DASH_SMALL_GAP_TEXTURE_TILE}" fill="#ffffff"/>` +
    `${pixels}</pattern></defs>`,
  );
}

/**
 * Compute sub-widths for multi-line border styles (WPS dn() function).
 * Returns array of 5 sub-widths in CSS px.
 * @param style WPS border style ID
 * @param w total border width in CSS px
 */
function computeSubWidths(style: number, w: number): number[] {
  // Matches WPS dn() function exactly (doc_canvas_manager line 2298-2347).
  // WPS cn() constants: "75"→1px, "150"→2px, "75150"→(w>=4?2:1)px
  switch (style) {
    case 7: // double: line-gap-line (WPS st.g)
      return [w, w, w, 0, 0];
    case 8: // triple: line-gap-line-gap-line (WPS st.y)
      return [w, w, w, w, w];

    case 9: // WPS st.u
      return [w, 1, 1, 0, 0];
    case 10: // WPS st.r
      return [1, 1, w, 0, 0];
    case 11: // thinThickThinSmallGap (WPS st.x): 1px-1px-thick-1px-1px
      return [1, 1, w, 1, 1];

    case 12: // WPS st.t
      return [w, w / 2, w / 2, 0, 0];
    case 13: // WPS st.q
      return [w / 2, w / 2, w, 0, 0];
    case 14: // thinThickThinMediumGap (WPS st.w)
      return [w / 2, w / 2, w, w / 2, w / 2];

    case 15: // WPS st.s
      return [2, w, 1, 0, 0];
    case 16: // WPS st.p
      return [1, w, 2, 0, 0];
    case 17: // thinThickThinLargeGap (WPS st.v): 1px-gap(w)-2px-gap(w)-1px
      return [1, w, 2, w, 1];

    case 21: // dashDotStroked (WPS st.i)
    case 22: { // threeDEmboss (WPS st.j)
      const g = w >= 4 ? 2 : 1;
      return [g, w, g, 0, 0];
    }

    default:
      return [w, 0, 0, 0, 0];
  }
}

// ---------------------------------------------------------------------------
// 3D color helpers — WPS En() / Ln() (doc_canvas_manager line 2861-2924)
// ---------------------------------------------------------------------------

/** Darken a color by halving its RGB values (WPS Ln()). */
function darkenColor(color: string): string {
  const hex = color.startsWith("#") ? color.slice(1) : color;
  if (hex.length < 6) return color;
  const r = Math.floor(parseInt(hex.slice(0, 2), 16) / 2);
  const g = Math.floor(parseInt(hex.slice(2, 4), 16) / 2);
  const b = Math.floor(parseInt(hex.slice(4, 6), 16) / 2);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/**
 * WPS En() — 3D border color with HSL-based luminance shift.
 * Levels: 0=lightest (no shift), 1=medium (-40), 2=darkest (-80)
 */
function en3DColor(color: string, level: number): string {
  const hex = color.startsWith("#") ? color.slice(1) : color;
  if (hex.length < 6) return color;
  let r = parseInt(hex.slice(0, 2), 16);
  let g = parseInt(hex.slice(2, 4), 16);
  let b = parseInt(hex.slice(4, 6), 16);

  // Special case for black
  if (r === 0 && g === 0 && b === 0) {
    if (level === 1) { r = g = b = 128; }      // medium gray
    else if (level === 0) { r = g = b = 192; }  // light gray
    // level 2: stays black
  } else {
    // RGB → HSL
    const rf = r / 255, gf = g / 255, bf = b / 255;
    const cMax = Math.max(rf, gf, bf), cMin = Math.min(rf, gf, bf);
    let hue = 0, sat = 0;
    const lum = (cMax + cMin) / 2;
    if (Math.abs(cMax - cMin) >= 1e-5) {
      if (Math.abs(cMax - rf) < 1e-5 && gf >= bf) hue = 60 * (gf - bf) / (cMax - cMin);
      else if (Math.abs(cMax - rf) < 1e-5 && gf < bf) hue = 60 * (gf - bf) / (cMax - cMin) + 360;
      else if (Math.abs(cMax - gf) < 1e-5) hue = 60 * (bf - rf) / (cMax - cMin) + 120;
      else if (Math.abs(cMax - bf) < 1e-5) hue = 60 * (rf - gf) / (cMax - cMin) + 240;
      if (lum > 0 && lum <= 0.5) sat = (cMax - cMin) / (cMax + cMin);
      else if (lum > 0.5) sat = (cMax - cMin) / (2 - (cMax + cMin));
    }
    const lumPct = 100 * Math.max(0, Math.min(1, lum));
    const satPct = 100 * Math.max(0, Math.min(1, sat));

    // Luminance shift
    let h = Math.ceil(2.4 * lumPct + 0.5);
    if (h < 40) h += 80;
    else if (h < 120) h += 40;
    if (level === 2) h -= 80;       // darkest
    else if (level === 1) h -= 40;  // medium
    // level 0: no shift (lightest)
    const newLum = h / 2.4;

    // HSL → RGB
    const s2 = satPct / 100, l2 = newLum / 100;
    if (s2 === 0) {
      r = g = b = Math.ceil(255 * l2 + 0.5);
    } else {
      const q = l2 < 0.5 ? l2 + l2 * s2 : l2 + s2 - l2 * s2;
      const p = 2 * l2 - q;
      const hk = [hue / 360 + 1 / 3, hue / 360, hue / 360 - 1 / 3];
      for (let i = 0; i < 3; i++) {
        if (hk[i]! < 0) hk[i]! += 1;
        if (hk[i]! > 1) hk[i]! -= 1;
        if (6 * hk[i]! < 1) hk[i] = p + 6 * (q - p) * hk[i]!;
        else if (2 * hk[i]! < 1) hk[i] = q;
        else if (3 * hk[i]! < 2) hk[i] = p + (q - p) * (2 / 3 - hk[i]!) * 6;
        else hk[i] = p;
      }
      r = Math.ceil(255 * hk[0]! + 0.5);
      g = Math.ceil(255 * hk[1]! + 0.5);
      b = Math.ceil(255 * hk[2]! + 0.5);
    }
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
  }
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/**
 * Get sub-line color for 3D emboss/engrave effects (WPS En() function).
 * threeDEmboss (22): sub0→darkest(2), sub1→medium(1), sub2→lightest(0)
 * dashDotStroked (21): sub0→lightest(0), sub1→medium(1), sub2→darkest(2)
 */
function get3DSubColor(color: string, subIndex: number, style: number): string {
  if (style === 22) { // threeDEmboss: sub0=dark, sub1=medium, sub2=light
    return en3DColor(color, subIndex === 0 ? 2 : subIndex === 2 ? 0 : 1);
  } else if (style === 21) { // dashDotStroked: sub0=light, sub1=medium, sub2=dark
    return en3DColor(color, subIndex === 0 ? 0 : subIndex === 2 ? 2 : 1);
  }
  return color;
}

// ---------------------------------------------------------------------------
// Border style rendering (horizontal)
// ---------------------------------------------------------------------------

export function renderHorizontalBorder(
  parts: string[], border: LayoutBorder,
  x1: number, x2: number, y: number,
): void {
  const { style, widthPx: w, color } = border;

  switch (style) {
    case 0: // none
      return;

    case 1: // single/thick — solid line
      pushLine(parts, x1, y, x2, y, w, color);
      break;

    case 3: // dotted — WPS Dn(): An(e, a, [3, 1], ...) → dash [3w, w]
      pushLine(parts, x1, y, x2, y, w, color, `${(w * 3).toFixed(2)},${w.toFixed(2)}`);
      break;

    case 4: // dashed — WPS Dn(): An(e, a, [4, 4], ...) → dash [4w, 4w]
      pushLine(parts, x1, y, x2, y, w, color, `${(w * 4).toFixed(2)},${(w * 4).toFixed(2)}`);
      break;

    case 5: // dotDash — WPS Dn(): An(e, a, [7, 3, 3, 3], ...)
      pushLine(parts, x1, y, x2, y, w, color,
        `${(w * 7).toFixed(2)},${(w * 3).toFixed(2)},${(w * 3).toFixed(2)},${(w * 3).toFixed(2)}`);
      break;

    case 6: // dotDotDash — WPS Dn(): An(e, a, [6, 2, 2, 2, 2, 2], ...)
      pushLine(parts, x1, y, x2, y, w, color,
        `${(w * 6).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)}`);
      break;

    case 7: // double — WPS: 2 parallel lines via multiline sub-widths
    case 8: // triple — WPS: 3 parallel lines
    case 9: case 10: case 11: // small gap variants
    case 12: case 13: case 14: // medium gap variants
    case 15: case 16: case 17: // large gap variants
      renderMultiLineH(parts, x1, x2, y, w, color, style);
      break;

    case 18: // wave
      pushWavyBorder(parts, x1, y, x2, w, color, false);
      break;

    case 19: { // doubleWave — two wavy lines
      const offset = Math.max(w * 2, 2);
      pushWavyBorder(parts, x1, y - offset / 2, x2, w, color, false);
      pushWavyBorder(parts, x1, y + offset / 2, x2, w, color, false);
      break;
    }

    case 20: { // dashSmallGap — WPS uses a solid stroke with a texture pattern
      const patternId = buildDashSmallGapPatternId(color, x1, y, x2, false);
      pushDashSmallGapPattern(parts, patternId, color);
      pushLine(parts, x1, y, x2, y, w, `url(#${patternId})`);
      break;
    }

    case 21: // dashDotStroked — 3 sub-lines with 3D color
    case 22: // threeDEmboss — 3 sub-lines with 3D color
      render3DMultiLineH(parts, x1, x2, y, w, color, style);
      break;

    case 23: // threeDEngrave — WPS st.m: darken when isFirstRow/isFirstCol (always true for para borders)
      pushLine(parts, x1, y, x2, y, w, darkenColor(color));
      break;

    case 24: // outset/inset — WPS st.k: darken when NOT isFirstRow/isFirstCol (never for para borders)
      pushLine(parts, x1, y, x2, y, w, color);
      break;

    default:
      pushLine(parts, x1, y, x2, y, w, color);
      break;
  }
}

// ---------------------------------------------------------------------------
// Border style rendering (vertical)
// ---------------------------------------------------------------------------

export function renderVerticalBorder(
  parts: string[], border: LayoutBorder,
  x: number, y1: number, y2: number,
): void {
  const { style, widthPx: w, color } = border;

  switch (style) {
    case 0:
      return;

    case 1: // single/thick
      pushLine(parts, x, y1, x, y2, w, color);
      break;

    case 3: // dotted
      pushLine(parts, x, y1, x, y2, w, color, `${(w * 3).toFixed(2)},${w.toFixed(2)}`);
      break;

    case 4: // dashed
      pushLine(parts, x, y1, x, y2, w, color, `${(w * 4).toFixed(2)},${(w * 4).toFixed(2)}`);
      break;

    case 5: // dotDash
      pushLine(parts, x, y1, x, y2, w, color,
        `${(w * 7).toFixed(2)},${(w * 3).toFixed(2)},${(w * 3).toFixed(2)},${(w * 3).toFixed(2)}`);
      break;

    case 6: // dotDotDash
      pushLine(parts, x, y1, x, y2, w, color,
        `${(w * 6).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)},${(w * 2).toFixed(2)}`);
      break;

    case 7: case 8: case 9: case 10: case 11:
    case 12: case 13: case 14:
    case 15: case 16: case 17:
      renderMultiLineV(parts, x, y1, y2, w, color, style);
      break;

    case 18:
      pushWavyBorder(parts, y1, x, y2, w, color, true);
      break;

    case 19: {
      const offset = Math.max(w * 2, 2);
      pushWavyBorder(parts, y1, x - offset / 2, y2, w, color, true);
      pushWavyBorder(parts, y1, x + offset / 2, y2, w, color, true);
      break;
    }

    case 20: { // dashSmallGap
      const patternId = buildDashSmallGapPatternId(color, y1, x, y2, true);
      pushDashSmallGapPattern(parts, patternId, color);
      pushLine(parts, x, y1, x, y2, w, `url(#${patternId})`);
      break;
    }

    case 21: case 22:
      render3DMultiLineV(parts, x, y1, y2, w, color, style);
      break;

    case 23: // threeDEngrave: darken for para borders (isFirstRow/Col always true)
      pushLine(parts, x, y1, x, y2, w, darkenColor(color));
      break;
    case 24: // outset/inset: normal for para borders (isFirstRow/Col always true)
      pushLine(parts, x, y1, x, y2, w, color);
      break;

    default:
      pushLine(parts, x, y1, x, y2, w, color);
      break;
  }
}

// ---------------------------------------------------------------------------
// Multi-line border rendering
// ---------------------------------------------------------------------------

/** Render a multi-line horizontal border using sub-width patterns from WPS dn(). */
function renderMultiLineH(
  parts: string[], x1: number, x2: number, y: number,
  w: number, color: string, style: number,
): void {
  const subs = computeSubWidths(style, w);
  const count = SUB_COUNT[style] ?? 1;
  const mask = DRAW_MASK[style];
  // Compute total height to center the multi-line group on y
  let totalH = 0;
  for (let i = 0; i < count; i++) totalH += subs[i]!;
  let curY = y - totalH / 2;
  for (let i = 0; i < count; i++) {
    const sw = subs[i]!;
    if (mask && mask[i] && sw > 0) {
      pushLine(parts, x1, curY + sw / 2, x2, curY + sw / 2, sw, color);
    }
    curY += sw;
  }
}

/** Render a multi-line vertical border using sub-width patterns. */
function renderMultiLineV(
  parts: string[], x: number, y1: number, y2: number,
  w: number, color: string, style: number,
): void {
  const subs = computeSubWidths(style, w);
  const count = SUB_COUNT[style] ?? 1;
  const mask = DRAW_MASK[style];
  let totalW = 0;
  for (let i = 0; i < count; i++) totalW += subs[i]!;
  let curX = x - totalW / 2;
  for (let i = 0; i < count; i++) {
    const sw = subs[i]!;
    if (mask && mask[i] && sw > 0) {
      pushLine(parts, curX + sw / 2, y1, curX + sw / 2, y2, sw, color);
    }
    curX += sw;
  }
}

/** Render a 3D multi-line horizontal border (styles 21, 22). */
function render3DMultiLineH(
  parts: string[], x1: number, x2: number, y: number,
  w: number, color: string, style: number,
): void {
  const subs = computeSubWidths(style, w);
  const count = SUB_COUNT[style] ?? 1;
  const mask = DRAW_MASK[style];
  let totalH = 0;
  for (let i = 0; i < count; i++) totalH += subs[i]!;
  let curY = y - totalH / 2;
  let lineIdx = 0;
  for (let i = 0; i < count; i++) {
    const sw = subs[i]!;
    if (mask && mask[i] && sw > 0) {
      const c = get3DSubColor(color, lineIdx, style);
      pushLine(parts, x1, curY + sw / 2, x2, curY + sw / 2, sw, c);
      lineIdx++;
    }
    curY += sw;
  }
}

/** Render a 3D multi-line vertical border (styles 21, 22). */
function render3DMultiLineV(
  parts: string[], x: number, y1: number, y2: number,
  w: number, color: string, style: number,
): void {
  const subs = computeSubWidths(style, w);
  const count = SUB_COUNT[style] ?? 1;
  const mask = DRAW_MASK[style];
  let totalW = 0;
  for (let i = 0; i < count; i++) totalW += subs[i]!;
  let curX = x - totalW / 2;
  let lineIdx = 0;
  for (let i = 0; i < count; i++) {
    const sw = subs[i]!;
    if (mask && mask[i] && sw > 0) {
      const c = get3DSubColor(color, lineIdx, style);
      pushLine(parts, curX + sw / 2, y1, curX + sw / 2, y2, sw, c);
      lineIdx++;
    }
    curX += sw;
  }
}

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

function pushLine(
  parts: string[],
  x1: number, y1: number, x2: number, y2: number,
  width: number, color: string, dashArray?: string,
): void {
  let s = `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${color}" stroke-width="${width.toFixed(2)}"`;
  if (dashArray) s += ` stroke-dasharray="${dashArray}"`;
  s += "/>";
  parts.push(s);
}

function pushWavyBorder(
  parts: string[],
  start: number, center: number, end: number,
  width: number, color: string, isVertical: boolean,
): void {
  const step = 3;
  let d: string;
  if (isVertical) {
    const sx = Math.round(center) + 1;
    const sy = Math.round(start) + 1;
    d = `M${sx},${sy} q2,1.5 0,3`;
    let remaining = (end - start) - step;
    while (remaining > step) {
      d += " t0,3";
      remaining -= step;
    }
  } else {
    const sx = Math.round(start) + 1;
    const sy = Math.round(center) + 1;
    d = `M${sx},${sy} q1.5,2 3,0`;
    let remaining = (end - start) - step;
    while (remaining > step) {
      d += " t3,0";
      remaining -= step;
    }
  }
  parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width.toFixed(2)}"/>`);
}
