/**
 * Resolves the font family for a character based on its Unicode range.
 *
 * Word uses different font slots for different scripts:
 *   - ASCII/Latin: fontNameAscii
 *   - East Asian (CJK): fontNameAsiaEast
 *   - Complex Script (Arabic, Hebrew, etc.): fontNameComplex
 *
 * If a slot is empty, falls back to theme fonts, then to a default.
 */

import type { WpsTheme, WpsThemeFontLanguage } from "../../ooxml/wps/types";

const DEFAULT_LATIN = "Calibri";
const DEFAULT_EA = "宋体";
const DEFAULT_CS = "Arial";
const FALLBACK_LATIN = "sans-serif";
const FALLBACK_EA_SERIF = "Songti SC, STSong, SimSun, 宋体, Noto Serif SC, serif";
const FALLBACK_EA_SANS = "Hiragino Sans GB, PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif";
const FALLBACK_CS = "Arial, sans-serif";

/** CJK sans-serif font names (黑体 family). Others default to serif fallback. */
const CJK_SANS_FONTS = new Set([
  "SimHei", "黑体", "Microsoft YaHei", "微软雅黑",
  "PingFang SC", "苹方-简", "Heiti SC", "STHeiti", "华文黑体",
  "冬青黑体简体中文", "Hiragino Sans GB",
  "WenQuanYi Micro Hei", "Noto Sans CJK SC", "Noto Sans SC",
  "方正黑体_GBK", "FZHei-B01",
]);

/**
 * Determine if a character code falls in the CJK range.
 */
function isCJK(code: number): boolean {
  return (
    (code >= 0x2E80 && code <= 0x9FFF) ||   // CJK Radicals, Kangxi, CJK Unified
    (code >= 0xF900 && code <= 0xFAFF) ||   // CJK Compatibility Ideographs
    (code >= 0xFE30 && code <= 0xFE4F) ||   // CJK Compatibility Forms
    (code >= 0xFF00 && code <= 0xFFEF) ||   // Halfwidth/Fullwidth Forms
    (code >= 0x20000 && code <= 0x2A6DF) || // CJK Unified Extension B
    (code >= 0x3000 && code <= 0x303F) ||   // CJK Symbols and Punctuation
    (code >= 0x3040 && code <= 0x309F) ||   // Hiragana
    (code >= 0x30A0 && code <= 0x30FF) ||   // Katakana
    (code >= 0x31F0 && code <= 0x31FF) ||   // Katakana Phonetic Extensions
    (code >= 0xAC00 && code <= 0xD7AF)      // Hangul Syllables
  );
}

/**
 * Determine if a character code falls in the complex script range.
 */
function isComplexScript(code: number): boolean {
  return (
    (code >= 0x0590 && code <= 0x07FF) ||   // Hebrew, Arabic, Syriac, Thaana
    (code >= 0x0900 && code <= 0x0DFF) ||   // Devanagari, Bengali, Gurmukhi, etc.
    (code >= 0x0E00 && code <= 0x0E7F) ||   // Thai
    (code >= 0x0E80 && code <= 0x0EFF) ||   // Lao
    (code >= 0x0F00 && code <= 0x0FFF) ||   // Tibetan
    (code >= 0x1000 && code <= 0x109F) ||   // Myanmar
    (code >= 0xFB50 && code <= 0xFDFF) ||   // Arabic Presentation Forms A
    (code >= 0xFE70 && code <= 0xFEFF)      // Arabic Presentation Forms B
  );
}

/**
 * Get theme font name for the given script category.
 */
function getThemeFont(
  category: "latin" | "eastAsia" | "cs",
  theme: WpsTheme | undefined,
): string | undefined {
  if (!theme) return undefined;
  const minor = theme.baseStyle?.fontScheme?.minorFont;
  if (!minor) return undefined;
  switch (category) {
    case "latin": return minor.latinFont?.name || undefined;
    case "eastAsia": return minor.eastAsianFont?.name || undefined;
    case "cs": return minor.complexScriptFont?.name || undefined;
  }
}

/**
 * Resolve the font family for a given character code.
 *
 * Priority: direct font slot → theme font → default font → fallback
 */
export function resolveFontFamily(
  charCode: number,
  asciiFont: string | undefined,
  eastAsiaFont: string | undefined,
  complexFont: string | undefined,
  theme: WpsTheme | undefined,
  _themeFontLang: WpsThemeFontLanguage | undefined,
): string {
  if (isCJK(charCode)) {
    const primary = eastAsiaFont || getThemeFont("eastAsia", theme) || DEFAULT_EA;
    const fallback = CJK_SANS_FONTS.has(primary) ? FALLBACK_EA_SANS : FALLBACK_EA_SERIF;
    return `${primary}, ${fallback}`;
  }
  if (isComplexScript(charCode)) {
    return pickFont(complexFont, getThemeFont("cs", theme), DEFAULT_CS, FALLBACK_CS);
  }
  // Latin / ASCII / default
  return pickFont(asciiFont, getThemeFont("latin", theme), DEFAULT_LATIN, FALLBACK_LATIN);
}

function pickFont(direct: string | undefined, themeFont: string | undefined, defaultFont: string, fallback: string): string {
  if (direct && direct.length > 0) return `${direct}, ${fallback}`;
  if (themeFont && themeFont.length > 0) return `${themeFont}, ${fallback}`;
  return `${defaultFont}, ${fallback}`;
}
