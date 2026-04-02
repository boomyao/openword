import type { NumberingDefinitionIR, NumberingLevelIR } from "../../ir/document";
import { findChild, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readIntegerAttribute, readStringAttribute } from "../../xml/values";

export interface NumberingReaderOptions {
  xmlParser?: XmlParser;
}

function readLevel(node: ReturnType<typeof findChild>): NumberingLevelIR | null {
  if (!node) {
    return null;
  }
  return {
    level: readIntegerAttribute(node, "ilvl") ?? 0,
    format: readStringAttribute(findChild(node, "numFmt"), "val"),
    text: readStringAttribute(findChild(node, "lvlText"), "val"),
    start: readIntegerAttribute(findChild(node, "start"), "val"),
  };
}

function readLevels(node: ReturnType<typeof findChild>): NumberingLevelIR[] {
  if (!node) {
    return [];
  }
  return findChildren(node, "lvl")
    .map((levelNode) => readLevel(levelNode))
    .filter((level): level is NumberingLevelIR => level !== null);
}

function mergeLevel(
  baseLevel: NumberingLevelIR | undefined,
  overrideLevel: Partial<NumberingLevelIR> & { level: number },
): NumberingLevelIR {
  return {
    level: overrideLevel.level,
    format: overrideLevel.format ?? baseLevel?.format,
    text: overrideLevel.text ?? baseLevel?.text,
    start: overrideLevel.start ?? baseLevel?.start,
  };
}

function readLevelOverrides(node: ReturnType<typeof findChild>): Array<Partial<NumberingLevelIR> & { level: number }> {
  if (!node) {
    return [];
  }

  return findChildren(node, "lvlOverride")
    .map<Partial<NumberingLevelIR> & { level: number } | null>((overrideNode) => {
      const level = readIntegerAttribute(overrideNode, "ilvl");
      if (level === undefined) {
        return null;
      }

      const overrideLevelNode = findChild(overrideNode, "lvl");
      const parsedLevel = readLevel(overrideLevelNode);
      const startOverride = readIntegerAttribute(findChild(overrideNode, "startOverride"), "val");

      return {
        level,
        format: parsedLevel?.format,
        text: parsedLevel?.text,
        start: startOverride ?? parsedLevel?.start,
      };
    })
    .filter((entry): entry is Partial<NumberingLevelIR> & { level: number } => entry !== null);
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
      const baseLevels = abstractNumId ? abstractDefinitions.get(abstractNumId) ?? [] : [];
      const levelsByIndex = new Map(baseLevels.map((level) => [level.level, { ...level }]));

      for (const overrideLevel of readLevelOverrides(numNode)) {
        levelsByIndex.set(
          overrideLevel.level,
          mergeLevel(levelsByIndex.get(overrideLevel.level), overrideLevel),
        );
      }

      return {
        numId,
        abstractNumId,
        levels: [...levelsByIndex.values()].sort((left, right) => left.level - right.level),
      };
    })
    .filter((entry): entry is NumberingDefinitionIR => entry !== null);
}
