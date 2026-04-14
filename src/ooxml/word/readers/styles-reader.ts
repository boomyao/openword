import type { BorderDefIR, StyleDefinitionIR, TableStyleDefaultsIR, TableStylePropertyIR } from "../../ir/document";
import { childElements, findChild, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { parseTwipsMeasureValue, readIntegerAttribute, readStringAttribute, readTwipsMeasureAttribute } from "../../xml/values";

export interface StylesReaderOptions {
  xmlParser?: XmlParser;
}

function normalizeStructuredTwipPropertyValue(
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
    )) ||
    (localName === "tab" && attrName === "pos");

  if (!isTwipAttr) {
    return value;
  }

  const normalized = parseTwipsMeasureValue(value);
  return normalized !== undefined ? String(normalized) : value;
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

function readStructuredPropertyMap(node: ReturnType<typeof findChild>): Record<string, string> | undefined {
  if (!node) {
    return undefined;
  }

  const entries: Array<[string, string]> = [];

  for (const child of childElements(node)) {
    // Special handling for <w:numPr> — flatten ilvl and numId as keyed entries
    if (child.localName === "numPr") {
      for (const numChild of childElements(child)) {
        const val = numChild.attributes["val"];
        if (val !== undefined) {
          entries.push([`numPr.${numChild.localName}`, val]);
        }
      }
      continue;
    }

    // Special handling for <w:pBdr> — encode border sides as JSON
    if (child.localName === "pBdr") {
      const borders: Record<string, Record<string, string>> = {};
      for (const side of childElements(child)) {
        if (Object.keys(side.attributes).length > 0) {
          borders[side.localName] = { ...side.attributes };
        }
      }
      if (Object.keys(borders).length > 0) {
        entries.push(["pBdr", JSON.stringify(borders)]);
      }
      continue;
    }

    // Special handling for <w:tabs> — encode as JSON array of tab stop objects
      if (child.localName === "tabs") {
        const tabs: Array<{ pos: string; val: string; leader?: string }> = [];
        for (const tab of childElements(child)) {
          if (tab.localName === "tab") {
            const pos = tab.attributes["pos"];
            const val = tab.attributes["val"];
            if (pos !== undefined && val !== undefined) {
              const entry: { pos: string; val: string; leader?: string } = {
                pos: normalizeStructuredTwipPropertyValue("tab", "pos", pos),
                val,
              };
              if (tab.attributes["leader"]) entry.leader = tab.attributes["leader"];
              tabs.push(entry);
            }
        }
      }
      if (tabs.length > 0) {
        entries.push(["tabs", JSON.stringify(tabs)]);
      }
      continue;
    }

    const attributeEntries = Object.entries(child.attributes);
    let addedDirectValue = false;

    for (const [attrName, attrValue] of attributeEntries) {
      if (attrName === "val") {
        entries.push([child.localName, normalizeStructuredTwipPropertyValue(child.localName, attrName, attrValue)]);
        addedDirectValue = true;
      } else {
        entries.push([
          `${child.localName}.${attrName}`,
          normalizeStructuredTwipPropertyValue(child.localName, attrName, attrValue),
        ]);
      }
    }

    if (!addedDirectValue && child.text.trim().length > 0) {
      entries.push([child.localName, child.text.trim()]);
      addedDirectValue = true;
    }

    if (!addedDirectValue && attributeEntries.length === 0) {
      entries.push([child.localName, "1"]);
    }
  }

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

// ---------------------------------------------------------------------------
// Table style conditional formatting (w:tblStylePr)
// ---------------------------------------------------------------------------

function readBorderDef(
  node: ReturnType<typeof findChild>,
  options: { preserveNil?: boolean } = {},
): BorderDefIR | undefined {
  if (!node) return undefined;
  const val = readStringAttribute(node, "val");
  if (!val) return undefined;
  if (!options.preserveNil && (val === "none" || val === "nil")) return undefined;
  return {
    type: val,
    color: readStringAttribute(node, "color"),
    size: readIntegerAttribute(node, "sz"),
    space: readIntegerAttribute(node, "space"),
  };
}

function readTblStylePrList(styleNode: ReturnType<typeof findChild>): TableStylePropertyIR[] | undefined {
  const prNodes = findChildren(styleNode!, "tblStylePr");
  if (prNodes.length === 0) return undefined;

  return prNodes.map((prNode) => {
    const entry: TableStylePropertyIR = {
      type: readStringAttribute(prNode, "type") ?? "",
    };

    // Cell properties (tcPr) — shading & borders
    const tcPr = findChild(prNode, "tcPr");
    if (tcPr) {
      const shd = findChild(tcPr, "shd");
      if (shd) {
        const fill = readStringAttribute(shd, "fill");
        if (fill && fill !== "auto") {
          entry.cellShading = fill.startsWith("#") ? fill : `#${fill}`;
        }
      }
      const tcBorders = findChild(tcPr, "tcBorders");
      if (tcBorders) {
        entry.cellBorderTop = readBorderDef(findChild(tcBorders, "top"), { preserveNil: true });
        entry.cellBorderBottom = readBorderDef(findChild(tcBorders, "bottom"), { preserveNil: true });
        entry.cellBorderLeft = readBorderDef(findChild(tcBorders, "left"), { preserveNil: true }) ?? readBorderDef(findChild(tcBorders, "start"), { preserveNil: true });
        entry.cellBorderRight = readBorderDef(findChild(tcBorders, "right"), { preserveNil: true }) ?? readBorderDef(findChild(tcBorders, "end"), { preserveNil: true });
        entry.cellBorderInsideH = readBorderDef(findChild(tcBorders, "insideH"), { preserveNil: true });
        entry.cellBorderInsideV = readBorderDef(findChild(tcBorders, "insideV"), { preserveNil: true });
      }
    }

    // Run properties (rPr) and paragraph properties (pPr)
    entry.runProperties = readStructuredPropertyMap(findChild(prNode, "rPr"));
    entry.paragraphProperties = readStructuredPropertyMap(findChild(prNode, "pPr"));

    return entry;
  });
}

function readTableStyleDefaults(styleNode: ReturnType<typeof findChild>): TableStyleDefaultsIR | undefined {
  const tblPr = findChild(styleNode!, "tblPr");
  if (!tblPr) return undefined;

  const result: TableStyleDefaultsIR = {};
  let hasAny = false;

  // Borders from tblBorders
  const tblBorders = findChild(tblPr, "tblBorders");
  if (tblBorders) {
    result.borderTop = readBorderDef(findChild(tblBorders, "top"));
    result.borderBottom = readBorderDef(findChild(tblBorders, "bottom"));
    result.borderLeft = readBorderDef(findChild(tblBorders, "left")) ?? readBorderDef(findChild(tblBorders, "start"));
    result.borderRight = readBorderDef(findChild(tblBorders, "right")) ?? readBorderDef(findChild(tblBorders, "end"));
    result.borderInsideH = readBorderDef(findChild(tblBorders, "insideH"));
    result.borderInsideV = readBorderDef(findChild(tblBorders, "insideV"));
    if (result.borderTop || result.borderBottom || result.borderLeft || result.borderRight ||
        result.borderInsideH || result.borderInsideV) {
      hasAny = true;
    }
  }

  // Default cell margins from tblCellMar
  const tblCellMar = findChild(tblPr, "tblCellMar");
  if (tblCellMar) {
    result.cellMarginTop = readTwipsMeasureAttribute(findChild(tblCellMar, "top"), "w");
    result.cellMarginBottom = readTwipsMeasureAttribute(findChild(tblCellMar, "bottom"), "w");
    result.cellMarginLeft = readTwipsMeasureAttribute(findChild(tblCellMar, "left") ?? findChild(tblCellMar, "start"), "w");
    result.cellMarginRight = readTwipsMeasureAttribute(findChild(tblCellMar, "right") ?? findChild(tblCellMar, "end"), "w");
    if (result.cellMarginTop !== undefined || result.cellMarginBottom !== undefined ||
        result.cellMarginLeft !== undefined || result.cellMarginRight !== undefined) {
      hasAny = true;
    }
  }

  return hasAny ? result : undefined;
}

export interface DocDefaultsIR {
  runProperties?: Record<string, string>;
}

export function readDocDefaultsPart(
  xml: string,
  options: StylesReaderOptions = {},
): DocDefaultsIR | undefined {
  const root = parseXmlDocument(xml, options.xmlParser);
  const docDefaults = findChild(root, "docDefaults");
  if (!docDefaults) return undefined;
  const rPrDefault = findChild(docDefaults, "rPrDefault");
  if (!rPrDefault) return undefined;
  const runProperties = readPropertyMap(findChild(rPrDefault, "rPr"));
  if (!runProperties) return undefined;
  return { runProperties };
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
      const styleType = readStringAttribute(styleNode, "type");
      const result: StyleDefinitionIR = {
        id,
        type: styleType,
        name: readStringAttribute(findChild(styleNode, "name"), "val"),
        basedOn: readStringAttribute(findChild(styleNode, "basedOn"), "val"),
        next: readStringAttribute(findChild(styleNode, "next"), "val"),
        isDefault: readStringAttribute(styleNode, "default") === "1",
        paragraphProperties: readStructuredPropertyMap(findChild(styleNode, "pPr")),
        runProperties: styleType === "table"
          ? readStructuredPropertyMap(findChild(styleNode, "rPr"))
          : readPropertyMap(findChild(styleNode, "rPr")),
      };
      // Parse conditional formatting and table-level defaults for table styles
      if (styleType === "table") {
        result.tblStyleProperties = readTblStylePrList(styleNode);
        result.tableDefaults = readTableStyleDefaults(styleNode);
      }
      return result;
    })
    .filter((style): style is StyleDefinitionIR => style !== null);

  return resolveStyleInheritance(styles);
}
