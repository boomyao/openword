/**
 * Diagnostic: dump per-page vertical budget for a single sample.
 * Usage: bun tools/dump-page-layout.ts [docx-path]
 */
import { importDocxFromZip } from "../../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../../src/viewer/document/layout-document";
import { collectRequestedFontNames } from "../../src/viewer/font/collect-requested-font-names";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../../src/viewer/layout/document-layouter";
import { getPageBottomAdjBottom } from "../../src/viewer/layout/page-bottom";
import { EstimationFontMeasurer } from "../../src/viewer/measurement/canvas-measurer";

const filePath = Bun.argv[2] ?? "raw/docx/phase1/corpus-edu-001-general-document-format.docx";

const xmlParser = await createXmldomXmlParser();
const reader = createNodeZipReader(filePath);
const imported = await importDocxFromZip(reader, { xmlParser });
const { wpsOutput } = convertDocumentIRToWps(imported.document);
const layoutDoc = createLayoutDocument(wpsOutput);
const requestedFonts = collectRequestedFontNames(layoutDoc);

await preloadWpsWebFontMetricsForRequestedNames(requestedFonts);
const fallback = new EstimationFontMeasurer();
const measurer = new WpsWebFontMetricsMeasurer(fallback);
const layouter = new DocumentLayouter(layoutDoc, measurer);
const pages = layouter.layoutAll();

// LayoutPage dimensions are already in CSS px (via geoToPx in DocumentLayouter).
// LayoutLine rect/beforeSpace/afterSpace are also in CSS px.

for (const [pi, page] of pages.entries()) {
  const contentTop = page.contentRect.top;
  const contentH = page.contentRect.height;
  const contentBottom = contentTop + contentH;

  console.log(`\n=== Page ${pi + 1} (section ${page.sectionIndex}) ===`);
  console.log(`  Page: ${page.pageWidth.toFixed(1)} x ${page.pageHeight.toFixed(1)}px`);
  console.log(`  Content area: top=${contentTop.toFixed(2)} bottom=${contentBottom.toFixed(2)} height=${contentH.toFixed(2)}px`);
  console.log(`  Lines: ${page.lines.length}`);

  let lastBoxBottom = contentTop;
  let lastFitBottom = contentTop;
  let lastFlowBottom = contentTop;
  for (const [li, line] of page.lines.entries()) {
    const top = line.rect.top;
    const h = line.rect.height;
    const before = line.beforeSpace;
    const after = line.afterSpace;
    const boxBottom = top + h;
    const fitBottom = getPageBottomAdjBottom(line);
    const flowBottom = fitBottom + after;
    lastBoxBottom = boxBottom;
    lastFitBottom = fitBottom;
    lastFlowBottom = flowBottom;

    const textPreview = layoutDoc.text.slice(line.range.begin, Math.min(line.range.begin + 15, line.range.end)).replace(/\n/g, '\\n');
    console.log(
      `  L${String(li).padStart(2)}: top=${top.toFixed(1).padStart(7)} h=${h.toFixed(1).padStart(6)} before=${before.toFixed(1).padStart(5)} after=${after.toFixed(1).padStart(5)} fit=${fitBottom.toFixed(1).padStart(7)} flow=${flowBottom.toFixed(1).padStart(7)} box=${boxBottom.toFixed(1).padStart(7)} "${textPreview}"`
    );
  }
  console.log(`  Last fit bottom: ${lastFitBottom.toFixed(2)}px / Content bottom: ${contentBottom.toFixed(2)}px`);
  console.log(`  Remaining (WPS fit): ${(contentBottom - lastFitBottom).toFixed(2)}px`);
  console.log(`  Remaining (fit + trailing after-space): ${(contentBottom - lastFlowBottom).toFixed(2)}px`);
  console.log(`  Remaining (full line box): ${(contentBottom - lastBoxBottom).toFixed(2)}px`);
}

console.log(`\nTotal pages: ${pages.length}`);
