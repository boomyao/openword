/**
 * Font measurement using browser Canvas2D API.
 *
 * Measures character widths and font metrics via CanvasRenderingContext2D.measureText().
 * All returned values are in twips (1/1440 inch).
 *
 * For server-side (Bun) usage where Canvas is not available, provides a fallback
 * estimation based on font size.
 */

import type { FontMeasurer, ResolvedFont } from "../types";

// ---------------------------------------------------------------------------
// Cache key
// ---------------------------------------------------------------------------

function fontKey(font: ResolvedFont): string {
  return `${font.italic ? "i" : ""}${font.bold ? "b" : ""}${font.sizePx}|${font.family}`;
}

/**
 * Build Canvas2D font string.
 * WPS measures at 256px base, then scales: measured/256*sizePx.
 * We use 256px for measurement, matching WPS exactly.
 */
function fontCssString256(font: ResolvedFont): string {
  return `${font.italic ? "italic " : ""}${font.bold ? "bold " : ""}256px ${font.family}`;
}

// ---------------------------------------------------------------------------
// CanvasFontMeasurer (browser)
// ---------------------------------------------------------------------------

export class CanvasFontMeasurer implements FontMeasurer {
  private ctx: CanvasRenderingContext2D;
  private widthCache = new Map<string, number>();
  private metricsCache = new Map<string, { ascent: number; descent: number }>();
  private currentFontKey = "";

  constructor() {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    this.ctx = canvas.getContext("2d")!;
  }

  private setFont256(font: ResolvedFont): void {
    const key = fontKey(font);
    if (key !== this.currentFontKey) {
      this.ctx.font = fontCssString256(font);
      this.currentFontKey = key;
    }
  }

  /**
   * Measure character width in CSS pixels.
   * Matches WPS: measure at 256px, scale to actual size.
   */
  measureChar(char: string, font: ResolvedFont): number {
    const cacheKey = `${fontKey(font)}|${char}`;
    const cached = this.widthCache.get(cacheKey);
    if (cached !== undefined) return cached;

    this.setFont256(font);
    const m = this.ctx.measureText(char);
    // WPS: width_at_256 / 256 * actualSizePx → CSS pixels
    const widthPx = m.width / 256 * font.sizePx;
    this.widthCache.set(cacheKey, widthPx);
    return widthPx;
  }

  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number } {
    const key = fontKey(font);
    const cached = this.metricsCache.get(key);
    if (cached) return cached;

    this.setFont256(font);
    const m = this.ctx.measureText("Mg");
    // WPS uses tmAscent/tmDescent from font's OS/2 table for consistent metrics
    // regardless of which characters are measured. Browser's fontBoundingBox* maps to
    // the same OS/2 table data. Fall back to actualBoundingBox* for older browsers.
    const rawAscent = (m as any).fontBoundingBoxAscent ?? m.actualBoundingBoxAscent;
    const rawDescent = (m as any).fontBoundingBoxDescent ?? m.actualBoundingBoxDescent;
    // Scale from 256px measurement to actual size
    const ascent = rawAscent / 256 * font.sizePx;
    const descent = rawDescent / 256 * font.sizePx;
    const result = { ascent, descent };
    this.metricsCache.set(key, result);
    return result;
  }

  getAvgCharWidth(font: ResolvedFont): number {
    this.setFont256(font);
    const sample = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const width = this.ctx.measureText(sample).width / sample.length;
    return width / 256 * font.sizePx;
  }

  getKerningAdjustment(leftChar: string, rightChar: string, font: ResolvedFont): number {
    this.setFont256(font);
    const pairWidth = this.ctx.measureText(`${leftChar}${rightChar}`).width;
    const splitWidth = this.ctx.measureText(leftChar).width + this.ctx.measureText(rightChar).width;
    return (pairWidth - splitWidth) / 256 * font.sizePx;
  }
}

// ---------------------------------------------------------------------------
// EstimationFontMeasurer (server-side fallback)
// ---------------------------------------------------------------------------

/**
 * Estimation-based font measurer for environments without Canvas.
 * Returns widths in CSS pixels (matching WPS coordinate system).
 * WPS: CJK chars = 1em = sizePx. Latin ≈ 0.5em.
 *
 * Optionally uses WPS font table metrics (emsize, ascent, descent) for
 * accurate ascent/descent ratios when available.
 */
export class EstimationFontMeasurer implements FontMeasurer {
  private fontMetricsLookup?: (name: string) => { ascent: number; descent: number; emsize: number } | undefined;
  private metricsCache = new Map<string, { ascent: number; descent: number }>();

  /**
   * Provide a lookup function to resolve font metrics from the WPS font table.
   * This enables accurate ascent/descent based on the document's font definitions.
   */
  setFontMetricsLookup(fn: (name: string) => { ascent: number; descent: number; emsize: number } | undefined): void {
    this.fontMetricsLookup = fn;
  }

  measureChar(char: string, font: ResolvedFont): number {
    const sizePx = font.sizePx;
    const code = char.charCodeAt(0);

    // CJK characters: exactly 1em wide (matches WPS optimization)
    if (code >= 0x2E80 && code <= 0x9FFF || code >= 0xF900 && code <= 0xFAFF ||
        code >= 0x3000 && code <= 0x30FF || code >= 0xAC00 && code <= 0xD7AF ||
        code >= 0xFF00 && code <= 0xFFEF) {
      return sizePx;
    }

    // Space
    if (code === 0x20) return sizePx * 0.25;

    // Tab (will be handled specially by layout, but provide a default)
    if (code === 0x09) return sizePx * 2;

    // Latin characters average about 0.5em
    return sizePx * 0.5;
  }

  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number } {
    const key = fontKey(font);
    const cached = this.metricsCache.get(key);
    if (cached) return cached;

    // Try WPS font table metrics first
    if (this.fontMetricsLookup) {
      const fm = this.fontMetricsLookup(font.family);
      if (fm && fm.emsize > 0) {
        // Scale WPS font-table metrics from their em-size basis to the requested CSS size.
        const emSizePx = fm.emsize / 15;
        const scale = font.sizePx / emSizePx;
        const result = {
          ascent: fm.ascent / 15 * scale,
          descent: fm.descent / 15 * scale,
        };
        this.metricsCache.set(key, result);
        return result;
      }
    }

    // Fallback: ratio-based estimation
    const sizePx = font.sizePx;
    const result = {
      ascent: sizePx * 0.8,
      descent: sizePx * 0.2,
    };
    this.metricsCache.set(key, result);
    return result;
  }

  getAvgCharWidth(font: ResolvedFont): number {
    return font.sizePx * 0.5;
  }
}
