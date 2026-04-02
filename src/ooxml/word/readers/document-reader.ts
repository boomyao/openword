import type { SectionIR, UnsupportedNodeIR } from "../../ir/document";
import { childElements, findChild } from "../../xml/node-cursor";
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
      currentProperties = mergeSectionProperties(currentProperties, readSectionProperties(child));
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

  return {
    partName: options.sourcePart,
    sections,
    unsupportedNodes,
  };
}
