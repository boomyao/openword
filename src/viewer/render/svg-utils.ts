/**
 * SVG rendering utilities shared across renderers.
 *
 * - Bold CJK stroke width calculation (from WPS _calcStrokeWidth)
 * - CJK character detection
 * - XML escaping
 * - Font-size formatting
 */

export const SVG_NS = "http://www.w3.org/2000/svg";
export const XLINK_NS = "http://www.w3.org/1999/xlink";

/**
 * WPS _calcStrokeWidth (doc_canvas_manager lines 1599-1624).
 * At scale=1: picks bracket by Math.round(size), computes width.toFixed(2),
 * clamps to [min=0.50, max=bracket.max].
 * Returns string (already formatted) for SVG attribute.
 */
export function calcBoldStrokeWidth(sizePx: number): string {
  if (sizePx <= 0) return "0";
  const n = sizePx; // scale=1
  const min = 0.5;
  let width: number;
  let max: number;
  const rounded = Math.round(n);
  if (rounded <= 20) {
    width = parseFloat((0.4 * n / 20).toFixed(2));
    max = 1;
  } else if (rounded <= 48) {
    width = parseFloat((1.2 * n / 48).toFixed(2));
    max = 2;
  } else {
    width = parseFloat((1.5 * n / 128).toFixed(2));
    max = 4;
  }
  width = Math.max(width, min);
  width = Math.min(width, max);
  return String(width);
}

/**
 * Check if character is CJK (for stroke-based bold rendering).
 */
export function isCJKChar(code: number): boolean {
  return (
    (code >= 0x2E80 && code <= 0x9FFF) ||
    (code >= 0xF900 && code <= 0xFAFF) ||
    (code >= 0x3040 && code <= 0x30FF) ||
    (code >= 0xAC00 && code <= 0xD7AF) ||
    (code >= 0xFF00 && code <= 0xFFEF) ||
    (code >= 0x3000 && code <= 0x303F)
  );
}

export function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * WPS getFontNameForRender (app-ready-common line 83437):
 * Wraps font names containing spaces/parens in single quotes for SVG font-family.
 * Also strips any embedded double quotes (getFixFontFamilyName line 74782).
 */
export function fixFontFamilyName(name: string): string {
  return name.split(",").map(part => {
    const cleaned = part.trim().replace(/"/g, "");
    return /[\s()+]/.test(cleaned) ? `'${cleaned}'` : cleaned;
  }).join(", ");
}
