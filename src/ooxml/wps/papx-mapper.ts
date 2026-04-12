/**
 * Maps OOXML paragraph properties (w:pPr children) to WPS papxPropBag.
 */

import type { WpsBorderDef, WpsLineSpacing, WpsPapxPropBag, WpsTabStop, WpsTabStops } from "./types";
import type { XmlNode } from "../xml/xml-reader";
import { childElements, findChild, findChildren } from "../xml/node-cursor";
import { readIntegerAttribute, readOnOffAttribute, readStringAttribute } from "../xml/values";

// OOXML w:jc values → WPS alignMode numbers
const ALIGN_MODE_MAP: Record<string, number> = {
  start: 0,
  left: 0,
  center: 1,
  right: 2,
  end: 2,
  both: 3,
  distribute: 4,
};

// OOXML tab stop values → WPS tab type numbers
const TAB_TYPE_MAP: Record<string, number> = {
  left: 0,
  center: 1,
  right: 2,
  decimal: 3,
  bar: 4,
  clear: 5,
};

// OOXML w:shd val → WPS texture type (module 6e69)
import { OOXML_SHD_VAL_MAP } from "./shading-texture";

function ooxmlColorToHex(val: string | undefined): string | undefined {
  if (!val || val === "auto") return undefined;
  if (/^[0-9a-fA-F]{6}$/.test(val)) {
    return `#${val.toLowerCase()}`;
  }
  return val.startsWith("#") ? val : `#${val}`;
}

function readBorderDef(node: XmlNode | undefined): WpsBorderDef | undefined {
  if (!node) return undefined;
  const val = readStringAttribute(node, "val");
  const size = readIntegerAttribute(node, "sz") ?? 0;
  const space = readIntegerAttribute(node, "space") ?? 0;
  const isNone = !val || val === "none" || val === "nil";
  if (isNone && size === 0 && space === 0) return undefined;
  return {
    type: isNone ? 0 : undefined, // WPS uses numeric type, but we pass the raw data for now
    color: ooxmlColorToHex(readStringAttribute(node, "color")),
    size,
    space,
  };
}

function readTabStops(pPr: XmlNode): WpsTabStops | undefined {
  const tabs = findChild(pPr, "tabs");
  if (!tabs) return undefined;

  const stops: WpsTabStop[] = [];
  for (const tab of findChildren(tabs, "tab")) {
    const pos = readIntegerAttribute(tab, "pos");
    const val = readStringAttribute(tab, "val");
    if (pos !== undefined) {
      stops.push({
        pos,
        type: val ? (TAB_TYPE_MAP[val] ?? 0) : 0,
      });
    }
  }
  if (stops.length === 0) return undefined;

  return { defTabLen: 0, stops };
}

function readLineSpacing(pPr: XmlNode): WpsLineSpacing | undefined {
  const spacing = findChild(pPr, "spacing");
  if (!spacing) return undefined;

  const lineVal = readIntegerAttribute(spacing, "line");
  const lineRule = readStringAttribute(spacing, "lineRule");

  if (lineVal === undefined) return undefined;

  let rule: WpsLineSpacing["rule"];
  if (lineRule === "exact") {
    rule = "exact";
  } else if (lineRule === "atLeast") {
    rule = "atLeast";
  } else {
    // Default is "auto" (value is in 240ths of a line)
    rule = "auto";
  }

  return { rule, value: lineVal };
}

/**
 * Read OOXML w:pPr node and produce a WPS papxPropBag.
 */
export function readPapxFromPPr(
  pPr: XmlNode | undefined,
): WpsPapxPropBag | undefined {
  if (!pPr) return undefined;

  const bag: WpsPapxPropBag = {};
  let hasAny = false;

  // Line spacing (w:spacing)
  const lineSpacing = readLineSpacing(pPr);
  if (lineSpacing) { bag.lineSpacing = lineSpacing; hasAny = true; }

  // Spacing before/after from w:spacing
  const spacingNode = findChild(pPr, "spacing");
  if (spacingNode) {
    const before = readIntegerAttribute(spacingNode, "before");
    const after = readIntegerAttribute(spacingNode, "after");
    const beforeAutoAttr = readStringAttribute(spacingNode, "beforeAutospacing");
    const afterAutoAttr = readStringAttribute(spacingNode, "afterAutospacing");
    const beforeLines = readIntegerAttribute(spacingNode, "beforeLines");
    const afterLines = readIntegerAttribute(spacingNode, "afterLines");

    if (before !== undefined) { bag.paraMarginBefore = before; hasAny = true; }
    if (after !== undefined) { bag.paraMarginAfter = after; hasAny = true; }
    if (beforeAutoAttr) { bag.paraMarginBeforeAuto = beforeAutoAttr === "1" || beforeAutoAttr === "true"; hasAny = true; }
    if (afterAutoAttr) { bag.paraMarginAfterAuto = afterAutoAttr === "1" || afterAutoAttr === "true"; hasAny = true; }
    if (beforeLines !== undefined) { bag.paraLineUnitMarginBefore = beforeLines; hasAny = true; }
    if (afterLines !== undefined) { bag.paraLineUnitMarginAfter = afterLines; hasAny = true; }
  }

  // Tab stops
  const tabStops = readTabStops(pPr);
  if (tabStops) { bag.tabStops = tabStops; hasAny = true; }

  for (const child of childElements(pPr)) {
    switch (child.localName) {
      case "pStyle":
        // Handled separately via style resolution
        break;

      case "jc": {
        const val = readStringAttribute(child, "val");
        if (val && ALIGN_MODE_MAP[val] !== undefined) {
          bag.alignMode = ALIGN_MODE_MAP[val];
          hasAny = true;
        }
        break;
      }

      case "bidi": {
        bag.bidi = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "snapToGrid": {
        bag.snapToGrid = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "autoSpaceDN": {
        bag.autoSpaceDn = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "autoSpaceDE": {
        bag.autoSpaceDE = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "widowControl": {
        bag.windowControl = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "keepNext": {
        bag.keepNext = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "keepLines": {
        bag.keepLines = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "pageBreakBefore": {
        bag.pageBreakBefore = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "outlineLvl": {
        const val = readIntegerAttribute(child, "val");
        if (val !== undefined) {
          bag.outLineLevel = val;
          hasAny = true;
        }
        break;
      }

      case "suppressLineNumbers": {
        bag.supLineNum = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "suppressAutoHyphens": {
        bag.supAutoHyphens = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "wordWrap": {
        bag.wordWrap = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "overflowPunct": {
        bag.overflowPunct = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "topLinePunct": {
        bag.topLinePunct = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "kinsoku": {
        bag.kinsoku = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "contextualSpacing": {
        bag.contextualSpacing = readOnOffAttribute(child);
        hasAny = true;
        break;
      }
      case "adjustRightInd": {
        bag.adjustRightIndent = readOnOffAttribute(child);
        hasAny = true;
        break;
      }

      case "textAlignment": {
        const val = readStringAttribute(child, "val");
        if (val) {
          const map: Record<string, number> = { top: 0, center: 1, baseline: 2, bottom: 3, auto: 4 };
          if (map[val] !== undefined) {
            bag.textAlign = map[val];
            hasAny = true;
          }
        }
        break;
      }

      case "ind": {
        const left = readIntegerAttribute(child, "left") ?? readIntegerAttribute(child, "start");
        const right = readIntegerAttribute(child, "right") ?? readIntegerAttribute(child, "end");
        const firstLine = readIntegerAttribute(child, "firstLine");
        const hanging = readIntegerAttribute(child, "hanging");
        const leftChars = readIntegerAttribute(child, "leftChars") ?? readIntegerAttribute(child, "startChars");
        const rightChars = readIntegerAttribute(child, "rightChars") ?? readIntegerAttribute(child, "endChars");
        const firstLineChars = readIntegerAttribute(child, "firstLineChars");

        if (left !== undefined) { bag.leftIndentAbs = left; hasAny = true; }
        if (right !== undefined) { bag.rightIndentAbs = right; hasAny = true; }
        if (firstLine !== undefined) {
          bag.firstLineIndentAbs = firstLine;
          hasAny = true;
        } else if (hanging !== undefined) {
          bag.firstLineIndentAbs = -hanging;
          hasAny = true;
        }
        if (leftChars !== undefined) { bag.leftIndentChars = leftChars; hasAny = true; }
        if (rightChars !== undefined) { bag.rightIndentChars = rightChars; hasAny = true; }
        if (firstLineChars !== undefined) { bag.firstLineIndentChars = firstLineChars; hasAny = true; }
        break;
      }

      case "numPr": {
        const numId = readIntegerAttribute(findChild(child, "numId"), "val");
        const ilvl = readIntegerAttribute(findChild(child, "ilvl"), "val");
        if (numId !== undefined) {
          bag.listId = numId === 0 ? -1 : numId;
          hasAny = true;
        }
        if (ilvl !== undefined) {
          bag.listLevel = ilvl;
          hasAny = true;
        }
        break;
      }

      case "shd": {
        const fill = ooxmlColorToHex(readStringAttribute(child, "fill"));
        const color = ooxmlColorToHex(readStringAttribute(child, "color"));
        const shdVal = readStringAttribute(child, "val");
        if (fill) { bag.shadingFillColor = fill; hasAny = true; }
        if (color) { bag.shadingBackColor = color; hasAny = true; }
        if (shdVal && OOXML_SHD_VAL_MAP[shdVal] !== undefined) {
          bag.shadingTexture = OOXML_SHD_VAL_MAP[shdVal];
          hasAny = true;
        }
        break;
      }

      case "pBdr": {
        const top = readBorderDef(findChild(child, "top"));
        const left = readBorderDef(findChild(child, "left"));
        const bottom = readBorderDef(findChild(child, "bottom"));
        const right = readBorderDef(findChild(child, "right"));
        const between = readBorderDef(findChild(child, "between"));
        if (top) { bag.borderTop = top; hasAny = true; }
        if (left) { bag.borderLeft = left; hasAny = true; }
        if (bottom) { bag.borderBottom = bottom; hasAny = true; }
        if (right) { bag.borderRight = right; hasAny = true; }
        if (between) { bag.borderBetween = between; hasAny = true; }
        break;
      }

      case "framePr": {
        // picTextFrame / dropCap
        const dropCapAttr = readStringAttribute(child, "dropCap");
        if (dropCapAttr) {
          // dropCap="drop" → position 1, dropCap="margin" → position 2
          const position = dropCapAttr === "margin" ? 2 : 1;
          const lines = readIntegerAttribute(child, "lines") ?? 3;
          bag.dropCap = { position, lines };
          hasAny = true;
        }
        break;
      }

      // Skip known but handled elsewhere
      case "spacing":
      case "tabs":
      case "sectPr":
      case "rPr":
      case "pPrChange":
        break;
    }
  }

  return hasAny ? bag : undefined;
}
