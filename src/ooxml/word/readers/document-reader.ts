import type { SectionIR, UnsupportedNodeIR } from "../../ir/document";
import { childElements, findChild } from "../../xml/node-cursor";
import { readStringAttribute } from "../../xml/values";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import {
  buildUnsupportedNode,
  type PartReaderContext,
  createSectionProperties,
  hasSectionPropertiesContent,
  mergeSectionProperties,
  readBlockList,
  readSectionProperties,
} from "./shared";

export interface DocumentReaderOptions extends PartReaderContext {
  xmlParser?: XmlParser;
}

export interface DocumentPartIR {
  partName: string;
  sections: SectionIR[];
  unsupportedNodes: UnsupportedNodeIR[];
  backgroundColor?: string;
}

export function readDocumentPart(
  xml: string,
  options: DocumentReaderOptions,
): DocumentPartIR {
  const root = parseXmlDocument(xml, options.xmlParser);
  const body = findChild(root, "body");
  if (!body) {
    throw new Error(`Document part ${options.sourcePart} does not contain w:body.`);
  }

  options.callback?.enterDocument(options.sourcePart);

  const sections: SectionIR[] = [];
  const unsupportedNodes: UnsupportedNodeIR[] = [];
  let currentBlocks: SectionIR["blocks"] = [];
  let currentProperties = createSectionProperties();
  let sectionIndex = 0;

  for (const child of childElements(body)) {
    if (child.localName === "sectPr") {
      currentProperties = mergeSectionProperties(currentProperties, readSectionProperties(child, options.colorScheme));
      continue;
    }

    if (child.localName === "p" || child.localName === "tbl") {
      const blocks = readBlockList(
        {
          ...body,
          children: [child],
        },
        options,
      );
      const block = blocks[0];
      if (!block) {
        continue;
      }
      currentBlocks.push(block);
      if (block?.kind === "paragraph" && block.properties.sectionProperties) {
        currentProperties = mergeSectionProperties(currentProperties, block.properties.sectionProperties);
        sections.push({
          sectionIndex,
          properties: currentProperties,
          blocks: currentBlocks,
        });
        sectionIndex += 1;
        currentBlocks = [];
        currentProperties = createSectionProperties();
      }
      continue;
    }

    if (options.preserveUnsupportedNodes !== false) {
      const unsupported = buildUnsupportedNode(child, options, "unsupported-document-body-child");
      unsupportedNodes.push(unsupported);
      options.callback?.onUnsupportedNode(unsupported, options.sourcePart);
    }
  }

  if (currentBlocks.length > 0 || sections.length === 0 || hasSectionPropertiesContent(currentProperties)) {
    sections.push({
      sectionIndex,
      properties: currentProperties,
      blocks: currentBlocks,
    });
  }

  options.callback?.leaveDocument(options.sourcePart);

  // Parse background color: <w:background w:color="RRGGBB" w:themeColor="..." w:themeTint="..."/>
  const bgEl = findChild(root, "background");
  let bgColor = bgEl ? readStringAttribute(bgEl, "color") : undefined;
  if (bgEl && options.colorScheme) {
    const tc = readStringAttribute(bgEl, "themeColor");
    if (tc) {
      // Import resolveThemeColor from shared.ts is not available here,
      // but we can do a simple lookup via the colorScheme + themeColorNameMap
      const themeMap: Record<string, string> = { text1: "dk1", background1: "lt1", text2: "dk2", background2: "lt2" };
      const mapped = themeMap[tc] ?? tc;
      const resolved = options.colorScheme[mapped];
      if (resolved) bgColor = resolved.startsWith("#") ? resolved.slice(1) : resolved;
    }
  }

  return {
    partName: options.sourcePart,
    sections,
    unsupportedNodes,
    backgroundColor: bgColor && bgColor !== "auto" ? `#${bgColor}` : undefined,
  };
}
