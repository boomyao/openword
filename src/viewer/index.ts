/**
 * Public API for the standalone DOCX → SVG viewer.
 *
 * Usage (browser):
 *   import { renderDocx } from "./viewer";
 *   const pages = await renderDocx(docxBytes);
 *   for (const svg of pages) container.appendChild(svg);
 *
 * Usage (server/string):
 *   import { renderDocxToStrings } from "./viewer";
 *   const svgStrings = await renderDocxToStrings(docxBytes);
 */

export { DocumentLayouter } from "./layout/document-layouter";
export { LineBreaker } from "./layout/line-breaker";
export { CanvasFontMeasurer, EstimationFontMeasurer } from "./measurement/canvas-measurer";
export { FontServer, FontTableMeasurer, parseTTF, DEFAULT_FONT_ALIASES, loadDefaultFontsFromDisk, loadDefaultFontsFromUrls, DEFAULT_FONTS } from "./font";
export type { ParsedFont, FontMetrics } from "./font";
export { renderPage, renderPageToString } from "./render/svg-page-renderer";
export { LayoutDocument, createLayoutDocument } from "./document/layout-document";
export { PropertyResolver } from "./document/property-resolver";
export type {
  FontMeasurer,
  LayoutGlyph,
  LayoutLine,
  LayoutPage,
  ResolvedFont,
  SectionGeometry,
} from "./types";
export { twipsToPixels, pixelsToTwips } from "./types";
