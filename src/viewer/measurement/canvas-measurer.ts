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
import { TWIPS_PER_PT } from "../types";

// ---------------------------------------------------------------------------
// Cache key
// ---------------------------------------------------------------------------

function fontKey(font: ResolvedFont): string {
  return `${font.italic ? "i" : ""}${font.bold ? "b" : ""}${font.sizePt}|${font.family}`;
}

function fontCssString(font: ResolvedFont): string {
  return `${font.italic ? "italic " : ""}${font.bold ? "bold " : ""}${font.sizePt}px ${font.family}`;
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

  private setFont(font: ResolvedFont): void {
    const key = fontKey(font);
    if (key !== this.currentFontKey) {
      this.ctx.font = fontCssString(font);
      this.currentFontKey = key;
    }
  }

  measureChar(char: string, font: ResolvedFont): number {
    const cacheKey = `${fontKey(font)}|${char}`;
    const cached = this.widthCache.get(cacheKey);
    if (cached !== undefined) return cached;

    this.setFont(font);
    const m = this.ctx.measureText(char);
    // Convert pixels to twips: pixels * (1440 / 96) = pixels * 15
    const widthTwips = m.width * 15;
    this.widthCache.set(cacheKey, widthTwips);
    return widthTwips;
  }

  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number } {
    const key = fontKey(font);
    const cached = this.metricsCache.get(key);
    if (cached) return cached;

    this.setFont(font);
    const m = this.ctx.measureText("Mg");
    const ascent = m.actualBoundingBoxAscent * 15;  // px to twips
    const descent = m.actualBoundingBoxDescent * 15;
    const result = { ascent, descent };
    this.metricsCache.set(key, result);
    return result;
  }
}

// ---------------------------------------------------------------------------
// EstimationFontMeasurer (server-side fallback)
// ---------------------------------------------------------------------------

/**
 * Estimation-based font measurer for environments without Canvas.
 * Uses average character width ratios (Latin ≈ 0.5em, CJK ≈ 1.0em).
 */
export class EstimationFontMeasurer implements FontMeasurer {
  measureChar(char: string, font: ResolvedFont): number {
    const emTwips = font.sizePt * TWIPS_PER_PT;
    const code = char.charCodeAt(0);

    // CJK characters are roughly 1em wide
    if (code >= 0x2E80 && code <= 0x9FFF || code >= 0xF900 && code <= 0xFAFF ||
        code >= 0x3000 && code <= 0x30FF || code >= 0xAC00 && code <= 0xD7AF ||
        code >= 0xFF00 && code <= 0xFFEF) {
      return emTwips;
    }

    // Space
    if (code === 0x20) return emTwips * 0.25;

    // Tab (will be handled specially by layout, but provide a default)
    if (code === 0x09) return emTwips * 2;

    // Latin characters average about 0.5em
    return emTwips * 0.5;
  }

  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number } {
    const emTwips = font.sizePt * TWIPS_PER_PT;
    return {
      ascent: emTwips * 0.8,
      descent: emTwips * 0.2,
    };
  }
}
