import type { BlockIR, DocumentIR, DrawingIR, PartDocumentIR } from "../ir/document";
import { readOpcPackage, readOpcPartText, type OpcPackage } from "../opc/package-reader";
import { indexRelationshipsById, type Relationship } from "../opc/relationships";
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
import { readStylesPart } from "../word/readers/styles-reader";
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
        if (run.drawing) drawings.push(run.drawing);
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

/** Resolve drawing relationshipIds to base64 data URLs. */
async function resolveDrawingImages(
  doc: DocumentIR,
  relsById: Map<string, Relationship>,
  pkg: OpcPackage,
): Promise<void> {
  // Collect all drawings from all sections + headers/footers
  const drawings: DrawingIR[] = [];
  for (const section of doc.sections) {
    drawings.push(...collectDrawings(section.blocks));
  }
  for (const hf of [...doc.headers, ...doc.footers]) {
    drawings.push(...collectDrawings(hf.blocks));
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
  const mainDocument = await readMainWordDocument(pkg, resolvedOptions);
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
    }),
  );
  const footers = await readPartDocumentArray(pkg, mainDocument.targets.footers, (xml, partName) =>
    readFooterPart(xml, {
      sourcePart: partName,
      callback: resolvedOptions.contentCallback,
      preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
      xmlParser: resolvedOptions.xmlParser,
    }),
  );

  const document = createDocumentIR({
    mainPart: mainDocument.partName,
    settings: settingsXml ? readSettingsPart(settingsXml, resolvedOptions) : null,
    sections: mainDocument.document.sections,
    fields: collectFields(mainDocument.document.sections),
    styles: stylesXml ? readStylesPart(stylesXml, resolvedOptions) : [],
    numbering: numberingXml ? readNumberingPart(numberingXml, resolvedOptions) : [],
    fontTable: fontTableXml ? readFontTablePart(fontTableXml, resolvedOptions) : [],
    theme: themeXml ? readThemePart(themeXml, resolvedOptions) : null,
    comments: commentsXml
      ? readCommentsPart(commentsXml, {
          sourcePart: mainDocument.targets.comments!,
          callback: resolvedOptions.contentCallback,
          preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
          xmlParser: resolvedOptions.xmlParser,
        })
      : [],
    footnotes: footnotesXml
      ? readNotesPart(footnotesXml, "footnotes", {
          sourcePart: mainDocument.targets.footnotes!,
          callback: resolvedOptions.contentCallback,
          preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
          xmlParser: resolvedOptions.xmlParser,
        })
      : [],
    endnotes: endnotesXml
      ? readNotesPart(endnotesXml, "endnotes", {
          sourcePart: mainDocument.targets.endnotes!,
          callback: resolvedOptions.contentCallback,
          preserveUnsupportedNodes: resolvedOptions.preserveUnsupportedNodes,
          xmlParser: resolvedOptions.xmlParser,
        })
      : [],
    headers,
    footers,
    customXmlParts: mainDocument.targets.customXml,
    unsupportedNodes: mainDocument.document.unsupportedNodes,
  });

  // Resolve drawing relationship IDs → embedded image data
  const relsById = indexRelationshipsById(mainDocument.relationships);
  await resolveDrawingImages(document, relsById, pkg);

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
