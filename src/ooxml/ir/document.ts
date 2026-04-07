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

export interface SectionPropertiesIR {
  pageWidthTwip?: number;
  pageHeightTwip?: number;
  orientation?: string;
  marginTopTwip?: number;
  marginRightTwip?: number;
  marginBottomTwip?: number;
  marginLeftTwip?: number;
  headerDistanceTwip?: number;
  footerDistanceTwip?: number;
  headerReferences: HeaderFooterReferenceIR[];
  footerReferences: HeaderFooterReferenceIR[];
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

export interface ParagraphPropertiesIR {
  styleId?: string;
  numbering?: ParagraphNumberingIR;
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
}

export interface DrawingIR {
  type: "inline" | "anchor";
  description?: string;
  name?: string;
  relationshipId?: string;
  extentCx?: number;
  extentCy?: number;
  wrapType?: string;
  positionH?: { relativeFrom?: string; offset?: number };
  positionV?: { relativeFrom?: string; offset?: number };
  /** Base64 data URL of the embedded image (resolved from relationshipId). */
  imageDataUrl?: string;
  /** Textbox content blocks (from wps:txbx > w:txbxContent). */
  textboxBlocks?: BlockIR[];
  /** Textbox body properties (from wps:bodyPr). */
  textboxBodyProperties?: TextboxBodyPropertiesIR;
}

export interface RunIR {
  kind: "run";
  text: string;
  properties?: RunPropertiesIR;
  breakType?: string;
  tab?: boolean;
  fieldInstruction?: string;
  fieldCharType?: string;
  commentStartIds?: string[];
  commentEndIds?: string[];
  footnoteIds?: string[];
  endnoteIds?: string[];
  hyperlink?: HyperlinkIR;
  drawing?: DrawingIR;
  math?: MathIR;
  revision?: RevisionInfoIR;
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
  textDirection?: string;
  noWrap?: boolean;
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
}

export interface NumberingLevelIR {
  level: number;
  format?: string;
  text?: string;
  start?: number;
  suffix?: string;
  pStyle?: string;
  isLegalNumberingStyle?: boolean;
  paragraphProperties?: Record<string, string>;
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

export interface FontDefinitionIR {
  name: string;
  family?: string;
  pitch?: string;
  charset?: string;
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
  trackRevisions?: boolean;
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
}
