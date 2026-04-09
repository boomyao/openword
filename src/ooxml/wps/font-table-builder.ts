/**
 * Builds a WPS font table from OOXML font definitions.
 *
 * WPS references fonts by integer index into a font table array.
 * This builder collects font names during parsing and assigns indices.
 */

import type { FontDefinitionIR } from "../ir/document";
import type { WpsFontDef, WpsFontMeasure, WpsFontTable } from "./types";

/**
 * Lookup interface for resolving font names to table indices.
 */
export interface FontTableLookup {
  /** Get or create the index for a font name. */
  getIndex(name: string): number;
  /** Get the index if already registered, or undefined. */
  findIndex(name: string): number | undefined;
}

/**
 * Reserved font indices used by WPS for theme-linked fonts.
 * These are high-bit encoded: 0x2_0007 = majorHAnsi, etc.
 */
export const RESERVED_FONT_MAJOR_HANSI = 0x20007;
export const RESERVED_FONT_MAJOR_EASTASIA = 0x20006;
export const RESERVED_FONT_MINOR_HANSI = 0x20007;
export const RESERVED_FONT_MINOR_CS = 0x20005;

/**
 * Approximate font metrics for common fonts, measured in font design units
 * (typically at 2048 units per em). These help the WPS layout engine
 * calculate correct line heights when actual font files aren't available.
 */
const KNOWN_FONT_MEASURES: Record<string, WpsFontMeasure> = {
  "Times New Roman": { ascent: 1825, descent: 443, height: 2355, external: 87, internal: 0, realHeight: 2268, emsize: 2048 },
  "宋体": { ascent: 859, descent: 141, height: 1000, external: 0, internal: 0, realHeight: 1000, emsize: 256 },
  "SimSun": { ascent: 859, descent: 141, height: 1000, external: 0, internal: 0, realHeight: 1000, emsize: 256 },
  "仿宋_GB2312": { ascent: 859, descent: 141, height: 1000, external: 0, internal: 0, realHeight: 1000, emsize: 256 },
  "仿宋": { ascent: 859, descent: 141, height: 1000, external: 0, internal: 0, realHeight: 1000, emsize: 256 },
  "黑体": { ascent: 859, descent: 141, height: 1000, external: 0, internal: 0, realHeight: 1000, emsize: 256 },
  "SimHei": { ascent: 859, descent: 141, height: 1000, external: 0, internal: 0, realHeight: 1000, emsize: 256 },
  "楷体": { ascent: 859, descent: 141, height: 1000, external: 0, internal: 0, realHeight: 1000, emsize: 256 },
  "方正小标宋简体": { ascent: 859, descent: 141, height: 1000, external: 0, internal: 0, realHeight: 1000, emsize: 256 },
  "Calibri": { ascent: 1536, descent: 369, height: 2048, external: 143, internal: 0, realHeight: 1905, emsize: 2048 },
  "Arial": { ascent: 1854, descent: 434, height: 2355, external: 67, internal: 0, realHeight: 2288, emsize: 2048 },
};

export class FontTableBuilder implements FontTableLookup {
  private fonts: WpsFontDef[] = [];
  private nameToIndex = new Map<string, number>();
  private sourceFonts = new Map<string, FontDefinitionIR>();

  constructor(fontDefinitions: FontDefinitionIR[] = []) {
    for (const font of fontDefinitions) {
      this.sourceFonts.set(font.name, font);
    }
  }

  /**
   * Register a font and return its index.
   * If the font is already registered, returns the existing index.
   */
  getIndex(name: string): number {
    const existing = this.nameToIndex.get(name);
    if (existing !== undefined) return existing;
    const index = this.fonts.length;
    const sourceFont = this.sourceFonts.get(name);
    this.fonts.push({
      name,
      altName: sourceFont?.altName,
      measure: KNOWN_FONT_MEASURES[name],
    });
    this.nameToIndex.set(name, index);
    return index;
  }

  findIndex(name: string): number | undefined {
    return this.nameToIndex.get(name);
  }

  /**
   * Produce the final WPS font table.
   */
  build(): WpsFontTable {
    return {
      reservedFonts: [
        RESERVED_FONT_MAJOR_HANSI,
        RESERVED_FONT_MAJOR_EASTASIA,
        RESERVED_FONT_MINOR_HANSI,
        RESERVED_FONT_MINOR_CS,
      ],
      fonts: [...this.fonts],
    };
  }
}
