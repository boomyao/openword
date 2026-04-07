/**
 * File-based DOCX → WPS conversion convenience wrapper.
 * Uses Node.js file system via createNodeZipReader.
 */

import { createNodeZipReader, type NodeZipReaderOptions } from "../opc/node-zip-reader";
import { convertDocxToWps, type ConvertDocxOptions, type ConvertDocxResult } from "./convert";

export interface ConvertDocxFileOptions extends ConvertDocxOptions, NodeZipReaderOptions {}

/**
 * Convert a DOCX file on disk to WPS Web Editor init data.
 *
 * @example
 * ```typescript
 * const result = await convertDocxFileToWps("document.docx");
 * // result.initData is ready for WPS Web SDK's applyServerInitData()
 * ```
 */
export async function convertDocxFileToWps(
  filePath: string,
  options: ConvertDocxFileOptions = {},
): Promise<ConvertDocxResult> {
  const reader = createNodeZipReader(filePath, options);
  return convertDocxToWps(reader, options);
}
