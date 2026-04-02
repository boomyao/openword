import type {
  CommentIR,
  DocumentIR,
  FontDefinitionIR,
  NoteIR,
  PartDocumentIR,
  SectionIR,
  SettingsDefinitionIR,
  StyleDefinitionIR,
  ThemeDefinitionIR,
  UnsupportedNodeIR,
  NumberingDefinitionIR,
} from "../ir/document";

export interface CreateDocumentIRArgs {
  mainPart: string;
  settings?: SettingsDefinitionIR | null;
  sections?: SectionIR[];
  styles?: StyleDefinitionIR[];
  numbering?: NumberingDefinitionIR[];
  fontTable?: FontDefinitionIR[];
  theme?: ThemeDefinitionIR | null;
  comments?: CommentIR[];
  footnotes?: NoteIR[];
  endnotes?: NoteIR[];
  headers?: PartDocumentIR[];
  footers?: PartDocumentIR[];
  customXmlParts?: string[];
  unsupportedNodes?: UnsupportedNodeIR[];
}

export function createEmptyDocumentIR(mainPart: string): DocumentIR {
  return {
    format: "docx",
    mainPart,
    metadata: {},
    settings: null,
    sections: [],
    styles: [],
    numbering: [],
    fontTable: [],
    theme: null,
    comments: [],
    footnotes: [],
    endnotes: [],
    headers: [],
    footers: [],
    customXmlParts: [],
    unsupportedNodes: [],
  };
}

export function createDocumentIR(args: CreateDocumentIRArgs): DocumentIR {
  return {
    ...createEmptyDocumentIR(args.mainPart),
    settings: args.settings ?? null,
    sections: args.sections ?? [],
    styles: args.styles ?? [],
    numbering: args.numbering ?? [],
    fontTable: args.fontTable ?? [],
    theme: args.theme ?? null,
    comments: args.comments ?? [],
    footnotes: args.footnotes ?? [],
    endnotes: args.endnotes ?? [],
    headers: args.headers ?? [],
    footers: args.footers ?? [],
    customXmlParts: args.customXmlParts ?? [],
    unsupportedNodes: args.unsupportedNodes ?? [],
  };
}
