import type { EmbeddedFontReferenceIR, FontDefinitionIR } from "../../ir/document";
import { findChild, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readStringAttribute } from "../../xml/values";

export interface FontTableReaderOptions {
  xmlParser?: XmlParser;
  relationshipsById?: Map<string, string>;
}

function readEmbeddedFontReference(
  fontNode: Parameters<typeof findChildren>[0],
  childName: "embedRegular" | "embedBold" | "embedItalic" | "embedBoldItalic",
  relationshipsById?: Map<string, string>,
): EmbeddedFontReferenceIR | undefined {
  const embedNode = findChild(fontNode, childName);
  if (!embedNode) {
    return undefined;
  }

  const relationshipId = readStringAttribute(embedNode, "id");
  const fontKey = readStringAttribute(embedNode, "fontKey");
  const partName = relationshipId ? relationshipsById?.get(relationshipId) : undefined;

  if (!relationshipId && !fontKey && !partName) {
    return undefined;
  }

  return {
    relationshipId,
    partName,
    fontKey,
  };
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
        altName: readStringAttribute(findChildren(fontNode, "altName")[0], "val"),
        family: readStringAttribute(findChildren(fontNode, "family")[0], "val"),
        pitch: readStringAttribute(findChildren(fontNode, "pitch")[0], "val"),
        charset: readStringAttribute(findChildren(fontNode, "charset")[0], "val"),
        embedRegular: readEmbeddedFontReference(fontNode, "embedRegular", options.relationshipsById),
        embedBold: readEmbeddedFontReference(fontNode, "embedBold", options.relationshipsById),
        embedItalic: readEmbeddedFontReference(fontNode, "embedItalic", options.relationshipsById),
        embedBoldItalic: readEmbeddedFontReference(fontNode, "embedBoldItalic", options.relationshipsById),
      };
    })
    .filter((font): font is FontDefinitionIR => font !== null);
}
