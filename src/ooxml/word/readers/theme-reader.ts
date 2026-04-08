import type { ThemeDefinitionIR } from "../../ir/document";
import { childElements, findDescendants, getAttribute } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";

export interface ThemeReaderOptions {
  xmlParser?: XmlParser;
}

export function readThemePart(
  xml: string,
  options: ThemeReaderOptions = {},
): ThemeDefinitionIR {
  const root = parseXmlDocument(xml, options.xmlParser);
  const colorSchemeNode = findDescendants(root, "clrScheme")[0];
  const fontSchemeNode = findDescendants(root, "fontScheme")[0];
  const majorFontNode = findDescendants(fontSchemeNode, "majorFont")[0];
  const minorFontNode = findDescendants(fontSchemeNode, "minorFont")[0];

  return {
    name: getAttribute(root, "name"),
    colorScheme: colorSchemeNode
      ? Object.fromEntries(
          childElements(colorSchemeNode).map((child) => {
            const colorNode = child.children[0];
            const localName = colorNode?.localName ?? "";
            // a:sysClr uses lastClr for the resolved hex color;
            // a:srgbClr uses val for the hex color directly
            const color = localName === "sysClr"
              ? (getAttribute(colorNode, "lastClr") ?? getAttribute(colorNode, "val") ?? "")
              : (getAttribute(colorNode, "val") ?? "");
            return [child.localName, color];
          }),
        )
      : undefined,
    majorLatinFont: getAttribute(findDescendants(majorFontNode, "latin")[0], "typeface"),
    majorEaFont: getAttribute(findDescendants(majorFontNode, "ea")[0], "typeface"),
    majorCsFont: getAttribute(findDescendants(majorFontNode, "cs")[0], "typeface"),
    minorLatinFont: getAttribute(findDescendants(minorFontNode, "latin")[0], "typeface"),
    minorEaFont: getAttribute(findDescendants(minorFontNode, "ea")[0], "typeface"),
    minorCsFont: getAttribute(findDescendants(minorFontNode, "cs")[0], "typeface"),
  };
}
