import type { NumberingDefinitionIR, NumberingLevelIR, TabStopIR } from "../../ir/document";
import { childElements, findChild, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { parseTwipsMeasureValue, readIntegerAttribute, readStringAttribute, readTwipsMeasureAttribute } from "../../xml/values";

export interface NumberingReaderOptions {
  xmlParser?: XmlParser;
}

function normalizeNumberingPropertyValue(
  localName: string,
  attrName: string,
  value: string,
): string {
  const isTwipAttr =
    (localName === "spacing" && (attrName === "before" || attrName === "after" || attrName === "line")) ||
    (localName === "ind" && (
      attrName === "left" ||
      attrName === "start" ||
      attrName === "right" ||
      attrName === "end" ||
      attrName === "firstLine" ||
      attrName === "hanging"
    ));
  if (!isTwipAttr) {
    return value;
  }
  const normalized = parseTwipsMeasureValue(value);
  return normalized !== undefined ? String(normalized) : value;
}

function readLevelRestart(node: ReturnType<typeof findChild>, level: number): Pick<NumberingLevelIR, "noRestart" | "restartAfterLevel"> {
  const restartValue = readIntegerAttribute(findChild(node, "lvlRestart"), "val");
  if (restartValue === undefined) {
    return {};
  }
  if (restartValue === 0) {
    return { noRestart: true };
  }
  if (restartValue !== level) {
    return { noRestart: true, restartAfterLevel: restartValue };
  }
  return {};
}

function readPropertyMap(node: ReturnType<typeof findChild>): Record<string, string> | undefined {
  if (!node) {
    return undefined;
  }

  const result: Record<string, string> = {};
  const visit = (current: NonNullable<ReturnType<typeof findChild>>, prefix?: string): void => {
    for (const child of childElements(current)) {
      if (child.localName === "tabs") {
        continue;
      }

      const keyBase = prefix ? `${prefix}.${child.localName}` : child.localName;
      const valueAttr = readStringAttribute(child, "val");
      if (valueAttr !== undefined) {
        result[keyBase] = normalizeNumberingPropertyValue(child.localName, "val", valueAttr);
      } else if (child.text) {
        result[keyBase] = child.text;
      } else if (child.children.length === 0) {
        result[keyBase] = "true";
      }

      for (const [attrName, attrValue] of Object.entries(child.attributes)) {
        if (attrName === "val") {
          continue;
        }
        result[`${keyBase}.${attrName}`] = normalizeNumberingPropertyValue(child.localName, attrName, attrValue);
      }

      if (child.children.length > 0) {
        visit(child, keyBase);
      }
    }
  };

  visit(node);
  return Object.keys(result).length > 0 ? result : undefined;
}

function readTabs(node: ReturnType<typeof findChild>): TabStopIR[] | undefined {
  const tabsNode = findChild(node, "tabs");
  if (!tabsNode) {
    return undefined;
  }

  const tabs = findChildren(tabsNode, "tab")
    .map<TabStopIR | null>((tabNode) => {
      const position = readTwipsMeasureAttribute(tabNode, "pos");
      if (position === undefined) {
        return null;
      }
      return {
        position,
        alignment: readStringAttribute(tabNode, "val"),
        leader: readStringAttribute(tabNode, "leader"),
      };
    })
    .filter((tab): tab is TabStopIR => tab !== null);

  return tabs.length > 0 ? tabs : undefined;
}

function readLevel(node: ReturnType<typeof findChild>): NumberingLevelIR | null {
  if (!node) {
    return null;
  }
  const level = readIntegerAttribute(node, "ilvl") ?? 0;
  return {
    level,
    format: readStringAttribute(findChild(node, "numFmt"), "val"),
    text: readStringAttribute(findChild(node, "lvlText"), "val"),
    start: readIntegerAttribute(findChild(node, "start"), "val"),
    ...readLevelRestart(node, level),
    suffix: readStringAttribute(findChild(node, "suff"), "val"),
    justification: readStringAttribute(findChild(node, "lvlJc"), "val"),
    pStyle: readStringAttribute(findChild(node, "pStyle"), "val"),
    isLegalNumberingStyle: findChild(node, "isLgl") ? true : undefined,
    paragraphProperties: readPropertyMap(findChild(node, "pPr")),
    tabs: readTabs(findChild(node, "pPr")),
    runProperties: readPropertyMap(findChild(node, "rPr")),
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
    noRestart: overrideLevel.noRestart ?? baseLevel?.noRestart,
    restartAfterLevel: overrideLevel.restartAfterLevel ?? baseLevel?.restartAfterLevel,
    suffix: overrideLevel.suffix ?? baseLevel?.suffix,
    justification: overrideLevel.justification ?? baseLevel?.justification,
    pStyle: overrideLevel.pStyle ?? baseLevel?.pStyle,
    isLegalNumberingStyle: overrideLevel.isLegalNumberingStyle ?? baseLevel?.isLegalNumberingStyle,
    paragraphProperties: overrideLevel.paragraphProperties ?? baseLevel?.paragraphProperties,
    tabs: overrideLevel.tabs ?? baseLevel?.tabs,
    runProperties: overrideLevel.runProperties ?? baseLevel?.runProperties,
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
        noRestart: parsedLevel?.noRestart,
        restartAfterLevel: parsedLevel?.restartAfterLevel,
        suffix: parsedLevel?.suffix,
        justification: parsedLevel?.justification,
        pStyle: parsedLevel?.pStyle,
        isLegalNumberingStyle: parsedLevel?.isLegalNumberingStyle,
        paragraphProperties: parsedLevel?.paragraphProperties,
        tabs: parsedLevel?.tabs,
        runProperties: parsedLevel?.runProperties,
      };
    })
    .filter((entry): entry is Partial<NumberingLevelIR> & { level: number } => entry !== null);
}

interface AbstractNumDefinition {
  levels: NumberingLevelIR[];
  multiLevelType?: string;
  styleLink?: string;
  numStyleLink?: string;
}

export function readNumberingPart(
  xml: string,
  options: NumberingReaderOptions = {},
): NumberingDefinitionIR[] {
  const root = parseXmlDocument(xml, options.xmlParser);
  const abstractDefinitions = new Map<string, AbstractNumDefinition>();

  for (const abstractNode of findChildren(root, "abstractNum")) {
    const abstractNumId = readStringAttribute(abstractNode, "abstractNumId");
    if (!abstractNumId) {
      continue;
    }
    abstractDefinitions.set(abstractNumId, {
      levels: readLevels(abstractNode),
      multiLevelType: readStringAttribute(findChild(abstractNode, "multiLevelType"), "val"),
      styleLink: readStringAttribute(findChild(abstractNode, "styleLink"), "val"),
      numStyleLink: readStringAttribute(findChild(abstractNode, "numStyleLink"), "val"),
    });
  }

  return findChildren(root, "num")
    .map<NumberingDefinitionIR | null>((numNode) => {
      const numId = readStringAttribute(numNode, "numId");
      if (!numId) {
        return null;
      }
      const abstractNumId = readStringAttribute(findChild(numNode, "abstractNumId"), "val");
      const abstractDef = abstractNumId ? abstractDefinitions.get(abstractNumId) : undefined;
      const baseLevels = abstractDef?.levels ?? [];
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
        multiLevelType: abstractDef?.multiLevelType,
        styleLink: abstractDef?.styleLink,
        numStyleLink: abstractDef?.numStyleLink,
        levels: [...levelsByIndex.values()].sort((left, right) => left.level - right.level),
      };
    })
    .filter((entry): entry is NumberingDefinitionIR => entry !== null);
}
