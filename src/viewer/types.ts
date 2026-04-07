/**
 * Core types for the standalone DOCX → SVG viewer.
 *
 * These types define the data structures flowing between layers:
 *   LayoutDocument → LayoutEngine → SVG Renderer
 *
 * Units: all coordinates are in **twips** (1/1440 inch) during layout,
 * converted to pixels at render time via `twipsToPixels()`.
 */

// ---------------------------------------------------------------------------
// Font & Measurement
// ---------------------------------------------------------------------------

export interface ResolvedFont {
  family: string;
  sizePt: number;           // point size (e.g. 12)
  bold: boolean;
  italic: boolean;
}

export interface GlyphMetrics {
  width: number;            // character width in twips
  ascent: number;           // above baseline in twips
  descent: number;          // below baseline in twips
}

export interface FontMeasurer {
  measureChar(char: string, font: ResolvedFont): number;  // returns width in twips
  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number };
}

// ---------------------------------------------------------------------------
// Layout output
// ---------------------------------------------------------------------------

export interface LayoutGlyph {
  position: number;         // document position in text stream
  char: string;
  x: number;                // x offset within line (twips, from content left)
  width: number;            // character width (twips)
  font: ResolvedFont;
  color: string;            // CSS color string
  underline?: boolean;
  strike?: boolean;
  bold?: boolean;
  italic?: boolean;
}

export interface LayoutLine {
  range: { begin: number; end: number };
  rect: { left: number; top: number; width: number; height: number };
  baseline: number;         // Y offset from line top to baseline (twips)
  ascent: number;
  descent: number;
  glyphs: LayoutGlyph[];
  isParaFirst: boolean;
  isParaLast: boolean;
  alignment: number;        // 0=left, 1=center, 2=right, 3=justify
  beforeSpace: number;      // paragraph spacing before (twips)
  afterSpace: number;       // paragraph spacing after (twips)
}

export interface LayoutPage {
  pageIndex: number;
  sectionIndex: number;
  pageWidth: number;        // twips
  pageHeight: number;       // twips
  contentRect: {            // content area within page (twips)
    left: number;
    top: number;
    width: number;
    height: number;
  };
  lines: LayoutLine[];
  headerLines?: LayoutLine[];
  footerLines?: LayoutLine[];
}

// ---------------------------------------------------------------------------
// Section geometry
// ---------------------------------------------------------------------------

export interface SectionGeometry {
  pageWidth: number;        // twips
  pageHeight: number;
  marginLeft: number;
  marginRight: number;
  marginTop: number;
  marginBottom: number;
  headerDistance: number;
  footerDistance: number;
  contentWidth: number;     // = pageWidth - marginLeft - marginRight
  contentHeight: number;    // = pageHeight - marginTop - marginBottom
}

// ---------------------------------------------------------------------------
// Conversion utilities
// ---------------------------------------------------------------------------

/** Twips per point (1pt = 20 twips). */
export const TWIPS_PER_PT = 20;

/** Convert twips to pixels at 96 DPI. */
export function twipsToPixels(twips: number): number {
  return twips / 1440 * 96;
}

/** Convert pixels to twips at 96 DPI. */
export function pixelsToTwips(px: number): number {
  return px / 96 * 1440;
}

/** Convert half-points (used in OOXML) to points. */
export function halfPointsToPt(hp: number): number {
  return hp / 2;
}

/** Convert EMU to twips. */
export function emuToTwips(emu: number): number {
  return Math.round(emu / 635);
}
