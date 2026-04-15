import { importDocxFromZip } from "../../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../../src/viewer/document/layout-document";
import { PropertyResolver } from "../../src/viewer/document/property-resolver";
import { collectRequestedFontNames } from "../../src/viewer/font/collect-requested-font-names";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../../src/viewer/layout/document-layouter";
import { getPageBottomAdjBottom } from "../../src/viewer/layout/page-bottom";
import { EstimationFontMeasurer } from "../../src/viewer/measurement/canvas-measurer";

function sampleText(text: string, begin: number, end: number): string {
  return text
    .slice(begin, end)
    .replaceAll("\r", "¶")
    .replaceAll("\n", "↵")
    .replaceAll("\t", "⇥")
    .replaceAll("\b", "␈")
    .replaceAll("\x0C", "␌")
    .slice(0, 36);
}

async function main(): Promise<void> {
  const filePath = Bun.argv[2];
  if (!filePath) {
    console.error("Usage: bun tools/dump-corpus-page-heights.ts <docx-path>");
    process.exit(1);
  }

  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(filePath);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const requestedFontNames = collectRequestedFontNames(layoutDoc);

  await preloadWpsWebFontMetricsForRequestedNames(requestedFontNames);

  const fallback = new EstimationFontMeasurer();
  fallback.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const measurer = new WpsWebFontMetricsMeasurer(fallback);
  const layouter = new DocumentLayouter(layoutDoc, measurer);
  const resolver = new PropertyResolver(layoutDoc);
  const pages = layouter.layoutAll();

  console.log(`${filePath}: pages=${pages.length}`);

  for (const page of pages) {
    let maxFitBottom = 0;
    let maxFlowBottom = 0;
    let maxBoxBottom = 0;

    console.log(
      `page ${page.pageIndex + 1}: section=${page.sectionIndex}, contentHeight=${page.contentRect.height.toFixed(2)}`,
    );

    for (const [lineIndex, line] of page.lines.entries()) {
      const papx = resolver.resolvePapx(line.range.begin);
      const fitBottom = getPageBottomAdjBottom(line) - page.contentRect.top;
      const flowBottom = fitBottom + line.afterSpace;
      const boxBottom = line.rect.top - page.contentRect.top + line.rect.height;
      maxFitBottom = Math.max(maxFitBottom, fitBottom);
      maxFlowBottom = Math.max(maxFlowBottom, flowBottom);
      maxBoxBottom = Math.max(maxBoxBottom, boxBottom);

      console.log(
        [
          `  L${String(lineIndex + 1).padStart(2, "0")}`,
          `top=${(line.rect.top - page.contentRect.top).toFixed(2)}`,
          `before=${line.beforeSpace.toFixed(2)}`,
          `height=${line.rect.height.toFixed(2)}`,
          `after=${line.afterSpace.toFixed(2)}`,
          `fitBottom=${fitBottom.toFixed(2)}`,
          `flowBottom=${flowBottom.toFixed(2)}`,
          `boxBottom=${boxBottom.toFixed(2)}`,
          `spacing=${papx.lineSpacing ? `${papx.lineSpacing.rule}:${papx.lineSpacing.value}` : "default"}`,
          `first=${line.isParaFirst ? "y" : "n"}`,
          `last=${line.isParaLast ? "y" : "n"}`,
          `text=${JSON.stringify(sampleText(layoutDoc.text, line.range.begin, line.range.end))}`,
        ].join(" | "),
      );
    }

    console.log(
      `  total: maxFitBottom=${maxFitBottom.toFixed(2)}, maxFlowBottom=${maxFlowBottom.toFixed(2)}, maxBoxBottom=${maxBoxBottom.toFixed(2)}, remainingFit=${(page.contentRect.height - maxFitBottom).toFixed(2)}`,
    );
  }
}

await main();
