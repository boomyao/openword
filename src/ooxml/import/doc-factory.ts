import type {
  CommentIR,
  DocumentIR,
  FieldIR,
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
  fields?: FieldIR[];
  comments?: CommentIR[];
  footnotes?: NoteIR[];
  endnotes?: NoteIR[];
  headers?: PartDocumentIR[];
  footers?: PartDocumentIR[];
  customXmlParts?: string[];
  unsupportedNodes?: UnsupportedNodeIR[];
  backgroundColor?: string;
  docDefaultRunProperties?: Record<string, string>;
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
    fields: [],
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
    fields: args.fields ?? [],
    comments: args.comments ?? [],
    footnotes: args.footnotes ?? [],
    endnotes: args.endnotes ?? [],
    headers: args.headers ?? [],
    footers: args.footers ?? [],
    customXmlParts: args.customXmlParts ?? [],
    unsupportedNodes: args.unsupportedNodes ?? [],
    backgroundColor: args.backgroundColor,
    docDefaultRunProperties: args.docDefaultRunProperties,
  };
}
