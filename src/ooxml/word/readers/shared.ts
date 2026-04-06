import type {
  BlockIR,
  BookmarkIR,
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
  TableCellIR,
  TableCellPropertiesIR,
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
  return relationshipId
    ? {
        kind,
        relationshipId,
      }
    : null;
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

  const numPr = findChild(node, "numPr");
  const numId = readStringAttribute(findChild(numPr, "numId"), "val");
  const level = readIntegerAttribute(findChild(numPr, "ilvl"), "val");

  return {
    styleId: readStringAttribute(findChild(node, "pStyle"), "val"),
    numbering:
      numId !== undefined
        ? {
            numId,
            level: level ?? 0,
          }
        : undefined,
    alignment: readStringAttribute(findChild(node, "jc"), "val"),
    keepNext: findChild(node, "keepNext") ? readOnOffAttribute(findChild(node, "keepNext")) : undefined,
    keepLines: findChild(node, "keepLines") ? readOnOffAttribute(findChild(node, "keepLines")) : undefined,
    pageBreakBefore: findChild(node, "pageBreakBefore")
      ? readOnOffAttribute(findChild(node, "pageBreakBefore"))
      : undefined,
    sectionProperties: findChild(node, "sectPr") ? readSectionProperties(findChild(node, "sectPr")!) : undefined,
    pPrChange: findChild(node, "pPrChange")
      ? {
          author: readStringAttribute(findChild(node, "pPrChange"), "author"),
          date: readStringAttribute(findChild(node, "pPrChange"), "date"),
        }
      : undefined,
  };
}

function readRunProperties(node: XmlNode | undefined): RunPropertiesIR | undefined {
  if (!node) {
    return undefined;
  }

  const rFonts = findChild(node, "rFonts");
  return {
    styleId: readStringAttribute(findChild(node, "rStyle"), "val"),
    bold: findChild(node, "b") ? readOnOffAttribute(findChild(node, "b")) : undefined,
    italic: findChild(node, "i") ? readOnOffAttribute(findChild(node, "i")) : undefined,
    underline: readStringAttribute(findChild(node, "u"), "val"),
    strike: findChild(node, "strike") ? readOnOffAttribute(findChild(node, "strike")) : undefined,
    dstrike: findChild(node, "dstrike") ? readOnOffAttribute(findChild(node, "dstrike")) : undefined,
    color: readStringAttribute(findChild(node, "color"), "val"),
    highlight: readStringAttribute(findChild(node, "highlight"), "val"),
    fontAscii: readStringAttribute(rFonts, "ascii"),
    fontEastAsia: readStringAttribute(rFonts, "eastAsia"),
    fontHAnsi: readStringAttribute(rFonts, "hAnsi"),
    fontCs: readStringAttribute(rFonts, "cs"),
    fontSizeHalfPoint: readIntegerAttribute(findChild(node, "sz"), "val"),
    fontSizeCsHalfPoint: readIntegerAttribute(findChild(node, "szCs"), "val"),
    smallCaps: findChild(node, "smallCaps") ? readOnOffAttribute(findChild(node, "smallCaps")) : undefined,
    allCaps: findChild(node, "caps") ? readOnOffAttribute(findChild(node, "caps")) : undefined,
    vanish: findChild(node, "vanish") ? readOnOffAttribute(findChild(node, "vanish")) : undefined,
    vertAlign: readStringAttribute(findChild(node, "vertAlign"), "val"),
    spacing: readIntegerAttribute(findChild(node, "spacing"), "val"),
    lang: readStringAttribute(findChild(node, "lang"), "val"),
    rtl: findChild(node, "rtl") ? readOnOffAttribute(findChild(node, "rtl")) : undefined,
    rPrChange: findChild(node, "rPrChange")
      ? {
          author: readStringAttribute(findChild(node, "rPrChange"), "author"),
          date: readStringAttribute(findChild(node, "rPrChange"), "date"),
        }
      : undefined,
  };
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

  for (const child of childElements(node)) {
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
        drawing = {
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
      default:
        if (shouldPreserveUnsupportedNodes(context)) {
          unsupportedNodes.push(buildUnsupportedNode(child, context, "unsupported-run-child"));
        }
        break;
    }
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
      case "bookmarkEnd":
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
