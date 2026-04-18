/**
 * Generates WPS document output from a parsed OOXML DocumentIR.
 *
 * Orchestrates: font table, styles, numbering, text stream assembly
 * (with range tracking), sections, settings, theme → WpsDocumentOutput.
 */

import type { BorderDefIR, DocumentIR, HeaderFooterReferenceIR, NumberingDefinitionIR, SectionPropertiesIR, StyleDefinitionIR, ThemeDefinitionIR } from "../ir/document";
import { FontTableBuilder } from "./font-table-builder";
import { buildStyleIdMap, resolveStyleRef, type StyleIdMap } from "./style-id-map";
import { assembleTextStream } from "./text-stream-assembler";
import type {
  WpsAnchorRange,
  WpsAutoNumEntry,
  WpsChpxPropBag,
  WpsDocumentData,
  WpsDocumentOutput,
  WpsHdrFtrRange,
  WpsHeaderFootersDef,
  WpsNumLevel,
  WpsPapxPropBag,
  WpsRangeClasses,
  WpsSectionProps,
  WpsSectionRange,
  WpsSettings,
  WpsStyleDef,
  WpsStyleProps,
  WpsTheme,
  WpsThemeColorScheme,
  WpsThemeFontScheme,
  WpsBorderDef,
  WpsPageBorderDef,
  WpsPageBorderSide,
} from "./types";

// ---------------------------------------------------------------------------
// Style conversion
// ---------------------------------------------------------------------------

const STYLE_FAMILY_MAP: Record<string, number> = {
  paragraph: 1,
  character: 2,
  table: 3,
  numbering: 4,
};

function resolveThemeFontName(themeVal: string | undefined, theme: ThemeDefinitionIR | null): string | undefined {
  if (!themeVal || !theme) return undefined;
  switch (themeVal) {
    case "majorHAnsi": case "majorAscii": return theme.majorLatinFont;
    case "majorEastAsia": return theme.majorEaFont;
    case "majorBidi": return theme.majorCsFont;
    case "minorHAnsi": case "minorAscii": return theme.minorLatinFont;
    case "minorEastAsia": return theme.minorEaFont;
    case "minorBidi": return theme.minorCsFont;
    default: return undefined;
  }
}

function convertStyle(
  style: StyleDefinitionIR,
  fontBuilder: FontTableBuilder,
  theme: ThemeDefinitionIR | null,
  styleIdMap: StyleIdMap,
): WpsStyleDef {
  const props: WpsStyleProps = {};

  if (style.paragraphProperties || style.resolvedParagraphProperties) {
    // Keep style papx scoped to the style's own declarations when possible.
    // The layout property resolver already walks basedOn chains; feeding it
    // pre-resolved paragraph maps bakes Normal spacing into derived styles.
    const raw = style.paragraphProperties ?? style.resolvedParagraphProperties ?? {};
    props.papx = convertStylePapx(raw);
  }
  if (style.resolvedRunProperties || style.runProperties) {
    const raw = style.resolvedRunProperties ?? style.runProperties ?? {};
    props.chpx = convertStyleChpx(raw, fontBuilder, theme);
  }

  // WPS SDK's getNormalStyle() calls findStyle(0) — the default paragraph
  // style must have id=0.  Other styles keep their parsed numeric IDs.
  const family = style.type ? (STYLE_FAMILY_MAP[style.type] ?? 1) : 1;
  const numericId = styleIdMap.get(style.id) ?? 0;

  // Propagate basedOn → baseStyle into papx and chpx so the property resolver
  // can traverse the style chain for contextual spacing and font inheritance.
  const baseStyleRef = resolveStyleRef(styleIdMap, style.basedOn);
  if (baseStyleRef) {
    if (props.papx) props.papx.baseStyle = baseStyleRef;
    if (props.chpx) props.chpx.baseStyle = baseStyleRef;
  }

  return {
    id: numericId,
    family,
    name: style.name ?? style.id,
    flags: style.isDefault ? 260 : 0,
    priority: 0,
    apply: true,
    hide: false,
    visible: !style.isDefault,
    nextStyle: resolveStyleRef(styleIdMap, style.next),
    props,
  };
}

function convertStylePapx(raw: Record<string, string>): Partial<WpsPapxPropBag> {
  const papx: Partial<WpsPapxPropBag> = {};

  if (raw["jc"]) {
    const map: Record<string, number> = { left: 0, start: 0, center: 1, right: 2, end: 2, both: 3, distribute: 4 };
    if (map[raw["jc"]] !== undefined) papx.alignMode = map[raw["jc"]];
  }
  if (raw["keepNext"]) papx.keepNext = raw["keepNext"] === "1" || raw["keepNext"] === "true";
  if (raw["keepLines"]) papx.keepLines = raw["keepLines"] === "1" || raw["keepLines"] === "true";
  if (raw["widowControl"]) papx.windowControl = raw["widowControl"] === "1" || raw["widowControl"] === "true";
  if (raw["snapToGrid"]) papx.snapToGrid = raw["snapToGrid"] === "1" || raw["snapToGrid"] === "true";
  if (raw["pageBreakBefore"]) papx.pageBreakBefore = raw["pageBreakBefore"] === "1" || raw["pageBreakBefore"] === "true";
  if (raw["contextualSpacing"]) papx.contextualSpacing = raw["contextualSpacing"] === "1" || raw["contextualSpacing"] === "true";
  if (raw["autoSpaceDN"]) papx.autoSpaceDn = raw["autoSpaceDN"] === "1" || raw["autoSpaceDN"] === "true";
  if (raw["autoSpaceDE"]) papx.autoSpaceDE = raw["autoSpaceDE"] === "1" || raw["autoSpaceDE"] === "true";
  if (raw["overflowPunct"]) papx.overflowPunct = raw["overflowPunct"] === "1" || raw["overflowPunct"] === "true";
  if (raw["kinsoku"]) papx.kinsoku = raw["kinsoku"] === "1" || raw["kinsoku"] === "true";
  if (raw["wordWrap"]) papx.wordWrap = raw["wordWrap"] === "1" || raw["wordWrap"] === "true";
  if (raw["adjustRightInd"]) papx.adjustRightIndent = raw["adjustRightInd"] === "1" || raw["adjustRightInd"] === "true";
  if (raw["bidi"]) papx.bidi = raw["bidi"] === "1" || raw["bidi"] === "true";
  if (raw["topLinePunct"]) papx.topLinePunct = raw["topLinePunct"] === "1" || raw["topLinePunct"] === "true";
  if (raw["suppressAutoHyphens"]) papx.supAutoHyphens = raw["suppressAutoHyphens"] === "1" || raw["suppressAutoHyphens"] === "true";
  if (raw["suppressLineNumbers"]) papx.supLineNum = raw["suppressLineNumbers"] === "1" || raw["suppressLineNumbers"] === "true";

  if (raw["spacing.before"]) papx.paraMarginBefore = parseInt(raw["spacing.before"], 10);
  if (raw["spacing.after"]) papx.paraMarginAfter = parseInt(raw["spacing.after"], 10);
  if (raw["spacing.beforeAutospacing"]) papx.paraMarginBeforeAuto = raw["spacing.beforeAutospacing"] === "1";
  if (raw["spacing.afterAutospacing"]) papx.paraMarginAfterAuto = raw["spacing.afterAutospacing"] === "1";
  if (raw["spacing.beforeLines"]) papx.paraLineUnitMarginBefore = parseInt(raw["spacing.beforeLines"], 10);
  if (raw["spacing.afterLines"]) papx.paraLineUnitMarginAfter = parseInt(raw["spacing.afterLines"], 10);
  if (raw["spacing.line"]) {
    const value = parseInt(raw["spacing.line"], 10);
    const rule = raw["spacing.lineRule"] ?? "auto";
    papx.lineSpacing = { rule: rule as "exact" | "auto" | "atLeast", value };
  }

  if (raw["outlineLvl"]) papx.outLineLevel = parseInt(raw["outlineLvl"], 10);
  if (raw["textAlignment"]) {
    const vaMap: Record<string, number> = { top: 0, center: 1, baseline: 2, bottom: 3, auto: 4 };
    if (vaMap[raw["textAlignment"]] !== undefined) papx.textAlign = vaMap[raw["textAlignment"]];
  }

  if (raw["ind.left"] ?? raw["ind.start"]) papx.leftIndentAbs = parseInt(raw["ind.left"] ?? raw["ind.start"]!, 10);
  if (raw["ind.right"] ?? raw["ind.end"]) papx.rightIndentAbs = parseInt(raw["ind.right"] ?? raw["ind.end"]!, 10);
  if (raw["ind.firstLine"]) papx.firstLineIndentAbs = parseInt(raw["ind.firstLine"], 10);
  if (raw["ind.hanging"]) papx.firstLineIndentAbs = -parseInt(raw["ind.hanging"], 10);
  if (raw["ind.leftChars"]) papx.leftIndentChars = parseInt(raw["ind.leftChars"], 10);
  if (raw["ind.rightChars"]) papx.rightIndentChars = parseInt(raw["ind.rightChars"], 10);
  if (raw["ind.firstLineChars"]) papx.firstLineIndentChars = parseInt(raw["ind.firstLineChars"], 10);
  if (raw["ind.hangingChars"]) papx.firstLineIndentChars = -parseInt(raw["ind.hangingChars"], 10);

  // Numbering (from numPr child elements)
  if (raw["numPr.numId"]) {
    papx.listId = raw["numPr.numId"] === "0" ? -1 : parseInt(raw["numPr.numId"], 10);
  }
  if (raw["numPr.ilvl"]) {
    papx.listLevel = parseInt(raw["numPr.ilvl"], 10);
  }

  // Paragraph borders (encoded as JSON by styles reader)
  if (raw["pBdr"] && raw["pBdr"].startsWith("{")) {
    try {
      const BT: Record<string, number> = {
        single: 1, thick: 1, dotted: 3, dashed: 4, dotDash: 5,
        dotDotDash: 6, double: 7, triple: 8,
        thinThickSmallGap: 9, thickThinSmallGap: 10,
        thinThickThinSmallGap: 11, thinThickMediumGap: 12,
        thickThinMediumGap: 13, thinThickThinMediumGap: 14,
        thinThickLargeGap: 15, thickThinLargeGap: 16,
        thinThickThinLargeGap: 17, wave: 18, doubleWave: 19,
        dashSmallGap: 20, dashDotStroked: 21,
        threeDEmboss: 22, threeDEngrave: 23, outset: 24, inset: 24,
      };
      const sides = JSON.parse(raw["pBdr"]) as Record<string, Record<string, string>>;
      const decodeBorder = (s: Record<string, string> | undefined): WpsBorderDef | undefined => {
        if (!s) return undefined;
        const isNone = s.val === "none" || s.val === "nil";
        const size = s.sz ? parseInt(s.sz, 10) : 0;
        const space = s.space ? parseInt(s.space, 10) : 0;
        if (isNone && size === 0 && space === 0) return undefined;
        return {
          type: isNone ? 0 : (BT[s.val ?? "single"] ?? 1),
          color: s.color && s.color !== "auto" ? (s.color.startsWith("#") ? s.color : `#${s.color}`) : undefined,
          size,
          space,
        };
      };
      if (sides.top) papx.borderTop = decodeBorder(sides.top);
      if (sides.bottom) papx.borderBottom = decodeBorder(sides.bottom);
      if (sides.left ?? sides.start) papx.borderLeft = decodeBorder(sides.left ?? sides.start);
      if (sides.right ?? sides.end) papx.borderRight = decodeBorder(sides.right ?? sides.end);
      if (sides.between) papx.borderBetween = decodeBorder(sides.between);
    } catch {
      // Ignore malformed border JSON
    }
  }

  // Paragraph shading
  if (raw["shd.fill"] && raw["shd.fill"] !== "auto") {
    papx.shadingFillColor = raw["shd.fill"].startsWith("#") ? raw["shd.fill"] : `#${raw["shd.fill"]}`;
  }
  if (raw["shd.color"] && raw["shd.color"] !== "auto") {
    papx.shadingBackColor = raw["shd.color"].startsWith("#") ? raw["shd.color"] : `#${raw["shd.color"]}`;
  }
  if (raw["shd.val"] && raw["shd.val"] !== "clear") {
    const SHADING_MAP: Record<string, number> = {
      solid: 1, horzStripe: 2, vertStripe: 3, reverseDiagStripe: 4,
      diagStripe: 5, horzCross: 6, diagCross: 7, thinHorzStripe: 8,
      thinVertStripe: 9, thinReverseDiagStripe: 10, thinDiagStripe: 11,
      thinHorzCross: 12, thinDiagCross: 13, pct5: 14, pct10: 15,
      pct12: 16, pct15: 17, pct20: 18, pct25: 19, pct30: 20,
      pct35: 21, pct37: 22, pct40: 23, pct45: 24, pct50: 25,
      pct55: 26, pct60: 27, pct62: 28, pct65: 29, pct70: 30,
      pct75: 31, pct80: 32, pct85: 33, pct87: 34, pct90: 35, pct95: 36,
    };
    if (SHADING_MAP[raw["shd.val"]] !== undefined) papx.shadingTexture = SHADING_MAP[raw["shd.val"]];
  }

  // Tab stops (encoded as JSON array by styles reader)
  if (raw["tabs"] && raw["tabs"].startsWith("[")) {
    try {
      const TT: Record<string, number> = { left: 0, center: 1, right: 2, decimal: 3, bar: 4, clear: 5 };
      const TL: Record<string, number> = { none: 0, dot: 1, hyphen: 2, underscore: 3, heavy: 4, middleDot: 5 };
      const tabEntries = JSON.parse(raw["tabs"]) as Array<{ pos: string; val: string; leader?: string }>;
      papx.tabStops = {
        defTabLen: 420,
        stops: tabEntries.map((t) => ({
          pos: parseInt(t.pos, 10),
          type: TT[t.val] ?? 0,
          leadType: TL[t.leader ?? "none"] ?? 0,
        })),
      };
    } catch {
      // Ignore malformed tabs JSON
    }
  }

  return papx;
}

function convertStyleChpx(raw: Record<string, string>, fontBuilder: FontTableBuilder, theme: ThemeDefinitionIR | null): Partial<WpsChpxPropBag> {
  const chpx: Partial<WpsChpxPropBag> = {};

  if (raw["b"]) chpx.bold = raw["b"] === "1" || raw["b"] === "true" ? 1 : 0;
  if (raw["bCs"]) chpx.boldCs = raw["bCs"] === "1" || raw["bCs"] === "true" ? 1 : 0;
  if (raw["i"]) chpx.italic = raw["i"] === "1" || raw["i"] === "true" ? 1 : 0;
  if (raw["iCs"]) chpx.italicCs = raw["iCs"] === "1" || raw["iCs"] === "true" ? 1 : 0;
  if (raw["sz"]) chpx.fontSizeNormal = parseInt(raw["sz"], 10);
  if (raw["szCs"]) chpx.fontSizeCs = parseInt(raw["szCs"], 10);
  if (raw["kern"]) chpx.kerning = parseInt(raw["kern"], 10);
  if (raw["spacing"]) chpx.spacing = parseInt(raw["spacing"], 10);

  const fontAscii = raw["rFonts.ascii"] || resolveThemeFontName(raw["rFonts.asciiTheme"], theme);
  const fontEastAsia = raw["rFonts.eastAsia"] || resolveThemeFontName(raw["rFonts.eastAsiaTheme"], theme);
  const fontHAnsi = raw["rFonts.hAnsi"] || resolveThemeFontName(raw["rFonts.hAnsiTheme"], theme);
  const fontCs = raw["rFonts.cs"] || resolveThemeFontName(raw["rFonts.cstheme"], theme);
  if (fontAscii) chpx.fontNameAscii = fontBuilder.getIndex(fontAscii);
  if (fontEastAsia) chpx.fontNameAsiaEast = fontBuilder.getIndex(fontEastAsia);
  if (fontHAnsi) chpx.fontNameComplex = fontBuilder.getIndex(fontHAnsi);
  if (fontCs) chpx.fontNameFtcbi = fontBuilder.getIndex(fontCs);
  if (raw["rFonts.hint"]) chpx.shareHint = raw["rFonts.hint"] === "eastAsia" ? 1 : 0;

  if (raw["color"] && raw["color"] !== "auto") {
    chpx.fontColor = raw["color"].startsWith("#") ? raw["color"] : `#${raw["color"]}`;
  }

  if (raw["u"] && raw["u"] !== "none") {
    chpx.underline = 1;
    // Map OOXML underline string to UnderlineType enum (same as text-stream-assembler utMap)
    const uType: Record<string, number> = {
      single: 1, words: 2, double: 3, dotted: 4, thick: 6, dash: 7,
      dotDash: 9, dotDotDash: 10, wave: 11, dottedHeavy: 12, dashedHeavy: 13,
      dashLong: 14, dashLongHeavy: 15, dashDotHeavy: 16, dashDotDotHeavy: 17,
      wavyHeavy: 18, wavyDouble: 19,
    };
    if (uType[raw["u"]] !== undefined) chpx.underlineType = uType[raw["u"]];
    else chpx.underlineType = 1; // default to single
    if (raw["u.color"] && raw["u.color"] !== "auto") {
      chpx.underlineColor = raw["u.color"].startsWith("#") ? raw["u.color"] : `#${raw["u.color"]}`;
    }
  }
  if (raw["strike"]) chpx.strike = raw["strike"] === "1" || raw["strike"] === "true" ? 1 : 0;
  if (raw["dstrike"]) chpx.doubleStrike = raw["dstrike"] === "1" || raw["dstrike"] === "true" ? 1 : 0;
  if (raw["caps"]) chpx.caps = raw["caps"] === "1" || raw["caps"] === "true" ? 1 : 0;
  if (raw["smallCaps"]) chpx.smallCaps = raw["smallCaps"] === "1" || raw["smallCaps"] === "true" ? 1 : 0;
  if (raw["vanish"]) chpx.vanish = raw["vanish"] === "1" || raw["vanish"] === "true" ? 1 : 0;

  if (raw["lang.val"]) chpx.language = raw["lang.val"];
  if (raw["lang.eastAsia"]) chpx.eastAsiaLanguage = raw["lang.eastAsia"];
  if (raw["lang.bidi"]) chpx.complexLanguage = raw["lang.bidi"];

  // Directionality
  if (raw["rtl"]) chpx.rightToLeftText = raw["rtl"] === "1" || raw["rtl"] === "true";
  if (raw["cs"]) chpx.complexScript = raw["cs"] === "1" || raw["cs"] === "true";
  if (raw["snapToGrid"]) chpx.snapToGrid = raw["snapToGrid"] === "1" || raw["snapToGrid"] === "true";

  // Text effects
  if (raw["outline"]) chpx.outLine = raw["outline"] === "1" || raw["outline"] === "true" ? 1 : 0;
  if (raw["shadow"]) chpx.shadow = raw["shadow"] === "1" || raw["shadow"] === "true" ? 1 : 0;
  if (raw["emboss"]) chpx.emboss = raw["emboss"] === "1" || raw["emboss"] === "true" ? 1 : 0;
  if (raw["imprint"]) chpx.imprint = raw["imprint"] === "1" || raw["imprint"] === "true" ? 1 : 0;

  // Emphasis, position, scale
  if (raw["em"]) {
    const EM_MAP: Record<string, number> = { dot: 1, circle: 2, underDot: 3, comma: 4 };
    chpx.emphasisType = EM_MAP[raw["em"]] ?? 0;
  }
  if (raw["position"]) chpx.position = parseInt(raw["position"], 10);
  if (raw["w"]) chpx.characterScale = parseInt(raw["w"], 10);
  if (raw["vertAlign"]) {
    chpx.scriptPos = raw["vertAlign"] === "superscript" ? 1 : raw["vertAlign"] === "subscript" ? 2 : 0;
  }

  // Highlight and shading
  if (raw["highlight"] && raw["highlight"] !== "none") {
    const hlMap: Record<string, string> = {
      yellow: "#ffff00", green: "#00ff00", cyan: "#00ffff", magenta: "#ff00ff",
      blue: "#0000ff", red: "#ff0000", darkBlue: "#000080", darkCyan: "#008080",
      darkGreen: "#008000", darkMagenta: "#800080", darkRed: "#800000",
      darkYellow: "#808000", darkGray: "#808080", lightGray: "#c0c0c0",
      black: "#000000", white: "#ffffff",
    };
    chpx.highlightColor = hlMap[raw["highlight"]] ?? raw["highlight"];
  }
  if (raw["shd.fill"] && raw["shd.fill"] !== "auto") {
    chpx.shadingFillColor = raw["shd.fill"].startsWith("#") ? raw["shd.fill"] : `#${raw["shd.fill"]}`;
  }
  if (raw["shd.color"] && raw["shd.color"] !== "auto") {
    chpx.shadingBackColor = raw["shd.color"].startsWith("#") ? raw["shd.color"] : `#${raw["shd.color"]}`;
  }
  if (raw["shd.val"] && raw["shd.val"] !== "clear") {
    const SHADING_MAP: Record<string, number> = {
      solid: 1, horzStripe: 2, vertStripe: 3, reverseDiagStripe: 4,
      diagStripe: 5, horzCross: 6, diagCross: 7, thinHorzStripe: 8,
      thinVertStripe: 9, thinReverseDiagStripe: 10, thinDiagStripe: 11,
      thinHorzCross: 12, thinDiagCross: 13, pct5: 14, pct10: 15,
      pct12: 16, pct15: 17, pct20: 18, pct25: 19, pct30: 20,
      pct35: 21, pct37: 22, pct40: 23, pct45: 24, pct50: 25,
      pct55: 26, pct60: 27, pct62: 28, pct65: 29, pct70: 30,
      pct75: 31, pct80: 32, pct85: 33, pct87: 34, pct90: 35, pct95: 36,
    };
    if (SHADING_MAP[raw["shd.val"]] !== undefined) chpx.shadingTexture = SHADING_MAP[raw["shd.val"]];
  }

  // Run border (bdr element attributes)
  if (raw["bdr.val"] && raw["bdr.val"] !== "none" && raw["bdr.val"] !== "nil") {
    const BT: Record<string, number> = {
      single: 1, thick: 1, dotted: 3, dashed: 4, dotDash: 5,
      dotDotDash: 6, double: 7, triple: 8, wave: 11,
    };
    chpx.borderType = BT[raw["bdr.val"]] ?? 1;
    if (raw["bdr.color"] && raw["bdr.color"] !== "auto") {
      chpx.borderColor = raw["bdr.color"].startsWith("#") ? raw["bdr.color"] : `#${raw["bdr.color"]}`;
    }
    if (raw["bdr.sz"]) chpx.borderSize = parseInt(raw["bdr.sz"], 10);
  }

  return chpx;
}

// ---------------------------------------------------------------------------
// Numbering conversion
// ---------------------------------------------------------------------------

function convertNumbering(numDef: NumberingDefinitionIR, fontBuilder: FontTableBuilder, theme: ThemeDefinitionIR | null): WpsAutoNumEntry {
  const levels: WpsNumLevel[] = numDef.levels.map((level) => {
    const justifyMap: Record<string, number> = {
      left: 0,
      start: 0,
      center: 1,
      right: 2,
      end: 2,
    };
    const wpLevel: WpsNumLevel = {
      xst: level.text ?? "",
      startAt: level.start ?? 1,
      noRestart: level.noRestart,
      restartAfterLevel: level.restartAfterLevel,
      legal: level.isLegalNumberingStyle,
      nfc: convertNumberFormatCode(level.format),
      jc: justifyMap[level.justification ?? "left"] ?? 0,
      charFollow: level.suffix === "space" ? 1 : level.suffix === "nothing" ? 2 : 0,
      linkStyle: level.pStyle,
    };
    if (level.paragraphProperties || level.tabs) {
      wpLevel.papx = convertStylePapx(level.paragraphProperties ?? {});
      if (level.tabs && level.tabs.length > 0) {
        const TT: Record<string, number> = { left: 0, center: 1, right: 2, decimal: 3, bar: 4, clear: 5, num: 0 };
        const TL: Record<string, number> = { none: 0, dot: 1, hyphen: 2, underscore: 3, heavy: 4, middleDot: 5 };
        wpLevel.papx.tabStops = {
          defTabLen: 420,
          stops: level.tabs.map((tab) => ({
            pos: tab.position,
            type: TT[tab.alignment ?? "left"] ?? 0,
            leadType: TL[tab.leader ?? "none"] ?? 0,
          })),
        };
      }
    }
    if (level.runProperties) wpLevel.chpx = convertStyleChpx(level.runProperties, fontBuilder, theme);
    return wpLevel;
  });

  return {
    autoNum: {
      listId: parseInt(numDef.numId, 10) || 0,
      levelCount: levels.length,
      levelFrom: 0,
      levels,
    },
    name: "",
    listGalleryType: 1,
    listGalleryIndex: -1,
  };
}

function convertNumberFormatCode(format: string | undefined): number {
  const map: Record<string, number> = {
    decimal: 0,
    upperRoman: 1,
    lowerRoman: 2,
    upperLetter: 3,
    lowerLetter: 4,
    ordinal: 5,
    japaneseCounting: 16,
    decimalEnclosedCircle: 18,
    decimalZero: 22,
    bullet: 23,
    decimalEnclosedCircleChinese: 28,
    ideographTraditional: 30,
    ideographZodiac: 31,
    chineseCounting: 35,
    chineseCountingThousand: 37,
    chineseLegalSimplified: 38,
    none: 255,
  };
  return format ? (map[format] ?? 0) : 0;
}

// ---------------------------------------------------------------------------
// Page border conversion
// ---------------------------------------------------------------------------

// WPS 968d module border style IDs
const PAGE_BORDER_STYLE_MAP: Record<string, number> = {
  single: 1, thick: 1, dotted: 3, dashed: 4, dotDash: 5,
  dotDotDash: 6, double: 7, triple: 8,
  thinThickSmallGap: 9, thickThinSmallGap: 10,
  thinThickThinSmallGap: 11, thinThickMediumGap: 12,
  thickThinMediumGap: 13, thinThickThinMediumGap: 14,
  thinThickLargeGap: 15, thickThinLargeGap: 16,
  thinThickThinLargeGap: 17, wave: 18, doubleWave: 19,
  dashSmallGap: 20, dashDotStroked: 21,
  threeDEmboss: 22, threeDEngrave: 23, outset: 24, inset: 24,
};

function convertPageBorders(pb?: SectionPropertiesIR["pageBorders"]): WpsPageBorderDef {
  if (!pb) return {};
  const mapSide = (b?: BorderDefIR): WpsPageBorderSide | undefined => {
    if (!b || !b.type || b.type === "none" || b.type === "nil") return undefined;
    return {
      style: PAGE_BORDER_STYLE_MAP[b.type] ?? 1,
      color: b.color && b.color !== "auto" ? (b.color.startsWith("#") ? b.color : `#${b.color}`) : undefined,
      width: b.size,
      space: b.space,
    };
  };
  return {
    top: mapSide(pb.top),
    bottom: mapSide(pb.bottom),
    left: mapSide(pb.left),
    right: mapSide(pb.right),
    distanceFrom: pb.offsetFrom,
    applyTo: pb.display,
  };
}

// ---------------------------------------------------------------------------
// Section conversion
// ---------------------------------------------------------------------------

function convertSections(doc: DocumentIR): WpsSectionRange[] {
  return doc.sections.map((section) => {
    const sp = section.properties;
    const props: WpsSectionProps = {
      page: {
        width: sp.pageWidthTwip ?? 11906,
        height: sp.pageHeightTwip ?? 16838,
        margin: {
          left: sp.marginLeftTwip ?? 1440,
          top: sp.marginTopTwip ?? 1440,
          right: sp.marginRightTwip ?? 1440,
          bottom: sp.marginBottomTwip ?? 1440,
        },
        gutterMargin: sp.gutterTwip ?? 0,
        header2Top: sp.headerDistanceTwip ?? 720,
        footer2Bottom: sp.footerDistanceTwip ?? 720,
        orientation: sp.orientation === "landscape" ? 1 : 0,
      },
      columns: {
        count: sp.columns?.count ?? 1,
        equalWidth: sp.columns?.equalWidth ?? true,
        space: sp.columns?.spaceTwip ?? 425,
        hasCompartLine: sp.columns?.separator,
        items: sp.columns?.items?.map((item) => ({
          width: item.widthTwip,
          space: item.spaceTwip,
        })),
      },
      headerFooters: {},
      titlePage: sp.titlePage,
      grid: {
        // WPS: 0=None, 1=CharAndLine, 2=LineOnly, 3=SnapText
        snapMode: ({ lines: 2, linesAndChars: 1, snapToChars: 3 } as Record<string, number>)[sp.docGrid?.type ?? ""] ?? (sp.docGrid?.linePitch ? 2 : 0),
        // WPS stores raw OOXML charSpace (4096ths of a point) and converts internally
        width: sp.docGrid?.charSpace ?? 0,
        height: sp.docGrid?.linePitch ?? 312,
      },
      footnote: {},
      endnote: {},
      pageNumber: { numberFormat: 0, start: sp.pageNumberStart ?? 0, appendPrevSec: !sp.pageNumberStart, withSecIndex: false },
      genko: {},
      pageBorder: convertPageBorders(sp.pageBorders),
      breakType: ({ continuous: 1, evenPage: 2, oddPage: 3, nextColumn: 4 } as Record<string, number>)[sp.sectionType ?? ""],
    };

    // Line numbering: <w:lnNumType> → WpsLineNumberingDef
    if (sp.lineNumbering && sp.lineNumbering.countBy) {
      const restartMap: Record<string, number> = { newSection: 0, newPage: 1, continuous: 2 };
      props.lineNumbering = {
        step: sp.lineNumbering.countBy ?? 1,
        start: sp.lineNumbering.start ?? 0,
        restart: restartMap[sp.lineNumbering.restart ?? "newPage"] ?? 1,
        blankNoLineNumber: false,
        distanceTw: sp.lineNumbering.distanceTwip ?? 0,
      };
    }

    return { pos: 0, len: 1, props };
  });
}

// ---------------------------------------------------------------------------
// Settings / Theme
// ---------------------------------------------------------------------------

function convertSettings(doc: DocumentIR): WpsSettings {
  const settings: WpsSettings = {
    defaultTabWidth: 420,
    compatibilityMode: 14,
    gutterPos: 0,
    justificationMode: 1,
    kerningPuncType: 1,
    farEastLineBreakLevel: 0,
  };
  if (doc.settings?.defaultTabStopTwip) settings.defaultTabWidth = doc.settings.defaultTabStopTwip;
  if (doc.settings?.evenAndOddHeaders) settings.evenAndOddHeaders = true;
  if (doc.settings?.mirrorMargins) settings.mirrorMargins = true;
  if (doc.settings?.gutterAtTop) settings.gutterPos = 1;

  // Compatibility flags from raw settings
  const raw = doc.settings?.raw;
  if (raw) {
    if (raw["doNotUseIndentAsNumberingTabStop"] === true) settings.doNotUseIndentAsTabStop = true;
    if (typeof raw["noLineBreaksAfter"] === "string") settings.noLineBreakAfter = raw["noLineBreaksAfter"];
    if (typeof raw["noLineBreaksBefore"] === "string") settings.noLineBreakBefore = raw["noLineBreaksBefore"];
    if (typeof raw["compatibilityMode"] === "number") settings.compatibilityMode = raw["compatibilityMode"];
    // Compat flags from <w:compat> boolean children
    if (raw["splitPgBreakAndParaMark"] === true) settings.splitPgBreakAndParaMark = true;
    if (raw["useWord97LineBreakRules"] === true) settings.useWord97LineBreakRule = true;
    // OOXML uses "doNotExpandShiftReturn" (inverted), WPS uses "expandShiftReturn"
    if (raw["doNotExpandShiftReturn"] === true) settings.expandShiftReturn = false;
    if (raw["wrapTrailSpaces"] === true) settings.wrapTrailSpaces = true;
    if (raw["doNotSnapToGridInCell"] === true) settings.dontSnapTextToGridInTable = true;
    // WPS runtime inverts: g.bDiffSBMB = !doc.settings.getDiffSBMB()
    // (see app-ready-common.5fec8cd2.chunk.en-US.js:29012).
    // Default (flag absent) → runtime true; flag present → runtime false.
    settings.bDiffSBMB = raw["balanceSingleByteDoubleByteWidth"] !== true;
    if (raw["useFELayout"] === true) settings.useFELayout = true;
  }

  return settings;
}

function convertTheme(theme: ThemeDefinitionIR | null): WpsTheme {
  return {
    name: theme?.name ?? "Office",
    baseStyle: {
      colorScheme: convertColorScheme(theme),
      fontScheme: convertFontScheme(theme),
    },
  };
}

function convertColorScheme(theme: ThemeDefinitionIR | null): WpsThemeColorScheme {
  const defaultColors = [
    "#ff000000", "#ffffffff", "#ff44546a", "#ff4472c4",
    "#ffed7d31", "#ffa5a5a5", "#ffffc000", "#ff5b9bd5",
    "#ff70ad47", "#ff264478", "#ff636363", "#ff323232",
  ];
  if (theme?.colorScheme) {
    const colors = Object.values(theme.colorScheme).map((hex) => ({
      toRGB: hex.startsWith("#") ? `#ff${hex.slice(1)}` : `#ff${hex}`,
      type: 0, isAutoColor: false,
    }));
    return { name: theme.name ?? "Office", colors };
  }
  return { name: "Office", colors: defaultColors.map((c) => ({ toRGB: c, type: 0, isAutoColor: false })) };
}

function convertFontScheme(theme: ThemeDefinitionIR | null): WpsThemeFontScheme {
  return {
    name: theme?.name ?? "Office",
    majorFont: {
      latinFont: { name: theme?.majorLatinFont ?? "Calibri Light" },
      eastAsianFont: { name: theme?.majorEaFont ?? "" },
      complexScriptFont: { name: theme?.majorCsFont ?? "" },
    },
    minorFont: {
      latinFont: { name: theme?.minorLatinFont ?? "Calibri" },
      eastAsianFont: { name: theme?.minorEaFont ?? "" },
      complexScriptFont: { name: theme?.minorCsFont ?? "" },
    },
  };
}

// ---------------------------------------------------------------------------
// Header/footer reference wiring
// ---------------------------------------------------------------------------

function wireHeaderFooterRefs(
  headerRefs: HeaderFooterReferenceIR[],
  footerRefs: HeaderFooterReferenceIR[],
  partIndex: Map<string, number>,
  hfRanges: WpsHdrFtrRange[],
): WpsHeaderFootersDef {
  const def: WpsHeaderFootersDef = {};

  for (const ref of headerRefs) {
    if (!ref.target) continue;
    const idx = partIndex.get(ref.target);
    if (idx === undefined || idx >= hfRanges.length) continue;
    const range = hfRanges[idx]!;
    const hfRef = { pos: range.pos, len: range.len };
    switch (ref.hfType) {
      case "first": def.firstHeader = hfRef; break;
      case "even": def.evenHeader = hfRef; break;
      default: def.oddHeader = hfRef; break;
    }
  }

  for (const ref of footerRefs) {
    if (!ref.target) continue;
    const idx = partIndex.get(ref.target);
    if (idx === undefined || idx >= hfRanges.length) continue;
    const range = hfRanges[idx]!;
    const hfRef = { pos: range.pos, len: range.len };
    switch (ref.hfType) {
      case "first": def.firstFooter = hfRef; break;
      case "even": def.evenFooter = hfRef; break;
      default: def.oddFooter = hfRef; break;
    }
  }

  return def;
}

// ---------------------------------------------------------------------------
// Main generator
// ---------------------------------------------------------------------------

export function generateWpsDocument(doc: DocumentIR): WpsDocumentOutput {
  const fontBuilder = new FontTableBuilder(doc.fontTable);
  const styleIdMap = buildStyleIdMap(doc.styles);

  // Convert styles and numbering (registers fonts)
  const styles = doc.styles.map((s) => convertStyle(s, fontBuilder, doc.theme, styleIdMap));
  const autoNums = doc.numbering.map((n) => convertNumbering(n, fontBuilder, doc.theme));

  // Convert docDefaults run properties (w:docDefaults/w:rPrDefault/w:rPr) — this
  // sits below every style chain as the lowest-priority fallback for run props.
  const docDefaultChpx = doc.docDefaultRunProperties
    ? convertStyleChpx(doc.docDefaultRunProperties, fontBuilder, doc.theme)
    : undefined;

  // Assemble text stream with full range tracking
  const { textContent, subdocMap, ranges } = assembleTextStream(doc, fontBuilder, styleIdMap);

  // Build mapping from header/footer part names to their index in ranges.headersFooters
  // The assembler processes headers first (indices 0..N-1) then footers (N..N+M-1)
  const hfPartIndex = new Map<string, number>();
  for (let i = 0; i < doc.headers.length; i++) {
    hfPartIndex.set(doc.headers[i]!.partName, i);
  }
  for (let i = 0; i < doc.footers.length; i++) {
    hfPartIndex.set(doc.footers[i]!.partName, doc.headers.length + i);
  }

  // Convert section properties, then anchor their ranges to the actual section
  // break characters emitted into the assembled main text.
  const sections = convertSections(doc);
  const mainText = textContent.text.slice(subdocMap.mainText.pos, subdocMap.mainText.pos + subdocMap.mainText.len);
  const sectionBreakPositions: number[] = [];
  for (let i = 0; i < mainText.length; i++) {
    if (mainText[i] === "\f") {
      sectionBreakPositions.push(subdocMap.mainText.pos + i);
    }
  }
  const mainEndPos = subdocMap.mainText.pos + subdocMap.mainText.len - 1;

  for (let i = 0; i < doc.sections.length && i < sections.length; i++) {
    const docSection = doc.sections[i]!;
    const wpsSection = sections[i]!;
    wpsSection.pos = i < sectionBreakPositions.length
      ? sectionBreakPositions[i]!
      : mainEndPos;
    wpsSection.len = 1;

    // Wire header/footer references to section
    const hfDef = wireHeaderFooterRefs(
      docSection.properties.headerReferences,
      docSection.properties.footerReferences,
      hfPartIndex,
      ranges.headersFooters,
    );
    wpsSection.props.headerFooters = hfDef;
  }

  // Cap inline image dimensions to fit within section content width.
  // The WPS layout engine loops infinitely if an inline image is wider
  // than the page content area (the line range wraps to 0).
  capInlineImageDimensions(sections, ranges.inlineAnchors);

  // Populate comment metadata (author/date/initials) from CommentIR
  for (let ci = 0; ci < ranges.comments.length && ci < doc.comments.length; ci++) {
    const cir = doc.comments[ci]!;
    const commentRange = ranges.comments[ci]!;
    commentRange.author = cir.author;
    commentRange.date = cir.date;
    commentRange.initials = cir.initials;
  }

  const rangeClasses: WpsRangeClasses = {
    subdocument: subdocMap,
    section: sections,
    bookmark: ranges.bookmarks,
    comment: ranges.comments,
    commentBody: ranges.commentBodies,
    anchor: ranges.anchors,
    inlineAnchor: ranges.inlineAnchors,
    footnote: ranges.footnotes,
    footnoteBody: ranges.footnoteBodies,
    endnote: ranges.endnotes,
    endnoteBody: ranges.endnoteBodies,
    field: ranges.fields,
    textboxBody: ranges.textboxBodies,
    headersFooters: ranges.headersFooters,
    contentControl: [],
    math: [],
  };

  const documentData: WpsDocumentData = {
    readonly: false,
    protType: -1,
    fontTable: fontBuilder.build(),
    styleSheet: styles,
    autoNumbers: { autoNums, autoNumOverrides: [] },
    themeFontLanguage: {
      ascii: doc.settings?.themeFontLang?.ascii ?? "en-US",
      eastAsia: doc.settings?.themeFontLang?.eastAsia ?? "zh-CN",
      bidi: doc.settings?.themeFontLang?.bidi ?? "",
    },
    themeAgent: {
      phColor: { toRGB: "#ffffffff", type: 0, isAutoColor: false, sRgb: 16777215 },
      schemeColorMapping: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 0, 3, 2, 16],
    },
    theme: convertTheme(doc.theme),
    docsettings: convertSettings(doc),
    textStream: {
      textLength: textContent.text.length,
      trackingChanges: doc.settings?.trackRevisions ? { trackRevisions: true } : undefined,
    },
    rangeClasses,
    backgroundColor: doc.backgroundColor,
    docDefaultChpx,
  };

  return { document: documentData, textContent };
}

// ---------------------------------------------------------------------------
// Inline image dimension capping
// ---------------------------------------------------------------------------

const EMU_PER_TWIP = 635; // 914400 / 1440

/**
 * Cap inline image extents so they fit within their section's content width.
 * Images wider than the content area cause the WPS layout engine to produce
 * an invalid line range (end wraps to 0), triggering an infinite layout loop.
 */
function capInlineImageDimensions(
  sections: WpsSectionRange[],
  inlineAnchors: WpsAnchorRange[],
): void {
  if (inlineAnchors.length === 0 || sections.length === 0) return;

  // Build section break positions for lookup: section i covers [prevBreak+1 .. sections[i].pos]
  // Section 0 covers [0 .. sections[0].pos]
  for (const anchor of inlineAnchors) {
    const t2d = anchor.shapeData?.transform2D;
    if (!t2d || !t2d.extentCx) continue;

    // Find which section this anchor belongs to
    let sec = sections[0]!;
    for (let i = 1; i < sections.length; i++) {
      if (anchor.pos > sections[i - 1]!.pos) {
        sec = sections[i]!;
      }
    }

    const page = sec.props.page;
    const contentWidthTwip = page.width - page.margin.left - page.margin.right;
    const contentWidthEmu = contentWidthTwip * EMU_PER_TWIP;

    if (t2d.extentCx > contentWidthEmu) {
      const scale = contentWidthEmu / t2d.extentCx;
      t2d.extentCx = Math.round(contentWidthEmu);
      t2d.extentCy = Math.round((t2d.extentCy ?? 0) * scale);
    }
  }
}
