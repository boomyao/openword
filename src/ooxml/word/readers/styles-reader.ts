import type { StyleDefinitionIR } from "../../ir/document";
import { childElements, findChild, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readStringAttribute } from "../../xml/values";

export interface StylesReaderOptions {
  xmlParser?: XmlParser;
}

function readPropertyMap(node: ReturnType<typeof findChild>): Record<string, string> | undefined {
  if (!node) {
    return undefined;
  }
  const entries = childElements(node).map((child) => [
    child.localName,
    readStringAttribute(child, "val") ?? child.text,
  ]);
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export function readStylesPart(
  xml: string,
  options: StylesReaderOptions = {},
): StyleDefinitionIR[] {
  const root = parseXmlDocument(xml, options.xmlParser);
  return findChildren(root, "style")
    .map<StyleDefinitionIR | null>((styleNode) => {
      const id = readStringAttribute(styleNode, "styleId");
      if (!id) {
        return null;
      }
      return {
        id,
        type: readStringAttribute(styleNode, "type"),
        name: readStringAttribute(findChild(styleNode, "name"), "val"),
        basedOn: readStringAttribute(findChild(styleNode, "basedOn"), "val"),
        next: readStringAttribute(findChild(styleNode, "next"), "val"),
        isDefault: readStringAttribute(styleNode, "default") === "1",
        paragraphProperties: readPropertyMap(findChild(styleNode, "pPr")),
        runProperties: readPropertyMap(findChild(styleNode, "rPr")),
      };
    })
    .filter((style): style is StyleDefinitionIR => style !== null);
}
