/**
 * Font measurer using parsed font table data.
 *
 * Uses TTF/OTF OS/2 + hmtx table data for exact metrics,
 * matching WPS fontServer.measureFlow / checkCharHorizonAdv.
 *
 * Falls back to canvas measurement for fonts not loaded in the font server.
 */

import type { FontMeasurer, ResolvedFont } from "../types";
import type { FontServer } from "./font-server";

// ---------------------------------------------------------------------------
// Cache key
// ---------------------------------------------------------------------------

function fontKey(font: ResolvedFont): string {
  return `${font.italic ? "i" : ""}${font.bold ? "b" : ""}${font.sizePx}|${font.family}`;
}

// ---------------------------------------------------------------------------
// FontTableMeasurer
// ---------------------------------------------------------------------------

export class FontTableMeasurer implements FontMeasurer {
  private widthCache = new Map<string, number>();
  private metricsCache = new Map<string, { ascent: number; descent: number }>();

  constructor(
    private fontServer: FontServer,
    /** Fallback measurer for fonts not in the font server (e.g. CanvasFontMeasurer). */
    private fallback: FontMeasurer,
  ) {}

  /**
   * Measure character width in CSS px.
   *
   * Uses hmtx table advance width when available (exact match to WPS checkCharHorizonAdv).
   * Falls back to canvas measurement for unknown fonts.
   */
  measureChar(char: string, font: ResolvedFont): number {
    const cacheKey = `${fontKey(font)}|${char}`;
    const cached = this.widthCache.get(cacheKey);
    if (cached !== undefined) return cached;

    const charCode = char.charCodeAt(0);
    const fontName = this.extractFontName(font.family);
    const width = this.fontServer.getCharWidth(fontName, font.sizePx, charCode);

    let result: number;
    if (width >= 0) {
      result = width;
    } else {
      // Font not loaded or glyph not found — use fallback
      result = this.fallback.measureChar(char, font);
    }

    this.widthCache.set(cacheKey, result);
    return result;
  }

  /**
   * Get font ascent/descent in CSS px.
   *
   * Uses OS/2 usWinAscent/usWinDescent (matches browser fontBoundingBox and WPS tmAscent/tmDescent).
   * Falls back to canvas measurement for unknown fonts.
   */
  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number } {
    const key = fontKey(font);
    const cached = this.metricsCache.get(key);
    if (cached) return cached;

    const fontName = this.extractFontName(font.family);
    const metrics = this.fontServer.getFontMetrics(fontName, font.sizePx);

    let result: { ascent: number; descent: number };
    if (metrics) {
      result = metrics;
    } else {
      result = this.fallback.getFontMetrics(font);
    }

    this.metricsCache.set(key, result);
    return result;
  }

  getAvgCharWidth(font: ResolvedFont): number | undefined {
    const fontName = this.extractFontName(font.family);
    const rawMetrics = this.fontServer.getRawMetrics(fontName);
    if (rawMetrics) {
      return this.fontServer.getAvgCharWidth(fontName, font.sizePx);
    }
    return this.fallback.getAvgCharWidth?.(font);
  }

  getKerningAdjustment(leftChar: string, rightChar: string, font: ResolvedFont): number | undefined {
    const leftCode = leftChar.codePointAt(0);
    const rightCode = rightChar.codePointAt(0);
    if (leftCode === undefined || rightCode === undefined) {
      return undefined;
    }
    const fontName = this.extractFontName(font.family);
    const rawMetrics = this.fontServer.getRawMetrics(fontName);
    if (rawMetrics) {
      return this.fontServer.getKerning(fontName, font.sizePx, leftCode, rightCode);
    }
    return this.fallback.getKerningAdjustment?.(leftChar, rightChar, font);
  }

  /** Extract primary font family name from CSS font-family string. */
  private extractFontName(family: string): string {
    return (family.split(",")[0] ?? "").replace(/'/g, "").trim();
  }
}
