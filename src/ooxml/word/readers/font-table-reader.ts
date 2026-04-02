import type { FontDefinitionIR } from "../../ir/document";
import { findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readStringAttribute } from "../../xml/values";

export interface FontTableReaderOptions {
  xmlParser?: XmlParser;
}

export function readFontTablePart(
  xml: string,
  options: FontTableReaderOptions = {},
): FontDefinitionIR[] {
  const root = parseXmlDocument(xml, options.xmlParser);
  return findChildren(root, "font")
    .map<FontDefinitionIR | null>((fontNode) => {
      const name = readStringAttribute(fontNode, "name");
      if (!name) {
        return null;
      }
      return {
        name,
        family: readStringAttribute(findChildren(fontNode, "family")[0], "val"),
        pitch: readStringAttribute(findChildren(fontNode, "pitch")[0], "val"),
        charset: readStringAttribute(findChildren(fontNode, "charset")[0], "val"),
      };
    })
    .filter((font): font is FontDefinitionIR => font !== null);
}
