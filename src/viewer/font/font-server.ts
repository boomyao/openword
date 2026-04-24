/**
 * Font server — manages loaded fonts and provides metrics/width lookups.
 *
 * Mirrors WPS fontServer functionality:
 *   - measureFlow(font) → {fontMeasure: {nEMSize, nAscent, nDescent, nHeight, nDescentPading}}
 *   - checkCharHorizonAdv(fontFamily, charCode) → advance width in font units
 *
 * Usage:
 *   const server = new FontServer();
 *   await server.loadFont("SimSun", arrayBuffer);
 *   const metrics = server.getFontMetrics("SimSun", 16); // {ascent, descent} in CSS px
 *   const width = server.getCharWidth("SimSun", 16, 0x4E2D); // CSS px
 */

import { parseTTF, type ParsedFont, type FontMetrics } from "./ttf-parser";

// ---------------------------------------------------------------------------
// Font entry
// ---------------------------------------------------------------------------

interface FontEntry {
  parsed: ParsedFont;
  metrics: FontMetrics;
}

// ---------------------------------------------------------------------------
// FontServer
// ---------------------------------------------------------------------------

export class FontServer {
  private fonts = new Map<string, FontEntry>();
  /** Font name aliases (e.g. "宋体" → "SimSun") */
  private aliases = new Map<string, string>();

  /**
   * Load and parse a font file.
   * @param name - Font family name to register (e.g. "SimSun", "宋体")
   * @param buffer - Raw TTF/OTF/TTC file data
   */
  loadFont(name: string, buffer: ArrayBuffer): void {
    const parsed = parseTTF(buffer);
    this.fonts.set(name, { parsed, metrics: parsed.metrics });
  }

  /** Register an alias so lookups for `alias` resolve to `target`. */
  addAlias(alias: string, target: string): void {
    this.aliases.set(alias, target);
  }

  /** Resolve font name through alias chain. */
  private resolve(name: string): FontEntry | undefined {
    let entry = this.fonts.get(name);
    if (entry) return entry;
    const alias = this.aliases.get(name);
    if (alias) return this.fonts.get(alias);
    // Try case-insensitive match
    const lower = name.toLowerCase();
    for (const [k, v] of this.fonts) {
      if (k.toLowerCase() === lower) return v;
    }
    return undefined;
  }

  /** Check if a font is loaded. */
  hasFont(name: string): boolean {
    return this.resolve(name) !== undefined;
  }

  /**
   * Get font metrics scaled to a CSS px font size.
   * WPS uses OS/2 usWinAscent/usWinDescent for line height (matches browser fontBoundingBox).
   */
  getFontMetrics(name: string, sizePx: number): { ascent: number; descent: number } | null {
    const entry = this.resolve(name);
    if (!entry) return null;
    const m = entry.metrics;
    const scale = sizePx / m.unitsPerEm;
    return {
      ascent: m.winAscent * scale,
      descent: m.winDescent * scale,
    };
  }

  /**
   * Get raw font metrics (in font units). Matches WPS fontServer.measureFlow().
   */
  getRawMetrics(name: string): FontMetrics | null {
    const entry = this.resolve(name);
    return entry ? entry.metrics : null;
  }

  /**
   * Get character advance width in CSS px.
   * WPS: checkCharHorizonAdv reads hmtx table → advance in font units, then scales.
   *
   * @returns Width in CSS px, or -1 if font not loaded or glyph not found.
   */
  getCharWidth(name: string, sizePx: number, charCode: number): number {
    const entry = this.resolve(name);
    if (!entry) return -1;
    const advance = entry.parsed.getCharAdvance(charCode);
    if (advance === 0) return -1;
    return advance * sizePx / entry.metrics.unitsPerEm;
  }

  /**
   * Get kerning adjustment between two characters in CSS px.
   * Returns 0 when the font is unavailable or the pair is not kerned.
   */
  getKerning(name: string, sizePx: number, leftCharCode: number, rightCharCode: number): number {
    const entry = this.resolve(name);
    if (!entry) return 0;
    const adjustment = entry.parsed.getKerningAdjustment(leftCharCode, rightCharCode);
    if (adjustment === 0) return 0;
    return adjustment * sizePx / entry.metrics.unitsPerEm;
  }

  /**
   * Check if the font has a glyph for the given character code.
   */
  hasGlyph(name: string, charCode: number): boolean {
    const entry = this.resolve(name);
    if (!entry) return false;
    return entry.parsed.hasGlyph(charCode);
  }

  /**
   * Get avgCharWidth in CSS px (WPS uses this for auto-spacing gap).
   */
  getAvgCharWidth(name: string, sizePx: number): number {
    const entry = this.resolve(name);
    if (!entry) return sizePx * 0.5;
    return entry.metrics.avgCharWidth * sizePx / entry.metrics.unitsPerEm;
  }

  /** List all loaded font names. */
  getLoadedFonts(): string[] {
    return [...this.fonts.keys()];
  }

  /**
   * Register standard DOCX font name aliases.
   * Each alias maps to the first available target in priority order:
   * system fonts > bundled open-source fonts.
   */
  registerDefaultAliases(): void {
    for (const [alias, targets] of DEFAULT_FONT_ALIASES) {
      if (this.fonts.has(alias)) continue; // Already loaded as primary name
      for (const target of targets) {
        if (this.fonts.has(target)) {
          this.aliases.set(alias, target);
          break;
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Default font name mappings: DOCX font name → open-source font name
// ---------------------------------------------------------------------------

/**
 * Maps DOCX font names to available font targets in priority order.
 * System fonts (if loaded) take precedence over bundled open-source fonts.
 *
 * Format: [aliasName, [target1 (highest priority), target2, ...]]
 */
export const DEFAULT_FONT_ALIASES: ReadonlyArray<[string, string[]]> = [
  // CJK Sans-Serif: system Hiragino Sans GB > Noto Sans SC
  ["SimHei",             ["Hiragino Sans GB", "Noto Sans SC"]],
  ["黑体",               ["Hiragino Sans GB", "Noto Sans SC"]],
  ["Microsoft YaHei",   ["PingFang SC", "Hiragino Sans GB", "Noto Sans SC"]],
  ["微软雅黑",           ["PingFang SC", "Hiragino Sans GB", "Noto Sans SC"]],
  ["Microsoft YaHei Light", ["PingFang SC", "Hiragino Sans GB", "Noto Sans SC"]],
  ["微软雅黑 Light",     ["PingFang SC", "Hiragino Sans GB", "Noto Sans SC"]],
  ["PingFang SC",       ["PingFang SC", "Hiragino Sans GB", "Noto Sans SC"]],
  ["苹方-简",           ["PingFang SC", "Hiragino Sans GB", "Noto Sans SC"]],
  ["Heiti SC",          ["Hiragino Sans GB", "Noto Sans SC"]],
  ["STHeiti",           ["Hiragino Sans GB", "Noto Sans SC"]],
  ["华文黑体",           ["Hiragino Sans GB", "Noto Sans SC"]],
  ["冬青黑体简体中文",    ["Hiragino Sans GB", "Noto Sans SC"]],
  ["WenQuanYi Micro Hei", ["Hiragino Sans GB", "Noto Sans SC"]],
  ["Noto Sans CJK SC",  ["Hiragino Sans GB", "Noto Sans SC"]],

  // CJK Serif: system Songti SC > Noto Serif SC
  ["SimSun",            ["Songti SC", "Noto Serif SC"]],
  ["宋体",               ["Songti SC", "Noto Serif SC"]],
  ["NSimSun",           ["Songti SC", "Noto Serif SC"]],
  ["新宋体",             ["Songti SC", "Noto Serif SC"]],
  ["SimSun-ExtB",       ["Songti SC", "Noto Serif SC"]],
  ["STSong",            ["Songti SC", "Noto Serif SC"]],
  ["华文宋体",           ["Songti SC", "Noto Serif SC"]],
  ["Noto Serif CJK SC", ["Songti SC", "Noto Serif SC"]],

  // CJK Kai: system Songti SC (closest) > Noto Serif SC
  ["KaiTi",             ["Songti SC", "Noto Serif SC"]],
  ["楷体",               ["Songti SC", "Noto Serif SC"]],
  ["STKaiti",           ["Songti SC", "Noto Serif SC"]],
  ["华文楷体",           ["Songti SC", "Noto Serif SC"]],
  ["KaiTi_GB2312",      ["Songti SC", "Noto Serif SC"]],
  ["楷体_GB2312",        ["Songti SC", "Noto Serif SC"]],

  // CJK FangSong: system Songti SC (closest) > Noto Serif SC
  ["FangSong",          ["Songti SC", "Noto Serif SC"]],
  ["仿宋",               ["Songti SC", "Noto Serif SC"]],
  ["FangSong_GB2312",   ["Songti SC", "Noto Serif SC"]],
  ["仿宋_GB2312",        ["Songti SC", "Noto Serif SC"]],
  ["STFangsong",        ["Songti SC", "Noto Serif SC"]],
  ["华文仿宋",           ["Songti SC", "Noto Serif SC"]],

  // Sans-Serif Western: system Arial > Liberation Sans
  ["Helvetica",         ["Arial", "Liberation Sans"]],
  ["Helvetica Neue",    ["Arial", "Liberation Sans"]],
  ["Verdana",           ["Arial", "Liberation Sans"]],
  ["Tahoma",            ["Arial", "Liberation Sans"]],
  ["Calibri",           ["Arial", "Liberation Sans"]],
  ["Segoe UI",          ["Arial", "Liberation Sans"]],
  ["Trebuchet MS",      ["Arial", "Liberation Sans"]],
  ["Century Gothic",    ["Arial", "Liberation Sans"]],

  // Serif Western: system Times New Roman > Liberation Serif
  ["Georgia",           ["Times New Roman", "Liberation Serif"]],
  ["Cambria",           ["Times New Roman", "Liberation Serif"]],
  ["Book Antiqua",      ["Times New Roman", "Liberation Serif"]],
  ["Palatino Linotype", ["Times New Roman", "Liberation Serif"]],
  ["Garamond",          ["Times New Roman", "Liberation Serif"]],

  // Monospace: system Courier New > Liberation Mono
  ["Courier",           ["Courier New", "Liberation Mono"]],
  ["Consolas",          ["Courier New", "Liberation Mono"]],
  ["Lucida Console",    ["Courier New", "Liberation Mono"]],

  // FangZheng (方正) fonts: system Songti SC > Noto Serif SC
  ["方正小标宋简体",      ["Songti SC", "Noto Serif SC"]],
  ["FZXiaoBiaoSong-B05S", ["Songti SC", "Noto Serif SC"]],
  ["方正小标宋_GBK",      ["Songti SC", "Noto Serif SC"]],
  ["FZXBSK--GBK1-0",    ["Songti SC", "Noto Serif SC"]],
  ["方正书宋_GBK",        ["Songti SC", "Noto Serif SC"]],
  ["FZShuSong-Z01",     ["Songti SC", "Noto Serif SC"]],
  ["方正书宋简体",        ["Songti SC", "Noto Serif SC"]],
  ["方正仿宋_GBK",        ["Songti SC", "Noto Serif SC"]],
  ["FZFangSong-Z02",    ["Songti SC", "Noto Serif SC"]],
  ["方正楷体_GBK",        ["Songti SC", "Noto Serif SC"]],
  ["FZKai-Z03",         ["Songti SC", "Noto Serif SC"]],
  ["方正黑体_GBK",        ["Hiragino Sans GB", "Noto Sans SC"]],
  ["FZHei-B01",         ["Hiragino Sans GB", "Noto Sans SC"]],
];
