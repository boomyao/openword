import type { ThemeDefinitionIR } from "../../ir/document";
import { childElements, findDescendants, getAttribute } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";

export interface ThemeReaderOptions {
  xmlParser?: XmlParser;
}

function readTypeface(node: ReturnType<typeof findDescendants>[number] | undefined): string | undefined {
  const typeface = getAttribute(node, "typeface")?.trim();
  return typeface ? typeface : undefined;
}

function resolveScriptTypeface(
  fontNode: ReturnType<typeof findDescendants>[number] | undefined,
  preferredScripts: string[],
): string | undefined {
  if (!fontNode) return undefined;

  const directEa = readTypeface(findDescendants(fontNode, "ea")[0]);
  if (directEa) return directEa;

  const scriptFonts = findDescendants(fontNode, "font");
  for (const script of preferredScripts) {
    const scriptNode = scriptFonts.find((candidate) => getAttribute(candidate, "script") === script);
    const typeface = readTypeface(scriptNode);
    if (typeface) return typeface;
  }

  return undefined;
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
    majorLatinFont: readTypeface(findDescendants(majorFontNode, "latin")[0]),
    majorEaFont: resolveScriptTypeface(majorFontNode, ["Hans", "Hant", "Jpan", "Hang"]),
    majorCsFont: readTypeface(findDescendants(majorFontNode, "cs")[0]),
    minorLatinFont: readTypeface(findDescendants(minorFontNode, "latin")[0]),
    minorEaFont: resolveScriptTypeface(minorFontNode, ["Hans", "Hant", "Jpan", "Hang"]),
    minorCsFont: readTypeface(findDescendants(minorFontNode, "cs")[0]),
  };
}
