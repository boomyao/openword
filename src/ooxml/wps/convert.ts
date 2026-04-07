/**
 * End-to-end DOCX → WPS Web Editor conversion.
 *
 * Provides a single entry point that takes a DOCX file (via ZipReader or
 * file path) and produces the complete WPS server init data ready for
 * `applyServerInitData()`.
 */

import type { DocumentIR } from "../ir/document";
import type { ZipReader } from "../opc/zip-reader";
import { importDocxFromZip } from "../import/document-importer";
import type { DocumentImportOptions } from "../import/part-context";
import { generateWpsDocument } from "./document-generator";
import { transformNativeToWeb } from "./native-to-web";
import { buildInitData } from "./init-data-builder";
import type { WpsInitData } from "./init-data-builder";
import type { WpsDocumentOutput } from "./types";

export interface ConvertDocxOptions extends DocumentImportOptions {}

export interface ConvertDocxResult {
  /** The WPS server init data, ready for applyServerInitData(). */
  initData: WpsInitData;
  /** The intermediate WPS document output (useful for inspection). */
  wpsOutput: WpsDocumentOutput;
  /** The parsed OOXML document IR (useful for debugging). */
  documentIR: DocumentIR;
}

/**
 * Convert a DOCX package (via ZipReader) to WPS Web Editor init data.
 *
 * This is the main entry point for the DOCX→WPS conversion pipeline:
 *   DOCX bytes → OPC package → DocumentIR → WpsDocumentOutput → WpsInitData
 */
export async function convertDocxToWps(
  reader: ZipReader,
  options: ConvertDocxOptions = {},
): Promise<ConvertDocxResult> {
  // Phase 1: Parse DOCX → DocumentIR
  const imported = await importDocxFromZip(reader, options);
  const documentIR = imported.document;

  // Phase 2: Generate WPS document output (native format)
  const wpsOutput = generateWpsDocument(documentIR);

  // Phase 3: Convert native format → Web SDK format
  transformNativeToWeb(wpsOutput);

  // Phase 4: Build server init data envelope
  const initData = buildInitData(wpsOutput);

  return { initData, wpsOutput, documentIR };
}

/**
 * Convert a DocumentIR directly to WPS init data.
 * Useful when you already have a parsed document.
 */
export function convertDocumentIRToWps(doc: DocumentIR): ConvertDocxResult {
  const wpsOutput = generateWpsDocument(doc);
  transformNativeToWeb(wpsOutput);
  const initData = buildInitData(wpsOutput);
  return { initData, wpsOutput, documentIR: doc };
}
