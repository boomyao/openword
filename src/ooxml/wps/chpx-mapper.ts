/**
 * Maps OOXML run properties (w:rPr children) to WPS chpxPropBag.
 */

import type { WpsChpxPropBag } from "./types";
import type { XmlNode } from "../xml/xml-reader";
import { childElements } from "../xml/node-cursor";
import { readIntegerAttribute, readOnOffAttribute, readStringAttribute } from "../xml/values";
import type { FontTableLookup } from "./font-table-builder";
import { OOXML_SHD_VAL_MAP } from "./shading-texture";

// OOXML highlight color names → CSS hex color strings
const HIGHLIGHT_COLORS: Record<string, string> = {
  yellow: "#ffff00",
  green: "#00ff00",
  cyan: "#00ffff",
  magenta: "#ff00ff",
  blue: "#0000ff",
  red: "#ff0000",
  darkBlue: "#000080",
  darkCyan: "#008080",
  darkGreen: "#008000",
  darkMagenta: "#800080",
  darkRed: "#800000",
  darkYellow: "#808000",
  darkGray: "#808080",
  lightGray: "#c0c0c0",
  black: "#000000",
  white: "#ffffff",
};

const BORDER_STYLE_MAP: Record<string, number> = {
  none: 0,
  nil: 0,
  single: 1,
  thick: 1,
  dotted: 3,
  dashed: 4,
  dotDash: 5,
  dotDotDash: 6,
  double: 7,
  triple: 8,
  thinThickSmallGap: 9,
  thickThinSmallGap: 10,
  thinThickThinSmallGap: 11,
  thinThickMediumGap: 12,
  thickThinMediumGap: 13,
  thinThickThinMediumGap: 14,
  thinThickLargeGap: 15,
  thickThinLargeGap: 16,
  thinThickThinLargeGap: 17,
  wave: 18,
  doubleWave: 19,
  dashSmallGap: 20,
  dashDotStroked: 21,
  threeDEmboss: 22,
  threeDEngrave: 23,
  outset: 24,
  inset: 24,
};

// OOXML underline val → UnderlineType enum (matches text-stream-assembler utMap & svg-decorations switch)
const UNDERLINE_TYPE_MAP: Record<string, number> = {
  single: 1, words: 2, double: 3, dotted: 4, thick: 6,
  dash: 7, dotDash: 9, dashDot: 9, dotDotDash: 10, dashDotDot: 10,
  wave: 11, dottedHeavy: 12, dashedHeavy: 13,
  dashLong: 14, dashLongHeavy: 15, dashDotHeavy: 16,
  dashDotDotHeavy: 17, wavyHeavy: 18, wavyDouble: 19,
};

// OOXML w:vertAlign superscript/subscript → WPS scriptPos
const SCRIPT_POS_MAP: Record<string, number> = {
  superscript: 1,
  subscript: 2,
};

function ooxmlColorToHex(val: string | undefined): string | undefined {
  if (!val || val === "auto") return undefined;
  // OOXML stores RGB as "RRGGBB" (no #), WPS wants "#RRGGBB"
  if (/^[0-9a-fA-F]{6}$/.test(val)) {
    return `#${val.toLowerCase()}`;
  }
  return val.startsWith("#") ? val : `#${val}`;
}

/**
 * Read OOXML w:rPr node and produce a WPS chpxPropBag.
 *
 * @param rPr  The w:rPr XML node (may be undefined)
 * @param fontLookup  Font name → font table index resolver
 */
export function readChpxFromRPr(
  rPr: XmlNode | undefined,
  fontLookup: FontTableLookup,
): WpsChpxPropBag | undefined {
  if (!rPr) return undefined;

  const bag: WpsChpxPropBag = {};
  let hasAny = false;

  for (const child of childElements(rPr)) {
    switch (child.localName) {
      case "rStyle":
        // Style ID is handled separately via style resolution, not in chpx
        break;

      case "b": {
        const val = readOnOffAttribute(child);
        bag.bold = val ? 1 : 0;
        hasAny = true;
        break;
      }
      case "bCs": {
        const val = readOnOffAttribute(child);
        bag.boldCs = val ? 1 : 0;
        hasAny = true;
        break;
      }
      case "i": {
        const val = readOnOffAttribute(child);
        bag.italic = val ? 1 : 0;
        hasAny = true;
        break;
      }
      case "iCs": {
        const val = readOnOffAttribute(child);
        bag.italicCs = val ? 1 : 0;
        hasAny = true;
        break;
      }

      case "u": {
        const uVal = readStringAttribute(child, "val");
        if (uVal && uVal !== "none") {
          bag.underline = 1;
          const mapped = UNDERLINE_TYPE_MAP[uVal];
          if (mapped !== undefined) {
            bag.underlineType = mapped;
          }
          const uColor = ooxmlColorToHex(readStringAttribute(child, "color"));
          if (uColor) bag.underlineColor = uColor;
        } else {
          bag.underline = 0;
        }
        hasAny = true;
        break;
      }

      case "strike": {
        bag.strike = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }
      case "dstrike": {
        bag.doubleStrike = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }

      case "color": {
        const hex = ooxmlColorToHex(readStringAttribute(child, "val"));
        if (hex) {
          bag.fontColor = hex;
          hasAny = true;
        }
        break;
      }

      case "highlight": {
        const hlVal = readStringAttribute(child, "val");
        if (hlVal && HIGHLIGHT_COLORS[hlVal]) {
          bag.highlightColor = HIGHLIGHT_COLORS[hlVal];
          hasAny = true;
        }
        break;
      }

      case "sz": {
        const val = readIntegerAttribute(child, "val");
        if (val !== undefined) {
          bag.fontSizeNormal = val; // native half-points; transformNativeToWeb converts to twips
          hasAny = true;
        }
        break;
      }
      case "szCs": {
        const val = readIntegerAttribute(child, "val");
        if (val !== undefined) {
          bag.fontSizeCs = val;
          hasAny = true;
        }
        break;
      }

      case "rFonts": {
        const ascii = readStringAttribute(child, "ascii");
        const eastAsia = readStringAttribute(child, "eastAsia");
        const hAnsi = readStringAttribute(child, "hAnsi");
        const cs = readStringAttribute(child, "cs");
        const hint = readStringAttribute(child, "hint");

        if (ascii) {
          const idx = fontLookup.getIndex(ascii);
          bag.fontNameAscii = idx;
          hasAny = true;
        }
        if (eastAsia) {
          const idx = fontLookup.getIndex(eastAsia);
          bag.fontNameAsiaEast = idx;
          hasAny = true;
        }
        // WPS internal slot usage matches reverse getFontIndexEx:
        // hAnsi (shared western) -> font_name_complex
        if (hAnsi) {
          const idx = fontLookup.getIndex(hAnsi);
          bag.fontNameComplex = idx;
          hasAny = true;
        }
        // cs (complex/bidi script) -> font_name_ftcbi
        if (cs) {
          const idx = fontLookup.getIndex(cs);
          bag.fontNameFtcbi = idx;
          hasAny = true;
        }
        if (hint) {
          bag.shareHint = hint === "eastAsia" ? 1 : 0;
          hasAny = true;
        }
        break;
      }

      case "caps": {
        bag.caps = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }
      case "smallCaps": {
        bag.smallCaps = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }

      case "vanish": {
        bag.vanish = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }

      case "vertAlign": {
        const val = readStringAttribute(child, "val");
        if (val && SCRIPT_POS_MAP[val] !== undefined) {
          bag.scriptPos = SCRIPT_POS_MAP[val];
          hasAny = true;
        }
        break;
      }

      case "spacing": {
        const val = readIntegerAttribute(child, "val");
        if (val !== undefined) {
          bag.spacing = val;
          hasAny = true;
        }
        break;
      }

      case "kern": {
        const val = readIntegerAttribute(child, "val");
        if (val !== undefined) {
          bag.kerning = val; // half-points
          hasAny = true;
        }
        break;
      }

      case "w": {
        const val = readIntegerAttribute(child, "val");
        if (val !== undefined) {
          bag.characterScale = val;
          hasAny = true;
        }
        break;
      }

      case "position": {
        const val = readIntegerAttribute(child, "val");
        if (val !== undefined) {
          bag.position = val;
          hasAny = true;
        }
        break;
      }

      case "lang": {
        const val = readStringAttribute(child, "val");
        const eastAsia = readStringAttribute(child, "eastAsia");
        const bidi = readStringAttribute(child, "bidi");
        if (val) { bag.language = val; hasAny = true; }
        if (eastAsia) { bag.eastAsiaLanguage = eastAsia; hasAny = true; }
        if (bidi) { bag.complexLanguage = bidi; hasAny = true; }
        break;
      }

      case "rtl": {
        bag.rightToLeftText = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "cs": {
        bag.complexScript = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "snapToGrid": {
        bag.snapToGrid = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "emboss": {
        bag.emboss = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }
      case "imprint": {
        bag.imprint = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }
      case "outline": {
        bag.outLine = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }
      case "shadow": {
        bag.shadow = readOnOffAttribute(child) ? 1 : 0;
        hasAny = true;
        break;
      }

      case "em": {
        const val = readStringAttribute(child, "val");
        if (val) {
          const map: Record<string, number> = { dot: 1, comma: 2, circle: 3, underDot: 4 };
          if (map[val] !== undefined) {
            bag.emphasisType = map[val];
            hasAny = true;
          }
        }
        break;
      }

      case "shd": {
        const fill = ooxmlColorToHex(readStringAttribute(child, "fill"));
        const color = ooxmlColorToHex(readStringAttribute(child, "color"));
        const shdVal = readStringAttribute(child, "val");
        if (fill) { bag.shadingFillColor = fill; hasAny = true; }
        if (color) { bag.shadingBackColor = color; hasAny = true; }
        if (shdVal && OOXML_SHD_VAL_MAP[shdVal] !== undefined) {
          bag.shadingTexture = OOXML_SHD_VAL_MAP[shdVal];
          hasAny = true;
        }
        break;
      }

      case "bdr": {
        const bdrColor = ooxmlColorToHex(readStringAttribute(child, "color"));
        const bdrSz = readIntegerAttribute(child, "sz");
        const bdrVal = readStringAttribute(child, "val");
        if (bdrColor) { bag.borderColor = bdrColor; hasAny = true; }
        if (bdrSz !== undefined) { bag.borderSize = bdrSz; hasAny = true; }
        if (bdrVal) {
          bag.border = bdrVal;
          bag.borderType = BORDER_STYLE_MAP[bdrVal] ?? 1;
          hasAny = true;
        }
        break;
      }

      case "sym": {
        const font = readStringAttribute(child, "font");
        const char = readStringAttribute(child, "char");
        if (font) { bag.symbolFontName = font; hasAny = true; }
        if (char) { bag.symbolChar = char; hasAny = true; }
        break;
      }

      case "eastAsianLayout": {
        const combine = readStringAttribute(child, "combine");
        if (combine === "true" || combine === "on" || combine === "1") {
          const BRACKET_MAP: Record<string, number> = { round: 1, square: 2, angle: 3, curly: 4 };
          const brackets = readStringAttribute(child, "combineBrackets");
          bag.aisanLayout = {
            type: 5,
            combine: true,
            brackets: brackets ? BRACKET_MAP[brackets] : undefined,
          };
          hasAny = true;
        }
        break;
      }

      // Revision tracking (rPrChange) is handled separately
      case "rPrChange":
        break;

      // Skip known but unmapped elements
      case "noProof":
      case "specVanish":
      case "oMath":
        break;
    }
  }

  return hasAny ? bag : undefined;
}
