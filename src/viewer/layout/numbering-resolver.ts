/**
 * Numbering/list resolution — matches WPS autoNum pipeline.
 *
 * WPS flow (doc_viewupdater line 1525):
 *   calcAutoNumText(s, i) → text including followChar
 *   calcAutoNumInfo(s, doc, chpx, ...) → { width, height, textPoss, renderText }
 *
 * Numbering format codes (nfc):
 *   0=decimal, 1=upperRoman, 2=lowerRoman, 3=upperAlpha, 4=lowerAlpha,
 *   23=bullet, 255=none, ...
 *
 * WPS numbering text pattern (xst):
 *   Contains placeholders like %1, %2 for level counters.
 *   e.g., xst="%1." at level 0, count=1 → "1."
 */

import type { LayoutDocument } from "../document/layout-document";
import type { ResolvedPapx } from "../document/property-resolver";
import type { WpsAutoNumEntry, WpsPapxPropBag } from "../../ooxml/wps/types";
import type { FontMeasurer, ResolvedFont } from "../types";
import { resolveFontFamily } from "../document/font-resolver";
import { twipsToPixels } from "../types";

// ---------------------------------------------------------------------------
// Number format converters (WPS nfc codes)
// ---------------------------------------------------------------------------

function toDecimal(n: number): string {
  return String(n);
}

function toDecimalZero(n: number): string {
  return String(n).padStart(2, "0");
}

function toUpperRoman(n: number): string {
  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const syms = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"];
  let result = "";
  let val = n;
  for (let i = 0; i < vals.length; i++) {
    while (val >= vals[i]!) {
      result += syms[i];
      val -= vals[i]!;
    }
  }
  return result;
}

function toLowerRoman(n: number): string {
  return toUpperRoman(n).toLowerCase();
}

function toUpperAlpha(n: number): string {
  if (n <= 0) return "";
  let result = "";
  let val = n;
  while (val > 0) {
    val--;
    result = String.fromCharCode(65 + (val % 26)) + result;
    val = Math.floor(val / 26);
  }
  return result;
}

function toLowerAlpha(n: number): string {
  return toUpperAlpha(n).toLowerCase();
}

// Full-width digits (０１２３...)
function toFullWidthDigits(n: number): string {
  const digits = "０１２３４５６７８９";
  return String(n).split("").map(d => digits[parseInt(d)] ?? d).join("");
}

// Circled number (①②③...⑳)
function toCircledNum(n: number): string {
  if (n >= 1 && n <= 20) return String.fromCharCode(0x2460 + n - 1);
  return String(n);
}

// Non-repeating sequence (WPS toNoRepeatNum)
function toNoRepeatNum(n: number, seq: string[]): string {
  if (n === 0) return "0";
  if (n >= 1 && n <= seq.length) return seq[n - 1]!;
  return String(n);
}

// CJK numbering (WPS toChineseNum): 一二三...十一十二...二十...百
const CJK_DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const CJK_UNITS = ["", "十", "百", "千", "万"];
function toChineseNum(n: number): string {
  if (n === 0) return "〇";
  const convert = (val: number): string => {
    const ds = String(val).split("").reverse();
    let result = "";
    for (let i = 0; i < ds.length; i++) {
      const d = parseInt(ds[i]!);
      result = ((i === 0 && d === 0) || (i > 0 && d === 0 && parseInt(ds[i - 1]!) === 0)
        ? "" : CJK_DIGITS[d]! + (d === 0 ? CJK_UNITS[0]! : CJK_UNITS[i]!)) + result;
    }
    return result;
  };
  const wan = Math.floor(n / 10000);
  const rem = n % 10000;
  let remStr = String(rem);
  if (remStr.length < 4 && wan > 0) remStr = "0" + remStr;
  let result = wan ? convert(wan) + "万" + convert(parseInt(remStr)) : convert(n);
  if (result.startsWith("一十")) result = result.replace("一十", "十");
  return result;
}

// CJK legal numbering (WPS toChineseNum2): 壹贰叁...
const CJK_LEGAL_DIGITS = ["零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];
const CJK_LEGAL_UNITS = ["", "拾", "佰", "仟", "万"];
function toChineseLegalNum(n: number): string {
  if (n === 0) return "零";
  const convert = (val: number): string => {
    const ds = String(val).split("").reverse();
    let result = "";
    for (let i = 0; i < ds.length; i++) {
      const d = parseInt(ds[i]!);
      result = ((i === 0 && d === 0) || (i > 0 && d === 0 && parseInt(ds[i - 1]!) === 0)
        ? "" : CJK_LEGAL_DIGITS[d]! + (d === 0 ? CJK_LEGAL_UNITS[0]! : CJK_LEGAL_UNITS[i]!)) + result;
    }
    return result;
  };
  const wan = Math.floor(n / 10000);
  const rem = n % 10000;
  if (rem.toString().length < 4 && wan > 0) return convert(wan) + "万" + convert(parseInt("0" + rem));
  return wan ? convert(wan) + "万" + convert(rem) : convert(n);
}

// Tiangan (天干): 甲乙丙丁戊己庚辛壬癸
const TIANGAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
// Dizhi (地支): 子丑寅卯辰巳午未申酉戌亥
const DIZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
// Iroha katakana
const IROHA = ["ア", "イ", "ウ", "エ", "オ", "カ", "キ", "ク", "ケ", "コ", "サ", "シ", "ス", "セ", "ソ", "タ", "チ", "ツ", "テ", "ト", "ナ", "ニ", "ヌ", "ネ", "ノ", "ハ", "ヒ", "フ", "ヘ", "ホ", "マ", "ミ", "ム", "メ", "モ", "ヤ", "ユ", "ヨ", "ラ", "リ", "ル", "レ", "ロ", "ワ", "ヲ", "ン"];
// Iroha traditional
const IROHA2 = ["イ", "ロ", "ハ", "ニ", "ホ", "ヘ", "ト", "チ", "リ", "ヌ", "ル", "ヲ", "ワ", "カ", "ヨ", "タ", "レ", "ソ", "ツ", "ネ", "ナ", "ラ", "ム", "ウ", "ヰ", "ノ", "オ", "ク", "ヤ", "マ", "ケ", "フ", "コ", "エ", "テ", "ア", "サ", "キ", "ユ", "メ", "ミ", "シ", "ヱ", "ヒ", "モ", "セ", "ス", "ン"];
// Japanese legal numbering from WPS toJpLegalNum.
const JP_LEGAL_DIGITS = ["〇", "壱", "弐", "参", "四", "伍", "六", "七", "八", "九", "拾", "百", "阡", "萬", "億", "兆", "-", "."];

function toJapaneseLegalNum(n: number): string {
  if (n === 0) {
    return JP_LEGAL_DIGITS[0]!;
  }

  const text = String(n);
  let remaining = text.length % 12;
  let groupIndex = Math.floor((text.length - 1) / 12);
  let charIndex = -1;
  let wroteInGroup = false;
  let result = "";

  do {
    while (remaining > 0) {
      const digit = text[++charIndex]!;
      switch (remaining) {
        case 12:
        case 8:
        case 4:
          if (digit !== "0") {
            if (digit !== "1") result += JP_LEGAL_DIGITS[parseInt(digit, 10)]!;
            result += JP_LEGAL_DIGITS[12]!;
            wroteInGroup = true;
          }
          break;
        case 11:
        case 7:
        case 3:
          if (digit !== "0") {
            if (digit !== "1") result += JP_LEGAL_DIGITS[parseInt(digit, 10)]!;
            result += JP_LEGAL_DIGITS[11]!;
            wroteInGroup = true;
          }
          break;
        case 10:
        case 6:
        case 2:
          if (digit !== "0") {
            if (digit !== "1") result += JP_LEGAL_DIGITS[parseInt(digit, 10)]!;
            result += JP_LEGAL_DIGITS[10]!;
            wroteInGroup = true;
          }
          break;
        case 9:
          if (digit !== "0") {
            result += JP_LEGAL_DIGITS[parseInt(digit, 10)]!;
            result += JP_LEGAL_DIGITS[14]!;
          } else if (wroteInGroup) {
            result += JP_LEGAL_DIGITS[14]!;
          }
          wroteInGroup = false;
          break;
        case 5:
          if (digit !== "0") {
            result += JP_LEGAL_DIGITS[parseInt(digit, 10)]!;
            result += JP_LEGAL_DIGITS[13]!;
          } else if (wroteInGroup) {
            result += JP_LEGAL_DIGITS[13]!;
          }
          wroteInGroup = false;
          break;
        case 1:
          if (digit !== "0") {
            result += JP_LEGAL_DIGITS[parseInt(digit, 10)]!;
            wroteInGroup = true;
          }
          break;
        default:
          break;
      }
      remaining--;
    }
    remaining = 12;
  } while (groupIndex-- > 0);

  return result;
}

/**
 * WPS number format codes (nfc) → formatted string.
 * From reverse-engineered module f742 + a2c7.
 */
function formatNumber(n: number, nfc: number): string {
  switch (nfc) {
    case 0: return toDecimal(n);                       // decimal
    case 1: return toUpperRoman(n);                    // upperRoman
    case 2: return toLowerRoman(n);                    // lowerRoman
    case 3: return toUpperAlpha(n);                    // upperLetter
    case 4: return toLowerAlpha(n);                    // lowerLetter
    case 5: return toDecimal(n);                       // ordinal (simplified)
    case 6: return toDecimal(n);                       // cardinalText (simplified)
    case 7: return toDecimal(n);                       // ordinalText (simplified)
    case 9: return toChineseNum(n);                    // ideographDigital
    case 14: return toFullWidthDigits(n);              // decimalFullWidth
    case 16: return toJapaneseLegalNum(n);             // japaneseLegal
    case 18: return toCircledNum(n);                   // decimalEnclosedCircle
    case 19: return toFullWidthDigits(n);              // decimalFullWidth2
    case 20: return toNoRepeatNum(n, IROHA);           // aiueo
    case 21: return toNoRepeatNum(n, IROHA2);          // iroha
    case 22: return toDecimalZero(n);                  // decimalZero / ArabicLZ
    case 28: return toCircledNum(n);                   // circled (alternate)
    case 29: return toDecimal(n);                      // GB4 (simplified)
    case 30: return toNoRepeatNum(n, TIANGAN);         // ideographTraditional (天干)
    case 31: return toNoRepeatNum(n, DIZHI);           // ideographZodiac (地支)
    case 35: return toChineseNum(n);                   // chineseCounting
    case 37: return toChineseNum(n);                   // chineseCountingThousand
    case 38: return toChineseLegalNum(n);              // chineseLegalSimplified (壹贰叁)
    case 39: return toChineseNum(n);                   // ideographLegalTraditional
    case 43: return toNoRepeatNum(n, IROHA);           // irohaFullWidth
    default: return toDecimal(n);
  }
}

// ---------------------------------------------------------------------------
// Numbering state tracker
// ---------------------------------------------------------------------------

export interface NumberingState {
  /** Counts per listId per level. counters[listId][level] = current count */
  counters: Map<number, number[]>;
}

export function createNumberingState(): NumberingState {
  return { counters: new Map() };
}

function getRestartBarrier(levelIndex: number, levels: WpsAutoNumEntry["autoNum"]["levels"]): number {
  const level = levels[levelIndex];
  if (!level) {
    return levelIndex - 1;
  }
  if (!level.noRestart) {
    return levelIndex - 1;
  }
  if (typeof level.restartAfterLevel === "number") {
    return level.restartAfterLevel - 1;
  }
  return -1;
}

function getLogicalCounter(counter: number, startAt: number): number {
  if (counter <= 0) {
    return Math.max(0, startAt - 1);
  }
  return counter + startAt - 1;
}

/**
 * Resolve the numbering text for a paragraph.
 * Returns null if the paragraph has no numbering.
 *
 * WPS resolves numbering in calcAutoNumText (doc_viewupdater line 1753):
 *   text = s.text (xst-resolved) + followChar
 */
export function resolveNumbering(
  papx: WpsPapxPropBag,
  doc: LayoutDocument,
  state: NumberingState,
  measurer: FontMeasurer,
  effectivePapx?: Pick<ResolvedPapx, "leftIndent" | "firstLineIndent" | "tabStops">,
  fallbackFontSizePx?: number,
): {
  text: string;
  xPositions: number[];
  width: number;
  fontFamily: string;
  fontSizePx: number;
  fontWeight: string;
  fontStyle: string;
  color: string;
  isBullet: boolean;
} | null {
  const listId = papx.listId;
  const listLevel = papx.listLevel ?? 0;
  if (listId === undefined || listId < 0) return null;

  // Find the numbering definition
  const entry = findNumberingEntry(doc, listId);
  if (!entry) return null;

  const level = entry.autoNum.levels[listLevel];
  if (!level) return null;

  const isBullet = level.nfc === 23;

  // WPS Web drops bullet labels whose single-glyph xst is empty or falls in
  // the Unicode Private Use Area (Wingdings/Symbol font without the face
  // preloaded). Returning early avoids reserving space for a glyph that
  // pretty.js measures as width 0.
  if (isBullet) {
    const xst = level.xst ?? "";
    if (!xst) return null;
    if (xst.length === 1) {
      const code = xst.charCodeAt(0);
      if (code >= 0xE000 && code <= 0xF8FF) return null;
    }
  }

  // Update counter for this list/level
  if (!state.counters.has(listId)) {
    state.counters.set(listId, []);
  }
  const counters = state.counters.get(listId)!;
  const levels = entry.autoNum.levels;

  // Ensure counter array is long enough
  while (counters.length < levels.length) {
    counters.push(0);
  }

  // Reset deeper levels only when the current paragraph crosses their restart barrier.
  for (let deeperLevel = listLevel + 1; deeperLevel < levels.length; deeperLevel++) {
    const restartBarrier = getRestartBarrier(deeperLevel, levels);
    if (restartBarrier >= 0 && listLevel <= restartBarrier) {
      counters[deeperLevel] = 0;
    }
  }

  // Increment count for this level
  counters[listLevel]!++;

  // Resolve the numbering text from xst pattern
  let text: string;
  if (isBullet) {
    // Bullet: use the xst directly as the bullet character
    text = level.xst || "•";
  } else {
    // Numbered: substitute %N placeholders with formatted numbers
    text = level.xst || "%1.";
    text = text.replace(/%(\d+)/g, (_match, levelStr: string) => {
      const referencedLevel = parseInt(levelStr, 10) - 1;  // xst is 1-based
      const referencedDef = levels[referencedLevel];
      if (!referencedDef) {
        return "";
      }
      const logicalCount = getLogicalCounter(counters[referencedLevel] ?? 0, referencedDef.startAt ?? 1);
      const forceLegalDecimal = !!level.legal && referencedLevel < listLevel;
      return formatNumber(logicalCount, forceLegalDecimal ? 0 : referencedDef.nfc);
    });
  }

  // Add follow character (WPS calcAutoNumText line 1756)
  // charFollow: 0=tab, 1=space, 2=nothing
  if (level.charFollow === 0) {
    text += "\t";
  } else if (level.charFollow === 1) {
    text += " ";
  }

  // Resolve font properties for numbering
  const numChpx = level.chpx ?? {};
  // WPS unions paragraph chpx into numbering chpx at pretty.js:1428-1429 so the
  // label inherits the paragraph's font size when the numbering def omits one.
  const fontSize = numChpx.fontSizeNormal != null
    ? numChpx.fontSizeNormal / 15
    : (fallbackFontSizePx ?? 200 / 15);  // CSS px
  const bold = !!(numChpx.bold);
  const italic = !!(numChpx.italic);
  const color = numChpx.fontColor ?? "#000000";

  // Resolve font family
  const firstCharCode = text.charCodeAt(0);
  const fontFamily = resolveFontFamily(
    firstCharCode,
    doc.getFontName(numChpx.fontNameAscii),
    doc.getFontName(numChpx.fontNameAsiaEast),
    doc.getFontName(numChpx.fontNameFtcbi),
    doc.getFontName(numChpx.fontNameComplex),
    numChpx.shareHint,
    numChpx.complexScript,
    numChpx.rightToLeftText,
    doc.theme,
    doc.themeFontLang,
  );

  const font: ResolvedFont = { family: fontFamily, sizePx: fontSize, bold, italic };

  // Measure each character to get x positions (WPS calcAutoNumInfo)
  const xPositions: number[] = [];
  let totalWidth = 0;
  let visibleWidth = 0;
  for (let index = 0; index < text.length; index++) {
    const ch = text[index]!;
    xPositions.push(totalWidth);
    if (ch === "\t") {
      totalWidth += resolveNumberingTabAdvancePx(
        level.papx,
        totalWidth,
        doc.settings?.defaultTabWidth,
        effectivePapx,
      );
      continue;
    }
    const charWidth = measurer.measureChar(ch, font);
    totalWidth += charWidth;
    visibleWidth += charWidth;
  }

  const jcOffset = calcNumberingJustifyOffset(level.jc, level.charFollow === 0 ? visibleWidth : totalWidth);
  if (jcOffset !== 0) {
    for (let i = 0; i < xPositions.length; i++) {
      xPositions[i]! += jcOffset;
    }
  }

  return {
    text,
    xPositions,
    width: totalWidth,
    fontFamily,
    fontSizePx: fontSize,
    fontWeight: bold ? "bold" : "normal",
    fontStyle: italic ? "italic" : "normal",
    color: !color || color === "auto" ? "#000000" : color,
    isBullet,
  };
}

function findNumberingEntry(doc: LayoutDocument, listId: number): WpsAutoNumEntry | undefined {
  // In WPS, listId maps to the index in autoNums array
  // The actual mapping depends on the document, but typically listId = autoNum.listId
  return doc.numbering.find(entry => entry.autoNum.listId === listId);
}

function calcNumberingJustifyOffset(jc: number | undefined, width: number): number {
  if (jc === 2) {
    return -width;
  }
  if (jc === 1) {
    return -Math.floor(width / 2);
  }
  return 0;
}

function resolveNumberingTabAdvancePx(
  papx: Partial<WpsPapxPropBag> | undefined,
  currentWidth: number,
  defaultTabWidthTwips: number | undefined,
  effectivePapx?: Pick<ResolvedPapx, "leftIndent" | "firstLineIndent" | "tabStops">,
): number {
  const firstLineIndentPx = effectivePapx
    ? twipsToPixels(effectivePapx.firstLineIndent)
    : twipsToPixels(papx?.firstLineIndentAbs ?? 0);
  const leftIndentPx = effectivePapx
    ? twipsToPixels(effectivePapx.leftIndent)
    : twipsToPixels(papx?.leftIndentAbs ?? 0);
  const numOriginPx = leftIndentPx + Math.min(0, firstLineIndentPx);
  const hangingFirstTabStopX = firstLineIndentPx < 0 ? -firstLineIndentPx : undefined;

  let tabTargetX: number | undefined;
  const tabStops = effectivePapx?.tabStops ?? papx?.tabStops;
  const stops = tabStops?.stops;
  if (stops) {
    for (const stop of stops) {
      const stopPx = twipsToPixels(stop.pos) - numOriginPx;
      if (stopPx > currentWidth + 0.5) {
        tabTargetX = stopPx;
        break;
      }
    }
  }

  if (tabTargetX === undefined) {
    if (hangingFirstTabStopX !== undefined && currentWidth < hangingFirstTabStopX) {
      tabTargetX = hangingFirstTabStopX;
    } else {
      const defaultTabWidth = twipsToPixels(defaultTabWidthTwips ?? 420);
      tabTargetX = Math.ceil((currentWidth + 1) / defaultTabWidth) * defaultTabWidth;
    }
  } else if (
    hangingFirstTabStopX !== undefined
    && currentWidth < hangingFirstTabStopX
    && hangingFirstTabStopX < tabTargetX
  ) {
    tabTargetX = hangingFirstTabStopX;
  }

  return Math.max(0, tabTargetX - currentWidth);
}
