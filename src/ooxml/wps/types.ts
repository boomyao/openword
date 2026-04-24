/**
 * WPS Web Editor server init data types.
 *
 * These mirror the data format that the WPS Web SDK's `applyServerInitData`
 * and `initFromServer` methods consume.  Property names use the exact
 * camelCase keys expected by the Chpx/Papx dispatch tables in module d09f.
 */

// ---------------------------------------------------------------------------
// Object system
// ---------------------------------------------------------------------------

export const enum WpsObjType {
  Nake = 0,
  Data = 1,
  Vector = 2,
  Custom = 3,
  DelayVector = 4,
}

export const enum WpsVersionType {
  DataVersion = 0,
  TaskVersion = 1,
  LocalCmdVersion = 2,
  InitialData = 3,
}

export interface WpsObjRef {
  id: number;
  name?: string;
  objID?: number;
}

// ---------------------------------------------------------------------------
// Character properties (chpxPropBag) – server camelCase format
// ---------------------------------------------------------------------------

export interface WpsChpxPropBag {
  baseStyle?: WpsObjRef;
  shareHint?: number;
  fontColor?: string;
  fontSizeNormal?: number;       // native: half-points (24=12pt); web: twips (240=12pt)
  fontSizeCs?: number;
  fontNameAscii?: number;        // index into font table
  /** WPS shared western slot (OOXML rFonts.hAnsi). */
  fontNameComplex?: number;
  fontNameAsiaEast?: number;
  /** WPS complex/bidi slot (OOXML rFonts.cs). */
  fontNameFtcbi?: number;
  bold?: number;                 // 0 | 1
  italic?: number;
  underline?: number;
  underlineType?: number;
  underlineColor?: string;
  strike?: number;
  doubleStrike?: number;
  emphasisType?: number;
  scriptPos?: number;
  vanish?: number;
  snapToGrid?: boolean;
  special?: boolean;
  spacing?: number;
  characterScale?: number;
  position?: number;
  kerning?: number;
  border?: unknown;
  borderType?: number;
  borderColor?: string;
  borderSize?: number;
  highlightColor?: string;
  shadingFillColor?: string;
  shadingBackColor?: string;
  shadingTexture?: number;
  symbolFontName?: string;
  symbolChar?: string;
  outLine?: number;
  shadow?: number;
  language?: string;             // BCP47 "en-US"
  eastAsiaLanguage?: string;     // "zh-CN"
  complexLanguage?: string;      // "ar-SA"
  aisanLayout?: { type: number; combine: boolean; brackets?: number } | null;
  fitText?: unknown;
  fitTextId?: number;
  caps?: number;
  smallCaps?: number;
  emboss?: number;
  imprint?: number;
  boldCs?: number;
  italicCs?: number;
  rightToLeftText?: boolean;
  complexScript?: boolean;
  clearType?: number;
  ligatures?: number;
  numberForm?: number;
  numberSpacing?: number;
  oMath?: boolean;
  oMathScript?: number;
  oMathAlign?: number;
  oMathBreak?: unknown;
  contextualAlternates?: boolean;
  revision?: WpsRevisionData;
  woUserID?: number;
  pTabAlignment?: number;
  pTabLeader?: number;
  pTabRelativeTo?: number;
  /** Ruby (phonetic guide) annotation data. */
  rubyData?: {
    rubyText: string;
    rubyFontFamily?: string;
    rubyFontSizePx?: number;     // CSS px (hps / 2 * 4/3)
    raisePx?: number;            // CSS px (hpsRaise / 2 * 4/3)
    alignment?: number;           // 0=left, 1=center, 2=right, 3=distributed
    baseTextLen: number;          // length of base text this ruby covers
  };
}

// ---------------------------------------------------------------------------
// Paragraph properties (papxPropBag) – server camelCase format
// ---------------------------------------------------------------------------

export interface WpsLineSpacing {
  rule: "exact" | "auto" | "atLeast";
  value: number;                 // twips for exact/atLeast, 240ths for auto
}

export interface WpsTabStop {
  pos: number;
  type: number;
  leadType?: number;
}

export interface WpsTabStops {
  defTabLen: number;
  stops: WpsTabStop[];
}

export interface WpsBorderDef {
  type?: number;
  color?: string;
  size?: number;
  space?: number;
}

/** Drop cap definition (from w:framePr with dropCap attribute). */
export interface WpsDropCapDef {
  /** 0=none, 1=drop (inside text), 2=margin (in left margin) */
  position: number;
  /** Number of lines the drop cap spans (default 3). */
  lines: number;
}

export interface WpsPapxPropBag {
  baseStyle?: WpsObjRef;
  dropCap?: WpsDropCapDef;
  lineSpacing?: WpsLineSpacing;
  paraMarginBefore?: number;     // twips
  paraMarginBeforeAuto?: boolean;
  paraLineUnitMarginBefore?: number;
  paraMarginAfter?: number;
  paraMarginAfterAuto?: boolean;
  paraLineUnitMarginAfter?: number;
  alignMode?: number;            // 0=left 1=center 2=right 3=justify 4=distribute
  bidi?: boolean;
  snapToGrid?: boolean;
  tabStops?: WpsTabStops;
  autoSpaceDn?: boolean;
  autoSpaceDE?: boolean;
  windowControl?: boolean;
  keepNext?: boolean;
  keepLines?: boolean;
  pageBreakBefore?: boolean;
  outLineLevel?: number;         // 0-8
  textAlign?: number;            // vertical align
  supLineNum?: boolean;
  supAutoHyphens?: boolean;
  wordWrap?: boolean;
  overflowPunct?: boolean;
  topLinePunct?: boolean;
  kinsoku?: boolean;
  contextualSpacing?: boolean;
  adjustRightIndent?: boolean;
  shadingFillColor?: string;
  shadingBackColor?: string;
  shadingTexture?: number;
  borderTop?: WpsBorderDef;
  borderLeft?: WpsBorderDef;
  borderBottom?: WpsBorderDef;
  borderRight?: WpsBorderDef;
  borderBetween?: WpsBorderDef;
  leftIndentChars?: number;
  leftIndentAbs?: number;        // twips
  firstLineIndentChars?: number;
  firstLineIndentAbs?: number;   // twips (negative = hanging)
  rightIndentChars?: number;
  rightIndentAbs?: number;
  listLevel?: number;
  listId?: number;               // -1 = no list
  nestLevel?: number;
  type?: number;
  paraType?: number;
  picTextFrame?: unknown;
  tableRow?: unknown;
  /** Preserved inner positioned-table row metadata when an outer cell patches over tableRow. */
  positionedTableRow?: unknown;
  revision?: WpsRevisionData;
  paraId?: number;
}

// ---------------------------------------------------------------------------
// Revision tracking
// ---------------------------------------------------------------------------

export interface WpsRevisionEntry {
  date: string;
  user: string;
  userID?: string;
  historyBag?: unknown;
}

export interface WpsRevisionData {
  delete?: WpsRevisionEntry | null;
  insert?: WpsRevisionEntry | null;
  format?: WpsRevisionEntry | null;
}

// ---------------------------------------------------------------------------
// Property runs (chpx/papx table entries for TextStream.update)
// ---------------------------------------------------------------------------

export interface WpsPropertyRun<T> {
  pos: number;
  len: number;
  prop: T;
}

// ---------------------------------------------------------------------------
// Font table
// ---------------------------------------------------------------------------

export interface WpsFontMeasure {
  ascent: number;
  descent: number;
  height: number;
  external: number;
  internal: number;
  realHeight: number;
  emsize: number;
}

export interface WpsFontDef {
  name: string;
  altName?: string;
  measure?: WpsFontMeasure;
}

export interface WpsFontTable {
  reservedFonts: number[];
  fonts: WpsFontDef[];
}

// ---------------------------------------------------------------------------
// Style sheet
// ---------------------------------------------------------------------------

export interface WpsStyleProps {
  papx?: Partial<WpsPapxPropBag>;
  chpx?: Partial<WpsChpxPropBag>;
}

export interface WpsStyleDef {
  id: number;
  family: number;                // 1=paragraph, 2=character, 3=table, 4=numbering
  name: string;
  flags?: number;
  priority?: number;
  shortcutKey?: number;
  apply?: boolean;
  hide?: boolean;
  visible?: boolean;
  nextStyle?: WpsObjRef;
  extStyle?: WpsObjRef;
  props?: WpsStyleProps;
}

// ---------------------------------------------------------------------------
// Numbering (autoNumbers)
// ---------------------------------------------------------------------------

export interface WpsNumLevel {
  xst: string;                   // number text pattern
  startAt: number;
  noRestart?: boolean;
  restartAfterLevel?: number;
  overrideFormat?: number;
  legal?: boolean;
  nfc: number;                   // number format code (0=decimal, 23=bullet, etc.)
  jc: number;
  charFollow: number;            // 0=tab, 1=space, 2=nothing
  linkStyle?: string;
  papx?: Partial<WpsPapxPropBag>;
  chpx?: Partial<WpsChpxPropBag>;
}

export interface WpsAutoNumDef {
  listId: number;
  levelCount: number;
  levelFrom: number;
  levels: WpsNumLevel[];
}

export interface WpsAutoNumEntry {
  autoNum: WpsAutoNumDef;
  name: string;
  listGalleryType: number;
  listGalleryIndex: number;
}

// ---------------------------------------------------------------------------
// Section
// ---------------------------------------------------------------------------

export interface WpsPageDef {
  width: number;                 // twips
  height: number;
  margin: {
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
  gutterMargin?: number;
  header2Top?: number;
  footer2Bottom?: number;
  orientation?: number;          // 0=portrait (default), 1=landscape
}

export interface WpsColumnItemDef {
  width?: number;
  space?: number;
}

export interface WpsColumnsDef {
  hasCompartLine?: boolean;
  bidi?: boolean;
  count: number;
  equalWidth?: boolean;
  space?: number;
  items?: WpsColumnItemDef[];
}

export interface WpsHdrFtrRef {
  pos: number;
  len: number;
  refId?: number;
}

export interface WpsHeaderFootersDef {
  oddHeader?: WpsHdrFtrRef;
  oddFooter?: WpsHdrFtrRef;
  evenHeader?: WpsHdrFtrRef;
  evenFooter?: WpsHdrFtrRef;
  firstHeader?: WpsHdrFtrRef;
  firstFooter?: WpsHdrFtrRef;
}

export interface WpsGridDef {
  snapMode?: number;
  width?: number;
  height?: number;
}

export interface WpsPageNumberDef {
  numberFormat?: number;
  start?: number;
  appendPrevSec?: boolean;
  withSecIndex?: boolean;
}

export interface WpsPageBorderSide {
  style?: number;
  color?: string;
  width?: number;     // eighths of a point
  space?: number;     // points
}

export interface WpsPageBorderDef {
  top?: WpsPageBorderSide;
  bottom?: WpsPageBorderSide;
  left?: WpsPageBorderSide;
  right?: WpsPageBorderSide;
  /** 0=page edge, 1=text (content) edge */
  distanceFrom?: number;
  depth?: number;
  applyTo?: number;
}

export interface WpsLineNumberingDef {
  /** Display every N-th line number (step). 0 = disabled. */
  step: number;
  /** Starting line number (0-based). */
  start: number;
  /** Restart mode: 0=newSection, 1=newPage, 2=continuous */
  restart: number;
  /** Whether blank (empty) lines should be excluded from numbering. */
  blankNoLineNumber: boolean;
  /** Distance from text in twips. */
  distanceTw: number;
}

export interface WpsSectionProps {
  page: WpsPageDef;
  columns: WpsColumnsDef;
  headerFooters: WpsHeaderFootersDef;
  grid?: WpsGridDef;
  footnote?: Record<string, unknown>;
  endnote?: Record<string, unknown>;
  pageNumber?: WpsPageNumberDef;
  genko?: Record<string, unknown>;
  pageBorder?: WpsPageBorderDef;
  lineNumbering?: WpsLineNumberingDef;
  /** Different first page header/footer. */
  titlePage?: boolean;
  /** Section break type: 0=nextPage (default), 1=continuous, 2=evenPage, 3=oddPage, 4=nextColumn. */
  breakType?: number;
}

export interface WpsSectionRange {
  pos: number;
  len: number;
  props: WpsSectionProps;
}

// ---------------------------------------------------------------------------
// Subdocument regions
// ---------------------------------------------------------------------------

export interface WpsSubdocRange {
  pos: number;
  len: number;
  refId?: number;
  noteId?: string;
}

export interface WpsSubdocMap {
  mainText: WpsSubdocRange;
  footnote: WpsSubdocRange;
  headerFooter: WpsSubdocRange;
  macro: WpsSubdocRange;
  comment: WpsSubdocRange;
  endnote: WpsSubdocRange;
  textBox: WpsSubdocRange;
  headerTextBox: WpsSubdocRange;
}

// ---------------------------------------------------------------------------
// Range classes (bookmarks, comments, anchors, fields, etc.)
// ---------------------------------------------------------------------------

export interface WpsBookmarkRange {
  pos: number;
  len: number;
  name: string;
}

export interface WpsCommentRange {
  pos: number;
  len: number;
  author?: string;
  date?: string;
  initials?: string;
}

export interface WpsCommentBody {
  pos: number;
  len: number;
}

export interface WpsFieldRange {
  pos: number;
  len: number;
  fieldType?: string;
  instruction?: string;
  separatorOffset?: number;
  data?: WpsFormFieldData;
}

export interface WpsFormCheckboxData {
  type: "checkbox";
  defaultCheck?: boolean;
  checked?: boolean;
  autoSize?: boolean;
  size?: number;
}

export type WpsFormFieldData = WpsFormCheckboxData;

export interface WpsAnchorRange {
  pos: number;
  len: number;
  shapeData?: WpsShapeData;
  anchorData?: WpsAnchorData;
}

export interface WpsShapeData {
  shapeId?: number;
  name?: string;
  shapeType?: number;
  shapeTreeType?: number;
  isOle?: boolean;
  lock?: number;
  flags?: number;
  transform2D?: { extentCx: number; extentCy: number; [k: string]: unknown };
  geometry2D?: unknown;
  style?: unknown;
  fill?: WpsShapeFill;
  outline?: {
    widthEmu?: number;
    color?: string;
    dashType?: string;
    noFill?: boolean;
    headEndType?: string;
    headEndWidth?: string;
    headEndLength?: string;
    tailEndType?: string;
    tailEndWidth?: string;
    tailEndLength?: string;
  };
  /** Outer shadow effect (from a:effectLst > a:outerShdw). */
  shadow?: { blurRadEmu?: number; distEmu?: number; dir?: number; color?: string; alpha?: number };
  /** Glow effect (from a:effectLst > a:glow). */
  glow?: { radiusEmu?: number; color?: string; alpha?: number };
  /** Soft-edge effect (from a:effectLst > a:softEdge). */
  softEdge?: { radiusEmu?: number };
  /** Reflection effect (from a:effectLst > a:reflection). */
  reflection?: {
    blurRadEmu?: number;
    distEmu?: number;
    startAlpha?: number;
    endAlpha?: number;
    endPos?: number;
    dir?: number;
    scaleY?: number;
  };
  clientData?: Record<string, unknown>;
  /** Base64 data URL for images (carried from DOCX, used in init-data-builder). */
  imageDataUrl?: string;
  /** Padding inside textbox (EMU). */
  leftPadding?: number;
  topPadding?: number;
  rightPadding?: number;
  bottomPadding?: number;
  /** Textbox body vertical alignment (from wps:bodyPr anchor): "t" | "ctr" | "b". */
  textboxVerticalAlign?: string;
  /** Textbox body wrap mode (from wps:bodyPr wrap): e.g. "square" | "none". */
  textboxWrap?: string;
  /** Textbox body auto-fit mode (from bodyPr spAutoFit/noAutofit/normAutofit). */
  textboxAutoFit?: "spAutoFit" | "noAutofit" | "normAutofit";
  /** Whether this shape contains a textbox. */
  hasTextbox?: boolean;
  /** Text range for textbox body. */
  textRange?: { pos: number; len: number; refId?: number };
  /** Font color from shape style fontRef (WPS outFontColor for auto-color). */
  fontRefColor?: string;
  /** Font scheme slot from shape style fontRef idx (for textbox font fallback). */
  fontRefKind?: "major" | "minor";
  /** Image crop rectangle (percentages 0-100000). */
  cropRect?: WpsSrcRect;
  /** VML image washout/lightness adjustments (0-1 fixed-point fractions). */
  imageAdjust?: {
    gain?: number;
    blacklevel?: number;
  };
}

/** Crop rectangle: percentages from each edge (0-100000, where 100000 = 100%). */
export interface WpsSrcRect {
  l?: number;  // left crop %
  t?: number;  // top crop %
  r?: number;  // right crop %
  b?: number;  // bottom crop %
}

export interface WpsShapeFill {
  type: number;               // 0=none, 1=solid, 2=picture/texture, 3=gradient, 4=pattern
  blipSrc?: string;           // image URL or data URL for picture fill
  srcRect?: WpsSrcRect;
  stretch?: unknown;
}

export interface WpsAnchorData {
  horzAlign?: number;
  vertAlign?: number;
  horzRel?: number;
  vertRel?: number;
  relHorzPos?: number;
  relVertPos?: number;
  wrapMode?: number;
  allowover?: boolean;
  distanceBottom?: number;
  distanceLeft?: number;
  distanceRight?: number;
  distanceTop?: number;
  horzRuleAlign?: number;
  horzRulePctSizeWidth?: number;
  layer?: number;
  lock?: number;
  pctRelHorzPos?: number;
  pctRelVertPos?: number;
  pctSizeHorzRel?: number;
  pctSizeVertRel?: number;
  sizeHorz?: number;
  sizeHorzRel?: number;
  sizeVert?: number;
  sizeVertRel?: number;
  wrapSide?: number;
  zorder?: number;
  isHorizontalRule?: boolean;
  effectExtents?: { left: number; right: number; top: number; bottom: number };
  wrapPoints?: Array<{ x: number; y: number }>;
  layoutInCell?: boolean;
}

export interface WpsHdrFtrRange {
  pos: number;
  len: number;
}

export interface WpsRangeClasses {
  subdocument: WpsSubdocMap;
  section: WpsSectionRange[];
  bookmark: WpsBookmarkRange[];
  comment: WpsCommentRange[];
  commentBody: WpsCommentBody[];
  anchor: WpsAnchorRange[];
  inlineAnchor: WpsAnchorRange[];
  footnote: WpsSubdocRange[];
  footnoteBody: WpsSubdocRange[];
  endnote: WpsSubdocRange[];
  endnoteBody: WpsSubdocRange[];
  field: WpsFieldRange[];
  textboxBody: WpsSubdocRange[];
  headersFooters: WpsHdrFtrRange[];
  contentControl: unknown[];
  math: unknown[];
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface WpsSettings {
  defaultTabWidth?: number;
  compatibilityMode?: number;    // 14 = Word 2010+
  gutterPos?: number;
  mirrorMargins?: boolean;
  justificationMode?: number;
  kerningPuncType?: number;
  farEastLineBreakLevel?: number;
  doNotUseIndentAsTabStop?: boolean;
  noLineBreakBefore?: string;
  noLineBreakAfter?: string;
  footnotePr?: Record<string, unknown>;
  endnotePr?: Record<string, unknown>;
  mathPtr?: Record<string, unknown>;
  /** Different even/odd page headers and footers. */
  evenAndOddHeaders?: boolean;
  /** Compat: split page break and paragraph mark. */
  splitPgBreakAndParaMark?: boolean;
  /** Compat: use Word 97 line break rules. */
  useWord97LineBreakRule?: boolean;
  /** Compat: expand shift return (inverse of doNotExpandShiftReturn). */
  expandShiftReturn?: boolean;
  /** Compat: wrap trailing spaces to next line. */
  wrapTrailSpaces?: boolean;
  /** Compat: don't snap text to grid in table cells. */
  dontSnapTextToGridInTable?: boolean;
  /**
   * Runtime SBMB (single-byte/multi-byte) flag consumed by measurers / gap
   * formulas. WPS computes this at runtime as `!getDiffSBMB()` where
   * `getDiffSBMB()` returns the raw `<w:balanceSingleByteDoubleByteWidth/>`
   * compat bit. So:
   *   - docx flag absent (common default) → runtime `bDiffSBMB = true`
   *   - docx flag present                 → runtime `bDiffSBMB = false`
   */
  bDiffSBMB?: boolean;
  /** Compat: don't use Asian break rules in character grid. */
  noUseAsianBreakRulesInCharGrid?: boolean;
  /** Compat: use Far East layout rules (affects whitespace measurer gating). */
  useFELayout?: boolean;
}

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

export interface WpsColorObj {
  toRGB: string;
  type: number;
  isAutoColor: boolean;
  sRgb?: number;
  scheme?: number;
  system?: number;
}

export interface WpsThemeFontDef {
  name: string;
  panose?: Record<string, number>;
  pitchFamily?: number;
  charset?: number;
}

export interface WpsThemeFontCollection {
  latinFont: WpsThemeFontDef;
  eastAsianFont: WpsThemeFontDef;
  complexScriptFont: WpsThemeFontDef;
  supplemental?: Array<{ script: string; typeface: string }>;
}

export interface WpsThemeFontScheme {
  name: string;
  majorFont: WpsThemeFontCollection;
  minorFont: WpsThemeFontCollection;
}

export interface WpsThemeColorScheme {
  name: string;
  colors: WpsColorObj[];
}

export interface WpsTheme {
  name: string;
  baseStyle: {
    colorScheme: WpsThemeColorScheme;
    fontScheme: WpsThemeFontScheme;
    formatScheme?: unknown;
  };
}

export interface WpsThemeFontLanguage {
  ascii: string;
  eastAsia: string;
  bidi: string;
}

export interface WpsThemeAgent {
  phColor: WpsColorObj;
  schemeColorMapping: number[];
}

// ---------------------------------------------------------------------------
// TextStream data (used in document init)
// ---------------------------------------------------------------------------

export interface WpsTextStreamData {
  textLength: number;
  trackingChanges?: {
    trackRevisions: boolean;
  };
}

// ---------------------------------------------------------------------------
// Top-level document data
// ---------------------------------------------------------------------------

export interface WpsDocumentData {
  readonly: boolean;
  protType: number;
  fontTable: WpsFontTable;
  styleSheet: WpsStyleDef[];
  autoNumbers: {
    autoNums: WpsAutoNumEntry[];
    autoNumOverrides: unknown[];
  };
  themeFontLanguage: WpsThemeFontLanguage;
  themeAgent: WpsThemeAgent;
  theme: WpsTheme;
  docsettings: WpsSettings;
  textStream: WpsTextStreamData;
  rangeClasses: WpsRangeClasses;
  /** Document background color from w:background. */
  backgroundColor?: string;
  /** Default chpx from w:docDefaults/w:rPrDefault (applies as the lowest run fallback). */
  docDefaultChpx?: Partial<WpsChpxPropBag>;
}

// ---------------------------------------------------------------------------
// Text stream content (the actual text + property runs)
// ---------------------------------------------------------------------------

export interface WpsTextContent {
  text: string;                          // full flat text (\r separated)
  chpxRuns: WpsPropertyRun<WpsChpxPropBag>[];
  papxRuns: WpsPropertyRun<WpsPapxPropBag>[];
}

// ---------------------------------------------------------------------------
// Complete output: everything needed to init a WPS document
// ---------------------------------------------------------------------------

export interface WpsDocumentOutput {
  document: WpsDocumentData;
  textContent: WpsTextContent;
}
