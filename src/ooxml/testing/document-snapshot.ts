import type {
  BlockIR,
  CommentIR,
  DocumentIR,
  NoteIR,
  PartDocumentIR,
  RunIR,
  UnsupportedNodeIR,
} from "../ir/document";

function omitUndefinedFields<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, entryValue]) => entryValue !== undefined),
  ) as T;
}

function snapshotUnsupportedNode(node: UnsupportedNodeIR) {
  return omitUndefinedFields({
    name: node.name,
    sourcePart: node.sourcePart,
    reason: node.reason,
    text: node.text,
    attributes:
      node.attributes && Object.keys(node.attributes).length > 0
        ? Object.fromEntries(
            Object.entries(node.attributes).sort(([left], [right]) => left.localeCompare(right)),
          )
        : undefined,
  });
}

function snapshotRun(run: RunIR) {
  return omitUndefinedFields({
    kind: run.kind,
    text: run.text,
    properties:
      run.properties && Object.keys(run.properties).length > 0
        ? omitUndefinedFields({
            styleId: run.properties.styleId,
            bold: run.properties.bold,
            italic: run.properties.italic,
            underline: run.properties.underline,
            strike: run.properties.strike,
            dstrike: run.properties.dstrike,
            color: run.properties.color,
            highlight: run.properties.highlight,
            fontAscii: run.properties.fontAscii,
            fontEastAsia: run.properties.fontEastAsia,
            fontHAnsi: run.properties.fontHAnsi,
            fontCs: run.properties.fontCs,
            fontSizeHalfPoint: run.properties.fontSizeHalfPoint,
            fontSizeCsHalfPoint: run.properties.fontSizeCsHalfPoint,
            smallCaps: run.properties.smallCaps,
            allCaps: run.properties.allCaps,
            vanish: run.properties.vanish,
            vertAlign: run.properties.vertAlign,
            spacing: run.properties.spacing,
            lang: run.properties.lang,
            rtl: run.properties.rtl,
            rPrChange: run.properties.rPrChange
              ? omitUndefinedFields({ ...run.properties.rPrChange })
              : undefined,
          })
        : undefined,
    breakType: run.breakType,
    tab: run.tab,
    fieldInstruction: run.fieldInstruction,
    fieldCharType: run.fieldCharType,
    commentStartIds: run.commentStartIds,
    commentEndIds: run.commentEndIds,
    footnoteIds: run.footnoteIds,
    endnoteIds: run.endnoteIds,
    hyperlink: run.hyperlink ? omitUndefinedFields({ ...run.hyperlink }) : undefined,
    drawing: run.drawing
      ? omitUndefinedFields({
          type: run.drawing.type,
          description: run.drawing.description,
          name: run.drawing.name,
          relationshipId: run.drawing.relationshipId,
          extentCx: run.drawing.extentCx,
          extentCy: run.drawing.extentCy,
          wrapType: run.drawing.wrapType,
          wrapSide: run.drawing.wrapSide,
          positionH: run.drawing.positionH ? omitUndefinedFields({ ...run.drawing.positionH }) : undefined,
          positionV: run.drawing.positionV ? omitUndefinedFields({ ...run.drawing.positionV }) : undefined,
          geometryCoordWidth: run.drawing.geometryCoordWidth,
          geometryCoordHeight: run.drawing.geometryCoordHeight,
          effectExtent: run.drawing.effectExtent ? omitUndefinedFields({ ...run.drawing.effectExtent }) : undefined,
          wrapPolygonPoints: run.drawing.wrapPolygonPoints,
        })
      : undefined,
    math: run.math,
    revision: run.revision ? omitUndefinedFields({ ...run.revision }) : undefined,
    unsupportedNodes: run.unsupportedNodes?.map(snapshotUnsupportedNode),
  });
}

function snapshotBlock(block: BlockIR): unknown {
  if (block.kind === "paragraph") {
    return omitUndefinedFields({
      kind: block.kind,
      text: block.text,
      properties:
        Object.keys(block.properties).length > 0
          ? omitUndefinedFields({
              styleId: block.properties.styleId,
              numbering: block.properties.numbering,
              alignment: block.properties.alignment,
              keepNext: block.properties.keepNext,
              keepLines: block.properties.keepLines,
              pageBreakBefore: block.properties.pageBreakBefore,
              sectionProperties: block.properties.sectionProperties,
              pPrChange: block.properties.pPrChange
                ? omitUndefinedFields({ ...block.properties.pPrChange })
                : undefined,
            })
          : undefined,
      bookmarks: block.bookmarks.length > 0 ? block.bookmarks : undefined,
      bookmarkEndIds: block.bookmarkEndIds.length > 0 ? block.bookmarkEndIds : undefined,
      commentIds: block.commentIds,
      footnoteIds: block.footnoteIds,
      endnoteIds: block.endnoteIds,
      runs: block.runs.map(snapshotRun),
      unsupportedNodes: block.unsupportedNodes?.map(snapshotUnsupportedNode),
    });
  }

  if (block.kind === "table") {
    return omitUndefinedFields({
      kind: block.kind,
      properties: block.properties ? omitUndefinedFields({ ...block.properties }) : undefined,
      rows: block.rows.map((row) =>
        omitUndefinedFields({
          properties: row.properties ? omitUndefinedFields({ ...row.properties }) : undefined,
          cells: row.cells.map((cell) =>
            omitUndefinedFields({
              properties: cell.properties ? omitUndefinedFields({ ...cell.properties }) : undefined,
              blocks: cell.blocks.map(snapshotBlock),
            })),
        })),
    });
  }

  if (block.kind === "sdt") {
    return omitUndefinedFields({
      kind: block.kind,
      properties: omitUndefinedFields({ ...block.properties }),
      blocks: block.blocks.map(snapshotBlock),
    });
  }

  return {
    kind: block.kind,
    node: snapshotUnsupportedNode(block.node),
  };
}

function snapshotPartDocument(document: PartDocumentIR) {
  return {
    partName: document.partName,
    blocks: document.blocks.map(snapshotBlock),
  };
}

function snapshotComment(comment: CommentIR) {
  return omitUndefinedFields({
    id: comment.id,
    author: comment.author,
    initials: comment.initials,
    date: comment.date,
    text: comment.text,
    blocks: comment.blocks.map(snapshotBlock),
  });
}

function snapshotNote(note: NoteIR) {
  return omitUndefinedFields({
    id: note.id,
    type: note.type,
    text: note.text,
    blocks: note.blocks.map(snapshotBlock),
  });
}

export function createDocumentSnapshot(document: DocumentIR) {
  return {
    format: document.format,
    summary: {
      mainPart: document.mainPart,
      sectionCount: document.sections.length,
      styleCount: document.styles.length,
      numberingCount: document.numbering.length,
      fontCount: document.fontTable.length,
      fieldCount: document.fields.length,
      commentCount: document.comments.length,
      footnoteCount: document.footnotes.length,
      endnoteCount: document.endnotes.length,
      headerCount: document.headers.length,
      footerCount: document.footers.length,
      customXmlPartCount: document.customXmlParts.length,
      unsupportedNodeCount: document.unsupportedNodes.length,
    },
    metadata: document.metadata,
    settings:
      document.settings
        ? omitUndefinedFields({
            zoomPercent: document.settings.zoomPercent,
            defaultTabStopTwip: document.settings.defaultTabStopTwip,
            evenAndOddHeaders: document.settings.evenAndOddHeaders,
            trackRevisions: document.settings.trackRevisions,
            raw: Object.keys(document.settings.raw).length > 0 ? document.settings.raw : undefined,
          })
        : null,
    theme: document.theme,
    fontTable: document.fontTable,
    styles: document.styles.map((style) =>
      omitUndefinedFields({
        id: style.id,
        type: style.type,
        name: style.name,
        basedOn: style.basedOn,
        next: style.next,
        isDefault: style.isDefault,
        paragraphProperties: style.paragraphProperties,
        runProperties: style.runProperties,
        resolvedParagraphProperties: style.resolvedParagraphProperties,
        resolvedRunProperties: style.resolvedRunProperties,
      }),
    ),
    numbering: document.numbering.map((numbering) =>
      omitUndefinedFields({
        numId: numbering.numId,
        abstractNumId: numbering.abstractNumId,
        multiLevelType: numbering.multiLevelType,
        styleLink: numbering.styleLink,
        numStyleLink: numbering.numStyleLink,
        levels: numbering.levels.map((level) =>
          omitUndefinedFields({
            level: level.level,
            format: level.format,
            text: level.text,
            start: level.start,
            noRestart: level.noRestart,
            restartAfterLevel: level.restartAfterLevel,
            suffix: level.suffix,
            pStyle: level.pStyle,
            isLegalNumberingStyle: level.isLegalNumberingStyle,
            paragraphProperties: level.paragraphProperties,
            runProperties: level.runProperties,
          }),
        ),
      }),
    ),
    sections: document.sections.map((section) => ({
      sectionIndex: section.sectionIndex,
      properties: section.properties,
      blocks: section.blocks.map(snapshotBlock),
    })),
    fields: document.fields.map((field) =>
      omitUndefinedFields({
        instruction: field.instruction,
        fieldType: field.fieldType,
        result: field.result,
      }),
    ),
    comments: document.comments.map(snapshotComment),
    footnotes: document.footnotes.map(snapshotNote),
    endnotes: document.endnotes.map(snapshotNote),
    headers: document.headers.map(snapshotPartDocument),
    footers: document.footers.map(snapshotPartDocument),
    customXmlParts: [...document.customXmlParts].sort(),
    unsupportedNodes: document.unsupportedNodes.map(snapshotUnsupportedNode),
  };
}
