/**
 * Resolves character and paragraph properties at a given document position.
 *
 * Handles style inheritance: direct formatting > paragraph style > Normal style > defaults.
 */

import type { WpsChpxPropBag, WpsPapxPropBag, WpsStyleDef } from "../../ooxml/wps/types";
import type { LayoutDocument } from "./layout-document";
import type { ResolvedFont } from "../types";
import { resolveFontFamily } from "./font-resolver";

// ---------------------------------------------------------------------------
// Chpx defaults (from reverse-engineered d09f module)
// ---------------------------------------------------------------------------

const CHPX_DEFAULTS: Required<Pick<WpsChpxPropBag,
  "fontSizeNormal" | "bold" | "italic" | "underline" | "strike" |
  "doubleStrike" | "fontColor" | "caps" | "smallCaps" | "vanish" |
  "scriptPos" | "spacing" | "characterScale" | "position"
>> = {
  fontSizeNormal: 200,    // 10pt in twips (after native-to-web conversion: half-points * 10)
  bold: 0,
  italic: 0,
  underline: 0,
  strike: 0,
  doubleStrike: 0,
  fontColor: "#000000",
  caps: 0,
  smallCaps: 0,
  vanish: 0,
  scriptPos: 0,
  spacing: 0,
  characterScale: 100,
  position: 0,
};

const PAPX_DEFAULTS = {
  alignMode: 0,           // left
  paraMarginBefore: 0,
  paraMarginAfter: 0,
  lineSpacing: undefined as WpsPapxPropBag["lineSpacing"],
  leftIndentAbs: 0,
  rightIndentAbs: 0,
  firstLineIndentAbs: 0,
  leftIndentChars: 0,
  rightIndentChars: 0,
  firstLineIndentChars: 0,
  keepNext: false,
  keepLines: false,
  pageBreakBefore: false,
  contextualSpacing: false,
  widowControl: true,
};

// ---------------------------------------------------------------------------
// Resolved properties
// ---------------------------------------------------------------------------

export interface ResolvedChpx {
  font: ResolvedFont;
  color: string;
  underline: boolean;
  strike: boolean;
  doubleStrike: boolean;
  vanish: boolean;
  caps: boolean;
  smallCaps: boolean;
  scriptPos: number;      // 0=normal, 1=superscript, 2=subscript
  spacing: number;        // twips
  characterScale: number; // percent
  position: number;       // twips vertical shift
}

export interface ResolvedPapx {
  alignMode: number;
  paraMarginBefore: number;
  paraMarginAfter: number;
  lineSpacing: WpsPapxPropBag["lineSpacing"];
  leftIndent: number;     // twips (resolved from abs + chars)
  rightIndent: number;
  firstLineIndent: number;
  keepNext: boolean;
  keepLines: boolean;
  pageBreakBefore: boolean;
  contextualSpacing: boolean;
}

// ---------------------------------------------------------------------------
// Resolver
// ---------------------------------------------------------------------------

export class PropertyResolver {
  constructor(private doc: LayoutDocument) {}

  resolveChpx(pos: number): ResolvedChpx {
    const direct = this.doc.getChpxAt(pos);
    const papx = this.doc.getPapxAt(pos);

    // Resolve through style chain
    const styleChpx = this.resolveStyleChpx(direct, papx);

    const fontSize = this.resolveVal(direct.fontSizeNormal, styleChpx.fontSizeNormal, CHPX_DEFAULTS.fontSizeNormal);
    const bold = this.resolveVal(direct.bold, styleChpx.bold, CHPX_DEFAULTS.bold);
    const italic = this.resolveVal(direct.italic, styleChpx.italic, CHPX_DEFAULTS.italic);

    // Font size: in the WPS web format, fontSizeNormal is in twips (after native-to-web)
    // 240 twips = 12pt
    const sizePt = fontSize / 20;

    // Resolve font family
    const charCode = pos < this.doc.text.length ? this.doc.text.charCodeAt(pos) : 0x41;
    const family = resolveFontFamily(
      charCode,
      this.doc.getFontName(direct.fontNameAscii ?? styleChpx.fontNameAscii),
      this.doc.getFontName(direct.fontNameAsiaEast ?? styleChpx.fontNameAsiaEast),
      this.doc.getFontName(direct.fontNameComplex ?? styleChpx.fontNameComplex),
      this.doc.theme,
      this.doc.themeFontLang,
    );

    const color = direct.fontColor ?? styleChpx.fontColor ?? CHPX_DEFAULTS.fontColor;

    return {
      font: {
        family,
        sizePt,
        bold: !!bold,
        italic: !!italic,
      },
      color: color === "auto" ? "#000000" : (color ?? "#000000"),
      underline: !!(this.resolveVal(direct.underline, styleChpx.underline, CHPX_DEFAULTS.underline)),
      strike: !!(this.resolveVal(direct.strike, styleChpx.strike, CHPX_DEFAULTS.strike)),
      doubleStrike: !!(this.resolveVal(direct.doubleStrike, styleChpx.doubleStrike, CHPX_DEFAULTS.doubleStrike)),
      vanish: !!(this.resolveVal(direct.vanish, styleChpx.vanish, CHPX_DEFAULTS.vanish)),
      caps: !!(this.resolveVal(direct.caps, styleChpx.caps, CHPX_DEFAULTS.caps)),
      smallCaps: !!(this.resolveVal(direct.smallCaps, styleChpx.smallCaps, CHPX_DEFAULTS.smallCaps)),
      scriptPos: this.resolveVal(direct.scriptPos, styleChpx.scriptPos, CHPX_DEFAULTS.scriptPos),
      spacing: this.resolveVal(direct.spacing, styleChpx.spacing, CHPX_DEFAULTS.spacing),
      characterScale: this.resolveVal(direct.characterScale, styleChpx.characterScale, CHPX_DEFAULTS.characterScale),
      position: this.resolveVal(direct.position, styleChpx.position, CHPX_DEFAULTS.position),
    };
  }

  resolvePapx(pos: number): ResolvedPapx {
    const direct = this.doc.getPapxAt(pos);
    const stylePapx = this.resolveStylePapx(direct);

    return {
      alignMode: this.resolveVal(direct.alignMode, stylePapx.alignMode, PAPX_DEFAULTS.alignMode),
      paraMarginBefore: this.resolveVal(direct.paraMarginBefore, stylePapx.paraMarginBefore, PAPX_DEFAULTS.paraMarginBefore),
      paraMarginAfter: this.resolveVal(direct.paraMarginAfter, stylePapx.paraMarginAfter, PAPX_DEFAULTS.paraMarginAfter),
      lineSpacing: direct.lineSpacing ?? stylePapx.lineSpacing ?? PAPX_DEFAULTS.lineSpacing,
      leftIndent: this.resolveVal(direct.leftIndentAbs, stylePapx.leftIndentAbs, PAPX_DEFAULTS.leftIndentAbs),
      rightIndent: this.resolveVal(direct.rightIndentAbs, stylePapx.rightIndentAbs, PAPX_DEFAULTS.rightIndentAbs),
      firstLineIndent: this.resolveVal(direct.firstLineIndentAbs, stylePapx.firstLineIndentAbs, PAPX_DEFAULTS.firstLineIndentAbs),
      keepNext: this.resolveVal(direct.keepNext, stylePapx.keepNext, PAPX_DEFAULTS.keepNext),
      keepLines: this.resolveVal(direct.keepLines, stylePapx.keepLines, PAPX_DEFAULTS.keepLines),
      pageBreakBefore: this.resolveVal(direct.pageBreakBefore, stylePapx.pageBreakBefore, PAPX_DEFAULTS.pageBreakBefore),
      contextualSpacing: this.resolveVal(direct.contextualSpacing, stylePapx.contextualSpacing, PAPX_DEFAULTS.contextualSpacing),
    };
  }

  private resolveStyleChpx(direct: WpsChpxPropBag, papx: WpsPapxPropBag): Partial<WpsChpxPropBag> {
    // Get style from papx baseStyle (paragraph style often carries chpx too)
    const styleId = papx.baseStyle?.id ?? direct.baseStyle?.id;
    if (styleId === undefined) return {};
    const style = this.doc.getStyleById(styleId);
    if (!style) return {};
    return this.collectStyleChpx(style);
  }

  private resolveStylePapx(direct: WpsPapxPropBag): Partial<WpsPapxPropBag> {
    const styleId = direct.baseStyle?.id;
    if (styleId === undefined) return {};
    const style = this.doc.getStyleById(styleId);
    if (!style) return {};
    return this.collectStylePapx(style);
  }

  private collectStyleChpx(style: WpsStyleDef): Partial<WpsChpxPropBag> {
    const chain: Partial<WpsChpxPropBag>[] = [];
    let current: WpsStyleDef | undefined = style;
    const visited = new Set<number>();

    while (current && !visited.has(current.id)) {
      visited.add(current.id);
      if (current.props?.chpx) chain.push(current.props.chpx);
      const baseId: number | undefined = current.props?.papx?.baseStyle?.id ?? current.props?.chpx?.baseStyle?.id;
      current = baseId !== undefined ? this.doc.getStyleById(baseId) : undefined;
    }

    // Merge from base → derived (last wins)
    const result: Partial<WpsChpxPropBag> = {};
    for (let i = chain.length - 1; i >= 0; i--) {
      Object.assign(result, chain[i]);
    }
    return result;
  }

  private collectStylePapx(style: WpsStyleDef): Partial<WpsPapxPropBag> {
    const chain: Partial<WpsPapxPropBag>[] = [];
    let current: WpsStyleDef | undefined = style;
    const visited = new Set<number>();

    while (current && !visited.has(current.id)) {
      visited.add(current.id);
      if (current.props?.papx) chain.push(current.props.papx);
      const papxBaseId: number | undefined = current.props?.papx?.baseStyle?.id;
      current = papxBaseId !== undefined ? this.doc.getStyleById(papxBaseId) : undefined;
    }

    const result: Partial<WpsPapxPropBag> = {};
    for (let i = chain.length - 1; i >= 0; i--) {
      Object.assign(result, chain[i]);
    }
    return result;
  }

  private resolveVal<T>(direct: T | undefined, style: T | undefined, def: T): T {
    if (direct !== undefined && direct !== null) return direct;
    if (style !== undefined && style !== null) return style;
    return def;
  }
}
