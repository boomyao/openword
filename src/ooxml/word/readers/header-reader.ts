import type { PartDocumentIR } from "../../ir/document";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import type { PartReaderContext } from "./shared";
import { readBlockList } from "./shared";

export interface HeaderReaderOptions extends PartReaderContext {
  xmlParser?: XmlParser;
}

export function readHeaderPart(
  xml: string,
  options: HeaderReaderOptions,
): PartDocumentIR {
  const root = parseXmlDocument(xml, options.xmlParser);
  options.callback?.enterHeaderFooter("header", options.sourcePart);
  const blocks = readBlockList(root, options);
  options.callback?.leaveHeaderFooter("header", options.sourcePart);
  return {
    partName: options.sourcePart,
    blocks,
  };
}
