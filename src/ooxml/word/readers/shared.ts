import type {
  BlockIR,
  BookmarkIR,
  BorderDefIR,
  DrawingIR,
  FormFieldDataIR,
  GradientStopIR,
  HeaderFooterReferenceIR,
  HyperlinkIR,
  MathElementIR,
  MathIR,
  ParagraphIR,
  ParagraphPropertiesIR,
  RevisionInfoIR,
  RunIR,
  RunPropertiesIR,
  SdtBlockIR,
  SdtPropertiesIR,
  SectionPropertiesIR,
  ShapeFillIR,
  ShapeOutlineIR,
  ShapeShadowIR,
  SrcRectIR,
  TabStopIR,
  TableCellIR,
  TableCellPropertiesIR,
  TextboxBodyPropertiesIR,
  TableIR,
  TablePositioningIR,
  TablePropertiesIR,
  TableRowIR,
  TableRowPropertiesIR,
  UnsupportedNodeIR,
} from "../../ir/document";
import {
  childElements,
  findChild,
  findChildren,
  findDescendants,
} from "../../xml/node-cursor";
import type { XmlNode } from "../../xml/xml-reader";
import {
  normalizeTextContent,
  readIntegerAttribute,
  readOnOffAttribute,
  readStringAttribute,
  readTwipsMeasureAttribute,
} from "../../xml/values";
import type { WordContentCallback } from "../callbacks/content-callback";

export interface PartReaderContext {
  sourcePart: string;
  callback?: WordContentCallback;
  preserveUnsupportedNodes?: boolean;
  /** Theme color scheme for resolving schemeClr references in drawings. */
  colorScheme?: Record<string, string>;
  /** Theme font mappings for resolving asciiTheme/eastAsiaTheme/hAnsiTheme/csTheme. */
  themeFonts?: {
    majorLatin?: string;
    majorEa?: string;
    majorCs?: string;
    minorLatin?: string;
    minorEa?: string;
    minorCs?: string;
  };
}

function shouldPreserveUnsupportedNodes(context: PartReaderContext): boolean {
  return context.preserveUnsupportedNodes !== false;
}

/** Read an on/off attribute, returning undefined if the element doesn't exist. */
function readOptionalOnOff(parent: XmlNode, childName: string): boolean | undefined {
  const child = findChild(parent, childName);
  return child ? readOnOffAttribute(child) : undefined;
}

function readRunFormFieldData(node: XmlNode): FormFieldDataIR | undefined {
  const ffData = findChild(node, "ffData");
  if (!ffData) {
    return undefined;
  }

  const checkBox = findChild(ffData, "checkBox");
  if (!checkBox) {
    return undefined;
  }

  const defaultCheck = readOptionalOnOff(checkBox, "default");
  const checked = readOptionalOnOff(checkBox, "checked");
  const autoSize = readOptionalOnOff(checkBox, "sizeAuto");
  const size = readIntegerAttribute(findChild(checkBox, "size"), "val") ?? undefined;

  return {
    type: "checkbox",
    defaultCheck,
    checked,
    autoSize,
    size,
  };
}

function readSrcRect(node: XmlNode | undefined): SrcRectIR | undefined {
  if (!node) return undefined;
  const l = readIntegerAttribute(node, "l");
  const t = readIntegerAttribute(node, "t");
  const r = readIntegerAttribute(node, "r");
  const b = readIntegerAttribute(node, "b");
  if (l === undefined && t === undefined && r === undefined && b === undefined) {
    return undefined;
  }
  return { l: l ?? undefined, t: t ?? undefined, r: r ?? undefined, b: b ?? undefined };
}

// ---------------------------------------------------------------------------
// DrawingML color helpers — matches WPS _getThemeColor (module 56450)
// ---------------------------------------------------------------------------

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.startsWith("#") ? hex.slice(1) : hex;
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** RGB (0-1) → HSL (0-1). Matches WPS rgbToHsl (line 56532). */
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  const l = 0.5 * (max + min);
  const s = d < 1e-6 ? 0 : (l < 0.5 ? d / (max + min) : d / (2 - max - min));
  let h = 0;
  if (d > 1e-6) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h, s, l];
}

function hueToRgb(p: number, q: number, t: number): number {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

/** HSL (0-1) → RGB (0-1). Matches WPS hslToRgb (line 56555). */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s < 1e-6) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hueToRgb(p, q, h + 1 / 3), hueToRgb(p, q, h), hueToRgb(p, q, h - 1 / 3)];
}

/** Apply DrawingML color transforms (tint, shade, lumMod, lumOff, satMod, alpha) to a base #RRGGBB color. */
function applyColorTransforms(baseColor: string, colorNode: XmlNode): string {
  let [r, g, b] = hexToRgb(baseColor);

  // Collect transforms from child elements
  const tintNode = findDescendants(colorNode, "tint")[0];
  const shadeNode = findDescendants(colorNode, "shade")[0];
  const lumModNode = findDescendants(colorNode, "lumMod")[0];
  const lumOffNode = findDescendants(colorNode, "lumOff")[0];
  const satModNode = findDescendants(colorNode, "satMod")[0];
  const alphaNode = findDescendants(colorNode, "alpha")[0];

  const tintVal = tintNode ? readIntegerAttribute(tintNode, "val") : undefined;
  const shadeVal = shadeNode ? readIntegerAttribute(shadeNode, "val") : undefined;
  const lumModVal = lumModNode ? readIntegerAttribute(lumModNode, "val") : undefined;
  const lumOffVal = lumOffNode ? readIntegerAttribute(lumOffNode, "val") : undefined;
  const satModVal = satModNode ? readIntegerAttribute(satModNode, "val") : undefined;
  const alphaVal = alphaNode ? readIntegerAttribute(alphaNode, "val") : undefined;

  const hasMods = tintVal !== undefined || shadeVal !== undefined ||
    lumModVal !== undefined || lumOffVal !== undefined || satModVal !== undefined;

  if (hasMods) {
    let [h, s, l] = rgbToHsl(r, g, b);

    // Tint: blend luminance toward white. WPS: L = L*p + (1-p)
    if (tintVal !== undefined) {
      const p = tintVal / 100000;
      l = l * p + (1 - p);
    }
    // Shade: darken luminance. WPS: L = L*p
    if (shadeVal !== undefined) {
      const p = shadeVal / 100000;
      l = l * p;
    }
    // lumMod/lumOff: L = L * mod + off
    if (lumModVal !== undefined) {
      l = l * (lumModVal / 100000);
    }
    if (lumOffVal !== undefined) {
      l = l + (lumOffVal / 100000);
    }
    // satMod: S = S * mod
    if (satModVal !== undefined) {
      s = s * (satModVal / 100000);
    }
    l = Math.max(0, Math.min(1, l));
    s = Math.max(0, Math.min(1, s));
    [r, g, b] = hslToRgb(h, s, l);
  }

  let result = rgbToHex(r, g, b);

  // Alpha: append alpha hex
  if (alphaVal !== undefined && alphaVal < 100000) {
    result += Math.round((alphaVal / 100000) * 255).toString(16).padStart(2, "0");
  }

  return result;
}

/**
 * Extract CSS color from an OOXML color container element.
 * Supports <a:srgbClr val="RRGGBB"/>, <a:sysClr lastClr="RRGGBB"/>,
 * <a:schemeClr val="accent1"/> (with optional theme color scheme).
 * Applies DrawingML color transforms: tint, shade, lumMod, lumOff, satMod, alpha.
 * Returns "#RRGGBB" or "#RRGGBBAA" (with alpha) or undefined.
 */
/**
 * Resolve a theme color with optional tint/shade (WPS _getThemeColor pattern).
 * Used for w:shd themeFill, w:u themeColor, border themeColor, etc.
 */
/**
 * Map OOXML themeColor attribute names to color scheme element names.
 * OOXML uses "text1"/"background1" etc. in w:themeColor attributes,
 * but the color scheme XML uses "dk1"/"lt1" element names.
 * Default mapping per ECMA-376 (matches WPS schemeColorMapping default).
 */
const themeColorNameMap: Record<string, string> = {
  text1: "dk1",
  background1: "lt1",
  text2: "dk2",
  background2: "lt2",
};

function resolveThemeColor(
  colorScheme: Record<string, string>,
  themeColorName: string,
  tintHex?: string,
  shadeHex?: string,
): string | undefined {
  const mappedName = themeColorNameMap[themeColorName] ?? themeColorName;
  const raw = colorScheme[mappedName];
  if (!raw) return undefined;
  let baseColor = raw.startsWith("#") ? raw : `#${raw}`;
  if (tintHex || shadeHex) {
    let [r, g, b] = hexToRgb(baseColor);
    let [h, s, l] = rgbToHsl(r, g, b);
    if (shadeHex) l = Math.min(l * (parseInt(shadeHex, 16) / 255), 1);
    if (tintHex) { const tv = parseInt(tintHex, 16) / 255; l = Math.min(l * tv + 1 - tv, 1); }
    [r, g, b] = hslToRgb(h, s, Math.max(0, Math.min(1, l)));
    baseColor = rgbToHex(r, g, b);
  }
  return baseColor;
}

function readDrawingColor(container: XmlNode, colorScheme?: Record<string, string>): string | undefined {
  let colorNode: XmlNode | undefined;
  let baseColor: string | undefined;

  const srgb = findDescendants(container, "srgbClr")[0];
  if (srgb) {
    colorNode = srgb;
    const val = readStringAttribute(srgb, "val");
    baseColor = val ? `#${val}` : undefined;
  }
  if (!baseColor) {
    const sysClr = findDescendants(container, "sysClr")[0];
    if (sysClr) {
      colorNode = sysClr;
      const lastClr = readStringAttribute(sysClr, "lastClr");
      baseColor = lastClr ? `#${lastClr}` : undefined;
    }
  }
  if (!baseColor && colorScheme) {
    const schemeClr = findDescendants(container, "schemeClr")[0];
    if (schemeClr) {
      colorNode = schemeClr;
      const val = readStringAttribute(schemeClr, "val");
      // DrawingML uses tx1/bg1/tx2/bg2 as short forms for dk1/lt1/dk2/lt2
      const drawingSchemeMap: Record<string, string> = { tx1: "dk1", bg1: "lt1", tx2: "dk2", bg2: "lt2" };
      const mapped = val ? (drawingSchemeMap[val] ?? themeColorNameMap[val] ?? val) : undefined;
      if (mapped && colorScheme[mapped]) {
        const c = colorScheme[mapped]!;
        baseColor = c.startsWith("#") ? c : `#${c}`;
      }
    }
  }
  if (!baseColor) return undefined;
  if (!colorNode) return baseColor;

  return applyColorTransforms(baseColor, colorNode);
}

/**
 * Unwrap an mc:AlternateContent element.
 * Returns the children of Choice (preferred) or Fallback.
 */
function resolveAlternateContent(node: XmlNode): XmlNode[] {
  const choice = findChild(node, "Choice");
  const fallback = findChild(node, "Fallback");
  const source = choice ?? fallback;
  return source ? childElements(source) : [];
}

function parseOffsetText(node: XmlNode | undefined): number | undefined {
  if (!node) {
    return undefined;
  }
  const text = normalizeTextContent(node.text);
  const value = parseInt(text, 10);
  return isNaN(value) ? undefined : value;
}

function normalizeDrawingWrapType(localName: string | undefined): string | undefined {
  switch (localName) {
    case "wrapNone":
      return "none";
    case "wrapSquare":
      return "square";
    case "wrapTight":
      return "tight";
    case "wrapThrough":
      return "through";
    case "wrapTopAndBottom":
      return "topAndBottom";
    default:
      return localName;
  }
}

function readDrawingPositionAlign(node: XmlNode | undefined): string | undefined {
  if (!node) {
    return undefined;
  }
  const text = normalizeTextContent(node.text).trim();
  return text.length > 0 ? text : undefined;
}

function readDrawingEffectExtent(node: XmlNode | undefined): DrawingIR["effectExtent"] {
  if (!node) {
    return undefined;
  }
  const left = readIntegerAttribute(node, "l");
  const right = readIntegerAttribute(node, "r");
  const top = readIntegerAttribute(node, "t");
  const bottom = readIntegerAttribute(node, "b");
  if (left === undefined && right === undefined && top === undefined && bottom === undefined) {
    return undefined;
  }
  return {
    left: left ?? 0,
    right: right ?? 0,
    top: top ?? 0,
    bottom: bottom ?? 0,
  };
}

function readWrapPolygonPoints(node: XmlNode | undefined): DrawingIR["wrapPolygonPoints"] {
  if (!node) {
    return undefined;
  }
  const polygon = findDescendants(node, "wrapPolygon")[0];
  if (!polygon) {
    return undefined;
  }

  const points = childElements(polygon)
    .filter((child) => child.localName === "start" || child.localName === "lineTo")
    .map((child) => {
      const x = readIntegerAttribute(child, "x");
      const y = readIntegerAttribute(child, "y");
      return x !== undefined && y !== undefined ? { x, y } : undefined;
    })
    .filter((point): point is NonNullable<DrawingIR["wrapPolygonPoints"]>[number] => point !== undefined);

  return points.length > 0 ? points : undefined;
}

export function createSectionProperties(): SectionPropertiesIR {
  return {
    headerReferences: [],
    footerReferences: [],
  };
}

export function mergeSectionProperties(
  base: SectionPropertiesIR,
  patch: SectionPropertiesIR | undefined,
): SectionPropertiesIR {
  if (!patch) {
    return base;
  }
  return {
    sectionType: patch.sectionType ?? base.sectionType,
    pageWidthTwip: patch.pageWidthTwip ?? base.pageWidthTwip,
    pageHeightTwip: patch.pageHeightTwip ?? base.pageHeightTwip,
    orientation: patch.orientation ?? base.orientation,
    marginTopTwip: patch.marginTopTwip ?? base.marginTopTwip,
    marginRightTwip: patch.marginRightTwip ?? base.marginRightTwip,
    marginBottomTwip: patch.marginBottomTwip ?? base.marginBottomTwip,
    marginLeftTwip: patch.marginLeftTwip ?? base.marginLeftTwip,
    headerDistanceTwip: patch.headerDistanceTwip ?? base.headerDistanceTwip,
    footerDistanceTwip: patch.footerDistanceTwip ?? base.footerDistanceTwip,
    gutterTwip: patch.gutterTwip ?? base.gutterTwip,
    headerReferences: patch.headerReferences.length > 0 ? patch.headerReferences : base.headerReferences,
    footerReferences: patch.footerReferences.length > 0 ? patch.footerReferences : base.footerReferences,
    lineNumbering: patch.lineNumbering ?? base.lineNumbering,
    pageNumberStart: patch.pageNumberStart ?? base.pageNumberStart,
    titlePage: patch.titlePage ?? base.titlePage,
    columns: patch.columns ?? base.columns,
    docGrid: patch.docGrid ?? base.docGrid,
    pageBorders: patch.pageBorders ?? base.pageBorders,
  };
}

export function hasSectionPropertiesContent(properties: SectionPropertiesIR): boolean {
  return Boolean(
    properties.sectionType ||
    properties.pageWidthTwip ||
      properties.pageHeightTwip ||
      properties.orientation ||
      properties.marginTopTwip ||
      properties.marginRightTwip ||
      properties.marginBottomTwip ||
      properties.marginLeftTwip ||
      properties.headerDistanceTwip ||
      properties.footerDistanceTwip ||
      properties.gutterTwip ||
      properties.headerReferences.length > 0 ||
      properties.footerReferences.length > 0 ||
      properties.lineNumbering ||
      properties.pageNumberStart ||
      properties.titlePage ||
      properties.columns ||
      properties.docGrid ||
      properties.pageBorders,
  );
}

export function buildUnsupportedNode(
  node: XmlNode,
  context: PartReaderContext,
  reason?: string,
): UnsupportedNodeIR {
  return {
    name: node.name,
    sourcePart: context.sourcePart,
    reason,
    text: normalizeTextContent(node.text),
    attributes: { ...node.attributes },
  };
}

function readReference(
  node: XmlNode,
  kind: "header" | "footer",
): HeaderFooterReferenceIR | null {
  const relationshipId = readStringAttribute(node, "id");
  if (!relationshipId) return null;
  const typeAttr = readStringAttribute(node, "type");
  const hfType = typeAttr === "first" ? "first" : typeAttr === "even" ? "even" : "default";
  return { kind, relationshipId, hfType };
}

export function readSectionProperties(node: XmlNode, colorScheme?: Record<string, string>): SectionPropertiesIR {
  const pgSz = findChild(node, "pgSz");
  const pgMar = findChild(node, "pgMar");

  // Line numbering: <w:lnNumType w:countBy="1" w:start="0" w:restart="newPage" w:distance="720"/>
  const lnNumType = findChild(node, "lnNumType");
  let lineNumbering: import("../../ir/document").LineNumberingIR | undefined;
  if (lnNumType) {
    lineNumbering = {
      countBy: readIntegerAttribute(lnNumType, "countBy"),
      start: readIntegerAttribute(lnNumType, "start"),
      distanceTwip: readTwipsMeasureAttribute(lnNumType, "distance"),
      restart: readStringAttribute(lnNumType, "restart"),
    };
  }

  // Page numbering: <w:pgNumType w:start="1"/>
  const pgNumType = findChild(node, "pgNumType");
  const pageNumberStart = pgNumType ? readIntegerAttribute(pgNumType, "start") : undefined;

  // Columns: <w:cols w:num="2" w:space="425" w:equalWidth="1" w:sep="1"/>
  const colsEl = findChild(node, "cols");
  let columns: SectionPropertiesIR["columns"];
  if (colsEl) {
    const columnItems = findChildren(colsEl, "col").map((col) => ({
      widthTwip: readTwipsMeasureAttribute(col, "w"),
      spaceTwip: readTwipsMeasureAttribute(col, "space"),
    }));
    const num = Math.max(readIntegerAttribute(colsEl, "num") ?? 1, columnItems.length || 0);
    if (num > 1) {
      const equalWidth = readOnOffAttribute(colsEl, "equalWidth");
      columns = {
        count: num,
        spaceTwip: readTwipsMeasureAttribute(colsEl, "space"),
        equalWidth,
        separator: readOnOffAttribute(colsEl, "sep", false),
        items: !equalWidth && columnItems.length > 0 ? columnItems : undefined,
      };
    }
  }

  // Page borders: <w:pgBorders w:offsetFrom="page|text" w:display="allPages|firstPage|notFirstPage">
  const pgBordersEl = findChild(node, "pgBorders");
  let pageBorders: SectionPropertiesIR["pageBorders"];
  if (pgBordersEl) {
    const readBorder = (name: string): import("../../ir/document").BorderDefIR | undefined => {
      const b = findChild(pgBordersEl!, name);
      if (!b) return undefined;
      let bdrColor = readStringAttribute(b, "color");
      if (colorScheme && (!bdrColor || bdrColor === "auto")) {
        const tc = readStringAttribute(b, "themeColor");
        if (tc) {
          bdrColor = resolveThemeColor(colorScheme, tc,
            readStringAttribute(b, "themeTint") ?? undefined,
            readStringAttribute(b, "themeShade") ?? undefined) ?? bdrColor;
        }
      }
      return {
        type: readStringAttribute(b, "val"),
        color: bdrColor,
        size: readIntegerAttribute(b, "sz"),
        space: readIntegerAttribute(b, "space"),
      };
    };
    const offsetFromStr = readStringAttribute(pgBordersEl, "offsetFrom");
    const displayStr = readStringAttribute(pgBordersEl, "display");
    pageBorders = {
      top: readBorder("top"),
      bottom: readBorder("bottom"),
      left: readBorder("left"),
      right: readBorder("right"),
      // WPS defaults page borders to measure from text when offsetFrom is omitted.
      offsetFrom: offsetFromStr === "page" ? 0 : 1,
      display: displayStr === "firstPage" ? 1 : displayStr === "notFirstPage" ? 2 : 0,
    };
  }

  // Document grid: <w:docGrid w:type="lines" w:linePitch="312" w:charSpace="0"/>
  const docGridEl = findChild(node, "docGrid");
  let docGrid: SectionPropertiesIR["docGrid"];
  if (docGridEl) {
    docGrid = {
      type: readStringAttribute(docGridEl, "type"),
      linePitch: readTwipsMeasureAttribute(docGridEl, "linePitch"),
      charSpace: readIntegerAttribute(docGridEl, "charSpace"),
    };
  }

  // Section type: <w:type w:val="continuous|evenPage|oddPage|nextColumn"/>
  const sectionType = readStringAttribute(findChild(node, "type"), "val");

  return {
    sectionType: sectionType || undefined,
    pageWidthTwip: readTwipsMeasureAttribute(pgSz, "w"),
    pageHeightTwip: readTwipsMeasureAttribute(pgSz, "h"),
    orientation: readStringAttribute(pgSz, "orient"),
    marginTopTwip: readTwipsMeasureAttribute(pgMar, "top"),
    marginRightTwip: readTwipsMeasureAttribute(pgMar, "right"),
    marginBottomTwip: readTwipsMeasureAttribute(pgMar, "bottom"),
    marginLeftTwip: readTwipsMeasureAttribute(pgMar, "left"),
    gutterTwip: readTwipsMeasureAttribute(pgMar, "gutter"),
    headerDistanceTwip: readTwipsMeasureAttribute(pgMar, "header"),
    footerDistanceTwip: readTwipsMeasureAttribute(pgMar, "footer"),
    headerReferences: findChildren(node, "headerReference")
      .map((reference) => readReference(reference, "header"))
      .filter((reference): reference is HeaderFooterReferenceIR => reference !== null),
    footerReferences: findChildren(node, "footerReference")
      .map((reference) => readReference(reference, "footer"))
      .filter((reference): reference is HeaderFooterReferenceIR => reference !== null),
    lineNumbering,
    pageNumberStart: pageNumberStart ?? undefined,
    titlePage: !!findChild(node, "titlePg") || undefined,
    columns,
    docGrid,
    pageBorders,
  };
}

function readParagraphProperties(
  node: XmlNode | undefined,
  colorScheme?: Record<string, string>,
  themeFonts?: PartReaderContext["themeFonts"],
): ParagraphPropertiesIR {
  if (!node) {
    return {};
  }

  const result: ParagraphPropertiesIR = {};

  // Style
  result.styleId = readStringAttribute(findChild(node, "pStyle"), "val");
  result.paraMarkRunProperties = readRunProperties(findChild(node, "rPr"), colorScheme, themeFonts);

  // Alignment
  result.alignment = readStringAttribute(findChild(node, "jc"), "val");

  // Numbering
  const numPr = findChild(node, "numPr");
  if (numPr) {
    const numId = readStringAttribute(findChild(numPr, "numId"), "val");
    if (numId !== undefined) {
      result.numbering = {
        numId,
        level: readIntegerAttribute(findChild(numPr, "ilvl"), "val") ?? 0,
      };
    }
  }

  // Boolean flags
  result.keepNext = readOptionalOnOff(node, "keepNext");
  result.keepLines = readOptionalOnOff(node, "keepLines");
  result.pageBreakBefore = readOptionalOnOff(node, "pageBreakBefore");
  result.widowControl = readOptionalOnOff(node, "widowControl");
  result.contextualSpacing = readOptionalOnOff(node, "contextualSpacing");
  result.bidi = readOptionalOnOff(node, "bidi");
  result.snapToGrid = readOptionalOnOff(node, "snapToGrid");
  result.autoSpaceDN = readOptionalOnOff(node, "autoSpaceDN");
  result.autoSpaceDE = readOptionalOnOff(node, "autoSpaceDE");
  result.overflowPunct = readOptionalOnOff(node, "overflowPunct");
  result.kinsoku = readOptionalOnOff(node, "kinsoku");
  result.wordWrap = readOptionalOnOff(node, "wordWrap");
  result.adjustRightInd = readOptionalOnOff(node, "adjustRightInd");
  result.topLinePunct = readOptionalOnOff(node, "topLinePunct");
  result.suppressAutoHyphens = readOptionalOnOff(node, "suppressAutoHyphens");
  result.suppressLineNumbers = readOptionalOnOff(node, "suppressLineNumbers");

  // Spacing
  const spacing = findChild(node, "spacing");
  if (spacing) {
    result.spacingBeforeTwip = readTwipsMeasureAttribute(spacing, "before") ?? undefined;
    result.spacingAfterTwip = readTwipsMeasureAttribute(spacing, "after") ?? undefined;
    result.spacingLineTwip = readTwipsMeasureAttribute(spacing, "line") ?? undefined;
    const lineRule = readStringAttribute(spacing, "lineRule");
    if (lineRule) result.spacingLineRule = lineRule;
    const ba = readStringAttribute(spacing, "beforeAutospacing");
    if (ba) result.spacingBeforeAutospacing = ba === "1" || ba === "true";
    const aa = readStringAttribute(spacing, "afterAutospacing");
    if (aa) result.spacingAfterAutospacing = aa === "1" || aa === "true";
    // Line-unit spacing (hundredths of a line)
    result.spacingBeforeLines = readIntegerAttribute(spacing, "beforeLines") ?? undefined;
    result.spacingAfterLines = readIntegerAttribute(spacing, "afterLines") ?? undefined;
  }

  // Indents
  const ind = findChild(node, "ind");
  if (ind) {
    result.indentLeftTwip = readTwipsMeasureAttribute(ind, "left") ?? readTwipsMeasureAttribute(ind, "start") ?? undefined;
    result.indentRightTwip = readTwipsMeasureAttribute(ind, "right") ?? readTwipsMeasureAttribute(ind, "end") ?? undefined;
    const hanging = readTwipsMeasureAttribute(ind, "hanging");
    const firstLine = readTwipsMeasureAttribute(ind, "firstLine");
    if (hanging !== undefined) {
      result.indentFirstLineTwip = -hanging;
    } else if (firstLine !== undefined) {
      result.indentFirstLineTwip = firstLine;
    }
    result.indentLeftChars = readIntegerAttribute(ind, "leftChars") ?? readIntegerAttribute(ind, "startChars") ?? undefined;
    result.indentRightChars = readIntegerAttribute(ind, "rightChars") ?? readIntegerAttribute(ind, "endChars") ?? undefined;
    const hangingChars = readIntegerAttribute(ind, "hangingChars");
    const firstLineChars = readIntegerAttribute(ind, "firstLineChars");
    if (hangingChars !== undefined) {
      result.indentFirstLineChars = -hangingChars;
    } else if (firstLineChars !== undefined) {
      result.indentFirstLineChars = firstLineChars;
    }
  }

  // Outline level
  result.outlineLevel = readIntegerAttribute(findChild(node, "outlineLvl"), "val") ?? undefined;

  // Text alignment
  result.textAlignment = readStringAttribute(findChild(node, "textAlignment"), "val");

  // Shading (with theme color resolution)
  const shd = findChild(node, "shd");
  if (shd) {
    let shdFill = readStringAttribute(shd, "fill");
    if (!shdFill && colorScheme) {
      const themeFill = readStringAttribute(shd, "themeFill");
      if (themeFill) {
        shdFill = resolveThemeColor(colorScheme, themeFill,
          readStringAttribute(shd, "themeFillTint") ?? undefined,
          readStringAttribute(shd, "themeFillShade") ?? undefined);
      }
    }
    let shdFore = readStringAttribute(shd, "color");
    if ((!shdFore || shdFore === "auto") && colorScheme) {
      const themeColor = readStringAttribute(shd, "themeColor");
      if (themeColor) {
        shdFore = resolveThemeColor(colorScheme, themeColor,
          readStringAttribute(shd, "themeTint") ?? undefined,
          readStringAttribute(shd, "themeShade") ?? undefined) ?? shdFore;
      }
    }
    if (shdFill && shdFill !== "auto") result.shading = shdFill;
    if (shdFore && shdFore !== "auto") result.shadingForeColor = shdFore;
    const shdVal = readStringAttribute(shd, "val");
    if (shdVal) result.shadingVal = shdVal;
  }

  // Borders (with theme color resolution)
  const pBdr = findChild(node, "pBdr");
  if (pBdr) {
    const readBorder = (name: string): BorderDefIR | undefined => {
      const b = findChild(pBdr!, name);
      if (!b) return undefined;
      let bdrColor = readStringAttribute(b, "color");
      if (colorScheme && (!bdrColor || bdrColor === "auto")) {
        const tc = readStringAttribute(b, "themeColor");
        if (tc) {
          bdrColor = resolveThemeColor(colorScheme, tc,
            readStringAttribute(b, "themeTint") ?? undefined,
            readStringAttribute(b, "themeShade") ?? undefined) ?? bdrColor;
        }
      }
      return {
        type: readStringAttribute(b, "val"),
        color: bdrColor,
        size: readIntegerAttribute(b, "sz"),
        space: readIntegerAttribute(b, "space"),
      };
    };
    result.borderTop = readBorder("top");
    result.borderBottom = readBorder("bottom");
    result.borderLeft = readBorder("left");
    result.borderRight = readBorder("right");
    result.borderBetween = readBorder("between");
  }

  // Tabs
  const tabsNode = findChild(node, "tabs");
  if (tabsNode) {
    const stops: TabStopIR[] = [];
    for (const tab of findChildren(tabsNode, "tab")) {
      const pos = readTwipsMeasureAttribute(tab, "pos");
      if (pos !== undefined) {
        stops.push({
          position: pos,
          alignment: readStringAttribute(tab, "val"),
          leader: readStringAttribute(tab, "leader"),
        });
      }
    }
    if (stops.length > 0) result.tabs = stops;
  }

  // Frame properties (drop cap)
  const framePr = findChild(node, "framePr");
  if (framePr) {
    const dropCapAttr = readStringAttribute(framePr, "dropCap");
    if (dropCapAttr === "drop" || dropCapAttr === "margin") {
      result.dropCap = {
        type: dropCapAttr,
        lines: readIntegerAttribute(framePr, "lines") ?? 3,
      };
    }
  }

  // Section properties
  const sectPr = findChild(node, "sectPr");
  if (sectPr) result.sectionProperties = readSectionProperties(sectPr, colorScheme);

  // Property change revision
  const pPrChange = findChild(node, "pPrChange");
  if (pPrChange) {
    result.pPrChange = {
      author: readStringAttribute(pPrChange, "author"),
      date: readStringAttribute(pPrChange, "date"),
    };
  }

  return result;
}

function readRunProperties(node: XmlNode | undefined, colorScheme?: Record<string, string>, themeFonts?: PartReaderContext["themeFonts"]): RunPropertiesIR | undefined {
  if (!node) {
    return undefined;
  }

  const result: RunPropertiesIR = {};

  // Style
  result.styleId = readStringAttribute(findChild(node, "rStyle"), "val");

  // Boolean formatting
  result.bold = readOptionalOnOff(node, "b");
  result.boldCs = readOptionalOnOff(node, "bCs");
  result.italic = readOptionalOnOff(node, "i");
  result.italicCs = readOptionalOnOff(node, "iCs");
  result.strike = readOptionalOnOff(node, "strike");
  result.dstrike = readOptionalOnOff(node, "dstrike");
  result.smallCaps = readOptionalOnOff(node, "smallCaps");
  result.allCaps = readOptionalOnOff(node, "caps");
  result.vanish = readOptionalOnOff(node, "vanish");
  result.rtl = readOptionalOnOff(node, "rtl");
  result.outline = readOptionalOnOff(node, "outline");
  result.shadow = readOptionalOnOff(node, "shadow");
  result.emboss = readOptionalOnOff(node, "emboss");
  result.imprint = readOptionalOnOff(node, "imprint");
  result.snapToGrid = readOptionalOnOff(node, "snapToGrid");
  result.complexScript = readOptionalOnOff(node, "cs");

  // Underline (with theme color resolution)
  const u = findChild(node, "u");
  if (u) {
    result.underline = readStringAttribute(u, "val") ?? "single";
    let uColor = readStringAttribute(u, "color");
    if (colorScheme) {
      const uTC = readStringAttribute(u, "themeColor");
      if (uTC) {
        uColor = resolveThemeColor(colorScheme, uTC,
          readStringAttribute(u, "themeTint") ?? undefined,
          readStringAttribute(u, "themeShade") ?? undefined) ?? uColor;
      }
    }
    result.underlineColor = uColor;
  }

  // Color — resolve theme colors with tint/shade via HSL (matches WPS _getThemeColor)
  const colorNode = findChild(node, "color");
  let colorVal = readStringAttribute(colorNode, "val");
  if (colorNode && colorScheme) {
    const tc = readStringAttribute(colorNode, "themeColor");
    if (tc) {
      const resolved = resolveThemeColor(colorScheme, tc,
        readStringAttribute(colorNode, "themeTint") ?? undefined,
        readStringAttribute(colorNode, "themeShade") ?? undefined);
      if (resolved) colorVal = resolved;
    }
  }
  result.color = colorVal;

  // Highlight
  result.highlight = readStringAttribute(findChild(node, "highlight"), "val");

  // Fonts
  const rFonts = findChild(node, "rFonts");
  if (rFonts) {
    result.fontAscii = readStringAttribute(rFonts, "ascii");
    result.fontEastAsia = readStringAttribute(rFonts, "eastAsia");
    result.fontHAnsi = readStringAttribute(rFonts, "hAnsi");
    result.fontCs = readStringAttribute(rFonts, "cs");
    result.fontHint = readStringAttribute(rFonts, "hint");
    // Resolve theme font names when explicit fonts are not set
    if (themeFonts) {
      const resolveThemeFont = (themeVal: string | undefined): string | undefined => {
        if (!themeVal) return undefined;
        switch (themeVal) {
          case "majorHAnsi": case "majorAscii": return themeFonts.majorLatin;
          case "majorEastAsia": return themeFonts.majorEa;
          case "majorBidi": return themeFonts.majorCs;
          case "minorHAnsi": case "minorAscii": return themeFonts.minorLatin;
          case "minorEastAsia": return themeFonts.minorEa;
          case "minorBidi": return themeFonts.minorCs;
          default: return undefined;
        }
      };
      if (!result.fontAscii) result.fontAscii = resolveThemeFont(readStringAttribute(rFonts, "asciiTheme") ?? undefined);
      if (!result.fontEastAsia) result.fontEastAsia = resolveThemeFont(readStringAttribute(rFonts, "eastAsiaTheme") ?? undefined);
      if (!result.fontHAnsi) result.fontHAnsi = resolveThemeFont(readStringAttribute(rFonts, "hAnsiTheme") ?? undefined);
      if (!result.fontCs) result.fontCs = resolveThemeFont(readStringAttribute(rFonts, "cstheme") ?? undefined);
    }
  }

  // Font sizes
  result.fontSizeHalfPoint = readIntegerAttribute(findChild(node, "sz"), "val") ?? undefined;
  result.fontSizeCsHalfPoint = readIntegerAttribute(findChild(node, "szCs"), "val") ?? undefined;

  // Kerning
  result.kern = readIntegerAttribute(findChild(node, "kern"), "val") ?? undefined;

  // Emphasis mark
  result.emphasis = readStringAttribute(findChild(node, "em"), "val");

  // Vertical alignment
  result.vertAlign = readStringAttribute(findChild(node, "vertAlign"), "val");

  // Spacing / positioning
  result.spacing = readIntegerAttribute(findChild(node, "spacing"), "val") ?? undefined;
  result.position = readIntegerAttribute(findChild(node, "position"), "val") ?? undefined;
  result.characterScale = readIntegerAttribute(findChild(node, "w"), "val") ?? undefined;

  // Language
  const lang = findChild(node, "lang");
  if (lang) {
    result.lang = readStringAttribute(lang, "val");
    result.langEastAsia = readStringAttribute(lang, "eastAsia");
    result.langBidi = readStringAttribute(lang, "bidi");
  }

  // East Asian Layout (Two-Lines-In-One and Horizontal-in-Vertical)
  const eal = findChild(node, "eastAsianLayout");
  if (eal) {
    const combine = readStringAttribute(eal, "combine");
    if (combine === "true" || combine === "on" || combine === "1") {
      result.eastAsianCombine = true;
      result.eastAsianCombineBrackets = readStringAttribute(eal, "combineBrackets");
    }
    const vert = readStringAttribute(eal, "vert");
    if (vert === "true" || vert === "on" || vert === "1") {
      result.eastAsianVert = true;
    }
  }

  // Shading (with theme color resolution)
  const shd = findChild(node, "shd");
  if (shd) {
    let shdFill = readStringAttribute(shd, "fill");
    if (colorScheme && !shdFill) {
      const themeFill = readStringAttribute(shd, "themeFill");
      if (themeFill) {
        shdFill = resolveThemeColor(colorScheme, themeFill,
          readStringAttribute(shd, "themeFillTint") ?? undefined,
          readStringAttribute(shd, "themeFillShade") ?? undefined);
      }
    }
    if (shdFill && shdFill !== "auto") result.shadingColor = shdFill;
  }

  // Border
  const bdr = findChild(node, "bdr");
  if (bdr) {
    result.borderType = readStringAttribute(bdr, "val");
    result.borderColor = readStringAttribute(bdr, "color");
    result.borderSize = readIntegerAttribute(bdr, "sz") ?? undefined;
  }

  // Property change revision
  const rPrChange = findChild(node, "rPrChange");
  if (rPrChange) {
    result.rPrChange = {
      author: readStringAttribute(rPrChange, "author"),
      date: readStringAttribute(rPrChange, "date"),
    };
  }

  return result;
}

/** Known OMML math element types mapped from the recovered 42-case KTxMathMgr switch. */
const MATH_ELEMENT_TYPES = new Set([
  "acc", "bar", "borderBox", "box", "d", "eqArr", "f", "func",
  "groupChr", "limLow", "limUpp", "m", "nary", "phant", "r",
  "rad", "sPre", "sSub", "sSubSup", "sSup", "oMath",
]);

function readMathElement(node: XmlNode): MathElementIR {
  const type = node.localName;
  const children: MathElementIR[] = [];
  let text: string | undefined;

  for (const child of childElements(node)) {
    if (child.localName === "t") {
      text = (text ?? "") + normalizeTextContent(child.text);
    } else if (MATH_ELEMENT_TYPES.has(child.localName)) {
      children.push(readMathElement(child));
    }
    // Skip math properties (e.g., fPr, radPr, etc.)
  }

  return {
    type,
    text,
    children: children.length > 0 ? children : undefined,
  };
}

function readMath(node: XmlNode): MathIR {
  const elements: MathElementIR[] = [];
  for (const child of childElements(node)) {
    if (MATH_ELEMENT_TYPES.has(child.localName)) {
      elements.push(readMathElement(child));
    }
  }
  return { elements };
}

function collectMathTextSegments(node: XmlNode, segments: string[]): void {
  for (const child of childElements(node)) {
    if (child.localName === "t") {
      const text = normalizeTextContent(child.text).trim();
      if (text) segments.push(text);
      continue;
    }
    collectMathTextSegments(child, segments);
  }
}

function buildMathFallbackText(node: XmlNode): string {
  const segments: string[] = [];
  collectMathTextSegments(node, segments);
  const visibleText = segments.join(" ").replace(/\s+/g, " ").trim();
  if (!visibleText) return "[Equation]";
  const maxVisibleLength = 48;
  const clipped = visibleText.length > maxVisibleLength
    ? `${visibleText.slice(0, maxVisibleLength - 3).trimEnd()}...`
    : visibleText;
  return `[Equation: ${clipped}]`;
}

/** Parse shape fill from an spPr node (a:solidFill, a:gradFill, a:noFill). */
function readShapeFillFromSpPr(spPrNode: XmlNode, colorScheme?: Record<string, string>): ShapeFillIR | undefined {
  const solidFill = findDescendants(spPrNode, "solidFill")[0];
  const gradFill = findDescendants(spPrNode, "gradFill")[0];
  if (solidFill) {
    const color = readDrawingColor(solidFill, colorScheme);
    return { type: "solid", color };
  } else if (gradFill) {
    const gsLst = findDescendants(gradFill, "gsLst")[0];
    const stops: GradientStopIR[] = [];
    if (gsLst) {
      for (const gs of findChildren(gsLst, "gs")) {
        const pos = readIntegerAttribute(gs, "pos") ?? 0;
        const color = readDrawingColor(gs, colorScheme);
        if (color) stops.push({ position: pos, color });
      }
    }
    const linNode = findDescendants(gradFill, "lin")[0];
    const pathNode = findDescendants(gradFill, "path")[0];
    const angle = linNode ? readIntegerAttribute(linNode, "ang") : undefined;
    const gradientPath = pathNode ? readStringAttribute(pathNode, "path") : undefined;
    return { type: "gradient", gradientStops: stops, gradientAngle: angle, gradientPath };
  } else if (findDescendants(spPrNode, "noFill")[0]) {
    return { type: "none" };
  }
  return undefined;
}

/**
 * Parse a VML fixed-point fraction such as "19661f" (65536-based) into 0-1.
 * The watermark picture sample in the Open XML SDK corpus uses this form.
 */
function parseVmlFixedPointFraction(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^-?\d+f$/i.test(trimmed)) {
    return parseInt(trimmed.slice(0, -1), 10) / 65536;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function resolveVmlPresetGeometry(vShape: XmlNode): string {
  switch (vShape.localName) {
    case "oval":
      return "ellipse";
    case "roundrect":
      return "roundRect";
    case "line":
      return "line";
  }

  const shapeType = readStringAttribute(vShape, "type") ?? "";
  const spt = readStringAttribute(vShape, "spt");
  const typeId = shapeType.match(/_x0000_t(\d+)/)?.[1] ?? spt;

  switch (typeId) {
    case "2":
      return "roundRect";
    case "3":
      return "ellipse";
    case "20":
    case "34":
    case "38":
      return "line";
    default:
      return "rect";
  }
}

/** Parse shape outline from an spPr node (a:ln). */
function readShapeOutlineFromSpPr(spPrNode: XmlNode, colorScheme?: Record<string, string>): ShapeOutlineIR | undefined {
  const lnNode = findDescendants(spPrNode, "ln")[0];
  if (!lnNode) return undefined;
  const lineWidth = readIntegerAttribute(lnNode, "w");
  const noFillLn = !!findDescendants(lnNode, "noFill")[0];
  const solidFillLn = findDescendants(lnNode, "solidFill")[0];
  const lineColor = solidFillLn ? readDrawingColor(solidFillLn, colorScheme) : undefined;
  const prstDash = findDescendants(lnNode, "prstDash")[0];
  const dashVal = prstDash ? readStringAttribute(prstDash, "val") : undefined;
  // Arrow head/tail end markers (a:headEnd, a:tailEnd)
  const headEnd = findDescendants(lnNode, "headEnd")[0];
  const tailEnd = findDescendants(lnNode, "tailEnd")[0];
  const headEndType = headEnd ? readStringAttribute(headEnd, "type") : undefined;
  const tailEndType = tailEnd ? readStringAttribute(tailEnd, "type") : undefined;
  const headEndWidth = headEnd ? readStringAttribute(headEnd, "w") : undefined;
  const headEndLength = headEnd ? readStringAttribute(headEnd, "len") : undefined;
  const tailEndWidth = tailEnd ? readStringAttribute(tailEnd, "w") : undefined;
  const tailEndLength = tailEnd ? readStringAttribute(tailEnd, "len") : undefined;
  return { widthEmu: lineWidth, color: lineColor, dashType: dashVal, noFill: noFillLn,
    headEndType: headEndType || undefined,
    headEndWidth: headEndWidth || undefined,
    headEndLength: headEndLength || undefined,
    tailEndType: tailEndType || undefined,
    tailEndWidth: tailEndWidth || undefined,
    tailEndLength: tailEndLength || undefined };
}

/** Parse a:effectLst > a:outerShdw from spPr. */
function readShapeShadowFromSpPr(spPrNode: XmlNode, colorScheme?: Record<string, string>): ShapeShadowIR | undefined {
  const effectLst = findDescendants(spPrNode, "effectLst")[0];
  if (!effectLst) return undefined;
  const outerShdw = findDescendants(effectLst, "outerShdw")[0];
  if (!outerShdw) return undefined;
  const blurRad = readIntegerAttribute(outerShdw, "blurRad");
  const dist = readIntegerAttribute(outerShdw, "dist");
  const dir = readIntegerAttribute(outerShdw, "dir");
  // Read shadow color from child fill (srgbClr, schemeClr, etc.)
  const color = readDrawingColor(outerShdw, colorScheme);
  // Read alpha from child color element (a:alpha within srgbClr/schemeClr)
  let alpha: number | undefined;
  const alphaNode = findDescendants(outerShdw, "alpha")[0];
  if (alphaNode) {
    const val = readIntegerAttribute(alphaNode, "val");
    if (val !== undefined) alpha = val / 100000; // 100000 = fully opaque
  }
  if (!color && blurRad === undefined && dist === undefined) return undefined;
  return {
    blurRadEmu: blurRad,
    distEmu: dist,
    dir,
    color: color ?? "#000000",
    alpha,
  };
}

function splitHexColorAlpha(color: string | undefined): { color?: string; alpha?: number } {
  if (!color) return {};
  if (/^#[0-9a-fA-F]{8}$/.test(color)) {
    return {
      color: color.slice(0, 7),
      alpha: parseInt(color.slice(7), 16) / 255,
    };
  }
  return { color };
}

function readShapeGlowFromSpPr(spPrNode: XmlNode, colorScheme?: Record<string, string>): import("../ir/document").ShapeGlowIR | undefined {
  const effectLst = findDescendants(spPrNode, "effectLst")[0];
  if (!effectLst) return undefined;
  const glow = findDescendants(effectLst, "glow")[0];
  if (!glow) return undefined;
  const radiusEmu = readIntegerAttribute(glow, "rad");
  const parsed = splitHexColorAlpha(readDrawingColor(glow, colorScheme));
  if (radiusEmu === undefined && !parsed.color) return undefined;
  return {
    radiusEmu,
    color: parsed.color ?? "#000000",
    alpha: parsed.alpha ?? 0.4,
  };
}

function readShapeSoftEdgeFromSpPr(spPrNode: XmlNode): import("../ir/document").ShapeSoftEdgeIR | undefined {
  const effectLst = findDescendants(spPrNode, "effectLst")[0];
  if (!effectLst) return undefined;
  const softEdge = findDescendants(effectLst, "softEdge")[0];
  if (!softEdge) return undefined;
  const radiusEmu = readIntegerAttribute(softEdge, "rad");
  if (radiusEmu === undefined) return undefined;
  return { radiusEmu };
}

function readShapeReflectionFromSpPr(spPrNode: XmlNode): import("../ir/document").ShapeReflectionIR | undefined {
  const effectLst = findDescendants(spPrNode, "effectLst")[0];
  if (!effectLst) return undefined;
  const reflection = findDescendants(effectLst, "reflection")[0];
  if (!reflection) return undefined;

  const blurRadEmu = readIntegerAttribute(reflection, "blurRad");
  const distEmu = readIntegerAttribute(reflection, "dist");
  const startAlpha = readIntegerAttribute(reflection, "stA");
  const endAlpha = readIntegerAttribute(reflection, "endA");
  const endPos = readIntegerAttribute(reflection, "endPos");
  const dir = readIntegerAttribute(reflection, "dir");
  const scaleY = readIntegerAttribute(reflection, "sy");

  if (
    blurRadEmu === undefined
    && distEmu === undefined
    && startAlpha === undefined
    && endAlpha === undefined
    && endPos === undefined
  ) {
    return undefined;
  }

  return {
    blurRadEmu,
    distEmu,
    startAlpha: startAlpha !== undefined ? startAlpha / 100000 : undefined,
    endAlpha: endAlpha !== undefined ? endAlpha / 100000 : undefined,
    endPos: endPos !== undefined ? endPos / 100000 : undefined,
    dir,
    scaleY: scaleY !== undefined ? scaleY / 100000 : undefined,
  };
}

function applyDrawingEffectsFromSpPr(
  spPrNode: XmlNode,
  target: DrawingIR,
  colorScheme?: Record<string, string>,
): void {
  target.shapeShadow = readShapeShadowFromSpPr(spPrNode, colorScheme);
  target.shapeGlow = readShapeGlowFromSpPr(spPrNode, colorScheme);
  target.shapeSoftEdge = readShapeSoftEdgeFromSpPr(spPrNode);
  target.shapeReflection = readShapeReflectionFromSpPr(spPrNode);
}

/** Parse a wsp (WordprocessingShape) into DrawingIR shape properties. */
function readWspShapeProperties(
  wspNode: XmlNode,
  target: DrawingIR,
  context: PartReaderContext,
  options: { useTransformOffsetAsGroupPosition?: boolean } = {},
): void {
  const txbxNode = findDescendants(wspNode, "txbx")[0];
  const txbxContent = txbxNode ? findDescendants(txbxNode, "txbxContent")[0] : undefined;
  if (txbxContent) {
    target.textboxBlocks = readBlockList(txbxContent, context);
  }
  const bodyPrNode = findDescendants(wspNode, "bodyPr")[0];
  if (bodyPrNode) {
    const tbProps: TextboxBodyPropertiesIR = {};
    const lIns = readIntegerAttribute(bodyPrNode, "lIns");
    const tIns = readIntegerAttribute(bodyPrNode, "tIns");
    const rIns = readIntegerAttribute(bodyPrNode, "rIns");
    const bIns = readIntegerAttribute(bodyPrNode, "bIns");
    if (lIns !== undefined) tbProps.paddingLeftEmu = lIns;
    if (tIns !== undefined) tbProps.paddingTopEmu = tIns;
    if (rIns !== undefined) tbProps.paddingRightEmu = rIns;
    if (bIns !== undefined) tbProps.paddingBottomEmu = bIns;
    tbProps.verticalAlign = readStringAttribute(bodyPrNode, "anchor");
    tbProps.wrap = readStringAttribute(bodyPrNode, "wrap");
    const autoFitNode = childElements(bodyPrNode).find((child) =>
      child.localName === "spAutoFit" ||
      child.localName === "noAutofit" ||
      child.localName === "normAutofit");
    if (autoFitNode && (
      autoFitNode.localName === "spAutoFit" ||
      autoFitNode.localName === "noAutofit" ||
      autoFitNode.localName === "normAutofit"
    )) {
      tbProps.autoFit = autoFitNode.localName;
    }
    target.textboxBodyProperties = tbProps;
  }
  const blipFillNode = findDescendants(wspNode, "blipFill")[0];
  const cropRect = readSrcRect(findChild(blipFillNode, "srcRect") ?? findDescendants(blipFillNode, "srcRect")[0]);
  if (cropRect) {
    target.cropRect = cropRect;
  }
  const spPrNode = findDescendants(wspNode, "spPr")[0];
  if (spPrNode) {
    const prstGeomNode = findDescendants(spPrNode, "prstGeom")[0];
    if (prstGeomNode) {
      const prst = readStringAttribute(prstGeomNode, "prst");
      if (prst) target.presetGeometry = prst;
    }
    const custGeomNode = findDescendants(spPrNode, "custGeom")[0];
    const pathNode = custGeomNode ? findDescendants(custGeomNode, "path")[0] : undefined;
    if (pathNode) {
      const coordWidth = readIntegerAttribute(pathNode, "w");
      const coordHeight = readIntegerAttribute(pathNode, "h");
      if (coordWidth !== undefined) target.geometryCoordWidth = coordWidth;
      if (coordHeight !== undefined) target.geometryCoordHeight = coordHeight;
    }
    const xfrmNode = findDescendants(spPrNode, "xfrm")[0];
    if (xfrmNode) {
      const rot = readIntegerAttribute(xfrmNode, "rot");
      if (rot !== undefined && rot !== 0) target.rotationDeg = rot / 60000;
      const flipH = readStringAttribute(xfrmNode, "flipH");
      const flipV = readStringAttribute(xfrmNode, "flipV");
      if (flipH === "1" || flipH === "true") target.flipH = true;
      if (flipV === "1" || flipV === "true") target.flipV = true;
      // Child offset/extent for positioning within group
      const offNode = findChild(xfrmNode, "off");
      const extNode = findChild(xfrmNode, "ext");
      if (offNode || extNode) {
        target.extentCx = readIntegerAttribute(extNode, "cx");
        target.extentCy = readIntegerAttribute(extNode, "cy");
        // The shape transform offset is only a positioning primitive for
        // shapes inside a group. Top-level anchors must keep wp:positionH/V.
        const offX = readIntegerAttribute(offNode, "x");
        const offY = readIntegerAttribute(offNode, "y");
        if (options.useTransformOffsetAsGroupPosition && (offX !== undefined || offY !== undefined)) {
          target.positionH = { relativeFrom: "group", offset: offX ?? 0 };
          target.positionV = { relativeFrom: "group", offset: offY ?? 0 };
        }
      }
    }
    target.shapeFill = readShapeFillFromSpPr(spPrNode, context.colorScheme);
    target.shapeOutline = readShapeOutlineFromSpPr(spPrNode, context.colorScheme);
    applyDrawingEffectsFromSpPr(spPrNode, target, context.colorScheme);
  }
  // Parse shape style fontRef color (a:style > a:fontRef > color child)
  // WPS: shapeData.private.style.fontColor → used as outFontColor for auto-color in textboxes
  const styleNode = findChild(wspNode, "style");
  if (styleNode) {
    const fontRefNode = findChild(styleNode, "fontRef");
    if (fontRefNode) {
      const fontRefColor = readDrawingColor(fontRefNode, context.colorScheme);
      if (fontRefColor) target.fontRefColor = fontRefColor;
      const fontRefKind = readStringAttribute(fontRefNode, "idx");
      if (fontRefKind === "major" || fontRefKind === "minor") {
        target.fontRefKind = fontRefKind;
      }
    }
  }
}

/** Parse a wpg:wgp (group shape) into DrawingIR with groupChildren. */
function readGroupShape(wgpNode: XmlNode, target: DrawingIR, context: PartReaderContext): void {
  // Parse group shape properties (wpg:grpSpPr > a:xfrm)
  const grpSpPrNode = findChild(wgpNode, "grpSpPr");
  if (grpSpPrNode) {
    const xfrmNode = findDescendants(grpSpPrNode, "xfrm")[0];
    if (xfrmNode) {
      const rot = readIntegerAttribute(xfrmNode, "rot");
      if (rot !== undefined && rot !== 0) target.rotationDeg = rot / 60000;
      const flipH = readStringAttribute(xfrmNode, "flipH");
      const flipV = readStringAttribute(xfrmNode, "flipV");
      if (flipH === "1" || flipH === "true") target.flipH = true;
      if (flipV === "1" || flipV === "true") target.flipV = true;
      // Child coordinate space: a:chOff and a:chExt
      const chOffNode = findChild(xfrmNode, "chOff");
      const chExtNode = findChild(xfrmNode, "chExt");
      if (chOffNode && chExtNode) {
        target.groupChildOffset = {
          x: readIntegerAttribute(chOffNode, "x") ?? 0,
          y: readIntegerAttribute(chOffNode, "y") ?? 0,
          cx: readIntegerAttribute(chExtNode, "cx") ?? 0,
          cy: readIntegerAttribute(chExtNode, "cy") ?? 0,
        };
      }
    }
  }
  // Parse child shapes (wps:wsp, pic:pic, wpg:wgp)
  const children: DrawingIR[] = [];
  for (const childNode of childElements(wgpNode)) {
    const name = childNode.localName;
    if (name === "wsp") {
      const childDraw: DrawingIR = { type: "anchor" };
      readWspShapeProperties(childNode, childDraw, context, {
        useTransformOffsetAsGroupPosition: true,
      });
      // Get blip for image within the wsp
      const blip = findDescendants(childNode, "blip")[0];
      if (blip) childDraw.relationshipId = readStringAttribute(blip, "embed");
      children.push(childDraw);
    } else if (name === "pic") {
      const childDraw: DrawingIR = { type: "anchor" };
      const blip = findDescendants(childNode, "blip")[0];
      if (blip) childDraw.relationshipId = readStringAttribute(blip, "embed");
      childDraw.cropRect = readSrcRect(
        findDescendants(childNode, "srcRect")[0],
      );
      // pic:spPr for position/size
      const spPrNode = findDescendants(childNode, "spPr")[0];
      if (spPrNode) {
        const xfrmNode = findDescendants(spPrNode, "xfrm")[0];
        if (xfrmNode) {
          const offNode = findChild(xfrmNode, "off");
          const extNode = findChild(xfrmNode, "ext");
          if (offNode) {
            childDraw.positionH = { relativeFrom: "group", offset: readIntegerAttribute(offNode, "x") ?? 0 };
            childDraw.positionV = { relativeFrom: "group", offset: readIntegerAttribute(offNode, "y") ?? 0 };
          }
          if (extNode) {
            childDraw.extentCx = readIntegerAttribute(extNode, "cx");
            childDraw.extentCy = readIntegerAttribute(extNode, "cy");
          }
          const rot = readIntegerAttribute(xfrmNode, "rot");
          if (rot !== undefined && rot !== 0) childDraw.rotationDeg = rot / 60000;
          const flipH = readStringAttribute(xfrmNode, "flipH");
          const flipV = readStringAttribute(xfrmNode, "flipV");
          if (flipH === "1" || flipH === "true") childDraw.flipH = true;
          if (flipV === "1" || flipV === "true") childDraw.flipV = true;
        }
        const prstGeomNode = findDescendants(spPrNode, "prstGeom")[0];
        if (prstGeomNode) {
          const prst = readStringAttribute(prstGeomNode, "prst");
          if (prst) childDraw.presetGeometry = prst;
        }
        applyDrawingEffectsFromSpPr(spPrNode, childDraw, context.colorScheme);
      }
      children.push(childDraw);
    } else if (name === "wgp") {
      // Nested group shape — recurse
      const childDraw: DrawingIR = { type: "anchor" };
      const nestedExtent = findDescendants(childNode, "ext")[0];
      if (nestedExtent) {
        childDraw.extentCx = readIntegerAttribute(nestedExtent, "cx");
        childDraw.extentCy = readIntegerAttribute(nestedExtent, "cy");
      }
      readGroupShape(childNode, childDraw, context);
      children.push(childDraw);
    }
  }
  if (children.length > 0) target.groupChildren = children;
}

function readRun(node: XmlNode, context: PartReaderContext): RunIR {
  let properties = readRunProperties(findChild(node, "rPr"), context.colorScheme, context.themeFonts);
  const textParts: string[] = [];
  const unsupportedNodes: UnsupportedNodeIR[] = [];
  const commentStartIds: string[] = [];
  const commentEndIds: string[] = [];
  const footnoteIds: string[] = [];
  const endnoteIds: string[] = [];
  let breakType: string | undefined;
  let fieldInstruction: string | undefined;
  let fieldCharType: string | undefined;
  let formFieldData: RunIR["formFieldData"];
  let tab = false;
  let pTabAlignment: number | undefined;
  let pTabLeader: number | undefined;
  let pTabRelativeTo: number | undefined;
  let drawing: RunIR["drawing"];
  let ruby: RunIR["ruby"];

  function processRunChild(child: XmlNode): void {
    switch (child.localName) {
      case "rPr":
        break;
      case "t":
      case "delText":
      case "instrText":
        textParts.push(normalizeTextContent(child.text));
        if (child.localName === "instrText") {
          fieldInstruction = normalizeTextContent(child.text);
        }
        break;
      case "tab":
        tab = true;
        textParts.push("\t");
        break;
      case "ptab": {
        // Absolute position tab: <w:ptab w:alignment="center" w:relativeTo="margin" w:leader="none"/>
        tab = true;
        textParts.push("\t");
        const ptabAlign = readStringAttribute(child, "alignment");
        const ptabRelative = readStringAttribute(child, "relativeTo");
        const ptabLeader = readStringAttribute(child, "leader");
        pTabAlignment = ptabAlign === "center" ? 2 : ptabAlign === "right" ? 3 : 1;
        pTabRelativeTo = ptabRelative === "indent" ? 1 : 0;
        const leaderMap: Record<string, number> = { none: 0, dot: 1, hyphen: 2, underscore: 3, middleDot: 4 };
        pTabLeader = leaderMap[ptabLeader ?? "none"] ?? 0;
        break;
      }
      case "br":
      case "cr":
        breakType = readStringAttribute(child, "type") ?? child.localName;
        textParts.push("\n");
        break;
      case "noBreakHyphen":
        textParts.push("\u2011"); // non-breaking hyphen
        break;
      case "softHyphen":
        textParts.push("\u00AD"); // soft hyphen (invisible unless line-break needed)
        break;
      case "fldChar":
        fieldCharType = readStringAttribute(child, "fldCharType");
        if (fieldCharType === "begin") {
          formFieldData = readRunFormFieldData(child);
        }
        break;
      case "drawing": {
        const inlineEl = findDescendants(child, "inline")[0];
        const anchorEl = findDescendants(child, "anchor")[0];
        const container = inlineEl ?? anchorEl;
        const docProperties = findDescendants(child, "docPr")[0];
        const extent = container ? findDescendants(container, "extent")[0] : undefined;
        const wrapNode = anchorEl
          ? childElements(anchorEl).find((el) =>
              el.localName.startsWith("wrap") && el.localName !== "wrapNone"
                ? true
                : el.localName === "wrapNone")
          : undefined;
        const posH = anchorEl ? findDescendants(anchorEl, "positionH")[0] : undefined;
        const posV = anchorEl ? findDescendants(anchorEl, "positionV")[0] : undefined;
        const effectExtent = anchorEl ? findDescendants(anchorEl, "effectExtent")[0] : undefined;
        const drawingIR: DrawingIR = {
          type: anchorEl ? "anchor" : "inline",
          description: readStringAttribute(docProperties, "descr"),
          name: readStringAttribute(docProperties, "name"),
          extentCx: readIntegerAttribute(extent, "cx"),
          extentCy: readIntegerAttribute(extent, "cy"),
          wrapType: normalizeDrawingWrapType(wrapNode?.localName),
          wrapSide: readStringAttribute(wrapNode, "wrapText"),
          positionH: posH
            ? {
                relativeFrom: readStringAttribute(posH, "relativeFrom"),
                offset: parseOffsetText(findDescendants(posH, "posOffset")[0]),
                align: readDrawingPositionAlign(findDescendants(posH, "align")[0]),
              }
            : undefined,
          positionV: posV
            ? {
                relativeFrom: readStringAttribute(posV, "relativeFrom"),
                offset: parseOffsetText(findDescendants(posV, "posOffset")[0]),
                align: readDrawingPositionAlign(findDescendants(posV, "align")[0]),
              }
            : undefined,
          effectExtent: readDrawingEffectExtent(effectExtent),
          wrapPolygonPoints: readWrapPolygonPoints(wrapNode),
        };
        // Parse shape content: single shape (wps:wsp) or group shape (wpg:wgp)
        const searchRoot = container ?? child;
        const wspNode = findDescendants(searchRoot, "wsp")[0];
        const wgpNode = findDescendants(searchRoot, "wgp")[0];
        if (wgpNode) {
          readGroupShape(wgpNode, drawingIR, context);
        } else if (wspNode) {
          readWspShapeProperties(wspNode, drawingIR, context);
          const blip = findDescendants(wspNode, "blip")[0];
          if (blip) {
            drawingIR.relationshipId = readStringAttribute(blip, "embed");
          }
        } else {
          const picNode = findDescendants(searchRoot, "pic")[0];
          if (picNode) {
            const blip = findDescendants(picNode, "blip")[0];
            if (blip) {
              drawingIR.relationshipId = readStringAttribute(blip, "embed");
            }
            const cropRect = readSrcRect(findDescendants(picNode, "srcRect")[0]);
            if (cropRect) {
              drawingIR.cropRect = cropRect;
            }
            const spPrNode = findDescendants(picNode, "spPr")[0];
            if (spPrNode) {
              const prstGeomNode = findDescendants(spPrNode, "prstGeom")[0];
              if (prstGeomNode) {
                const prst = readStringAttribute(prstGeomNode, "prst");
                if (prst) drawingIR.presetGeometry = prst;
              }
              applyDrawingEffectsFromSpPr(spPrNode, drawingIR, context.colorScheme);
            }
          }
        }
        // behindDoc attribute on anchor
        if (anchorEl) {
          const behindDoc = readStringAttribute(anchorEl, "behindDoc");
          if (behindDoc === "1" || behindDoc === "true") {
            drawingIR.behindDoc = true;
          }
          const allowOverlap = readStringAttribute(anchorEl, "allowOverlap");
          if (allowOverlap === "0" || allowOverlap === "false") {
            drawingIR.allowOverlap = false;
          } else if (allowOverlap === "1" || allowOverlap === "true") {
            drawingIR.allowOverlap = true;
          }
          const layoutInCell = readStringAttribute(anchorEl, "layoutInCell");
          if (layoutInCell === "0" || layoutInCell === "false") {
            drawingIR.layoutInCell = false;
          } else if (layoutInCell === "1" || layoutInCell === "true") {
            drawingIR.layoutInCell = true;
          }
          const relativeHeight = readIntegerAttribute(anchorEl, "relativeHeight");
          if (relativeHeight !== undefined) {
            drawingIR.relativeHeight = relativeHeight;
          }
          // Wrap distances (EMU) from anchor element
          const distL = readIntegerAttribute(anchorEl, "distL");
          const distR = readIntegerAttribute(anchorEl, "distR");
          const distT = readIntegerAttribute(anchorEl, "distT");
          const distB = readIntegerAttribute(anchorEl, "distB");
          if (distL !== undefined) drawingIR.wrapDistanceLeft = distL;
          if (distR !== undefined) drawingIR.wrapDistanceRight = distR;
          if (distT !== undefined) drawingIR.wrapDistanceTop = distT;
          if (distB !== undefined) drawingIR.wrapDistanceBottom = distB;
        }
        drawing = drawingIR;
        break;
      }
      case "footnoteReference":
        if (readStringAttribute(child, "id")) {
          footnoteIds.push(readStringAttribute(child, "id")!);
        }
        break;
      case "endnoteReference":
        if (readStringAttribute(child, "id")) {
          endnoteIds.push(readStringAttribute(child, "id")!);
        }
        break;
      case "commentReference":
      case "commentRangeStart":
        if (readStringAttribute(child, "id")) {
          commentStartIds.push(readStringAttribute(child, "id")!);
        }
        break;
      case "commentRangeEnd":
        if (readStringAttribute(child, "id")) {
          commentEndIds.push(readStringAttribute(child, "id")!);
        }
        break;
      case "ruby": {
        // w:ruby contains rubyPr, rt (ruby text), rubyBase (base text)
        const rubyPr = findChild(child, "rubyPr");
        const rtNode = findChild(child, "rt");
        const rubyBaseNode = findChild(child, "rubyBase");
        const rubyTextParts: string[] = [];
        const baseTextParts: string[] = [];
        let rubyRunProps: RunPropertiesIR | undefined;
        let baseRunProps: RunPropertiesIR | undefined;
        if (rtNode) {
          for (const rn of findChildren(rtNode, "r")) {
            const rRun = readRun(rn, context);
            rubyTextParts.push(rRun.text);
            if (!rubyRunProps && rRun.properties) rubyRunProps = rRun.properties;
          }
        }
        if (rubyBaseNode) {
          for (const bn of findChildren(rubyBaseNode, "r")) {
            const bRun = readRun(bn, context);
            baseTextParts.push(bRun.text);
            if (!baseRunProps && bRun.properties) baseRunProps = bRun.properties;
          }
        }
        const hpsVal = readIntegerAttribute(findChild(rubyPr, "hps"), "val");
        const hpsRaiseVal = readIntegerAttribute(findChild(rubyPr, "hpsRaise"), "val");
        const hpsBaseVal = readIntegerAttribute(findChild(rubyPr, "hpsBaseText"), "val");
        const rubyAlignNode = findChild(rubyPr, "rubyAlign");
        const rubyFontsNode = findChild(rubyPr, "rFonts");
        ruby = {
          rubyText: rubyTextParts.join(""),
          baseText: baseTextParts.join(""),
          rubyFontFamily: readStringAttribute(rubyFontsNode, "ascii") ?? readStringAttribute(rubyFontsNode, "eastAsia"),
          rubyFontSizeHps: hpsVal ?? undefined,
          hpsRaise: hpsRaiseVal ?? undefined,
          hpsBaseText: hpsBaseVal ?? undefined,
          alignment: readStringAttribute(rubyAlignNode, "val"),
          rubyProperties: rubyRunProps,
          baseProperties: baseRunProps,
        };
        // Emit base text into the run's text stream
        textParts.push(ruby.baseText);
        break;
      }
      case "pict":
      case "object": {
        // VML legacy drawing — extract shapes, textboxes, and images
        const vShape = findDescendants(child, "shape")[0] ?? findDescendants(child, "rect")[0]
          ?? findDescendants(child, "oval")[0] ?? findDescendants(child, "roundrect")[0]
          ?? findDescendants(child, "line")[0];
        const imageData = findDescendants(child, "imagedata")[0];
        const vStyle = vShape ? readStringAttribute(vShape, "style") : undefined;
        // Parse VML style attributes
        let widthEmu: number | undefined;
        let heightEmu: number | undefined;
        let isAbsolute = false;
        let leftPt = 0, topPt = 0;
        if (vStyle) {
          const wm = vStyle.match(/width:\s*([\d.]+)pt/);
          const hm = vStyle.match(/height:\s*([\d.]+)pt/);
          if (wm) widthEmu = Math.round(parseFloat(wm[1]!) * 12700);
          if (hm) heightEmu = Math.round(parseFloat(hm[1]!) * 12700);
          isAbsolute = /position\s*:\s*absolute/.test(vStyle);
          const lm = vStyle.match(/(?:margin-left|left)\s*:\s*([\d.-]+)pt/);
          const tm = vStyle.match(/(?:margin-top|top)\s*:\s*([\d.-]+)pt/);
          if (lm) leftPt = parseFloat(lm[1]!);
          if (tm) topPt = parseFloat(tm[1]!);
        }
        if (imageData) {
          // VML image
          const rId = readStringAttribute(imageData, "id");
          const gain = parseVmlFixedPointFraction(readStringAttribute(imageData, "gain"));
          const blacklevel = parseVmlFixedPointFraction(readStringAttribute(imageData, "blacklevel"));
          drawing = {
            type: isAbsolute ? "anchor" : "inline",
            relationshipId: rId ?? undefined,
            extentCx: widthEmu,
            extentCy: heightEmu,
            ...(gain !== undefined || blacklevel !== undefined ? {
              imageAdjust: {
                gain,
                blacklevel,
              },
            } : {}),
            ...(isAbsolute ? {
              positionH: { relativeFrom: "column", offset: Math.round(leftPt * 12700) },
              positionV: { relativeFrom: "paragraph", offset: Math.round(topPt * 12700) },
            } : {}),
          };
        } else if (vShape) {
          // VML shape (textbox, rectangle, oval, etc.)
          const vTextbox = findDescendants(child, "textbox")[0];
          const txbxContent = vTextbox ? findDescendants(vTextbox, "txbxContent")[0] : undefined;
          let textboxBlocks: BlockIR[] | undefined;
          if (txbxContent) {
            textboxBlocks = readBlockList(txbxContent, context);
          }
          // VML fill color
          const fillColor = readStringAttribute(vShape, "fillcolor");
          const filled = readStringAttribute(vShape, "filled");
          const strokeColor = readStringAttribute(vShape, "strokecolor");
          const stroked = readStringAttribute(vShape, "stroked");
          const strokeWeight = readStringAttribute(vShape, "strokeweight");
          const presetGeometry = resolveVmlPresetGeometry(vShape);

          drawing = {
            type: isAbsolute ? "anchor" : "inline",
            extentCx: widthEmu,
            extentCy: heightEmu,
            textboxBlocks,
            presetGeometry,
            ...(isAbsolute ? {
              positionH: { relativeFrom: "column", offset: Math.round(leftPt * 12700) },
              positionV: { relativeFrom: "paragraph", offset: Math.round(topPt * 12700) },
            } : {}),
            ...(filled !== "f" && fillColor ? {
              shapeFill: { type: "solid", color: fillColor.startsWith("#") ? fillColor : `#${fillColor}` },
            } : filled === "f" ? {
              shapeFill: { type: "none" },
            } : {}),
            ...(stroked !== "f" && strokeColor ? {
              shapeOutline: {
                color: strokeColor.startsWith("#") ? strokeColor : `#${strokeColor}`,
                widthEmu: strokeWeight ? Math.round(parseFloat(strokeWeight) * 12700) : undefined,
              },
            } : {}),
          };
        }
        break;
      }
      case "sym": {
        // w:sym — symbol character insertion
        // w:sym w:font="Symbol" w:char="F0B7" → emit the Unicode char with the specified font
        const symFont = readStringAttribute(child, "font");
        const symChar = readStringAttribute(child, "char");
        if ((symFont || symChar) && !properties) {
          properties = {};
        }
        if (symChar) {
          const code = parseInt(symChar, 16);
          if (!isNaN(code)) textParts.push(String.fromCodePoint(code));
          properties!.symbolChar = symChar.toUpperCase();
        }
        // Override font in properties for this run
        if (symFont && properties) {
          properties.symbolFontName = symFont;
          properties.fontAscii = symFont;
          properties.fontHAnsi = symFont;
          properties.fontEastAsia = symFont;
        }
        break;
      }
      case "AlternateContent":
        for (const ac of resolveAlternateContent(child)) processRunChild(ac);
        break;
      default:
        if (shouldPreserveUnsupportedNodes(context)) {
          unsupportedNodes.push(buildUnsupportedNode(child, context, "unsupported-run-child"));
        }
        break;
    }
  }

  for (const child of childElements(node)) {
    processRunChild(child);
  }

  return {
    kind: "run",
    text: textParts.join(""),
    properties,
    breakType,
    tab,
    pTabAlignment,
    pTabLeader,
    pTabRelativeTo,
    fieldInstruction,
    fieldCharType,
    formFieldData,
    drawing,
    ruby,
    commentStartIds: commentStartIds.length > 0 ? commentStartIds : undefined,
    commentEndIds: commentEndIds.length > 0 ? commentEndIds : undefined,
    footnoteIds: footnoteIds.length > 0 ? footnoteIds : undefined,
    endnoteIds: endnoteIds.length > 0 ? endnoteIds : undefined,
    unsupportedNodes: unsupportedNodes.length > 0 ? unsupportedNodes : undefined,
  };
}

export function readParagraph(node: XmlNode, context: PartReaderContext): ParagraphIR {
  const runs: RunIR[] = [];
  const unsupportedNodes: UnsupportedNodeIR[] = [];
  const bookmarks: BookmarkIR[] = [];
  const bookmarkIds = new Set<string>();
  const bookmarkEndIds: string[] = [];
  const commentIds = new Set<string>();
  const footnoteIds = new Set<string>();
  const endnoteIds = new Set<string>();

  for (const child of childElements(node)) {
    switch (child.localName) {
      case "pPr":
        break;
      case "r": {
        const run = readRun(child, context);
        runs.push(run);
        run.commentStartIds?.forEach((commentId) => commentIds.add(commentId));
        run.commentEndIds?.forEach((commentId) => commentIds.add(commentId));
        run.footnoteIds?.forEach((noteId) => footnoteIds.add(noteId));
        run.endnoteIds?.forEach((noteId) => endnoteIds.add(noteId));
        break;
      }
      case "hyperlink": {
        const hlinkRId = readStringAttribute(child, "id");
        const hlinkAnchor = readStringAttribute(child, "anchor");
        const hlinkTooltip = readStringAttribute(child, "tooltip");
        const hlink: HyperlinkIR | undefined =
          hlinkRId || hlinkAnchor ? { relationshipId: hlinkRId, anchor: hlinkAnchor, tooltip: hlinkTooltip } : undefined;
        for (const nestedRunNode of findChildren(child, "r")) {
          const run = readRun(nestedRunNode, context);
          if (hlink) {
            run.hyperlink = hlink;
          }
          runs.push(run);
          run.commentStartIds?.forEach((commentId) => commentIds.add(commentId));
          run.commentEndIds?.forEach((commentId) => commentIds.add(commentId));
          run.footnoteIds?.forEach((noteId) => footnoteIds.add(noteId));
          run.endnoteIds?.forEach((noteId) => endnoteIds.add(noteId));
        }
        break;
      }
      case "smartTag":
        for (const nestedRunNode of findChildren(child, "r")) {
          const run = readRun(nestedRunNode, context);
          runs.push(run);
          run.commentStartIds?.forEach((commentId) => commentIds.add(commentId));
          run.commentEndIds?.forEach((commentId) => commentIds.add(commentId));
          run.footnoteIds?.forEach((noteId) => footnoteIds.add(noteId));
          run.endnoteIds?.forEach((noteId) => endnoteIds.add(noteId));
        }
        break;
      case "ins":
      case "del": {
        const revision: RevisionInfoIR = {
          type: child.localName === "ins" ? "insert" : "delete",
          id: readStringAttribute(child, "id"),
          author: readStringAttribute(child, "author"),
          date: readStringAttribute(child, "date"),
        };
        for (const nestedRunNode of findChildren(child, "r")) {
          const run = readRun(nestedRunNode, context);
          run.revision = revision;
          runs.push(run);
          run.commentStartIds?.forEach((commentId) => commentIds.add(commentId));
          run.commentEndIds?.forEach((commentId) => commentIds.add(commentId));
          run.footnoteIds?.forEach((noteId) => footnoteIds.add(noteId));
          run.endnoteIds?.forEach((noteId) => endnoteIds.add(noteId));
        }
        break;
      }
      case "fldSimple": {
        const instruction = readStringAttribute(child, "instr");
        for (const nestedRunNode of findChildren(child, "r")) {
          const run = readRun(nestedRunNode, context);
          if (instruction) {
            run.fieldInstruction = instruction;
          }
          runs.push(run);
        }
        break;
      }
      case "commentRangeStart":
      case "commentRangeEnd": {
        const commentId = readStringAttribute(child, "id");
        if (commentId) {
          commentIds.add(commentId);
        }
        break;
      }
      case "bookmarkStart": {
        const id = readStringAttribute(child, "id");
        const name = readStringAttribute(child, "name");
        if (id && name && !bookmarkIds.has(id)) {
          bookmarkIds.add(id);
          bookmarks.push({
            id,
            name,
            columnFirst: readIntegerAttribute(child, "colFirst"),
            columnLast: readIntegerAttribute(child, "colLast"),
          });
        }
        break;
      }
      case "bookmarkEnd": {
        const endId = readStringAttribute(child, "id");
        if (endId) {
          bookmarkEndIds.push(endId);
        }
        break;
      }
      case "proofErr":
        break;
      case "oMathPara":
      case "oMath": {
        const math = readMath(child);
        // Create a synthetic run with math content
        runs.push({
          kind: "run",
          text: buildMathFallbackText(child),
          math,
        });
        break;
      }
      case "AlternateContent":
        // Unwrap mc:AlternateContent — re-process Choice/Fallback children as paragraph children
        for (const ac of resolveAlternateContent(child)) {
          // Re-read as a run if it's a "r" element, otherwise handle as paragraph child
          if (ac.localName === "r") {
            const run = readRun(ac, context);
            runs.push(run);
            run.commentStartIds?.forEach((commentId) => commentIds.add(commentId));
            run.commentEndIds?.forEach((commentId) => commentIds.add(commentId));
            run.footnoteIds?.forEach((noteId) => footnoteIds.add(noteId));
            run.endnoteIds?.forEach((noteId) => endnoteIds.add(noteId));
          }
          // Other child types (bookmarkStart, etc.) could be handled here if needed
        }
        break;
      default:
        if (shouldPreserveUnsupportedNodes(context)) {
          unsupportedNodes.push(buildUnsupportedNode(child, context, "unsupported-paragraph-child"));
        }
        break;
    }
  }

  const paragraph: ParagraphIR = {
    kind: "paragraph",
    text: runs.map((run) => run.text).join(""),
    runs,
    properties: readParagraphProperties(findChild(node, "pPr"), context.colorScheme, context.themeFonts),
    bookmarks,
    bookmarkEndIds,
    commentIds: [...commentIds],
    footnoteIds: [...footnoteIds],
    endnoteIds: [...endnoteIds],
    unsupportedNodes: unsupportedNodes.length > 0 ? unsupportedNodes : undefined,
  };
  context.callback?.onParagraph(paragraph, context.sourcePart);
  return paragraph;
}

function readTableCellProperties(node: XmlNode | undefined, colorScheme?: Record<string, string>): TableCellPropertiesIR | undefined {
  if (!node) {
    return undefined;
  }
  const tcW = findChild(node, "tcW");
  const tcWType = readStringAttribute(tcW, "type");
  // Resolve cell shading with theme color
  const cellShd = findChild(node, "shd");
  let cellShading = readStringAttribute(cellShd, "fill");
  if (!cellShading && colorScheme && cellShd) {
    const themeFill = readStringAttribute(cellShd, "themeFill");
    if (themeFill) {
      cellShading = resolveThemeColor(colorScheme, themeFill,
        readStringAttribute(cellShd, "themeFillTint") ?? undefined,
        readStringAttribute(cellShd, "themeFillShade") ?? undefined);
    }
  }
  if (cellShading === "auto") cellShading = undefined;
  // Cell shading foreground color and texture type
  let cellShadingForeColor = readStringAttribute(cellShd, "color");
  if ((!cellShadingForeColor || cellShadingForeColor === "auto") && colorScheme && cellShd) {
    const themeColor = readStringAttribute(cellShd, "themeColor");
    if (themeColor) {
      cellShadingForeColor = resolveThemeColor(colorScheme, themeColor,
        readStringAttribute(cellShd, "themeTint") ?? undefined,
        readStringAttribute(cellShd, "themeShade") ?? undefined) ?? cellShadingForeColor;
    }
  }
  if (cellShadingForeColor === "auto") cellShadingForeColor = undefined;
  const cellShadingVal = readStringAttribute(cellShd, "val");
  const result: TableCellPropertiesIR = {
    width: tcWType === "pct" ? readIntegerAttribute(tcW, "w") : readTwipsMeasureAttribute(tcW, "w"),
    widthType: tcWType,
    gridSpan: readIntegerAttribute(findChild(node, "gridSpan"), "val"),
    verticalMerge: findChild(node, "vMerge")
      ? (readStringAttribute(findChild(node, "vMerge"), "val") ?? "continue")
      : undefined,
    verticalAlign: readStringAttribute(findChild(node, "vAlign"), "val"),
    shading: cellShading,
    shadingForeColor: cellShadingForeColor ?? undefined,
    shadingVal: cellShadingVal ?? undefined,
    textDirection: readStringAttribute(findChild(node, "textDirection"), "val"),
    noWrap: findChild(node, "noWrap") ? readOnOffAttribute(findChild(node, "noWrap")) : undefined,
  };

  // Cell borders (tcBorders) with theme color resolution
  const tcBorders = findChild(node, "tcBorders");
  if (tcBorders) {
    const readBorder = (name: string): BorderDefIR | undefined => {
      const b = findChild(tcBorders!, name);
      if (!b) return undefined;
      let bdrColor = readStringAttribute(b, "color");
      if (colorScheme && (!bdrColor || bdrColor === "auto")) {
        const tc = readStringAttribute(b, "themeColor");
        if (tc) {
          bdrColor = resolveThemeColor(colorScheme, tc,
            readStringAttribute(b, "themeTint") ?? undefined,
            readStringAttribute(b, "themeShade") ?? undefined) ?? bdrColor;
        }
      }
      return {
        type: readStringAttribute(b, "val"),
        color: bdrColor,
        size: readIntegerAttribute(b, "sz"),
        space: readIntegerAttribute(b, "space"),
      };
    };
    result.borderTop = readBorder("top");
    result.borderBottom = readBorder("bottom");
    result.borderLeft = readBorder("left") ?? readBorder("start");
    result.borderRight = readBorder("right") ?? readBorder("end");
    result.borderTl2Br = readBorder("tl2br");
    result.borderTr2Bl = readBorder("tr2bl");
    result.borderInsideH = readBorder("insideH");
    result.borderInsideV = readBorder("insideV");
  }

  // Cell margins: <w:tcMar> → <w:top w:w="..." w:type="dxa"/>
  const tcMar = findChild(node, "tcMar");
  if (tcMar) {
    result.marginTop = readTwipsMeasureAttribute(findChild(tcMar, "top"), "w");
    result.marginBottom = readTwipsMeasureAttribute(findChild(tcMar, "bottom"), "w");
    result.marginLeft = readTwipsMeasureAttribute(findChild(tcMar, "left") ?? findChild(tcMar, "start"), "w");
    result.marginRight = readTwipsMeasureAttribute(findChild(tcMar, "right") ?? findChild(tcMar, "end"), "w");
  }

  return result;
}

function readTableRowProperties(node: XmlNode | undefined): TableRowPropertiesIR | undefined {
  if (!node) {
    return undefined;
  }
  const trHeight = findChild(node, "trHeight");
  return {
    heightTwip: readTwipsMeasureAttribute(trHeight, "val"),
    heightRule: readStringAttribute(trHeight, "hRule"),
    isHeader: findChild(node, "tblHeader") ? readOnOffAttribute(findChild(node, "tblHeader")) : undefined,
    cantSplit: findChild(node, "cantSplit") ? readOnOffAttribute(findChild(node, "cantSplit")) : undefined,
    jc: readStringAttribute(findChild(node, "jc"), "val"),
  };
}

/**
 * Build tblLook hex string from individual OOXML attributes.
 * w:firstRow="1" w:lastRow="0" w:firstColumn="1" ... → hex string.
 */
function buildTblLookFromAttrs(node: XmlNode | undefined): string | undefined {
  if (!node) return undefined;
  const fr = readStringAttribute(node, "firstRow");
  if (fr === undefined && readStringAttribute(node, "lastRow") === undefined) return undefined;
  let val = 0;
  if (fr === "1" || fr === "true") val |= 0x0020;
  if (readStringAttribute(node, "lastRow") === "1") val |= 0x0040;
  if (readStringAttribute(node, "firstColumn") === "1") val |= 0x0080;
  if (readStringAttribute(node, "lastColumn") === "1") val |= 0x0100;
  if (readStringAttribute(node, "noHBand") === "1") val |= 0x0200;
  if (readStringAttribute(node, "noVBand") === "1") val |= 0x0400;
  return val.toString(16).padStart(4, "0");
}

function readTablePositioning(node: XmlNode | undefined): TablePositioningIR | undefined {
  if (!node) {
    return undefined;
  }

  const result: TablePositioningIR = {
    tblpXTwip: readTwipsMeasureAttribute(node, "tblpX"),
    tblpYTwip: readTwipsMeasureAttribute(node, "tblpY"),
    tblpXSpec: readStringAttribute(node, "tblpXSpec"),
    tblpYSpec: readStringAttribute(node, "tblpYSpec"),
    horzAnchor: readStringAttribute(node, "horzAnchor"),
    vertAnchor: readStringAttribute(node, "vertAnchor"),
    leftFromTextTwip: readTwipsMeasureAttribute(node, "leftFromText"),
    rightFromTextTwip: readTwipsMeasureAttribute(node, "rightFromText"),
    topFromTextTwip: readTwipsMeasureAttribute(node, "topFromText"),
    bottomFromTextTwip: readTwipsMeasureAttribute(node, "bottomFromText"),
  };

  return Object.values(result).some((value) => value !== undefined) ? result : undefined;
}

function readTableProperties(node: XmlNode | undefined, colorScheme?: Record<string, string>): TablePropertiesIR | undefined {
  if (!node) {
    return undefined;
  }
  const tblW = findChild(node, "tblW");
  const tblWType = readStringAttribute(tblW, "type");
  const result: TablePropertiesIR = {
    style: readStringAttribute(findChild(node, "tblStyle"), "val"),
    width: tblWType === "pct" ? readIntegerAttribute(tblW, "w") : readTwipsMeasureAttribute(tblW, "w"),
    widthType: tblWType,
    layout: readStringAttribute(findChild(node, "tblLayout"), "type"),
    look: readStringAttribute(findChild(node, "tblLook"), "val")
      ?? buildTblLookFromAttrs(findChild(node, "tblLook")),
    jc: readStringAttribute(findChild(node, "jc"), "val"),
    indentTwip: readTwipsMeasureAttribute(findChild(node, "tblInd"), "w"),
    cellSpacingTwip: readTwipsMeasureAttribute(findChild(node, "tblCellSpacing"), "w"),
    positioning: readTablePositioning(findChild(node, "tblpPr")),
  };

  // Table borders (tblBorders) with theme color resolution
  const tblBorders = findChild(node, "tblBorders");
  if (tblBorders) {
    const readBorder = (name: string): BorderDefIR | undefined => {
      const b = findChild(tblBorders!, name);
      if (!b) return undefined;
      let bdrColor = readStringAttribute(b, "color");
      if (colorScheme && (!bdrColor || bdrColor === "auto")) {
        const tc = readStringAttribute(b, "themeColor");
        if (tc) {
          bdrColor = resolveThemeColor(colorScheme, tc,
            readStringAttribute(b, "themeTint") ?? undefined,
            readStringAttribute(b, "themeShade") ?? undefined) ?? bdrColor;
        }
      }
      return {
        type: readStringAttribute(b, "val"),
        color: bdrColor,
        size: readIntegerAttribute(b, "sz"),
        space: readIntegerAttribute(b, "space"),
      };
    };
    result.borderTop = readBorder("top");
    result.borderBottom = readBorder("bottom");
    result.borderLeft = readBorder("left") ?? readBorder("start");
    result.borderRight = readBorder("right") ?? readBorder("end");
    result.borderInsideH = readBorder("insideH");
    result.borderInsideV = readBorder("insideV");
  }

  // Table-level default cell margins: <w:tblCellMar>
  const tblCellMar = findChild(node, "tblCellMar");
  if (tblCellMar) {
    result.cellMarginTop = readTwipsMeasureAttribute(findChild(tblCellMar, "top"), "w");
    result.cellMarginBottom = readTwipsMeasureAttribute(findChild(tblCellMar, "bottom"), "w");
    result.cellMarginLeft = readTwipsMeasureAttribute(findChild(tblCellMar, "left") ?? findChild(tblCellMar, "start"), "w");
    result.cellMarginRight = readTwipsMeasureAttribute(findChild(tblCellMar, "right") ?? findChild(tblCellMar, "end"), "w");
  }

  return result;
}

function readTableCell(node: XmlNode, context: PartReaderContext): TableCellIR {
  const cellPr = findChild(node, "tcPr");
  const blocks = readBlockList(
    {
      ...node,
      children: childElements(node).filter((child) => child.localName !== "tcPr"),
    },
    context,
  );
  return {
    blocks,
    properties: readTableCellProperties(cellPr, context.colorScheme),
  };
}

function readTableRow(node: XmlNode, context: PartReaderContext): TableRowIR {
  return {
    cells: findChildren(node, "tc").map((cell) => readTableCell(cell, context)),
    properties: readTableRowProperties(findChild(node, "trPr")),
  };
}

export function readTable(node: XmlNode, context: PartReaderContext): TableIR {
  // Parse tblGrid for column widths: <w:tblGrid><w:gridCol w:w="2400"/><w:gridCol w:w="3600"/>...</w:tblGrid>
  const tblGrid = findChild(node, "tblGrid");
  let gridColumnsTwip: number[] | undefined;
  if (tblGrid) {
    const cols = findChildren(tblGrid, "gridCol");
    if (cols.length > 0) {
      gridColumnsTwip = cols.map(col => readTwipsMeasureAttribute(col, "w") ?? 0);
    }
  }

  const table: TableIR = {
    kind: "table",
    rows: findChildren(node, "tr").map((row) => readTableRow(row, context)),
    properties: readTableProperties(findChild(node, "tblPr"), context.colorScheme),
    gridColumnsTwip,
  };
  context.callback?.onTable(table, context.sourcePart);
  return table;
}

function readSdtProperties(node: XmlNode | undefined): SdtPropertiesIR {
  if (!node) {
    return {};
  }
  const lockNode = findChild(node, "lock");
  const placeholderNode = findChild(node, "placeholder");
  const dataBindingNode = findChild(node, "dataBinding");
  // Detect SDT type from child elements
  const sdtTypeNames = ["comboBox", "date", "docPartList", "docPartObj", "dropDownList", "equation", "group", "picture", "richText", "text", "citation", "bibliography"];
  const sdtType = childElements(node).find((el) => sdtTypeNames.includes(el.localName))?.localName;

  return {
    alias: readStringAttribute(findChild(node, "alias"), "val"),
    tag: readStringAttribute(findChild(node, "tag"), "val"),
    lock: readStringAttribute(lockNode, "val"),
    id: readIntegerAttribute(findChild(node, "id"), "val"),
    placeholder: readStringAttribute(findChild(placeholderNode, "docPart"), "val"),
    dataBinding: readStringAttribute(dataBindingNode, "xpath"),
    sdtType,
  };
}

function readSdtBlock(node: XmlNode, context: PartReaderContext): SdtBlockIR {
  const sdtPr = findChild(node, "sdtPr");
  const sdtContent = findChild(node, "sdtContent");
  return {
    kind: "sdt",
    properties: readSdtProperties(sdtPr),
    blocks: sdtContent ? readBlockList(sdtContent, context) : [],
  };
}

export function readBlockList(node: XmlNode, context: PartReaderContext): BlockIR[] {
  const blocks: BlockIR[] = [];
  for (const child of childElements(node)) {
    switch (child.localName) {
      case "p":
        blocks.push(readParagraph(child, context));
        break;
      case "tbl":
        blocks.push(readTable(child, context));
        break;
      case "sdt":
        blocks.push(readSdtBlock(child, context));
        break;
      case "AlternateContent":
        for (const ac of resolveAlternateContent(child)) {
          if (ac.localName === "p") blocks.push(readParagraph(ac, context));
          else if (ac.localName === "tbl") blocks.push(readTable(ac, context));
          else if (ac.localName === "sdt") blocks.push(readSdtBlock(ac, context));
        }
        break;
      default:
        if (shouldPreserveUnsupportedNodes(context)) {
          const unsupported = buildUnsupportedNode(child, context, "unsupported-block");
          context.callback?.onUnsupportedNode(unsupported, context.sourcePart);
          blocks.push({
            kind: "unsupported",
            node: unsupported,
          });
        }
        break;
    }
  }
  return blocks;
}

export function extractBlockText(blocks: BlockIR[]): string {
  return blocks
    .map((block) => {
      if (block.kind === "paragraph") {
        return block.text;
      }
      if (block.kind === "table") {
        return block.rows
          .flatMap((row) => row.cells)
          .map((cell) => extractBlockText(cell.blocks))
          .join("\n");
      }
      if (block.kind === "sdt") {
        return extractBlockText(block.blocks);
      }
      return block.node.text ?? "";
    })
    .filter((text) => text.length > 0)
    .join("\n");
}
