import type { BlockIR, DocumentIR, DrawingIR, PartDocumentIR } from "../ir/document";
import { readOpcPackage, readOpcPartRelationships, readOpcPartText, type OpcPackage } from "../opc/package-reader";
import { findRelationshipByTypeSuffix, indexRelationshipsById, WORD_RELATIONSHIP_SUFFIX, type Relationship } from "../opc/relationships";
import type { ZipReader } from "../opc/zip-reader";
import { createDocumentIR } from "./doc-factory";
import { buildWordPartRegistry, type PartRegistry } from "./part-registry";
import { resolveDocumentImportOptions, type DocumentImportOptions } from "./part-context";
import { readMainWordDocument } from "../word/main-document-reader";
import { readCommentsPart } from "../word/readers/comments-reader";
import { readFontTablePart } from "../word/readers/font-table-reader";
import { readFooterPart } from "../word/readers/footer-reader";
import { readHeaderPart } from "../word/readers/header-reader";
import { readNotesPart } from "../word/readers/notes-reader";
import { collectFields } from "../word/readers/field-collector";
import { readNumberingPart } from "../word/readers/numbering-reader";
import { readSettingsPart } from "../word/readers/settings-reader";
import { readDocDefaultsPart, readStylesPart } from "../word/readers/styles-reader";
import { readThemePart } from "../word/readers/theme-reader";

export interface ImportedDocxDocument {
  package: OpcPackage;
  registry: PartRegistry;
  document: DocumentIR;
}

async function readPartDocumentArray(
  pkg: OpcPackage,
  partNames: string[],
  reader: (xml: string, partName: string) => PartDocumentIR,
): Promise<PartDocumentIR[]> {
  const documents: PartDocumentIR[] = [];
  for (const partName of partNames) {
    const xml = await readOpcPartText(pkg, partName);
    if (!xml) {
      continue;
    }
    documents.push(reader(xml, partName));
  }
  return documents;
}

// ---------------------------------------------------------------------------
// Image resolution helpers
// ---------------------------------------------------------------------------

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".tiff": "image/tiff",
  ".tif": "image/tiff",
  ".svg": "image/svg+xml",
  ".emf": "image/x-emf",
  ".wmf": "image/x-wmf",
};

function guessMimeType(partName: string): string {
  const ext = partName.substring(partName.lastIndexOf(".")).toLowerCase();
  return MIME_BY_EXT[ext] ?? "application/octet-stream";
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary);
}

/** Collect all DrawingIR references from blocks. */
function collectDrawings(blocks: BlockIR[]): DrawingIR[] {
  const drawings: DrawingIR[] = [];
  for (const block of blocks) {
    if (block.kind === "paragraph") {
      for (const run of block.runs) {
        if (run.drawing) {
          drawings.push(run.drawing);
          // Also collect group shape children (they may have images)
          if (run.drawing.groupChildren) {
            collectGroupChildren(run.drawing.groupChildren, drawings);
          }
        }
      }
    } else if (block.kind === "table") {
      for (const row of block.rows) {
        for (const cell of row.cells) {
          drawings.push(...collectDrawings(cell.blocks));
        }
      }
    }
  }
  return drawings;
}

function collectGroupChildren(children: DrawingIR[], drawings: DrawingIR[]): void {
  for (const child of children) {
    drawings.push(child);
    if (child.groupChildren) {
      collectGroupChildren(child.groupChildren, drawings);
    }
  }
}

/** Resolve drawing relationshipIds to base64 data URLs. */
async function resolveDrawingImages(
  doc: DocumentIR,
  relsById: Map<string, Relationship>,
  pkg: OpcPackage,
): Promise<void> {
  // Collect drawings from main document sections only.
  // Headers/footers/footnotes/endnotes have their own .rels files and are resolved separately.
  const drawings: DrawingIR[] = [];
  for (const section of doc.sections) {
    drawings.push(...collectDrawings(section.blocks));
  }

  // Resolve each drawing's image
  for (const drawing of drawings) {
    if (!drawing.relationshipId) continue;
    const rel = relsById.get(drawing.relationshipId);
    if (!rel?.partName) continue;
    const bytes = await pkg.reader.readBytes(rel.partName);
    if (!bytes) continue;
    const mime = guessMimeType(rel.partName);
    drawing.imageDataUrl = `data:${mime};base64,${uint8ToBase64(bytes)}`;
  }
}

export async function importDocxPackage(
  pkg: OpcPackage,
  options: DocumentImportOptions = {},
): Promise<ImportedDocxDocument> {
  const resolvedOptions = resolveDocumentImportOptions(options);

  // Pre-discover theme colorScheme from relationships so it can be threaded into all part readers
  // for resolving <a:schemeClr> references in shape fills/outlines.
  let colorScheme: Record<string, string> | undefined;
  let themeFonts: { majorLatin?: string; majorEa?: string; majorCs?: string; minorLatin?: string; minorEa?: string; minorCs?: string } | undefined;
  if (pkg.mainDocumentPart) {
    const preRels = await readOpcPartRelationships(pkg, pkg.mainDocumentPart, resolvedOptions);
    const themePath = findRelationshipByTypeSuffix(preRels, WORD_RELATIONSHIP_SUFFIX.theme)?.partName;
    if (themePath) {
      const themeXmlEarly = await readOpcPartText(pkg, themePath);
      if (themeXmlEarly) {
        const themeDef = readThemePart(themeXmlEarly, resolvedOptions);
        colorScheme = themeDef.colorScheme;
        themeFonts = {
          majorLatin: themeDef.majorLatinFont,
          majorEa: themeDef.majorEaFont,
          majorCs: themeDef.majorCsFont,
          minorLatin: themeDef.minorLatinFont,
          minorEa: themeDef.minorEaFont,
          minorCs: themeDef.minorCsFont,
        };
      }
    }
  }

  const mainDocument = await readMainWordDocument(pkg, { ...resolvedOptions, colorScheme, themeFonts });
  const registry = buildWordPartRegistry(mainDocument.targets);

  const stylesXml = mainDocument.targets.styles
    ? await readOpcPartText(pkg, mainDocument.targets.styles)
    : undefined;
  const numberingXml = mainDocument.targets.numbering
    ? await readOpcPartText(pkg, mainDocument.targets.numbering)
    : undefined;
  const settingsXml = mainDocument.targets.settings
    ? await readOpcPartText(pkg, mainDocument.targets.settings)
    : undefined;
  const themeXml = mainDocument.targets.theme
    ? await readOpcPartText(pkg, mainDocument.targets.theme)
    : undefined;
  const fontTableXml = mainDocument.targets.fontTable
    ? await readOpcPartText(pkg, mainDocument.targets.fontTable)
    : undefined;
  const fontTableRelationships = mainDocument.targets.fontTable
    ? await readOpcPartRelationships(pkg, mainDocument.targets.fontTable, resolvedOptions)
    : [];
  const commentsXml = mainDocument.targets.comments
    ? await readOpcPartText(pkg, mainDocument.targets.comments)
    : undefined;
  const footnotesXml = mainDocument.targets.footnotes
    ? await readOpcPartText(pkg, mainDocument.targets.footnotes)
    : undefined;
  const endnotesXml = mainDocument.targets.endnotes
    ? await readOpcPartText(pkg, mainDocument.targets.endnotes)
    : undefined;

  const headers = await readPartDocumentArray(pkg, mainDocument.targets.headers, (xml, partName) =>
    readHeaderPart(xml, {
      sourcePart: partName,
      callback: resolvedOptions.contentCallback,
      preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
      xmlParser: resolvedOptions.xmlParser,
      colorScheme,
      themeFonts,
    }),
  );
  const footers = await readPartDocumentArray(pkg, mainDocument.targets.footers, (xml, partName) =>
    readFooterPart(xml, {
      sourcePart: partName,
      callback: resolvedOptions.contentCallback,
      preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
      xmlParser: resolvedOptions.xmlParser,
      colorScheme,
      themeFonts,
    }),
  );

  const document = createDocumentIR({
    mainPart: mainDocument.partName,
    settings: settingsXml ? readSettingsPart(settingsXml, resolvedOptions) : null,
    sections: mainDocument.document.sections,
    fields: collectFields(mainDocument.document.sections),
    styles: stylesXml ? readStylesPart(stylesXml, resolvedOptions) : [],
    docDefaultRunProperties: stylesXml
      ? readDocDefaultsPart(stylesXml, resolvedOptions)?.runProperties
      : undefined,
    numbering: numberingXml ? readNumberingPart(numberingXml, resolvedOptions) : [],
    fontTable: fontTableXml
      ? readFontTablePart(fontTableXml, {
          xmlParser: resolvedOptions.xmlParser,
          relationshipsById: new Map(
            fontTableRelationships
              .filter((relationship) => !!relationship.partName)
              .map((relationship) => [relationship.id, relationship.partName!]),
          ),
        })
      : [],
    theme: themeXml ? readThemePart(themeXml, resolvedOptions) : null,
    comments: commentsXml
      ? readCommentsPart(commentsXml, {
          sourcePart: mainDocument.targets.comments!,
          callback: resolvedOptions.contentCallback,
          preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
          xmlParser: resolvedOptions.xmlParser,
          colorScheme,
          themeFonts,
        })
      : [],
    footnotes: footnotesXml
      ? readNotesPart(footnotesXml, "footnotes", {
          sourcePart: mainDocument.targets.footnotes!,
          callback: resolvedOptions.contentCallback,
          preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
          xmlParser: resolvedOptions.xmlParser,
          colorScheme,
          themeFonts,
        })
      : [],
    endnotes: endnotesXml
      ? readNotesPart(endnotesXml, "endnotes", {
          sourcePart: mainDocument.targets.endnotes!,
          callback: resolvedOptions.contentCallback,
          preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
          xmlParser: resolvedOptions.xmlParser,
          colorScheme,
          themeFonts,
        })
      : [],
    headers,
    footers,
    customXmlParts: mainDocument.targets.customXml,
    unsupportedNodes: mainDocument.document.unsupportedNodes,
    backgroundColor: mainDocument.document.backgroundColor,
  });

  // Resolve drawing relationship IDs → embedded image data
  // Main document drawings use the main document's .rels
  const relsById = indexRelationshipsById(mainDocument.relationships);
  await resolveDrawingImages(document, relsById, pkg);

  // Header/footer images use their own per-part .rels files (e.g. word/_rels/header1.xml.rels)
  for (const hf of [...document.headers, ...document.footers]) {
    const drawings = collectDrawings(hf.blocks);
    if (drawings.length === 0) continue;
    const partRels = await readOpcPartRelationships(pkg, hf.partName, resolvedOptions);
    const partRelsById = indexRelationshipsById(partRels);
    for (const drawing of drawings) {
      if (!drawing.relationshipId || drawing.imageDataUrl) continue;
      const rel = partRelsById.get(drawing.relationshipId);
      if (!rel?.partName) continue;
      const bytes = await pkg.reader.readBytes(rel.partName);
      if (!bytes) continue;
      const mime = guessMimeType(rel.partName);
      drawing.imageDataUrl = `data:${mime};base64,${uint8ToBase64(bytes)}`;
    }
  }

  // Footnote/endnote images use their part's .rels file (e.g. word/_rels/footnotes.xml.rels)
  for (const [partName, notes] of [
    [mainDocument.targets.footnotes, document.footnotes] as const,
    [mainDocument.targets.endnotes, document.endnotes] as const,
  ]) {
    if (!partName || notes.length === 0) continue;
    const allDrawings: DrawingIR[] = [];
    for (const note of notes) {
      allDrawings.push(...collectDrawings(note.blocks));
    }
    if (allDrawings.length === 0) continue;
    const partRels = await readOpcPartRelationships(pkg, partName, resolvedOptions);
    const partRelsById = indexRelationshipsById(partRels);
    for (const drawing of allDrawings) {
      if (!drawing.relationshipId || drawing.imageDataUrl) continue;
      const rel = partRelsById.get(drawing.relationshipId);
      if (!rel?.partName) continue;
      const bytes = await pkg.reader.readBytes(rel.partName);
      if (!bytes) continue;
      const mime = guessMimeType(rel.partName);
      drawing.imageDataUrl = `data:${mime};base64,${uint8ToBase64(bytes)}`;
    }
  }

  return {
    package: pkg,
    registry,
    document,
  };
}

export async function importDocxFromZip(
  reader: ZipReader,
  options: DocumentImportOptions = {},
): Promise<ImportedDocxDocument> {
  const resolvedOptions = resolveDocumentImportOptions(options);
  const pkg = await readOpcPackage(reader, resolvedOptions);
  return importDocxPackage(pkg, resolvedOptions);
}
