export type {
  WpsChpxPropBag,
  WpsPapxPropBag,
  WpsDocumentData,
  WpsDocumentOutput,
  WpsTextContent,
  WpsPropertyRun,
  WpsFontTable,
  WpsFontDef,
  WpsStyleDef,
  WpsAutoNumEntry,
  WpsSectionRange,
  WpsSettings,
  WpsTheme,
  WpsRangeClasses,
  WpsSubdocMap,
  WpsLineSpacing,
  WpsTabStops,
  WpsRevisionData,
  WpsRevisionEntry,
  WpsBookmarkRange,
  WpsCommentRange,
  WpsFieldRange,
  WpsAnchorRange,
} from "./types";

export { generateWpsDocument } from "./document-generator";
export { buildInitData } from "./init-data-builder";
export { transformNativeToWeb } from "./native-to-web";
export {
  resolveObjReferParents,
  OPS_PARENT_MARKER,
} from "./init-data-builder";
export type {
  WpsInitData,
  WpsNewObj,
  WpsObjRefer,
  WpsConcernRangeOp,
  WpsTextStreamBlock,
} from "./init-data-builder";
export { FontTableBuilder } from "./font-table-builder";
export { readChpxFromRPr } from "./chpx-mapper";
export { readPapxFromPPr } from "./papx-mapper";
export { assembleTextStream } from "./text-stream-assembler";
export type { CollectedRanges, AssembledTextStream } from "./text-stream-assembler";
export {
  convertTableProperties,
  convertTableRowProperties,
  convertTableCellProperties,
} from "./table-mapper";
export type {
  WpsTableProperties,
  WpsTableRowProperties,
  WpsTableCellProperties,
} from "./table-mapper";
export {
  convertRunRevision,
  convertPropertyChangeRevision,
  formatOoxmlDateToWps,
} from "./revision-mapper";
export { convertDocxToWps, convertDocumentIRToWps } from "./convert";
export type { ConvertDocxOptions, ConvertDocxResult } from "./convert";
export { convertDocxFileToWps } from "./convert-file";
export type { ConvertDocxFileOptions } from "./convert-file";
