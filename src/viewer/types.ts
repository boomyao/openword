/**
 * Core types for the standalone DOCX → SVG viewer.
 *
 * These types define the data structures flowing between layers:
 *   LayoutDocument → LayoutEngine → SVG Renderer
 *
 * Units: all coordinates are in **twips** (1/1440 inch) during layout,
 * converted to pixels at render time via `twipsToPixels()`.
 */

// ---------------------------------------------------------------------------
// Font & Measurement
// ---------------------------------------------------------------------------

export interface ResolvedFont {
  family: string;
  sizePx: number;           // CSS pixel size (twips / 15, e.g. 29.33 for 22pt)
  bold: boolean;
  italic: boolean;
}

export interface GlyphMetrics {
  width: number;            // character width in twips
  ascent: number;           // above baseline in twips
  descent: number;          // below baseline in twips
}

export interface DetailedFontMetrics {
  ascent: number;
  descent: number;
  height: number;
  measureAscent: number;
  measureDescent: number;
  external?: number;
  emSize?: number;
}

export interface FontMeasurer {
  measureChar(char: string, font: ResolvedFont): number;  // returns width in twips
  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number };
  getDetailedFontMetrics?(font: ResolvedFont): DetailedFontMetrics | undefined;
  getAvgCharWidth?(font: ResolvedFont): number | undefined;
  getKerningAdjustment?(leftChar: string, rightChar: string, font: ResolvedFont): number | undefined;
  getScriptScale?(font: ResolvedFont, scriptPos: 1 | 2): number | undefined;
}

// ---------------------------------------------------------------------------
// Layout output
// ---------------------------------------------------------------------------

/**
 * WPS underline types (from doc_canvas_manager renderSingleUnderline, lines 512-589).
 * OOXML w:u → WPS internal mapping (app-ready-common lines 82533-82568).
 */
export const enum UnderlineType {
  None = 0,
  Single = 1,         // J.m — straight line
  Words = 2,          // J.r — dotted [1,1] 3x width (underline words only)
  Double = 3,         // J.k — two parallel lines
  Dotted = 4,         // J.i — dotted [1,2]
  Thick = 6,          // J.n — straight line 3x width
  Dash = 7,           // J.a — dashed [8,4]
  DashDot = 9,        // J.e — dash-dot [8,2,2,2]
  DashDotDot = 10,    // J.g — dash-dot-dot [8,3,2,3,2,3]
  Wave = 11,          // J.o — wavy path, width=1
  DottedHeavy = 12,   // J.j — dotted [2,2] 3x width
  DashedHeavy = 13,   // J.b — dashed [8,4] 3x width
  LongDash = 14,      // J.c — long dash [12,4]
  LongDashHeavy = 15, // J.d — long dash [12,3] 3x width
  DashDotHeavy = 16,  // J.f — dash-dot [8,3,2,3] 3x width
  DashDotDotHeavy = 17, // J.h — dash-dot-dot [8,3,2,3,2,3] 3x width
  WavyHeavy = 18,     // J.q — wavy path, width=2
  WavyDouble = 19,    // J.p — double wavy path
}

export interface LayoutGlyph {
  position: number;         // document position in text stream
  char: string;
  x: number;                // x offset within line (CSS px, from content left)
  width: number;            // layout advance width (CSS px)
  measureAscent?: number;   // glyph font metrics ascent in CSS px
  measureDescent?: number;  // glyph font metrics descent in CSS px
  renderWidth?: number;     // actual rendered glyph width (CSS px)
  lineHeaderWidth?: number; // WPS line-start occupancy width
  lineTailWidth?: number;   // WPS line-end occupancy width
  font: ResolvedFont;
  color: string;            // CSS color string
  underline?: boolean;
  underlineType?: UnderlineType;
  underlineColor?: string;  // CSS color string, defaults to text color
  strike?: boolean;
  doubleStrike?: boolean;
  bold?: boolean;
  italic?: boolean;
  highlightColor?: string;  // character highlight background
  shadingColor?: string;    // character shading background (rPr w:shd), may be pattern fill URL
  shadingPattern?: { texture: number; back: string; fill: string };  // texture pattern data
  scriptPos?: number;       // 0=normal, 1=superscript, -1=subscript
  scriptScale?: number;     // superscript/subscript font scale (defaults to 0.6)
  caps?: boolean;           // all caps
  smallCaps?: boolean;      // small caps
  characterScale?: number;  // horizontal scale percent (100 = normal)
  emphasisType?: number;    // 0=none, 1=dot, 2=circle, 3=underDot, 4=underDotAlt
  eastAsiaLanguage?: string;
  shadow?: boolean;         // text shadow effect
  outLine?: boolean;        // outline (stroke only, no fill)
  emboss?: boolean;         // raised text effect
  imprint?: boolean;        // sunken text effect (engrave)
  revisionType?: "insert" | "delete" | "format";  // track changes revision
  revisionAuthor?: string;  // revision author (for author-based coloring)
  charBorderType?: number;  // character border: 0=none, 1=single, etc.
  charBorderColor?: string;
  charBorderSize?: number;  // eighths of a point
  tabLeader?: number;       // 0=none, 1=dot, 2=hyphen, 3=underscore, 4/5=middleDot
  tabStopType?: number;     // 0=left, 1=center, 2=right, 3=decimal
  tabStopX?: number;        // target X position of the tab stop (CSS px)
  verticalShift?: number;   // CSS px vertical offset (negative = up, from chpx position)
  bidiLevel?: number;       // Unicode bidi embedding level (odd = RTL visual order)
  /** Two-Lines-In-One: this glyph is part of a combined zone. */
  combineZoneId?: number;   // unique ID linking glyphs in same zone
  combineSubLine?: 0 | 1;  // 0=first (upper) line, 1=second (lower) line
  /** Ruby annotation: phonetic guide text above/below this base character. */
  rubyText?: string;
  rubyFontFamily?: string;
  rubyFontSizePx?: number;
  rubyAlignment?: number;   // 0=left, 1=center, 2=right, 3=distributed
  // Inline object (image) data
  isInlineObject?: boolean;
  objectWidth?: number;     // CSS px
  objectHeight?: number;    // CSS px
  imageDataUrl?: string;    // base64 data URL for images
  inlineObjectLabel?: string;
  isFormCheckbox?: boolean;
  formCheckboxChecked?: boolean;
  formCheckboxHeight?: number;
  /** Optional renderer-only bold override, used for WPS-specific visual matches. */
  renderBoldOverride?: boolean;
}

export interface LayoutBorder {
  style: number;    // WPS border style (0=none, 1=single, 3=double, etc.)
  widthPx: number;  // CSS px
  color: string;
  spacePx: number;  // space from content edge (CSS px)
}

export interface LayoutLineDx {
  idx: number;
  dx: number;
}

export interface LayoutLineOffset {
  idx: number;
  dOffset: number;
}

export interface LayoutLineMdInfo {
  dxList: LayoutLineDx[];
  dOffsetList: LayoutLineOffset[];
}

export interface LayoutLine {
  range: { begin: number; end: number };
  rect: { left: number; top: number; width: number; height: number };
  baseline: number;         // Y offset from line top to baseline (twips)
  ascent: number;
  descent: number;
  measureAscent?: number;   // pre-adjust ascent used by script positioning
  measureDescent?: number;  // pre-adjust descent used by script positioning
  /** Optional SVG render-time baseline override in CSS px from line top. */
  renderBaselineOverride?: number;
  glyphs: LayoutGlyph[];
  isParaFirst: boolean;
  isParaLast: boolean;
  alignment: number;        // 0=left, 1=center, 2=right, 3=justify
  beforeSpace: number;      // paragraph spacing before (twips)
  afterSpace: number;       // paragraph spacing after (twips)
  /** First-line indent in CSS px (positive=indent, negative=hanging).
   *  WPS borderAndShdRect extends border/shading rect to cover full para width. */
  firstLineIndentPx?: number;
  borderTop?: LayoutBorder;
  borderBottom?: LayoutBorder;
  borderLeft?: LayoutBorder;
  borderRight?: LayoutBorder;
  shadingColor?: string;    // paragraph shading background, may be pattern fill URL
  shadingPattern?: { texture: number; back: string; fill: string };  // texture pattern data
  /** Clip line content to this height (CSS px). Set when exact line spacing
   *  is smaller than natural content height. WPS isNeedClip (doc_canvas_manager line 3859). */
  clipHeight?: number;
  /** True when line uses exact or atLeast spacing (affects highlight Y range).
   *  WPS _doRenderColorBlock: bFixedOrMin → use full line rect for highlights. */
  isFixedSpacing?: boolean;
  /** Cell text direction transform for vertical text in table cells. */
  cellTransform?: {
    type: "tbRl" | "btLr";
    mode?: "rotate" | "transpose";
    cellX: number;   // absolute cell left (CSS px)
    cellY: number;   // absolute cell top (CSS px)
    cellW: number;   // cell width (CSS px)
    cellH: number;   // cell height (CSS px, = row height)
    forceVerticalGlyphColumn?: boolean; // pack one-glyph transpose lines into a single vertical column
    transposeAdvanceBoxWidthPx?: number; // visual advance box width for packed transpose glyph columns
    transposeTopOffsetPx?: number; // extra top inset for transpose-mode glyph columns
  };
  /** True when this line originated from table cell layout. */
  isTableLine?: boolean;
  /** Structured table-row host identifier for renderer/export consumers. */
  tableHostId?: string;
  /** Floating positioned-table owner; excluded from top-level geometry line export. */
  floatingTableId?: string;
  /** Decorative header/footer textbox source range for synthetic geometry objects. */
  decorativeTextboxRange?: { pos: number; len: number };
  /** Decorative header/footer textbox anchor source for synthetic geometry objects. */
  decorativeTextboxAnchorRange?: { pos: number; len: number };
  /** Decorative header/footer textbox object rect after autofit/anchor resolution. */
  decorativeTextboxObjectRect?: { left: number; top: number; width: number; height: number };
  // Auto-numbering (bullets/lists)
  autoNum?: {
    text: string;           // rendered numbering text (e.g. "1.", "•", "a)")
    xPositions: number[];   // CSS px x-offsets for each char
    fontFamily: string;
    fontSizePx: number;
    fontWeight: string;
    fontStyle: string;
    color: string;
    isBullet: boolean;
  };
  /** Two-Lines-In-One combined zones within this line. */
  combineZones?: CombineZone[];
  /** Ruby (phonetic guide) annotations for this line. */
  rubyAnnotations?: RubyAnnotation[];
  /** True when paragraph has bidi=true (RTL base direction). */
  isRTL?: boolean;
  /** WPS baseHeight: text-only height (excludes inline images).
   *  Used in auto line spacing: height = maxCharHeight + baseHeight * (spacing/240 - 1).
   *  When undefined or equal to naturalHeight, the simplified formula applies. */
  baseHeight?: number;
  /** WPS line metadata adjustments applied during compression/adjustify. */
  lineMdInfo?: LayoutLineMdInfo;
}

/**
 * Two-Lines-In-One combined zone: two half-height sub-lines rendered
 * within a single line's height, with optional brackets.
 * WPS Zone type 5 (TwoLinesInOne).
 */
export interface CombineZone {
  id: number;
  /** X position of the zone start (CSS px, from content left). */
  x: number;
  /** Total width of the zone (CSS px). */
  width: number;
  /** First (upper) sub-line glyphs with local X positions. */
  firstLine: { chars: string[]; xPositions: number[]; font: ResolvedFont; color: string };
  /** Second (lower) sub-line glyphs, if present. */
  secondLine?: { chars: string[]; xPositions: number[]; font: ResolvedFont; color: string };
  /** Bracket characters. WPS: 1=(), 2=[], 3=<>, 4={}. */
  leftBracket?: string;
  rightBracket?: string;
  bracketFont?: ResolvedFont;
}

/**
 * Ruby (phonetic guide) annotation rendered above base text.
 * WPS Zone type 9 (EQField), processPhonetic.
 */
export interface RubyAnnotation {
  /** Ruby text (e.g. furigana). */
  text: string;
  /** X position of the annotation start (CSS px, from content left). */
  x: number;
  /** Width of the base text span (CSS px). */
  baseWidth: number;
  /** Ruby font family. */
  fontFamily: string;
  /** Ruby font size (CSS px). */
  fontSizePx: number;
  /** Ruby text color. */
  color: string;
  /** Alignment: 0=left, 1=center, 2=right, 3=distributed. */
  alignment: number;
  /** Baseline raise in CSS px (from OOXML hpsRaise when present). */
  raisePx?: number;
}

export interface LayoutFloatingImage {
  x: number;               // CSS px from page left
  y: number;               // CSS px from page top
  width: number;           // CSS px
  height: number;          // CSS px
  anchorRange?: { pos: number; len: number };
  anchorContext?: LayoutFloatingAnchorContext;
  wrapMode?: number;
  imageDataUrl: string;
  zOrder: number;
  behindText: boolean;
  /** Crop percentages (0-1 fraction from each edge). */
  cropLeft?: number;
  cropTop?: number;
  cropRight?: number;
  cropBottom?: number;
  /** Shape rotation in degrees (from a:xfrm rot). */
  rotationDeg?: number;
  /** Horizontal flip (from a:xfrm flipH). */
  flipH?: boolean;
  /** Vertical flip (from a:xfrm flipV). */
  flipV?: boolean;
  /** Outer shadow effect: blur radius in CSS px. */
  shadowBlurPx?: number;
  /** Shadow X offset in CSS px. */
  shadowDx?: number;
  /** Shadow Y offset in CSS px. */
  shadowDy?: number;
  /** Shadow color (CSS hex). */
  shadowColor?: string;
  /** Shadow opacity (0-1). */
  shadowAlpha?: number;
  glowColor?: string;
  glowAlpha?: number;
  glowBlurPx?: number;
  softEdgeBlurPx?: number;
  reflection?: {
    distancePx?: number;
    blurPx?: number;
    startAlpha?: number;
    endAlpha?: number;
    endPos?: number;
    scaleY?: number;
  };
  /** VML image washout/lightness adjustments (0-1 fractions). */
  imageGain?: number;
  imageBlacklevel?: number;
}

export interface GradientStop {
  position: number;  // 0-1 fraction
  color: string;     // CSS color
}

export interface LayoutFloatingAnchorContext {
  vertRel?: number;
  horzRel?: number;
  paragraphHasTextContent?: boolean;
  paragraphHasVisibleText?: boolean;
  paragraphEndsWithSectionBreak?: boolean;
  paragraphFollowsTable?: boolean;
  previousParagraphHasVisibleText?: boolean;
  nextParagraphHasVisibleText?: boolean;
}

export interface LayoutFloatingShape {
  x: number;               // CSS px from page left
  y: number;               // CSS px from page top
  width: number;           // CSS px
  height: number;          // CSS px
  range?: { pos: number; len: number };
  anchorRange?: { pos: number; len: number };
  anchorContext?: LayoutFloatingAnchorContext;
  wrapMode?: number;
  fillColor?: string;      // solid fill color
  /** Gradient fill (linear or radial). */
  gradientFill?: {
    stops: GradientStop[];
    angleDeg: number;      // degrees (0 = left→right, 90 = top→bottom)
    pathType?: string;     // "circle", "rect", "shape" for radial gradients
  };
  strokeColor?: string;    // outline stroke color
  strokeWidth?: number;    // outline stroke width in px
  strokeDashType?: string; // dash type: "dash", "dot", "dashDot", etc.
  zOrder: number;
  behindText: boolean;
  /** Lines from textbox body text (if this shape is a textbox). */
  textLines?: LayoutLine[];
  /** Structured table row hosts for textbox tables. */
  tableHosts?: LayoutTableRowHost[];
  /** Table cell shading SVG emitted by a textbox-hosted table layout. */
  tableShading?: string[];
  /** Table border SVG emitted by a textbox-hosted table layout. */
  tableBorders?: string[];
  /** Inner textbox layout rect after padding (used for text clipping). */
  textBoxRect?: { x: number; y: number; width: number; height: number };
  /** Shape rotation in degrees (from a:xfrm rot). */
  rotationDeg?: number;
  /** Horizontal flip (from a:xfrm flipH). */
  flipH?: boolean;
  /** Vertical flip (from a:xfrm flipV). */
  flipV?: boolean;
  /** Preset shape geometry (e.g. "rect", "roundRect", "ellipse", "line"). */
  presetGeometry?: string;
  /** Picture/texture fill: base64 data URL of the background image. */
  pictureFillUrl?: string;
  /** Arrow head type at start of line/connector (from a:headEnd). */
  headEndType?: string;
  headEndWidth?: string;
  headEndLength?: string;
  /** Arrow head type at end of line/connector (from a:tailEnd). */
  tailEndType?: string;
  tailEndWidth?: string;
  tailEndLength?: string;
  /** Outer shadow effect: blur radius in CSS px. */
  shadowBlurPx?: number;
  /** Shadow X offset in CSS px. */
  shadowDx?: number;
  /** Shadow Y offset in CSS px. */
  shadowDy?: number;
  /** Shadow color (CSS hex). */
  shadowColor?: string;
  /** Shadow opacity (0-1). */
  shadowAlpha?: number;
  glowColor?: string;
  glowAlpha?: number;
  glowBlurPx?: number;
  softEdgeBlurPx?: number;
  reflection?: {
    distancePx?: number;
    blurPx?: number;
    startAlpha?: number;
    endAlpha?: number;
    endPos?: number;
    scaleY?: number;
  };
}

export interface LayoutFloatingTable {
  tableId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  range: { pos: number; len: number };
  anchorRange: { pos: number; len: number };
  wrapMode: number;
  zOrder: number;
}

export interface LayoutTableCellPage {
  cellIndex: number;
  isMergeContinue?: boolean;
  rect: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  clipRect?: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  shadings?: string[];
  borders?: string[];
  nestedTableRenders?: LayoutNestedTableRender[];
  lines: LayoutLine[];
}

export interface LayoutTableRowHost {
  id: string;
  rowIndex: number;
  range: {
    begin: number;
    end: number;
  };
  rect: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  shadings?: string[];
  borders?: string[];
  cells: LayoutTableCellPage[];
  floatingTableId?: string;
}

export interface LayoutNestedTableRender {
  lines: LayoutLine[];
  tableHosts: LayoutTableRowHost[];
  shadings: string[];
  borders: string[];
}

export interface LayoutPage {
  pageIndex: number;
  sectionIndex: number;
  pageWidth: number;        // twips
  pageHeight: number;       // twips
  contentRect: {            // content area within page (twips)
    left: number;
    top: number;
    width: number;
    height: number;
  };
  lines: LayoutLine[];
  headerLines?: LayoutLine[];
  footerLines?: LayoutLine[];
  /** Decorative header/footer bounds that shrink the usable main-text area. */
  headerRect?: { top: number; bottom: number };
  footerRect?: { top: number; bottom: number };
  floatingImages?: LayoutFloatingImage[];
  floatingShapes?: LayoutFloatingShape[];
  floatingTables?: LayoutFloatingTable[];
  /** Structured table row hosts for nested row/cell rendering. */
  tableHosts?: LayoutTableRowHost[];
  tableShading?: string[];   // SVG cell shading elements (behind text, WPS cell-shd layer)
  tableBorders?: string[];   // SVG table border elements (above text, WPS table-border layer)
  /** Footnote lines rendered at the bottom of the page. */
  footnoteLines?: LayoutLine[];
  /** Whether to show footnote separator line. */
  hasFootnoteSeparator?: boolean;
  /** Line numbers rendered in the left margin. */
  lineNumbers?: { number: number; x: number; y: number }[];
  /** Watermark to render behind text. */
  watermark?: LayoutWatermark;
  /** Page borders (SVG line elements). */
  pageBorderSvg?: string[];
  /** Endnote lines rendered at the end of the section/document. */
  endnoteLines?: LayoutLine[];
  /** Whether to show endnote separator line. */
  hasEndnoteSeparator?: boolean;
  /** Column separator lines (SVG line strings) for multi-column layout. */
  columnSeparators?: string[];
  /** Page background color (from document w:background). */
  backgroundColor?: string;
}

export interface LayoutWatermark {
  text: string;
  font: string;          // CSS font shorthand (e.g. "bold 48px Serif")
  color: string;         // CSS fill color
  rotateDeg: number;     // rotation in degrees
  horizontalGap: number; // horizontal gap between tiles (px)
  verticalGap: number;   // vertical gap between tiles (px)
}

// ---------------------------------------------------------------------------
// Section geometry
// ---------------------------------------------------------------------------

/** Line numbering definition for a section. */
export interface LineNumberingDef {
  step: number;       // show every N-th line
  start: number;      // 0-based start
  restart: number;    // 0=newSection, 1=newPage, 2=continuous
  blankNoLineNumber: boolean;
  distanceTw: number; // distance from text in twips
}

export interface SectionGeometry {
  pageWidth: number;        // twips
  pageHeight: number;
  marginLeft: number;
  marginRight: number;
  marginTop: number;
  marginBottom: number;
  headerDistance: number;
  footerDistance: number;
  contentWidth: number;     // = pageWidth - marginLeft - marginRight
  contentHeight: number;    // = pageHeight - marginTop - marginBottom
  /** Grid line height in twips (from section grid.height). 0 = no grid. */
  gridHeightTw: number;
  /** Grid snap mode: 0=none, 1=charAndLine, 2=lineOnly, 3=snapText */
  gridSnapMode: number;
  /** Grid character width in twips (from section grid.width / charSpace). 0 = no char grid. */
  gridCharWidthTw: number;
  /** Line numbering settings, if enabled. */
  lineNumbering?: LineNumberingDef;
  /** Starting page number for this section (from pgNumType). */
  pageNumberStart?: number;
  /** Multi-column layout. */
  columnCount: number;         // default 1
  columnSpaceTw: number;       // inter-column gap in twips
  columnSeparator: boolean;    // draw line between columns
  columnItemsTw?: Array<{
    widthTw: number;
    spaceTw: number;
  }>;
  /** Section break type: 0=nextPage, 1=continuous, 2=evenPage, 3=oddPage, 4=nextColumn. */
  breakType: number;
}

// ---------------------------------------------------------------------------
// Conversion utilities
// ---------------------------------------------------------------------------

/** Twips per point (1pt = 20 twips). */
export const TWIPS_PER_PT = 20;

/** Convert twips to pixels at 96 DPI. */
export function twipsToPixels(twips: number): number {
  return twips / 1440 * 96;
}

/** Convert pixels to twips at 96 DPI. */
export function pixelsToTwips(px: number): number {
  return px / 96 * 1440;
}

/** Convert points to pixels at 96 DPI. Matches WPS module 3254 export "e": pt * 15/20. */
export function ptToPixels(pt: number): number {
  return pt * 15 / 20;
}

/** Convert half-points (used in OOXML) to points. */
export function halfPointsToPt(hp: number): number {
  return hp / 2;
}

/** Convert EMU to twips. */
export function emuToTwips(emu: number): number {
  return Math.round(emu / 635);
}

/**
 * Truncate font-size to 2 decimal places after dot.
 * Matches WPS `toFixFontSize`: find dot, substring(0, dotIndex+3).
 */
export function toFixFontSize(fontSize: number): string {
  const s = String(fontSize);
  const dot = s.indexOf(".");
  if (dot >= 0) return s.substring(0, dot + 3);
  return s;
}
