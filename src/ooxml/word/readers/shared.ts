import type {
  BlockIR,
  HeaderFooterReferenceIR,
  ParagraphIR,
  ParagraphPropertiesIR,
  RunIR,
  RunPropertiesIR,
  SectionPropertiesIR,
  TableCellIR,
  TableIR,
  TableRowIR,
  UnsupportedNodeIR,
} from "../../ir/document";
import {
  childElements,
  descendantText,
  findChild,
  findChildren,
  findDescendants,
  getAttribute,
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
  };
}

function readRunProperties(node: XmlNode | undefined): RunPropertiesIR | undefined {
  if (!node) {
    return undefined;
  }

  return {
    styleId: readStringAttribute(findChild(node, "rStyle"), "val"),
    bold: findChild(node, "b") ? readOnOffAttribute(findChild(node, "b")) : undefined,
    italic: findChild(node, "i") ? readOnOffAttribute(findChild(node, "i")) : undefined,
    underline: readStringAttribute(findChild(node, "u"), "val"),
    color: readStringAttribute(findChild(node, "color"), "val"),
    fontAscii: readStringAttribute(findChild(node, "rFonts"), "ascii"),
    fontEastAsia: readStringAttribute(findChild(node, "rFonts"), "eastAsia"),
    fontSizeHalfPoint: readIntegerAttribute(findChild(node, "sz"), "val"),
  };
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
        const docProperties = findDescendants(child, "docPr")[0];
        drawing = {
          description: readStringAttribute(docProperties, "descr") ?? readStringAttribute(docProperties, "name"),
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
      case "hyperlink":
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
      case "bookmarkStart":
      case "bookmarkEnd":
      case "proofErr":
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
    commentIds: [...commentIds],
    footnoteIds: [...footnoteIds],
    endnoteIds: [...endnoteIds],
    unsupportedNodes: unsupportedNodes.length > 0 ? unsupportedNodes : undefined,
  };
  context.callback?.onParagraph(paragraph, context.sourcePart);
  return paragraph;
}

function readTableCell(node: XmlNode, context: PartReaderContext): TableCellIR {
  const cellProperties = findChild(node, "tcPr");
  const blocks = readBlockList(
    {
      ...node,
      children: childElements(node).filter((child) => child.localName !== "tcPr"),
    },
    context,
  );
  return {
    blocks,
    gridSpan: readIntegerAttribute(findChild(cellProperties, "gridSpan"), "val"),
    verticalMerge: readStringAttribute(findChild(cellProperties, "vMerge"), "val"),
  };
}

function readTableRow(node: XmlNode, context: PartReaderContext): TableRowIR {
  return {
    cells: findChildren(node, "tc").map((cell) => readTableCell(cell, context)),
  };
}

export function readTable(node: XmlNode, context: PartReaderContext): TableIR {
  const propertiesNode = findChild(node, "tblPr");
  const properties = propertiesNode
    ? Object.fromEntries(
        childElements(propertiesNode).map((child) => [
          child.localName,
          readStringAttribute(child, "val") ?? normalizeTextContent(child.text),
        ]),
      )
    : undefined;

  const table: TableIR = {
    kind: "table",
    rows: findChildren(node, "tr").map((row) => readTableRow(row, context)),
    properties,
  };
  context.callback?.onTable(table, context.sourcePart);
  return table;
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
      return block.node.text ?? "";
    })
    .filter((text) => text.length > 0)
    .join("\n");
}
