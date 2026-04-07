import type {
  BlockIR,
  BookmarkIR,
  BorderDefIR,
  DrawingIR,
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
  TabStopIR,
  TableCellIR,
  TableCellPropertiesIR,
  TextboxBodyPropertiesIR,
  TableIR,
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
} from "../../xml/values";
import type { WordContentCallback } from "../callbacks/content-callback";

export interface PartReaderContext {
  sourcePart: string;
  callback?: WordContentCallback;
  preserveUnsupportedNodes?: boolean;
}

function shouldPreserveUnsupportedNodes(context: PartReaderContext): boolean {
  return context.preserveUnsupportedNodes !== false;
}

/** Read an on/off attribute, returning undefined if the element doesn't exist. */
function readOptionalOnOff(parent: XmlNode, childName: string): boolean | undefined {
  const child = findChild(parent, childName);
  return child ? readOnOffAttribute(child) : undefined;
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
    pageWidthTwip: patch.pageWidthTwip ?? base.pageWidthTwip,
    pageHeightTwip: patch.pageHeightTwip ?? base.pageHeightTwip,
    orientation: patch.orientation ?? base.orientation,
    marginTopTwip: patch.marginTopTwip ?? base.marginTopTwip,
    marginRightTwip: patch.marginRightTwip ?? base.marginRightTwip,
    marginBottomTwip: patch.marginBottomTwip ?? base.marginBottomTwip,
    marginLeftTwip: patch.marginLeftTwip ?? base.marginLeftTwip,
    headerDistanceTwip: patch.headerDistanceTwip ?? base.headerDistanceTwip,
    footerDistanceTwip: patch.footerDistanceTwip ?? base.footerDistanceTwip,
    headerReferences: patch.headerReferences.length > 0 ? patch.headerReferences : base.headerReferences,
    footerReferences: patch.footerReferences.length > 0 ? patch.footerReferences : base.footerReferences,
  };
}

export function hasSectionPropertiesContent(properties: SectionPropertiesIR): boolean {
  return Boolean(
    properties.pageWidthTwip ||
      properties.pageHeightTwip ||
      properties.orientation ||
      properties.marginTopTwip ||
      properties.marginRightTwip ||
      properties.marginBottomTwip ||
      properties.marginLeftTwip ||
      properties.headerReferences.length > 0 ||
      properties.footerReferences.length > 0,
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

export function readSectionProperties(node: XmlNode): SectionPropertiesIR {
  const pgSz = findChild(node, "pgSz");
  const pgMar = findChild(node, "pgMar");

  return {
    pageWidthTwip: readIntegerAttribute(pgSz, "w"),
    pageHeightTwip: readIntegerAttribute(pgSz, "h"),
    orientation: readStringAttribute(pgSz, "orient"),
    marginTopTwip: readIntegerAttribute(pgMar, "top"),
    marginRightTwip: readIntegerAttribute(pgMar, "right"),
    marginBottomTwip: readIntegerAttribute(pgMar, "bottom"),
    marginLeftTwip: readIntegerAttribute(pgMar, "left"),
    headerDistanceTwip: readIntegerAttribute(pgMar, "header"),
    footerDistanceTwip: readIntegerAttribute(pgMar, "footer"),
    headerReferences: findChildren(node, "headerReference")
      .map((reference) => readReference(reference, "header"))
      .filter((reference): reference is HeaderFooterReferenceIR => reference !== null),
    footerReferences: findChildren(node, "footerReference")
      .map((reference) => readReference(reference, "footer"))
      .filter((reference): reference is HeaderFooterReferenceIR => reference !== null),
  };
}

function readParagraphProperties(node: XmlNode | undefined): ParagraphPropertiesIR {
  if (!node) {
    return {};
  }

  const result: ParagraphPropertiesIR = {};

  // Style
  result.styleId = readStringAttribute(findChild(node, "pStyle"), "val");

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
    result.spacingBeforeTwip = readIntegerAttribute(spacing, "before") ?? undefined;
    result.spacingAfterTwip = readIntegerAttribute(spacing, "after") ?? undefined;
    result.spacingLineTwip = readIntegerAttribute(spacing, "line") ?? undefined;
    const lineRule = readStringAttribute(spacing, "lineRule");
    if (lineRule) result.spacingLineRule = lineRule;
    const beforeAuto = findChild(node, "spacing");
    if (beforeAuto) {
      const ba = readStringAttribute(spacing, "beforeAutospacing");
      if (ba) result.spacingBeforeAutospacing = ba === "1" || ba === "true";
      const aa = readStringAttribute(spacing, "afterAutospacing");
      if (aa) result.spacingAfterAutospacing = aa === "1" || aa === "true";
    }
  }

  // Indents
  const ind = findChild(node, "ind");
  if (ind) {
    result.indentLeftTwip = readIntegerAttribute(ind, "left") ?? readIntegerAttribute(ind, "start") ?? undefined;
    result.indentRightTwip = readIntegerAttribute(ind, "right") ?? readIntegerAttribute(ind, "end") ?? undefined;
    const hanging = readIntegerAttribute(ind, "hanging");
    const firstLine = readIntegerAttribute(ind, "firstLine");
    if (hanging !== undefined) {
      result.indentFirstLineTwip = -hanging;
    } else if (firstLine !== undefined) {
      result.indentFirstLineTwip = firstLine;
    }
    result.indentLeftChars = readIntegerAttribute(ind, "leftChars") ?? readIntegerAttribute(ind, "startChars") ?? undefined;
    result.indentRightChars = readIntegerAttribute(ind, "rightChars") ?? readIntegerAttribute(ind, "endChars") ?? undefined;
    result.indentFirstLineChars = readIntegerAttribute(ind, "firstLineChars") ?? undefined;
  }

  // Outline level
  result.outlineLevel = readIntegerAttribute(findChild(node, "outlineLvl"), "val") ?? undefined;

  // Text alignment
  result.textAlignment = readStringAttribute(findChild(node, "textAlignment"), "val");

  // Shading
  const shd = findChild(node, "shd");
  if (shd) result.shading = readStringAttribute(shd, "fill");

  // Borders
  const pBdr = findChild(node, "pBdr");
  if (pBdr) {
    const readBorder = (name: string): BorderDefIR | undefined => {
      const b = findChild(pBdr!, name);
      if (!b) return undefined;
      return {
        type: readStringAttribute(b, "val"),
        color: readStringAttribute(b, "color"),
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
      const pos = readIntegerAttribute(tab, "pos");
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

  // Section properties
  const sectPr = findChild(node, "sectPr");
  if (sectPr) result.sectionProperties = readSectionProperties(sectPr);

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

function readRunProperties(node: XmlNode | undefined): RunPropertiesIR | undefined {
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

  // Underline
  const u = findChild(node, "u");
  if (u) {
    result.underline = readStringAttribute(u, "val") ?? "single";
    result.underlineColor = readStringAttribute(u, "color");
  }

  // Color
  result.color = readStringAttribute(findChild(node, "color"), "val");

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

  // Shading
  const shd = findChild(node, "shd");
  if (shd) result.shadingColor = readStringAttribute(shd, "fill");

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

function readRun(node: XmlNode, context: PartReaderContext): RunIR {
  const properties = readRunProperties(findChild(node, "rPr"));
  const textParts: string[] = [];
  const unsupportedNodes: UnsupportedNodeIR[] = [];
  const commentStartIds: string[] = [];
  const commentEndIds: string[] = [];
  const footnoteIds: string[] = [];
  const endnoteIds: string[] = [];
  let breakType: string | undefined;
  let fieldInstruction: string | undefined;
  let fieldCharType: string | undefined;
  let tab = false;
  let drawing: RunIR["drawing"];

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
      case "br":
      case "cr":
        breakType = readStringAttribute(child, "type") ?? child.localName;
        textParts.push("\n");
        break;
      case "fldChar":
        fieldCharType = readStringAttribute(child, "fldCharType");
        break;
      case "drawing": {
        const inlineEl = findDescendants(child, "inline")[0];
        const anchorEl = findDescendants(child, "anchor")[0];
        const container = inlineEl ?? anchorEl;
        const docProperties = findDescendants(child, "docPr")[0];
        const blip = findDescendants(child, "blip")[0];
        const extent = container ? findDescendants(container, "extent")[0] : undefined;
        const wrapNode = anchorEl
          ? childElements(anchorEl).find((el) =>
              el.localName.startsWith("wrap") && el.localName !== "wrapNone"
                ? true
                : el.localName === "wrapNone")
          : undefined;
        const posH = anchorEl ? findDescendants(anchorEl, "positionH")[0] : undefined;
        const posV = anchorEl ? findDescendants(anchorEl, "positionV")[0] : undefined;
        const drawingIR: DrawingIR = {
          type: anchorEl ? "anchor" : "inline",
          description: readStringAttribute(docProperties, "descr"),
          name: readStringAttribute(docProperties, "name"),
          relationshipId: readStringAttribute(blip, "embed"),
          extentCx: readIntegerAttribute(extent, "cx"),
          extentCy: readIntegerAttribute(extent, "cy"),
          wrapType: wrapNode?.localName,
          positionH: posH
            ? {
                relativeFrom: readStringAttribute(posH, "relativeFrom"),
                offset: parseOffsetText(findDescendants(posH, "posOffset")[0]),
              }
            : undefined,
          positionV: posV
            ? {
                relativeFrom: readStringAttribute(posV, "relativeFrom"),
                offset: parseOffsetText(findDescendants(posV, "posOffset")[0]),
              }
            : undefined,
        };
        // Parse textbox content (wps:wsp > wps:txbx > w:txbxContent)
        const wspNode = findDescendants(container ?? child, "wsp")[0];
        if (wspNode) {
          const txbxNode = findDescendants(wspNode, "txbx")[0];
          const txbxContent = txbxNode ? findDescendants(txbxNode, "txbxContent")[0] : undefined;
          if (txbxContent) {
            drawingIR.textboxBlocks = readBlockList(txbxContent, context);
          }
          // Parse body properties (wps:bodyPr)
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
            drawingIR.textboxBodyProperties = tbProps;
          }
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
    fieldInstruction,
    fieldCharType,
    drawing,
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
          text: "",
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
    properties: readParagraphProperties(findChild(node, "pPr")),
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

function readTableCellProperties(node: XmlNode | undefined): TableCellPropertiesIR | undefined {
  if (!node) {
    return undefined;
  }
  const tcW = findChild(node, "tcW");
  return {
    width: readIntegerAttribute(tcW, "w"),
    widthType: readStringAttribute(tcW, "type"),
    gridSpan: readIntegerAttribute(findChild(node, "gridSpan"), "val"),
    verticalMerge: findChild(node, "vMerge")
      ? (readStringAttribute(findChild(node, "vMerge"), "val") ?? "continue")
      : undefined,
    verticalAlign: readStringAttribute(findChild(node, "vAlign"), "val"),
    shading: readStringAttribute(findChild(node, "shd"), "fill"),
    textDirection: readStringAttribute(findChild(node, "textDirection"), "val"),
    noWrap: findChild(node, "noWrap") ? readOnOffAttribute(findChild(node, "noWrap")) : undefined,
  };
}

function readTableRowProperties(node: XmlNode | undefined): TableRowPropertiesIR | undefined {
  if (!node) {
    return undefined;
  }
  const trHeight = findChild(node, "trHeight");
  return {
    heightTwip: readIntegerAttribute(trHeight, "val"),
    heightRule: readStringAttribute(trHeight, "hRule"),
    isHeader: findChild(node, "tblHeader") ? readOnOffAttribute(findChild(node, "tblHeader")) : undefined,
    cantSplit: findChild(node, "cantSplit") ? readOnOffAttribute(findChild(node, "cantSplit")) : undefined,
    jc: readStringAttribute(findChild(node, "jc"), "val"),
  };
}

function readTableProperties(node: XmlNode | undefined): TablePropertiesIR | undefined {
  if (!node) {
    return undefined;
  }
  const tblW = findChild(node, "tblW");
  return {
    style: readStringAttribute(findChild(node, "tblStyle"), "val"),
    width: readIntegerAttribute(tblW, "w"),
    widthType: readStringAttribute(tblW, "type"),
    layout: readStringAttribute(findChild(node, "tblLayout"), "type"),
    look: readStringAttribute(findChild(node, "tblLook"), "val"),
    jc: readStringAttribute(findChild(node, "jc"), "val"),
    indentTwip: readIntegerAttribute(findChild(node, "tblInd"), "w"),
    cellSpacingTwip: readIntegerAttribute(findChild(node, "tblCellSpacing"), "w"),
  };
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
    properties: readTableCellProperties(cellPr),
  };
}

function readTableRow(node: XmlNode, context: PartReaderContext): TableRowIR {
  return {
    cells: findChildren(node, "tc").map((cell) => readTableCell(cell, context)),
    properties: readTableRowProperties(findChild(node, "trPr")),
  };
}

export function readTable(node: XmlNode, context: PartReaderContext): TableIR {
  const table: TableIR = {
    kind: "table",
    rows: findChildren(node, "tr").map((row) => readTableRow(row, context)),
    properties: readTableProperties(findChild(node, "tblPr")),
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
