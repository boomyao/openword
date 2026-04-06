import type { DocumentIR, PartDocumentIR } from "../ir/document";
import { readOpcPackage, readOpcPartText, type OpcPackage } from "../opc/package-reader";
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

  return {
    package: pkg,
    registry,
    document: createDocumentIR({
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
    }),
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
