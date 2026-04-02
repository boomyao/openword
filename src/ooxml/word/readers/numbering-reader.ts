import type { NumberingDefinitionIR, NumberingLevelIR } from "../../ir/document";
import { findChild, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readIntegerAttribute, readStringAttribute } from "../../xml/values";

export interface NumberingReaderOptions {
  xmlParser?: XmlParser;
}

function readLevels(node: ReturnType<typeof findChild>): NumberingLevelIR[] {
  if (!node) {
    return [];
  }
  return findChildren(node, "lvl").map((levelNode) => ({
    level: readIntegerAttribute(levelNode, "ilvl") ?? 0,
    format: readStringAttribute(findChild(levelNode, "numFmt"), "val"),
    text: readStringAttribute(findChild(levelNode, "lvlText"), "val"),
    start: readIntegerAttribute(findChild(levelNode, "start"), "val"),
  }));
}

export function readNumberingPart(
  xml: string,
  options: NumberingReaderOptions = {},
): NumberingDefinitionIR[] {
  const root = parseXmlDocument(xml, options.xmlParser);
  const abstractDefinitions = new Map<string, NumberingLevelIR[]>();

  for (const abstractNode of findChildren(root, "abstractNum")) {
    const abstractNumId = readStringAttribute(abstractNode, "abstractNumId");
    if (!abstractNumId) {
      continue;
    }
    abstractDefinitions.set(abstractNumId, readLevels(abstractNode));
  }

  return findChildren(root, "num")
    .map<NumberingDefinitionIR | null>((numNode) => {
      const numId = readStringAttribute(numNode, "numId");
      if (!numId) {
        return null;
      }
      const abstractNumId = readStringAttribute(findChild(numNode, "abstractNumId"), "val");
      return {
        numId,
        abstractNumId,
        levels: abstractNumId ? abstractDefinitions.get(abstractNumId) ?? [] : [],
      };
    })
    .filter((entry): entry is NumberingDefinitionIR => entry !== null);
}
