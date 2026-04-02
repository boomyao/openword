import type { XmlParser } from "../xml/xml-reader";
import {
  NoopWordContentCallback,
  type WordContentCallback,
} from "../word/callbacks/content-callback";

export interface DocumentImportOptions {
  xmlParser?: XmlParser;
  contentCallback?: WordContentCallback;
  preserveUnsupportedNodes?: boolean;
}

export interface ResolvedDocumentImportOptions {
  xmlParser?: XmlParser;
  contentCallback: WordContentCallback;
  preserveUnsupportedNodes: boolean;
}

export function resolveDocumentImportOptions(
  options: DocumentImportOptions = {},
): ResolvedDocumentImportOptions {
  return {
    xmlParser: options.xmlParser,
    contentCallback: options.contentCallback ?? new NoopWordContentCallback(),
    preserveUnsupportedNodes: options.preserveUnsupportedNodes ?? true,
  };
}
