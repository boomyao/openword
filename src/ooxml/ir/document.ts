export interface PartReferenceIR {
  relationshipId?: string;
  target?: string;
  type?: string;
}

export interface HeaderFooterReferenceIR extends PartReferenceIR {
  kind: "header" | "footer";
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
  headerReferences: HeaderFooterReferenceIR[];
  footerReferences: HeaderFooterReferenceIR[];
}

export interface ParagraphNumberingIR {
  numId: string;
  level: number;
}

export interface ParagraphPropertiesIR {
  styleId?: string;
  numbering?: ParagraphNumberingIR;
  alignment?: string;
  keepNext?: boolean;
  keepLines?: boolean;
  pageBreakBefore?: boolean;
  sectionProperties?: SectionPropertiesIR;
}

export interface RunPropertiesIR {
  styleId?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: string;
  color?: string;
  fontAscii?: string;
  fontEastAsia?: string;
  fontSizeHalfPoint?: number;
}

export interface DrawingPlaceholderIR {
  description?: string;
  relationshipId?: string;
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
  drawing?: DrawingPlaceholderIR;
  unsupportedNodes?: UnsupportedNodeIR[];
}

export interface ParagraphIR {
  kind: "paragraph";
  text: string;
  runs: RunIR[];
  properties: ParagraphPropertiesIR;
  commentIds: string[];
  footnoteIds: string[];
  endnoteIds: string[];
  unsupportedNodes?: UnsupportedNodeIR[];
}

export interface TableCellIR {
  blocks: BlockIR[];
  gridSpan?: number;
  verticalMerge?: string;
}

export interface TableRowIR {
  cells: TableCellIR[];
}

export interface TableIR {
  kind: "table";
  rows: TableRowIR[];
  properties?: Record<string, string>;
}

export interface UnsupportedBlockIR {
  kind: "unsupported";
  node: UnsupportedNodeIR;
}

export type BlockIR = ParagraphIR | TableIR | UnsupportedBlockIR;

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
  minorLatinFont?: string;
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
  comments: CommentIR[];
  footnotes: NoteIR[];
  endnotes: NoteIR[];
  headers: PartDocumentIR[];
  footers: PartDocumentIR[];
  customXmlParts: string[];
  unsupportedNodes: UnsupportedNodeIR[];
}
