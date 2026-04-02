import { createNodeZipReader, type NodeZipReaderOptions } from "../opc/node-zip-reader";
import { importDocxFromZip, type ImportedDocxDocument } from "./document-importer";
import type { DocumentImportOptions } from "./part-context";

export interface FileImportOptions extends DocumentImportOptions, NodeZipReaderOptions {}

export async function importDocxFromFile(
  filePath: string,
  options: FileImportOptions = {},
): Promise<ImportedDocxDocument> {
  const reader = createNodeZipReader(filePath, options);
  return importDocxFromZip(reader, options);
}
