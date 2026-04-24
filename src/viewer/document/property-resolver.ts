/**
 * Resolves character and paragraph properties at a given document position.
 *
 * Handles style inheritance: direct formatting > paragraph style > Normal style > defaults.
 */

import type { WpsChpxPropBag, WpsPapxPropBag, WpsStyleDef } from "../../ooxml/wps/types";
import type { LayoutDocument } from "./layout-document";
import type { ResolvedFont } from "../types";
import { resolveFontFamily } from "./font-resolver";
import { normalizeShading, resolveShading, SHD_TEXTURE } from "../../ooxml/wps/shading-texture";

// ---------------------------------------------------------------------------
// Chpx defaults (from reverse-engineered d09f module)
// ---------------------------------------------------------------------------

const CHPX_DEFAULTS: Required<Pick<WpsChpxPropBag,
  "fontSizeNormal" | "bold" | "italic" | "underline" | "strike" |
  "doubleStrike" | "fontColor" | "caps" | "smallCaps" | "vanish" |
  "scriptPos" | "spacing" | "characterScale" | "position" | "emphasisType" |
  "shadow" | "outLine" | "emboss" | "imprint" | "kerning"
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
  kerning: 0,
  characterScale: 100,
  position: 0,
  emphasisType: 0,
  shadow: 0,
  outLine: 0,
  emboss: 0,
  imprint: 0,
};

const PAPX_DEFAULTS = {
  alignMode: 0,           // left
  paraMarginBefore: 0,
  paraMarginAfter: 0,
  // WPS getLineSpacing() defaults missing paragraph spacing to auto single-space.
  lineSpacing: { rule: "auto", value: 240 } as WpsPapxPropBag["lineSpacing"],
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
  snapToGrid: true,
};

// ---------------------------------------------------------------------------
// WPS auto-color (module bd09): isDark check
// Formula: 5*R + 10*G + B <= 1033
// ---------------------------------------------------------------------------

export function isDarkColor(color: string | undefined): boolean {
  if (!color) return false;
  if (color === "#000000" || color === "#000") return true;
  if (color.startsWith("#") && color.length === 7) {
    const r = parseInt(color.substring(1, 3), 16);
    const g = parseInt(color.substring(3, 5), 16);
    const b = parseInt(color.substring(5, 7), 16);
    return 5 * r + 10 * g + b <= 1033;
  }
  // WPS also supports #AARRGGBB (9-char) format — skip alpha bytes
  if (color.startsWith("#") && color.length === 9) {
    const r = parseInt(color.substring(3, 5), 16);
    const g = parseInt(color.substring(5, 7), 16);
    const b = parseInt(color.substring(7, 9), 16);
    return 5 * r + 10 * g + b <= 1033;
  }
  return false;
}

interface AutoColorShading {
  shadingFillColor?: string;
  shadingBackColor?: string;
  shadingTexture?: number;
}

function isWhiteColor(color: string | undefined): boolean {
  return color === "#ffffff" || color === "#FFFFFF";
}

function getAutoColorSurface(
  shading: AutoColorShading | undefined,
  isParagraphShading: boolean,
): string | undefined {
  if (!shading) return undefined;
  const hasAnyShading =
    shading.shadingFillColor !== undefined ||
    shading.shadingBackColor !== undefined ||
    shading.shadingTexture !== undefined;
  if (!hasAnyShading) return undefined;

  const normalized = shading.shadingTexture === undefined
    ? {
        back: shading.shadingFillColor ?? "#ffffff",
        fill: shading.shadingBackColor ?? "#000000",
        texture: undefined,
      }
    : normalizeShading(
        shading.shadingFillColor ?? "#ffffff",
        shading.shadingBackColor ?? "#000000",
        shading.shadingTexture,
      );

  if (normalized.texture === SHD_TEXTURE.CLEAR) {
    if (!isParagraphShading && isWhiteColor(normalized.back)) {
      return undefined;
    }
    return normalized.back;
  }

  if (normalized.texture === undefined || normalized.texture === SHD_TEXTURE["100PER"]) {
    return normalized.fill;
  }

  return normalized.back;
}

interface ThemeFontRefFallbacks {
  asciiFont?: string;
  eastAsiaFont?: string;
  hAnsiFont?: string;
  complexFont?: string;
}

function getThemeFontRefFallbacks(
  theme: LayoutDocument["theme"] | undefined,
  kind: "major" | "minor" | undefined,
): ThemeFontRefFallbacks | undefined {
  if (!kind) {
    return undefined;
  }
  const fontScheme = theme?.baseStyle?.fontScheme;
  const fontCollection = kind === "major" ? fontScheme?.majorFont : fontScheme?.minorFont;
  const latinFont = fontCollection?.latinFont?.name;
  const eastAsiaFont = fontCollection?.eastAsianFont?.name;
  const complexFont = fontCollection?.complexScriptFont?.name;
  if (!latinFont && !eastAsiaFont && !complexFont) {
    return undefined;
  }

  // WPS textbox/theme fallback prefers the East Asian face when the textbox
  // text has no explicit rFonts, which prevents punctuation/digits from
  // dropping to a generic Latin face inside CJK decorative textboxes.
  const westernFallback = eastAsiaFont ?? latinFont;
  return {
    asciiFont: westernFallback ?? latinFont,
    eastAsiaFont: eastAsiaFont ?? latinFont,
    hAnsiFont: westernFallback ?? latinFont,
    complexFont: complexFont ?? eastAsiaFont ?? latinFont,
  };
}

// ---------------------------------------------------------------------------
// Resolved properties
// ---------------------------------------------------------------------------

export interface ResolvedChpx {
  font: ResolvedFont;
  color: string;
  underline: boolean;
  underlineType: number;  // UnderlineType enum value
  underlineColor: string | undefined;
  strike: boolean;
  doubleStrike: boolean;
  vanish: boolean;
  caps: boolean;
  smallCaps: boolean;
  scriptPos: number;      // 0=normal, 1=superscript, 2=subscript
  spacing: number;        // twips
  /** w:kern threshold in half-points. >0 enables kerning when fontSize ≥ threshold. */
  kerning: number;
  characterScale: number; // percent
  position: number;       // twips vertical shift
  emphasisType: number;   // 0=none, 1=dot, 2=circle, 3=underDot, 4=underDotAlt
  eastAsiaLanguage: string | undefined;
  highlightColor: string | undefined;
  shadingColor: string | undefined;  // character-level shading background (rPr w:shd)
  shadingTexture: number | undefined;  // WPS texture type for pattern shading
  shadingBackColor: string | undefined;  // resolved pattern background color
  shadingPattern?: { texture: number; back: string; fill: string };
  shadow: boolean;        // text shadow
  outLine: boolean;       // outline (stroke only, no fill)
  emboss: boolean;        // raised text effect
  imprint: boolean;       // sunken text effect
  revisionType: "insert" | "delete" | "format" | null;  // track changes
  revisionAuthor: string | null;  // author of the revision (for color mapping)
  borderType: number;    // 0=none, 1=single, etc. (character border / enclosure)
  borderColor: string | null;
  borderSize: number;    // in eighths of a point
  /** Two-Lines-In-One: combine text into two half-height sub-lines. */
  combine: boolean;
  combineBrackets: number;  // 0=none, 1=(), 2=[], 3=<>, 4={}
  /** Ruby (phonetic guide) annotation. */
  rubyData?: {
    rubyText: string;
    rubyFontFamily?: string;
    rubyFontSizePx?: number;
    raisePx?: number;
    alignment?: number;        // 0=left, 1=center, 2=right, 3=distributed
    baseTextLen: number;
  };
  /** Symbol character code (hex string from w:sym w:char, e.g. "F020"). */
  symbolChar?: string;
  /** Symbol font family name (from w:sym w:font, e.g. "Wingdings"). */
  symbolFontFamily?: string;
}

export interface ResolvedBorder {
  style: number;    // WPS border style (0=none, 1=single, 3=double, etc.)
  width: number;    // eighths of a point (OOXML sz)
  color: string;    // CSS color
  space: number;    // space between border and content (pt)
}

export interface ResolvedPapx {
  alignMode: number;
  paraMarginBefore: number;
  paraMarginAfter: number;
  paraMarginBeforeAuto: boolean;
  paraMarginAfterAuto: boolean;
  lineSpacing: WpsPapxPropBag["lineSpacing"];
  snapToGrid: boolean;
  leftIndent: number;     // twips (resolved from abs + chars)
  rightIndent: number;
  firstLineIndent: number;
  keepNext: boolean;
  keepLines: boolean;
  pageBreakBefore: boolean;
  widowControl: boolean;
  contextualSpacing: boolean;
  baseStyleId: number | undefined;  // for contextual spacing identity comparison
  borderTop: ResolvedBorder | null;
  borderBottom: ResolvedBorder | null;
  borderLeft: ResolvedBorder | null;
  borderRight: ResolvedBorder | null;
  borderBetween: ResolvedBorder | null;
  shadingFillColor: string | undefined;
  shadingTexture: number | undefined;  // WPS texture type for pattern shading
  shadingBackColor: string | undefined;  // foreground/pattern color (OOXML color attr)
  topLinePunct: boolean;  // compress CJK punc at line head
  dropCap: { position: number; lines: number } | null;  // 0=none, 1=drop, 2=margin
  autoSpaceDE: boolean;  // auto-space between CJK and Latin
  autoSpaceDn: boolean;  // auto-space between CJK and digits/numbers
  /** Use Asian rules for first/last character control (default: true). */
  kinsoku: boolean;
  /** Allow hanging punctuation past right margin (default: true). */
  overflowPunct: boolean;
  /** Allow Latin text to wrap mid-word (default: false). */
  wordWrap: boolean;
  /** Vertical text alignment mode: 0=auto, 1=top, 2=middle, 3=bottom, 4=alphabetic */
  textAlign: number;
  /** Grid-relative spacing before, in hundredths of a grid line. 0 = not set. */
  paraLineUnitMarginBefore: number;
  /** Grid-relative spacing after, in hundredths of a grid line. 0 = not set. */
  paraLineUnitMarginAfter: number;
  /** RTL paragraph direction (bidi). Swaps indents, affects alignment, disables hanging punct. */
  bidi: boolean;
  /** Resolved paragraph tab stops, including numbering-level tab definitions. */
  tabStops?: WpsPapxPropBag["tabStops"];
  /** Whether the paragraph is backed by a resolved numbering level. */
  hasNumbering?: boolean;
  /** Raw list id for WPS auto-number spacing merge special cases. */
  listId?: number;
}

// ---------------------------------------------------------------------------
// Resolver
// ---------------------------------------------------------------------------

/** Context for auto-color resolution (WPS typoContext fields). */
export interface AutoColorContext {
  /** Outer container shading (cell/textbox background). */
  outerShadingColor?: string;
  /** Outer container shading foreground/pattern color (used with texture-aware auto-color). */
  outerShadingFillColor?: string;
  /** Outer container shading texture. */
  outerShadingTexture?: number;
  /** Outer font color from shape style (WPS typoContext.outFontColor).
   *  Takes priority over outerShadingColor — returned directly, not isDarkColor checked. */
  outerFontColor?: string;
  /** Outer textbox shape fontRef theme slot (major/minor) used for missing rFonts fallback. */
  outerFontRefKind?: "major" | "minor";
  /** Page background color. */
  pageBackgroundColor?: string;
}

export class PropertyResolver {
  /** Auto-color context, set by table/textbox layouters. */
  autoColorContext: AutoColorContext = {};

  /**
   * WPS defFontSize(): Normal style's effective font size in twips.
   * = parseInt(fontSize_tw * characterScale/100 + 2*spacing_tw), default 200.
   * Used for left/right indent char-unit resolution.
   */
  private _defFontSizeTw: number;

  constructor(private doc: LayoutDocument) {
    this._defFontSizeTw = this.computeDefFontSize();
  }

  private computeDefFontSize(): number {
    const normal = this.doc.getNormalStyle();
    if (!normal?.props?.chpx) return 200;
    const chpx = normal.props.chpx;
    const fontSize = chpx.fontSizeNormal ?? CHPX_DEFAULTS.fontSizeNormal;
    const scale = chpx.characterScale ?? CHPX_DEFAULTS.characterScale;
    const spacing = chpx.spacing ?? CHPX_DEFAULTS.spacing;
    return Math.trunc(fontSize * scale / 100 + 2 * spacing);
  }

  resolveChpx(pos: number): ResolvedChpx {
    const direct = this.doc.getChpxAt(pos);
    const papx = this.doc.getPapxAt(pos);
    const resolvedPapx = this.resolvePapx(pos);

    // Resolve through style chain
    const styleChpx = this.resolveStyleChpx(direct, papx);

    const fontSize = this.resolveVal(direct.fontSizeNormal, styleChpx.fontSizeNormal, CHPX_DEFAULTS.fontSizeNormal);
    const bold = this.resolveVal(direct.bold, styleChpx.bold, CHPX_DEFAULTS.bold);
    const italic = this.resolveVal(direct.italic, styleChpx.italic, CHPX_DEFAULTS.italic);

    // Font size: WPS calcFontsize = parseInt(fontSizeNormal) / 15 → CSS pixels
    // Matches WPS module 3254 export "j": twips → px
    const sizePx = fontSize / 15;

    // Resolve font family
    const charCode = pos < this.doc.text.length ? this.doc.text.charCodeAt(pos) : 0x41;
    const asciiFont = this.doc.getFontName(direct.fontNameAscii ?? styleChpx.fontNameAscii);
    const eastAsiaFont = this.doc.getFontName(direct.fontNameAsiaEast ?? styleChpx.fontNameAsiaEast);
    const complexFont = this.doc.getFontName(direct.fontNameFtcbi ?? styleChpx.fontNameFtcbi);
    const hAnsiFont = this.doc.getFontName(direct.fontNameComplex ?? styleChpx.fontNameComplex);
    const hasExplicitFontSlots =
      asciiFont !== undefined
      || eastAsiaFont !== undefined
      || complexFont !== undefined
      || hAnsiFont !== undefined;
    const themeFontRefFallbacks = hasExplicitFontSlots
      ? undefined
      : getThemeFontRefFallbacks(this.doc.theme, this.autoColorContext.outerFontRefKind);
    const family = resolveFontFamily(
      charCode,
      asciiFont ?? themeFontRefFallbacks?.asciiFont,
      eastAsiaFont ?? themeFontRefFallbacks?.eastAsiaFont,
      complexFont ?? themeFontRefFallbacks?.complexFont,
      hAnsiFont ?? themeFontRefFallbacks?.hAnsiFont,
      direct.shareHint ?? styleChpx.shareHint,
      direct.complexScript ?? styleChpx.complexScript,
      direct.rightToLeftText ?? styleChpx.rightToLeftText,
      this.doc.theme,
      this.doc.themeFontLang,
    );

    const explicitColor = direct.fontColor ?? styleChpx.fontColor;

    // WPS auto-color resolution (module bd09): check background context
    // Priority: chpx shading → papx shading → outFontColor (direct) → outer container (cell/textbox) → page background → default (#000000)
    let resolvedColor: string;
    if (explicitColor === "auto" || explicitColor === undefined) {
      const chpxSurface = getAutoColorSurface({
        shadingFillColor: direct.shadingFillColor ?? styleChpx.shadingFillColor,
        shadingBackColor: direct.shadingBackColor ?? styleChpx.shadingBackColor,
        shadingTexture: direct.shadingTexture ?? styleChpx.shadingTexture,
      }, false);
      const papxSurface = getAutoColorSurface({
        shadingFillColor: resolvedPapx.shadingFillColor,
        shadingBackColor: resolvedPapx.shadingBackColor,
        shadingTexture: resolvedPapx.shadingTexture,
      }, true);
      const outerSurface = getAutoColorSurface({
        shadingFillColor: this.autoColorContext.outerShadingColor,
        shadingBackColor: this.autoColorContext.outerShadingFillColor,
        shadingTexture: this.autoColorContext.outerShadingTexture,
      }, false) ?? this.autoColorContext.outerShadingColor;

      if (isDarkColor(chpxSurface)) {
        resolvedColor = "#ffffff";
      } else if (isDarkColor(papxSurface)) {
        resolvedColor = "#ffffff";
      } else if (this.autoColorContext.outerFontColor) {
        // WPS: outFontColor is returned directly (no isDarkColor check)
        resolvedColor = this.autoColorContext.outerFontColor;
      } else if (isDarkColor(outerSurface)) {
        resolvedColor = "#ffffff";
      } else if (isDarkColor(this.autoColorContext.pageBackgroundColor)) {
        resolvedColor = "#ffffff";
      } else {
        resolvedColor = "#000000";
      }
    } else {
      resolvedColor = explicitColor;
    }

    // Resolve character shading (texture + colors → solid color or pattern)
    const chpxShdFill = direct.shadingFillColor ?? styleChpx.shadingFillColor;
    const chpxShdBack = direct.shadingBackColor ?? styleChpx.shadingBackColor;
    const chpxShdTex = direct.shadingTexture ?? styleChpx.shadingTexture;
    const chpxShdResolved = (chpxShdFill || chpxShdTex !== undefined)
      ? resolveShading(chpxShdFill, chpxShdBack, chpxShdTex, false)
      : null;
    const chpxShadingPattern = chpxShdResolved?.isPattern ? {
      texture: chpxShdResolved.texture,
      back: chpxShdResolved.patternBack,
      fill: chpxShdResolved.patternFill,
    } : undefined;

    const result: ResolvedChpx = {
      font: {
        family,
        sizePx,
        bold: !!bold,
        italic: !!italic,
      },
      color: resolvedColor,
      underline: !!(this.resolveVal(direct.underline, styleChpx.underline, CHPX_DEFAULTS.underline)),
      underlineType: this.resolveVal(direct.underlineType, styleChpx.underlineType, 0),
      underlineColor: direct.underlineColor ?? styleChpx.underlineColor,
      strike: !!(this.resolveVal(direct.strike, styleChpx.strike, CHPX_DEFAULTS.strike)),
      doubleStrike: !!(this.resolveVal(direct.doubleStrike, styleChpx.doubleStrike, CHPX_DEFAULTS.doubleStrike)),
      vanish: !!(this.resolveVal(direct.vanish, styleChpx.vanish, CHPX_DEFAULTS.vanish)),
      caps: !!(this.resolveVal(direct.caps, styleChpx.caps, CHPX_DEFAULTS.caps)),
      smallCaps: !!(this.resolveVal(direct.smallCaps, styleChpx.smallCaps, CHPX_DEFAULTS.smallCaps)),
      scriptPos: this.resolveVal(direct.scriptPos, styleChpx.scriptPos, CHPX_DEFAULTS.scriptPos),
      spacing: this.resolveVal(direct.spacing, styleChpx.spacing, CHPX_DEFAULTS.spacing),
      kerning: this.resolveVal(direct.kerning, styleChpx.kerning, CHPX_DEFAULTS.kerning),
      characterScale: this.resolveVal(direct.characterScale, styleChpx.characterScale, CHPX_DEFAULTS.characterScale),
      position: this.resolveVal(direct.position, styleChpx.position, CHPX_DEFAULTS.position),
      emphasisType: this.resolveVal(direct.emphasisType, styleChpx.emphasisType, CHPX_DEFAULTS.emphasisType),
      eastAsiaLanguage: direct.eastAsiaLanguage ?? styleChpx.eastAsiaLanguage,
      highlightColor: direct.highlightColor ?? styleChpx.highlightColor,
      shadingColor: chpxShdResolved?.color,
      shadingTexture: chpxShadingPattern?.texture,
      shadingBackColor: chpxShadingPattern?.back,
      shadingPattern: chpxShadingPattern,
      shadow: !!(this.resolveVal(direct.shadow, styleChpx.shadow, CHPX_DEFAULTS.shadow)),
      outLine: !!(this.resolveVal(direct.outLine, styleChpx.outLine, CHPX_DEFAULTS.outLine)),
      emboss: !!(this.resolveVal(direct.emboss, styleChpx.emboss, CHPX_DEFAULTS.emboss)),
      imprint: !!(this.resolveVal(direct.imprint, styleChpx.imprint, CHPX_DEFAULTS.imprint)),
      revisionType: direct.revision?.delete ? "delete"
        : direct.revision?.insert ? "insert"
        : direct.revision?.format ? "format"
        : null,
      revisionAuthor: direct.revision?.delete?.user
        ?? direct.revision?.insert?.user
        ?? direct.revision?.format?.user
        ?? null,
      borderType: this.resolveVal(direct.borderType, styleChpx.borderType, 0),
      borderColor: direct.borderColor ?? styleChpx.borderColor ?? null,
      borderSize: this.resolveVal(direct.borderSize, styleChpx.borderSize, 0),
      combine: !!(direct.aisanLayout?.combine || styleChpx.aisanLayout?.combine),
      combineBrackets: direct.aisanLayout?.brackets ?? styleChpx.aisanLayout?.brackets ?? 0,
      rubyData: direct.rubyData ?? styleChpx.rubyData,
      symbolChar: direct.symbolChar ?? undefined,
      symbolFontFamily: direct.symbolFontName ?? undefined,
    };

    const isInternalBookmarkHyperlinkResult = this.isInternalBookmarkHyperlinkResult(pos);
    if (isInternalBookmarkHyperlinkResult) {
      // WPS keeps TOC/internal bookmark links visually plain unless the run
      // itself carries direct formatting. Do not let the Hyperlink character
      // style leak blue underline into generated TOC entries.
      if (direct.fontColor === undefined || direct.fontColor === "auto") {
        result.color = "#000000";
      }
      if (direct.underline === undefined && direct.underlineType === undefined) {
        result.underline = false;
        result.underlineType = 0;
        result.underlineColor = undefined;
      }
    }

    // Hyperlink default styling: blue color + single underline
    // Applied only if no explicit color/underline set (WPS uses Hyperlink char style)
    if (this.doc.isInHyperlinkResult(pos) && !isInternalBookmarkHyperlinkResult) {
      if (explicitColor === undefined || explicitColor === "auto") {
        result.color = "#0563C1"; // WPS default hyperlink blue
      }
      if (!result.underline) {
        result.underline = true;
        result.underlineType = 1; // single underline
      }
    }

    return result;
  }

  private isInternalBookmarkHyperlinkResult(pos: number): boolean {
    const field = (this.doc.rangeClasses?.field ?? [])
      .filter((candidate) => (
        candidate.fieldType?.startsWith("HYPERLINK")
        && candidate.separatorOffset !== undefined
        && pos >= candidate.pos + candidate.separatorOffset
        && pos < candidate.pos + candidate.len
      ))
      .sort((left, right) => left.len - right.len)[0];
    if (!field?.fieldType?.startsWith("HYPERLINK")) {
      return false;
    }
    return /(?:^|\s)HYPERLINK\s+\\l(?:\s|$)/i.test(field.instruction ?? "");
  }

  resolvePapx(pos: number): ResolvedPapx {
    const direct = this.doc.getPapxAt(pos);
    const stylePapx = this.resolveStylePapx(direct);
    const normalStylePapx = direct.baseStyle?.id === undefined
      ? this.doc.getNormalStyle?.()?.props?.papx
      : undefined;
    const ownStylePapx = direct.baseStyle?.id !== undefined
      ? this.doc.getStyleById(direct.baseStyle.id)?.props?.papx
      : undefined;
    const numberingPapx = this.resolveNumberingPapx(direct);
    const directStyleName = direct.baseStyle?.name;
    const stylePageBreakBefore = /^\d+$/.test(directStyleName ?? "")
      ? stylePapx.pageBreakBefore
      : undefined;
    // Imported DOCX paragraphs keep auto-spacing as paragraph-local state. WPS
    // does not promote the style-level NormalWeb autospacing flags through the
    // style chain during layout.
    const styleParaMarginBeforeAuto = undefined;
    const styleParaMarginAfterAuto = undefined;
    // WPS keeps many keep-lines helper styles (code blocks, issue callouts, grammar
    // samples) from inheriting Normal's default after-spacing unless the style
    // declares its own after-spacing explicitly.
    const suppressInheritedAfterSpacing =
      direct.paraMarginAfter === undefined
      && direct.paraMarginAfterAuto === undefined
      && direct.paraLineUnitMarginAfter === undefined
      && ownStylePapx?.keepLines === true
      && ownStylePapx.paraMarginAfter === undefined
      && ownStylePapx.paraMarginAfterAuto === undefined
      && ownStylePapx.paraLineUnitMarginAfter === undefined;

    // Resolve paragraph's font size (twips) for first-line indent char-unit resolution.
    // WPS: uses chpx font_size_normal at paragraph start position.
    const directChpx = this.doc.getChpxAt(pos);
    const styleChpx = this.resolveStyleChpx(directChpx, direct);
    const paraFontSizeTw = this.resolveVal(directChpx.fontSizeNormal, styleChpx.fontSizeNormal, CHPX_DEFAULTS.fontSizeNormal);
    const resolvedLeftIndentAbs = this.resolveVal(
      direct.leftIndentAbs,
      stylePapx.leftIndentAbs ?? numberingPapx.leftIndentAbs,
      PAPX_DEFAULTS.leftIndentAbs,
    );
    const resolvedLeftIndentChars = this.resolveVal(
      direct.leftIndentChars,
      stylePapx.leftIndentChars ?? numberingPapx.leftIndentChars,
      0,
    );
    const resolvedRightIndentAbs = this.resolveVal(
      direct.rightIndentAbs,
      stylePapx.rightIndentAbs ?? numberingPapx.rightIndentAbs,
      PAPX_DEFAULTS.rightIndentAbs,
    );
    const resolvedRightIndentChars = this.resolveVal(
      direct.rightIndentChars,
      stylePapx.rightIndentChars ?? numberingPapx.rightIndentChars,
      0,
    );
    // An explicit `w:firstLineChars` on the direct pPr is an authoritative
    // override in OOXML: it replaces any inherited `w:firstLine` twips from
    // the style / numbering chain, even when the direct pPr omits its own
    // `w:firstLine`. Matches WPS: edu-001 content paragraphs with style
    // List Paragraph (firstLineChars=200 firstLine=420) and a direct
    // `<w:ind w:firstLineChars="0"/>` render at 0 first-line indent, not 420.
    const directHasFirstLineChars = direct.firstLineIndentChars !== undefined;
    const resolvedFirstLineIndentAbs = directHasFirstLineChars
      ? (direct.firstLineIndentAbs ?? 0)
      : this.resolveVal(
          direct.firstLineIndentAbs,
          stylePapx.firstLineIndentAbs ?? numberingPapx.firstLineIndentAbs,
          PAPX_DEFAULTS.firstLineIndentAbs,
        );
    const resolvedFirstLineIndentChars = this.resolveVal(
      direct.firstLineIndentChars,
      stylePapx.firstLineIndentChars ?? numberingPapx.firstLineIndentChars,
      0,
    );
    const leftIndent = this.resolveBeforeIndent(
      resolvedLeftIndentAbs,
      resolvedLeftIndentChars,
      resolvedFirstLineIndentAbs,
      resolvedFirstLineIndentChars,
    );

    return {
      alignMode: this.resolveVal(direct.alignMode, stylePapx.alignMode, PAPX_DEFAULTS.alignMode),
      paraMarginBefore: this.resolveVal(direct.paraMarginBefore, stylePapx.paraMarginBefore, PAPX_DEFAULTS.paraMarginBefore),
      paraMarginAfter: this.resolveVal(
        direct.paraMarginAfter,
        suppressInheritedAfterSpacing ? undefined : stylePapx.paraMarginAfter,
        PAPX_DEFAULTS.paraMarginAfter,
      ),
      // WPS Web only promotes style-level autospacing on the built-in
      // NormalWeb style; imported HTML custom styles keep using direct bits.
      paraMarginBeforeAuto: this.resolveVal(direct.paraMarginBeforeAuto, styleParaMarginBeforeAuto, false),
      paraMarginAfterAuto: this.resolveVal(
        direct.paraMarginAfterAuto,
        suppressInheritedAfterSpacing ? undefined : styleParaMarginAfterAuto,
        false,
      ),
      lineSpacing: this.resolveLineSpacing(direct.lineSpacing, stylePapx.lineSpacing, PAPX_DEFAULTS.lineSpacing),
      snapToGrid: this.resolveVal(direct.snapToGrid, stylePapx.snapToGrid, PAPX_DEFAULTS.snapToGrid),
      leftIndent,
      rightIndent: this.resolveIndentLR(
        resolvedRightIndentAbs,
        undefined,
        resolvedRightIndentChars,
        undefined,
        PAPX_DEFAULTS.rightIndentAbs,
      ),
      firstLineIndent: this.resolveIndentFirstLine(
        resolvedFirstLineIndentAbs,
        undefined,
        resolvedFirstLineIndentChars,
        undefined,
        PAPX_DEFAULTS.firstLineIndentAbs,
        paraFontSizeTw,
      ),
      keepNext: this.resolveVal(direct.keepNext, stylePapx.keepNext, PAPX_DEFAULTS.keepNext),
      keepLines: this.resolveVal(direct.keepLines, stylePapx.keepLines, PAPX_DEFAULTS.keepLines),
      pageBreakBefore: this.resolveVal(direct.pageBreakBefore, stylePageBreakBefore, PAPX_DEFAULTS.pageBreakBefore),
      widowControl: this.resolveVal(
        direct.windowControl,
        stylePapx.windowControl ?? normalStylePapx?.windowControl,
        PAPX_DEFAULTS.widowControl,
      ),
      contextualSpacing: this.resolveVal(direct.contextualSpacing, stylePapx.contextualSpacing, PAPX_DEFAULTS.contextualSpacing),
      baseStyleId: direct.baseStyle?.id ?? stylePapx.baseStyle?.id,
      borderTop: this.resolveBorder(direct.borderTop, stylePapx.borderTop),
      borderBottom: this.resolveBorder(direct.borderBottom, stylePapx.borderBottom),
      borderLeft: this.resolveBorder(direct.borderLeft, stylePapx.borderLeft),
      borderRight: this.resolveBorder(direct.borderRight, stylePapx.borderRight),
      borderBetween: this.resolveBorder(direct.borderBetween, stylePapx.borderBetween),
      shadingFillColor: direct.shadingFillColor ?? stylePapx.shadingFillColor,
      shadingTexture: direct.shadingTexture ?? stylePapx.shadingTexture,
      shadingBackColor: direct.shadingBackColor ?? stylePapx.shadingBackColor,
      topLinePunct: this.resolveVal(direct.topLinePunct, stylePapx.topLinePunct, false),
      dropCap: direct.dropCap ?? stylePapx.dropCap ?? null,
      autoSpaceDE: this.resolveVal(direct.autoSpaceDE, stylePapx.autoSpaceDE, true),
      autoSpaceDn: this.resolveVal(direct.autoSpaceDn, stylePapx.autoSpaceDn, true),
      kinsoku: this.resolveVal(direct.kinsoku, stylePapx.kinsoku, true),
      overflowPunct: this.resolveVal(direct.overflowPunct, stylePapx.overflowPunct, true),
      wordWrap: this.resolveVal(direct.wordWrap, stylePapx.wordWrap, false),
      textAlign: this.resolveVal(direct.textAlign, stylePapx.textAlign, 0),
      paraLineUnitMarginBefore: this.resolveVal(direct.paraLineUnitMarginBefore, stylePapx.paraLineUnitMarginBefore, 0),
      paraLineUnitMarginAfter: this.resolveVal(
        direct.paraLineUnitMarginAfter,
        suppressInheritedAfterSpacing ? undefined : stylePapx.paraLineUnitMarginAfter,
        0,
      ),
      bidi: this.resolveVal(direct.bidi, stylePapx.bidi, false),
      tabStops: direct.tabStops ?? stylePapx.tabStops ?? numberingPapx.tabStops,
      hasNumbering: !!this.getNumberingLevel(direct.listId, direct.listLevel),
      listId: direct.listId,
    };
  }

  private resolveStyleChpx(direct: WpsChpxPropBag, papx: WpsPapxPropBag): Partial<WpsChpxPropBag> {
    // docDefault rPrDefault sits beneath every style chain as the lowest
    // fallback; it must still apply when no style is attached. Copy it so
    // callers can mutate the result without poisoning the LayoutDocument.
    const base: Partial<WpsChpxPropBag> = { ...this.doc.docDefaultChpx };
    // WPS's getNormalStyle() returns findStyle(0) — runs without an explicit
    // pStyle inherit from the Normal paragraph style (id=0) by default.
    const styleId = papx.baseStyle?.id ?? direct.baseStyle?.id ?? 0;
    const style = this.doc.getStyleById(styleId);
    if (!style) return base;
    Object.assign(base, this.collectStyleChpx(style));
    return base;
  }

  private resolveStylePapx(direct: WpsPapxPropBag): Partial<WpsPapxPropBag> {
    // WPS falls back to the default Normal paragraph style when a paragraph
    // omits pStyle entirely. Without this, imported OOXML paragraphs miss
    // style-level papx like snap_to_grid=0 from Normal.
    const styleId = direct.baseStyle?.id ?? 0;
    if (styleId === undefined) return {};
    const style = this.doc.getStyleById(styleId);
    if (!style) return {};
    return this.collectStylePapx(style);
  }

  private resolveNumberingPapx(direct: WpsPapxPropBag): Partial<WpsPapxPropBag> {
    return this.getNumberingLevel(direct.listId, direct.listLevel)?.papx ?? {};
  }

  private getNumberingLevel(listId: number | undefined, listLevel: number | undefined): { papx?: Partial<WpsPapxPropBag> } | undefined {
    return (this.doc as LayoutDocument & {
      getNumberingLevel?: (listId: number | undefined, listLevel: number | undefined) => { papx?: Partial<WpsPapxPropBag> } | undefined;
    }).getNumberingLevel?.call(this.doc, listId, listLevel);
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

  /**
   * Resolve left/right indent.
   * WPS _ref2Px: B.j(Math.round(chars * Math.floor(defFontSize()) / 100))
   * Uses document default font size (Normal style) for char-unit resolution.
   */
  private resolveIndentLR(
    directAbs: number | undefined, styleAbs: number | undefined,
    directChars: number | undefined, styleChars: number | undefined,
    defAbs: number,
  ): number {
    const abs = this.resolveVal(directAbs, styleAbs, defAbs);
    const chars = this.resolveVal(directChars, styleChars, 0);
    if (chars === 0) return abs;
    // WPS _ref2Px: Math.round(chars * Math.floor(defFontSize_tw) / 100)
    // Returns twips (consumer applies twipsToPixels).
    return Math.round(chars * Math.floor(this._defFontSizeTw) / 100);
  }

  /**
   * WPS getBeforeIndent(): hanging first-line indents fold into the absolute
   * left indent. When the left indent is already character-based, it wins.
   */
  private resolveBeforeIndent(
    leftIndentAbs: number,
    leftIndentChars: number,
    firstLineIndentAbs: number,
    firstLineIndentChars: number,
  ): number {
    if (leftIndentChars !== 0) {
      return Math.round(leftIndentChars * Math.floor(this._defFontSizeTw) / 100);
    }
    if (firstLineIndentChars < 0) {
      return 0;
    }
    if (firstLineIndentAbs < 0) {
      return leftIndentAbs + firstLineIndentAbs;
    }
    return leftIndentAbs;
  }

  /**
   * Resolve first-line indent.
   * WPS: u = f * (l * m / 100 + B.j(2 * P)) / 100
   * Uses paragraph's own font size for char-unit resolution.
   * Returns twips (consumer applies twipsToPixels).
   */
  private resolveIndentFirstLine(
    directAbs: number | undefined, styleAbs: number | undefined,
    directChars: number | undefined, styleChars: number | undefined,
    defAbs: number,
    paraFontSizeTw: number,
  ): number {
    const abs = this.resolveVal(directAbs, styleAbs, defAbs);
    const chars = this.resolveVal(directChars, styleChars, 0);
    if (chars === 0) return abs;
    // WPS: firstLineChars * paragraphFontSizeTw / 100 (in twips)
    // (when characterScale=100 and spacing=0, the common case)
    return chars * paraFontSizeTw / 100;
  }

  private resolveBorder(
    direct: import("../../ooxml/wps/types").WpsBorderDef | undefined,
    style: import("../../ooxml/wps/types").WpsBorderDef | undefined,
  ): ResolvedBorder | null {
    const b = direct ?? style;
    if (!b) return null;
    const styleId = b.type ?? 0;
    const width = b.size ?? 0;
    const space = b.space ?? 0;
    if (styleId === 0 && width === 0 && space === 0) return null;
    return {
      style: styleId,
      width,
      color: b.color ?? "#000000",
      space,
    };
  }

  private resolveVal<T>(direct: T | undefined, style: T | undefined, def: T): T {
    if (direct !== undefined && direct !== null) return direct;
    if (style !== undefined && style !== null) return style;
    return def;
  }

  private resolveLineSpacing(
    direct: WpsPapxPropBag["lineSpacing"],
    style: WpsPapxPropBag["lineSpacing"],
    def: WpsPapxPropBag["lineSpacing"],
  ): WpsPapxPropBag["lineSpacing"] {
    const resolved = direct ?? style ?? def;
    if (!resolved) {
      return resolved;
    }
    if (resolved.value >= 0) {
      return resolved;
    }

    return {
      rule: resolved.rule,
      value: Math.abs(resolved.value),
    };
  }
}
