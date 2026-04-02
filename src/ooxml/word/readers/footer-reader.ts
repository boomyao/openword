import type { PartDocumentIR } from "../../ir/document";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import type { PartReaderContext } from "./shared";
import { readBlockList } from "./shared";

export interface FooterReaderOptions extends PartReaderContext {
  xmlParser?: XmlParser;
}

export function readFooterPart(
  xml: string,
  options: FooterReaderOptions,
): PartDocumentIR {
  const root = parseXmlDocument(xml, options.xmlParser);
  options.callback?.enterHeaderFooter("footer", options.sourcePart);
  const blocks = readBlockList(root, options);
  options.callback?.leaveHeaderFooter("footer", options.sourcePart);
  return {
    partName: options.sourcePart,
    blocks,
  };
}
