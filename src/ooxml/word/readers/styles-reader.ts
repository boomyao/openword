import type { StyleDefinitionIR } from "../../ir/document";
import { childElements, findChild, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readStringAttribute } from "../../xml/values";

export interface StylesReaderOptions {
  xmlParser?: XmlParser;
}

function mergePropertyMaps(
  base: Record<string, string> | undefined,
  patch: Record<string, string> | undefined,
): Record<string, string> | undefined {
  if (!base && !patch) {
    return undefined;
  }
  return {
    ...(base ?? {}),
    ...(patch ?? {}),
  };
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

function resolveStyleInheritance(styles: StyleDefinitionIR[]): StyleDefinitionIR[] {
  const stylesById = new Map(styles.map((style) => [style.id, style]));
  const resolvedStyleIds = new Set<string>();
  const resolvingStyleIds = new Set<string>();

  function resolveStyle(style: StyleDefinitionIR): StyleDefinitionIR {
    if (resolvedStyleIds.has(style.id)) {
      return style;
    }
    if (resolvingStyleIds.has(style.id)) {
      return style;
    }

    resolvingStyleIds.add(style.id);

    const baseStyle =
      style.basedOn && style.basedOn !== style.id
        ? stylesById.get(style.basedOn)
        : undefined;

    if (baseStyle) {
      resolveStyle(baseStyle);
    }

    style.resolvedParagraphProperties = mergePropertyMaps(
      baseStyle?.resolvedParagraphProperties,
      style.paragraphProperties,
    );
    style.resolvedRunProperties = mergePropertyMaps(
      baseStyle?.resolvedRunProperties,
      style.runProperties,
    );

    resolvingStyleIds.delete(style.id);
    resolvedStyleIds.add(style.id);
    return style;
  }

  return styles.map(resolveStyle);
}

export function readStylesPart(
  xml: string,
  options: StylesReaderOptions = {},
): StyleDefinitionIR[] {
  const root = parseXmlDocument(xml, options.xmlParser);
  const styles = findChildren(root, "style")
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

  return resolveStyleInheritance(styles);
}
