/**
 * Resolve a single WPS-style font face for a character.
 *
 * WPS does not hand the browser a long CSS fallback chain and let the browser
 * decide. It first picks a concrete font slot for the character, then resolves
 * that slot to one family name that is measured and rendered consistently.
 *
 * Our standalone viewer stores the OOXML slots as:
 *   - asciiFont   -> rFonts.ascii
 *   - eastAsiaFont -> rFonts.eastAsia
 *   - hAnsiFont   -> rFonts.hAnsi (stored in fontNameComplex)
 *   - complexFont -> rFonts.cs (stored in fontNameFtcbi)
 *
 * Shared / mixed-script characters follow the document hint:
 *   - shareHint = 1 ("eastAsia")  -> prefer East Asian slot
 *   - otherwise                   -> prefer hAnsi slot
 */

import type { WpsTheme, WpsThemeFontLanguage } from "../../ooxml/wps/types";
import { resolveWpsRenderFamily } from "../font/wps-web-font-common";

const DEFAULT_LATIN = "Calibri";
const DEFAULT_EA = "宋体";
const DEFAULT_COMPLEX = "Arial";
const WPS_LEGACY_CJK_CONCRETE_FALLBACK = "Arial Unicode MS";
const SHARE_HINT_EAST_ASIA = 1;
const LEGACY_CJK_ARIAL_UNICODE_FALLBACK_FAMILIES = new Set([
  "楷体_GB2312",
  "方正楷体_GBK",
  "方正黑体_GBK",
]);

type FontSlot = "ascii" | "eastAsia" | "hAnsi" | "complex";

interface NormalizedFontSlots {
  ascii: string;
  eastAsia: string;
  hAnsi: string;
  complex: string;
}

function normalizeFamilyName(name: string | undefined): string | undefined {
  const normalized = name?.trim();
  return normalized ? normalized : undefined;
}

/**
 * WPS splits plain ASCII letters from shared western characters.
 * Digits / punctuation typically follow the shared western (hAnsi) slot.
 */
function isAsciiLetter(code: number): boolean {
  return (code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a);
}

function isAscii(code: number): boolean {
  return code >= 0x00 && code <= 0x7f;
}

function isAsciiWhitespace(code: number): boolean {
  return code === 0x09 || code === 0x20;
}

function isCJK(code: number): boolean {
  return (
    (code >= 0x2E80 && code <= 0x9FFF) ||
    (code >= 0xF900 && code <= 0xFAFF) ||
    (code >= 0xFE30 && code <= 0xFE4F) ||
    (code >= 0xFF00 && code <= 0xFFEF) ||
    (code >= 0x20000 && code <= 0x2A6DF) ||
    (code >= 0x3000 && code <= 0x303F) ||
    (code >= 0x3040 && code <= 0x309F) ||
    (code >= 0x30A0 && code <= 0x30FF) ||
    (code >= 0x31F0 && code <= 0x31FF) ||
    (code >= 0xAC00 && code <= 0xD7AF)
  );
}

function isComplexScript(code: number): boolean {
  return (
    (code >= 0x0590 && code <= 0x07FF) ||
    (code >= 0x0900 && code <= 0x0DFF) ||
    (code >= 0x0E00 && code <= 0x0EFF) ||
    (code >= 0x0F00 && code <= 0x109F) ||
    (code >= 0xFB50 && code <= 0xFDFF) ||
    (code >= 0xFE70 && code <= 0xFEFF)
  );
}

function isPlaceholderEmSpace(code: number): boolean {
  return code === 0x2003;
}

function getThemeFont(
  category: "latin" | "eastAsia" | "cs",
  theme: WpsTheme | undefined,
): string | undefined {
  if (!theme) return undefined;
  const minor = theme.baseStyle?.fontScheme?.minorFont;
  if (!minor) return undefined;
  switch (category) {
    case "latin":
      return minor.latinFont?.name || undefined;
    case "eastAsia":
      return minor.eastAsianFont?.name || undefined;
    case "cs":
      return minor.complexScriptFont?.name || undefined;
  }
}

function normalizeSlots(
  asciiFont: string | undefined,
  eastAsiaFont: string | undefined,
  hAnsiFont: string | undefined,
  complexFont: string | undefined,
  theme: WpsTheme | undefined,
): NormalizedFontSlots {
  const themeLatin = getThemeFont("latin", theme);
  const themeEastAsia = getThemeFont("eastAsia", theme);
  const themeComplex = getThemeFont("cs", theme);

  const asciiName = normalizeFamilyName(asciiFont);
  const eastAsiaName = normalizeFamilyName(eastAsiaFont);
  const hAnsiName = normalizeFamilyName(hAnsiFont);
  const complexName = normalizeFamilyName(complexFont);

  // WPS resolves slot fallbacks through explicit rFonts slots before theme fonts.
  const ascii = asciiName || hAnsiName || eastAsiaName || themeLatin || themeEastAsia || DEFAULT_LATIN;
  const eastAsia = eastAsiaName || hAnsiName || asciiName || themeEastAsia || themeLatin || DEFAULT_EA;
  const hAnsi = hAnsiName || asciiName || eastAsiaName || themeLatin || themeEastAsia || DEFAULT_LATIN;
  const complex = complexName || hAnsiName || asciiName || eastAsiaName || themeComplex || themeLatin || themeEastAsia || DEFAULT_COMPLEX;

  return { ascii, eastAsia, hAnsi, complex };
}

function chooseSlot(
  charCode: number,
  shareHint: number | undefined,
  complexScript: boolean | undefined,
  rightToLeftText: boolean | undefined,
): FontSlot {
  if (isCJK(charCode)) return "eastAsia";
  if (isComplexScript(charCode) || complexScript || rightToLeftText) return "complex";
  if (isAsciiLetter(charCode)) return "ascii";
  if (shareHint === SHARE_HINT_EAST_ASIA && isAsciiWhitespace(charCode)) return "eastAsia";
  if (!isAscii(charCode) && shareHint === SHARE_HINT_EAST_ASIA) return "eastAsia";
  return "hAnsi";
}

function resolveSlotFamily(slot: FontSlot, slots: NormalizedFontSlots): string {
  switch (slot) {
    case "eastAsia":
      return slots.eastAsia || slots.hAnsi || slots.ascii || slots.complex || DEFAULT_EA;
    case "complex":
      return slots.complex || slots.hAnsi || slots.ascii || slots.eastAsia || DEFAULT_COMPLEX;
    case "hAnsi":
      return slots.hAnsi || slots.ascii || slots.eastAsia || slots.complex || DEFAULT_LATIN;
    case "ascii":
    default:
      return slots.ascii || slots.hAnsi || slots.eastAsia || slots.complex || DEFAULT_LATIN;
  }
}

function shouldUseConcreteArialFallback(
  slot: FontSlot,
  asciiFont: string | undefined,
  eastAsiaFont: string | undefined,
  complexFont: string | undefined,
  hAnsiFont: string | undefined,
  theme: WpsTheme | undefined,
): boolean {
  if (slot !== "ascii" && slot !== "hAnsi") {
    return false;
  }

  const hasExplicitSlot =
    normalizeFamilyName(asciiFont)
    || normalizeFamilyName(eastAsiaFont)
    || normalizeFamilyName(hAnsiFont)
    || normalizeFamilyName(complexFont);
  if (hasExplicitSlot) {
    return false;
  }

  const themeLatin = normalizeFamilyName(getThemeFont("latin", theme));
  return !themeLatin || themeLatin === "Calibri";
}

function shouldUseArialUnicodeFallbackForLegacyCjkFamily(
  family: string | undefined,
  charCode: number,
): boolean {
  const normalized = normalizeFamilyName(family);
  if (!normalized || !LEGACY_CJK_ARIAL_UNICODE_FALLBACK_FAMILIES.has(normalized)) {
    return false;
  }
  return !isComplexScript(charCode);
}

export function resolveFontFamily(
  charCode: number,
  asciiFont: string | undefined,
  eastAsiaFont: string | undefined,
  complexFont: string | undefined,
  hAnsiFont: string | undefined,
  shareHint: number | undefined,
  complexScript: boolean | undefined,
  rightToLeftText: boolean | undefined,
  theme: WpsTheme | undefined,
  _themeFontLang: WpsThemeFontLanguage | undefined,
): string {
  // WPS Web renders form placeholder EM SPACE runs with a western face
  // even when the surrounding run is East Asian themed. The source page
  // WPS Web/KDocs emits these U+2003 placeholders as separate Arial runs.
  if (isPlaceholderEmSpace(charCode)) {
    return "Arial";
  }

  const slots = normalizeSlots(asciiFont, eastAsiaFont, hAnsiFont, complexFont, theme);
  const slot = chooseSlot(charCode, shareHint, complexScript, rightToLeftText);
  if (shouldUseConcreteArialFallback(slot, asciiFont, eastAsiaFont, complexFont, hAnsiFont, theme)) {
    return "Arial";
  }
  const family = resolveSlotFamily(slot, slots);
  if (shouldUseArialUnicodeFallbackForLegacyCjkFamily(family, charCode)) {
    return WPS_LEGACY_CJK_CONCRETE_FALLBACK;
  }
  return resolveWpsRenderFamily(family) ?? family;
}
