export interface PartReferenceIR {
  relationshipId?: string;
  target?: string;
  type?: string;
}

export interface HeaderFooterReferenceIR extends PartReferenceIR {
  kind: "header" | "footer";
  /** OOXML w:type attribute: "default" (odd), "first", "even" */
  hfType?: "default" | "first" | "even";
}

export interface UnsupportedNodeIR {
  name: string;
  sourcePart: string;
  reason?: string;
  text?: string;
  attributes?: Record<string, string>;
}

export interface LineNumberingIR {
  /** Count by (step) — every N-th line gets a number. 0 = disabled. */
  countBy?: number;
  /** Starting line number (0-based, so 0 means line 1). */
  start?: number;
  /** Distance from text in twips. */
  distanceTwip?: number;
  /** Restart mode: "newPage", "newSection", "continuous" */
  restart?: string;
}

export interface SectionPropertiesIR {
  /** Section break type: "nextPage" (default), "continuous", "evenPage", "oddPage", "nextColumn". */
  sectionType?: string;
  pageWidthTwip?: number;
  pageHeightTwip?: number;
  orientation?: string;
  marginTopTwip?: number;
  marginRightTwip?: number;
  marginBottomTwip?: number;
  marginLeftTwip?: number;
  headerDistanceTwip?: number;
  footerDistanceTwip?: number;
  gutterTwip?: number;
  headerReferences: HeaderFooterReferenceIR[];
  footerReferences: HeaderFooterReferenceIR[];
  lineNumbering?: LineNumberingIR;
  /** Starting page number for this section (from w:pgNumType w:start). */
  pageNumberStart?: number;
  /** Different first page header/footer (from w:titlePg). */
  titlePage?: boolean;
  /** Column layout (from w:cols). */
  columns?: {
    count: number;         // w:num (default 1)
    spaceTwip?: number;    // w:space (equal-width spacing)
    equalWidth?: boolean;  // w:equalWidth
    separator?: boolean;   // w:sep (draw lines between columns)
    items?: Array<{
      widthTwip?: number;
      spaceTwip?: number;
    }>;
  };
  /** Document grid (from w:docGrid). */
  docGrid?: {
    /** Grid type: "lines", "linesAndChars", "snapToChars", or undefined (none). */
    type?: string;
    /** Line pitch in twips. */
    linePitch?: number;
    /** Character spacing in 4096ths of a point (charSpace attribute). */
    charSpace?: number;
  };
  /** Page borders (from w:pgBorders). */
  pageBorders?: {
    top?: BorderDefIR;
    bottom?: BorderDefIR;
    left?: BorderDefIR;
    right?: BorderDefIR;
    /** 0=page edge, 1=text edge */
    offsetFrom?: number;
    /** 0=allPages, 1=firstPage, 2=notFirstPage */
    display?: number;
  };
}

export interface ParagraphNumberingIR {
  numId: string;
  level: number;
}

export interface BorderDefIR {
  type?: string;
  color?: string;
  size?: number;
  space?: number;
}

export interface TabStopIR {
  position: number;
  alignment?: string;
  leader?: string;
}

export interface DropCapIR {
  /** "drop" = inside text area, "margin" = in left margin */
  type: "drop" | "margin";
  /** Number of lines the drop cap spans (default 3). */
  lines: number;
}

export interface ParagraphPropertiesIR {
  styleId?: string;
  /** Run properties applied to the paragraph mark via pPr/rPr. */
  paraMarkRunProperties?: RunPropertiesIR;
  numbering?: ParagraphNumberingIR;
  dropCap?: DropCapIR;
  alignment?: string;
  keepNext?: boolean;
  keepLines?: boolean;
  pageBreakBefore?: boolean;
  sectionProperties?: SectionPropertiesIR;
  pPrChange?: PropertyChangeIR;
  spacingBeforeTwip?: number;
  spacingAfterTwip?: number;
  spacingBeforeAutospacing?: boolean;
  spacingAfterAutospacing?: boolean;
  spacingLineTwip?: number;
  spacingLineRule?: string;
  /** Line-unit spacing before paragraph (hundredths of a line). */
  spacingBeforeLines?: number;
  /** Line-unit spacing after paragraph (hundredths of a line). */
  spacingAfterLines?: number;
  indentLeftTwip?: number;
  indentRightTwip?: number;
  indentFirstLineTwip?: number;
  indentLeftChars?: number;
  indentRightChars?: number;
  indentFirstLineChars?: number;
  widowControl?: boolean;
  contextualSpacing?: boolean;
  bidi?: boolean;
  outlineLevel?: number;
  snapToGrid?: boolean;
  autoSpaceDN?: boolean;
  autoSpaceDE?: boolean;
  overflowPunct?: boolean;
  kinsoku?: boolean;
  wordWrap?: boolean;
  adjustRightInd?: boolean;
  topLinePunct?: boolean;
  suppressAutoHyphens?: boolean;
  suppressLineNumbers?: boolean;
  shading?: string;
  shadingForeColor?: string;
  shadingVal?: string;
  borderTop?: BorderDefIR;
  borderBottom?: BorderDefIR;
  borderLeft?: BorderDefIR;
  borderRight?: BorderDefIR;
  borderBetween?: BorderDefIR;
  tabs?: TabStopIR[];
  textAlignment?: string;
}

export interface PropertyChangeIR {
  author?: string;
  date?: string;
}

export interface RunPropertiesIR {
  styleId?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: string;
  strike?: boolean;
  dstrike?: boolean;
  color?: string;
  highlight?: string;
  fontAscii?: string;
  fontEastAsia?: string;
  fontHAnsi?: string;
  fontCs?: string;
  fontSizeHalfPoint?: number;
  fontSizeCsHalfPoint?: number;
  smallCaps?: boolean;
  allCaps?: boolean;
  vanish?: boolean;
  vertAlign?: string;
  spacing?: number;
  lang?: string;
  rtl?: boolean;
  rPrChange?: PropertyChangeIR;
  boldCs?: boolean;
  italicCs?: boolean;
  kern?: number;
  emphasis?: string;
  outline?: boolean;
  shadow?: boolean;
  emboss?: boolean;
  imprint?: boolean;
  snapToGrid?: boolean;
  complexScript?: boolean;
  fontHint?: string;
  underlineColor?: string;
  position?: number;
  characterScale?: number;
  shadingColor?: string;
  borderColor?: string;
  borderSize?: number;
  borderType?: string;
  langEastAsia?: string;
  langBidi?: string;
  /** East Asian layout: Two-Lines-In-One (combine) */
  eastAsianCombine?: boolean;
  eastAsianCombineBrackets?: string; // "round" | "square" | "angle" | "curly"
  /** East Asian layout: Horizontal-in-Vertical text */
  eastAsianVert?: boolean;
  /** OOXML w:sym font family (e.g. "Wingdings"). */
  symbolFontName?: string;
  /** OOXML w:sym character code as uppercase hex (e.g. "F0B7"). */
  symbolChar?: string;
}

/** Ruby (phonetic guide) annotation data from w:ruby. */
export interface RubyIR {
  rubyText: string;              // phonetic text (from w:rt runs)
  baseText: string;              // base text (from w:rubyBase runs)
  rubyFontFamily?: string;       // ruby text font (from w:rubyPr rFonts)
  rubyFontSizeHps?: number;      // ruby text font size in half-points (w:hps)
  hpsRaise?: number;             // raise distance in half-points
  hpsBaseText?: number;          // base text font size in half-points
  alignment?: string;            // "center" | "left" | "right" | "distributeLetter" | "distributeSpace"
  rubyProperties?: RunPropertiesIR;
  baseProperties?: RunPropertiesIR;
}

export interface HyperlinkIR {
  relationshipId?: string;
  anchor?: string;
  tooltip?: string;
}

export interface TextboxBodyPropertiesIR {
  paddingLeftEmu?: number;
  paddingTopEmu?: number;
  paddingRightEmu?: number;
  paddingBottomEmu?: number;
  verticalAlign?: string;
  wrap?: string;
  autoFit?: "spAutoFit" | "noAutofit" | "normAutofit";
}

export interface SrcRectIR {
  l?: number;
  t?: number;
  r?: number;
  b?: number;
}

export interface GradientStopIR {
  position: number;  // 0-100000 (percentage * 1000)
  color: string;     // CSS color
}

export interface ShapeFillIR {
  type: "solid" | "none" | "gradient";
  color?: string;
  /** Gradient stops (for type="gradient"). */
  gradientStops?: GradientStopIR[];
  /** Gradient angle in 60000ths of a degree (for linear gradients). */
  gradientAngle?: number;
  /** Gradient path type for radial/path gradients (e.g. "circle", "rect", "shape"). */
  gradientPath?: string;
}

export interface ShapeOutlineIR {
  widthEmu?: number;    // line width in EMU
  color?: string;
  dashType?: string;    // solid, dash, dot, dashDot, etc.
  noFill?: boolean;     // true if outline has noFill
  /** Line end arrow head type (from a:headEnd). */
  headEndType?: string;  // none, triangle, stealth, diamond, oval, arrow
  headEndWidth?: string; // sm, med, lg
  headEndLength?: string; // sm, med, lg
  /** Line end arrow tail type (from a:tailEnd). */
  tailEndType?: string;
  tailEndWidth?: string; // sm, med, lg
  tailEndLength?: string; // sm, med, lg
}

/** Shape shadow effect (from a:effectLst > a:outerShdw). */
export interface ShapeShadowIR {
  blurRadEmu?: number;   // blur radius in EMU
  distEmu?: number;      // distance in EMU
  dir?: number;          // direction in 60000ths of a degree
  color?: string;        // resolved CSS color
  alpha?: number;        // opacity 0-1 (from a:alpha or color alpha)
}

export interface ShapeGlowIR {
  radiusEmu?: number;
  color?: string;
  alpha?: number;
}

export interface ShapeSoftEdgeIR {
  radiusEmu?: number;
}

export interface ShapeReflectionIR {
  blurRadEmu?: number;
  distEmu?: number;
  startAlpha?: number;
  endAlpha?: number;
  endPos?: number;
  dir?: number;
  scaleY?: number;
}

export interface DrawingWrapPointIR {
  x: number;
  y: number;
}

export interface DrawingIR {
  type: "inline" | "anchor";
  description?: string;
  name?: string;
  relationshipId?: string;
  extentCx?: number;
  extentCy?: number;
  wrapType?: string;
  wrapSide?: string;
  positionH?: { relativeFrom?: string; offset?: number; align?: string };
  positionV?: { relativeFrom?: string; offset?: number; align?: string };
  effectExtent?: { left: number; right: number; top: number; bottom: number };
  wrapPolygonPoints?: DrawingWrapPointIR[];
  /** Base64 data URL of the embedded image (resolved from relationshipId). */
  imageDataUrl?: string;
  /** VML image washout/lightness adjustments (0-1 fixed-point fractions). */
  imageAdjust?: {
    gain?: number;
    blacklevel?: number;
  };
  /** Crop rectangle for embedded pictures (percentages 0-100000). */
  cropRect?: SrcRectIR;
  /** Textbox content blocks (from wps:txbx > w:txbxContent). */
  textboxBlocks?: BlockIR[];
  /** Textbox body properties (from wps:bodyPr). */
  textboxBodyProperties?: TextboxBodyPropertiesIR;
  /** Shape fill (from wps:wsp > wps:spPr > a:solidFill). */
  shapeFill?: ShapeFillIR;
  /** Shape outline (from wps:wsp > wps:spPr > a:ln). */
  shapeOutline?: ShapeOutlineIR;
  /** Whether this is behind text (from anchor behindDoc). */
  behindDoc?: boolean;
  /** Whether the anchor may overlap other floating objects. */
  allowOverlap?: boolean;
  /** Whether the anchor participates in cell-local layout inside tables. */
  layoutInCell?: boolean;
  /** Stacking order from wp:anchor relativeHeight. */
  relativeHeight?: number;
  /** Shape rotation in degrees (from a:xfrm rot). */
  rotationDeg?: number;
  /** Horizontal flip (from a:xfrm flipH). */
  flipH?: boolean;
  /** Vertical flip (from a:xfrm flipV). */
  flipV?: boolean;
  /** Preset shape geometry name (from a:prstGeom prst). */
  presetGeometry?: string;
  /** Shape geometry coordinate width/height used by WPS wrap-point scaling. */
  geometryCoordWidth?: number;
  geometryCoordHeight?: number;
  /** Wrap distances in EMU (from wp:anchor distL/distR/distT/distB). */
  wrapDistanceLeft?: number;
  wrapDistanceRight?: number;
  wrapDistanceTop?: number;
  wrapDistanceBottom?: number;
  /** Group shape children (from wpg:wgp). Each child has its own xfrm and fill/outline. */
  groupChildren?: DrawingIR[];
  /** Group shape coordinate space (from wpg:grpSpPr > a:xfrm).
   *  childOffX/childOffY/childExtCx/childExtCy define the child coordinate space.
   *  The parent extent (extentCx/extentCy) defines the actual rendered size.
   *  Children are scaled from child space → parent space. */
  groupChildOffset?: { x: number; y: number; cx: number; cy: number };
  /** Shape shadow effect (from a:effectLst > a:outerShdw). */
  shapeShadow?: ShapeShadowIR;
  /** Shape glow effect (from a:effectLst > a:glow). */
  shapeGlow?: ShapeGlowIR;
  /** Shape soft-edge effect (from a:effectLst > a:softEdge). */
  shapeSoftEdge?: ShapeSoftEdgeIR;
  /** Shape reflection effect (from a:effectLst > a:reflection). */
  shapeReflection?: ShapeReflectionIR;
  /** Font color from shape style fontRef (a:style > a:fontRef color). */
  fontRefColor?: string;
  /** Font scheme slot from shape style fontRef idx (for example "major" or "minor"). */
  fontRefKind?: "major" | "minor";
}

export interface RunIR {
  kind: "run";
  text: string;
  properties?: RunPropertiesIR;
  breakType?: string;
  tab?: boolean;
  /** Absolute position tab (w:ptab): alignment (1=left, 2=center, 3=right). */
  pTabAlignment?: number;
  /** Absolute position tab: leader (0=none, 1=dot, 2=hyphen, 3=underscore, 4=middleDot). */
  pTabLeader?: number;
  /** Absolute position tab: relativeTo (0=margin, 1=indent). */
  pTabRelativeTo?: number;
  fieldInstruction?: string;
  fieldCharType?: string;
  formFieldData?: FormFieldDataIR;
  commentStartIds?: string[];
  commentEndIds?: string[];
  footnoteIds?: string[];
  endnoteIds?: string[];
  hyperlink?: HyperlinkIR;
  drawing?: DrawingIR;
  math?: MathIR;
  revision?: RevisionInfoIR;
  ruby?: RubyIR;
  unsupportedNodes?: UnsupportedNodeIR[];
}

export interface ParagraphIR {
  kind: "paragraph";
  text: string;
  runs: RunIR[];
  properties: ParagraphPropertiesIR;
  bookmarks: BookmarkIR[];
  /** IDs of bookmarks that end in this paragraph (from w:bookmarkEnd). */
  bookmarkEndIds: string[];
  commentIds: string[];
  footnoteIds: string[];
  endnoteIds: string[];
  unsupportedNodes?: UnsupportedNodeIR[];
}

export interface TablePropertiesIR {
  style?: string;
  width?: number;
  widthType?: string;
  layout?: string;
  look?: string;
  jc?: string;
  indentTwip?: number;
  cellSpacingTwip?: number;
  /** Positioned/floating table metadata from w:tblpPr. */
  positioning?: TablePositioningIR;
  borderTop?: BorderDefIR;
  borderBottom?: BorderDefIR;
  borderLeft?: BorderDefIR;
  borderRight?: BorderDefIR;
  borderTl2Br?: BorderDefIR;
  borderTr2Bl?: BorderDefIR;
  borderInsideH?: BorderDefIR;
  borderInsideV?: BorderDefIR;
  /** Default cell margins for all cells in this table (from tblCellMar). */
  cellMarginTop?: number;
  cellMarginBottom?: number;
  cellMarginLeft?: number;
  cellMarginRight?: number;
}

export interface TablePositioningIR {
  tblpXTwip?: number;
  tblpYTwip?: number;
  tblpXSpec?: string;
  tblpYSpec?: string;
  horzAnchor?: string;
  vertAnchor?: string;
  leftFromTextTwip?: number;
  rightFromTextTwip?: number;
  topFromTextTwip?: number;
  bottomFromTextTwip?: number;
  /** Temporary placeholder until we recover explicit table overlap semantics. */
  overlap?: boolean;
}

export interface TableRowPropertiesIR {
  heightTwip?: number;
  heightRule?: string;
  isHeader?: boolean;
  cantSplit?: boolean;
  jc?: string;
}

export interface TableCellPropertiesIR {
  width?: number;
  widthType?: string;
  gridSpan?: number;
  verticalMerge?: string;
  verticalAlign?: string;
  shading?: string;
  shadingForeColor?: string;   // w:shd color (foreground/pattern color)
  shadingVal?: string;         // w:shd val (texture type name, e.g. "pct10", "horzStripe")
  textDirection?: string;
  noWrap?: boolean;
  borderTop?: BorderDefIR;
  borderBottom?: BorderDefIR;
  borderLeft?: BorderDefIR;
  borderRight?: BorderDefIR;
  borderTl2Br?: BorderDefIR;
  borderTr2Bl?: BorderDefIR;
  borderInsideH?: BorderDefIR;
  borderInsideV?: BorderDefIR;
  /** Cell margins in twips (overrides table-level tblCellMar). */
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
}

export interface TableCellIR {
  blocks: BlockIR[];
  properties?: TableCellPropertiesIR;
}

export interface TableRowIR {
  cells: TableCellIR[];
  properties?: TableRowPropertiesIR;
}

export interface TableIR {
  kind: "table";
  rows: TableRowIR[];
  properties?: TablePropertiesIR;
  /** Column widths in twips from w:tblGrid/w:gridCol. */
  gridColumnsTwip?: number[];
}

export interface UnsupportedBlockIR {
  kind: "unsupported";
  node: UnsupportedNodeIR;
}

export interface SdtPropertiesIR {
  alias?: string;
  tag?: string;
  lock?: string;
  id?: number;
  placeholder?: string;
  dataBinding?: string;
  sdtType?: string;
}

export interface SdtBlockIR {
  kind: "sdt";
  properties: SdtPropertiesIR;
  blocks: BlockIR[];
}

export type BlockIR = ParagraphIR | TableIR | SdtBlockIR | UnsupportedBlockIR;

export interface PartDocumentIR {
  partName: string;
  blocks: BlockIR[];
}

export interface SectionIR {
  sectionIndex: number;
  properties: SectionPropertiesIR;
  blocks: BlockIR[];
}

export interface TableStylePropertyIR {
  /** Conditional type: "firstRow", "lastRow", "firstCol", "lastCol", "band1Horz", "band2Horz", "band1Vert", "band2Vert", "wholeTable", etc. */
  type: string;
  cellShading?: string;
  cellBorderTop?: BorderDefIR;
  cellBorderBottom?: BorderDefIR;
  cellBorderLeft?: BorderDefIR;
  cellBorderRight?: BorderDefIR;
  cellBorderInsideH?: BorderDefIR;
  cellBorderInsideV?: BorderDefIR;
  runProperties?: Record<string, string>;
  paragraphProperties?: Record<string, string>;
}

/** Table-level properties embedded in a table style definition. */
export interface TableStyleDefaultsIR {
  borderTop?: BorderDefIR;
  borderBottom?: BorderDefIR;
  borderLeft?: BorderDefIR;
  borderRight?: BorderDefIR;
  borderInsideH?: BorderDefIR;
  borderInsideV?: BorderDefIR;
  cellMarginTop?: number;
  cellMarginBottom?: number;
  cellMarginLeft?: number;
  cellMarginRight?: number;
}

export interface StyleDefinitionIR {
  id: string;
  type?: string;
  name?: string;
  basedOn?: string;
  next?: string;
  isDefault?: boolean;
  paragraphProperties?: Record<string, string>;
  runProperties?: Record<string, string>;
  resolvedParagraphProperties?: Record<string, string>;
  resolvedRunProperties?: Record<string, string>;
  /** Conditional formatting variants for table styles (from w:tblStylePr). */
  tblStyleProperties?: TableStylePropertyIR[];
  /** Table-level defaults from the table style's tblPr (borders, cell margins). */
  tableDefaults?: TableStyleDefaultsIR;
}

export interface NumberingLevelIR {
  level: number;
  format?: string;
  text?: string;
  start?: number;
  noRestart?: boolean;
  restartAfterLevel?: number;
  suffix?: string;
  justification?: string;
  pStyle?: string;
  isLegalNumberingStyle?: boolean;
  paragraphProperties?: Record<string, string>;
  tabs?: TabStopIR[];
  runProperties?: Record<string, string>;
}

export interface NumberingDefinitionIR {
  numId: string;
  abstractNumId?: string;
  multiLevelType?: string;
  styleLink?: string;
  numStyleLink?: string;
  levels: NumberingLevelIR[];
}

export interface EmbeddedFontReferenceIR {
  relationshipId?: string;
  partName?: string;
  fontKey?: string;
}

export interface FontDefinitionIR {
  name: string;
  altName?: string;
  family?: string;
  pitch?: string;
  charset?: string;
  embedRegular?: EmbeddedFontReferenceIR;
  embedBold?: EmbeddedFontReferenceIR;
  embedItalic?: EmbeddedFontReferenceIR;
  embedBoldItalic?: EmbeddedFontReferenceIR;
}

export interface ThemeDefinitionIR {
  name?: string;
  colorScheme?: Record<string, string>;
  majorLatinFont?: string;
  majorEaFont?: string;
  majorCsFont?: string;
  minorLatinFont?: string;
  minorEaFont?: string;
  minorCsFont?: string;
}

export interface RevisionInfoIR {
  type: "insert" | "delete" | "formatChange";
  id?: string;
  author?: string;
  date?: string;
}

export interface BookmarkIR {
  id: string;
  name: string;
  columnFirst?: number;
  columnLast?: number;
}

export interface MathElementIR {
  type: string;
  text?: string;
  children?: MathElementIR[];
}

export interface MathIR {
  elements: MathElementIR[];
}

export interface FieldIR {
  instruction: string;
  fieldType?: string;
  result?: string;
}

export interface FormCheckboxFieldDataIR {
  type: "checkbox";
  defaultCheck?: boolean;
  checked?: boolean;
  autoSize?: boolean;
  size?: number;
}

export type FormFieldDataIR = FormCheckboxFieldDataIR;

export interface CommentIR {
  id: string;
  author?: string;
  initials?: string;
  date?: string;
  blocks: BlockIR[];
  text: string;
}

export interface NoteIR {
  id: string;
  type?: string;
  blocks: BlockIR[];
  text: string;
}

export interface SettingsDefinitionIR {
  zoomPercent?: number;
  defaultTabStopTwip?: number;
  evenAndOddHeaders?: boolean;
  mirrorMargins?: boolean;
  trackRevisions?: boolean;
  gutterAtTop?: boolean;
  themeFontLang?: { ascii?: string; eastAsia?: string; bidi?: string };
  raw: Record<string, string | number | boolean>;
}

export interface DocumentMetadataIR {
  title?: string;
  subject?: string;
  author?: string;
  description?: string;
  keywords?: string[];
}

export interface DocumentIR {
  format: "docx";
  mainPart: string;
  metadata: DocumentMetadataIR;
  settings: SettingsDefinitionIR | null;
  sections: SectionIR[];
  styles: StyleDefinitionIR[];
  numbering: NumberingDefinitionIR[];
  fontTable: FontDefinitionIR[];
  theme: ThemeDefinitionIR | null;
  fields: FieldIR[];
  comments: CommentIR[];
  footnotes: NoteIR[];
  endnotes: NoteIR[];
  headers: PartDocumentIR[];
  footers: PartDocumentIR[];
  customXmlParts: string[];
  unsupportedNodes: UnsupportedNodeIR[];
  /** Document background color from w:background. */
  backgroundColor?: string;
  /** Default run properties from w:docDefaults/w:rPrDefault/w:rPr. */
  docDefaultRunProperties?: Record<string, string>;
}
