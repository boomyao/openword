import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { importDocxFromZip } from "../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../src/viewer/document/layout-document";
import { collectRequestedFontNames } from "../src/viewer/font/collect-requested-font-names";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../src/viewer/layout/document-layouter";
import { EstimationFontMeasurer } from "../src/viewer/measurement/canvas-measurer";
import { renderPageToString } from "../src/viewer/render/svg-page-renderer";
import type { LayoutPage } from "../src/viewer/types";
import { getCorpusSampleId, WPS_REFERENCE_PAGE_COUNTS } from "../src/corpus/page-count-references";

interface CorpusEntry {
  filePath: string;
  phase: string;
  sampleId: string;
  expectedPageCount: number;
}

interface ValidationResult {
  entryCount: number;
  failures: string[];
}

export function getDefaultValidationPhases(): string[] {
  const orderedPhases = Object.keys(WPS_REFERENCE_PAGE_COUNTS);
  return [
    ...orderedPhases.filter((phase) => phase !== "phase1"),
    ...orderedPhases.filter((phase) => phase === "phase1"),
  ];
}

function pageHasDrawableContent(page: LayoutPage): boolean {
  const lineHasGlyphs = (page.lines ?? []).some((line) =>
    line.glyphs.length > 0
    || (line.rubyAnnotations?.length ?? 0) > 0,
  );
  const headerHasGlyphs = (page.headerLines ?? []).some((line) => line.glyphs.length > 0);
  const footerHasGlyphs = (page.footerLines ?? []).some((line) => line.glyphs.length > 0);
  const footnoteHasGlyphs = (page.footnoteLines ?? []).some((line) => line.glyphs.length > 0);
  const endnoteHasGlyphs = (page.endnoteLines ?? []).some((line) => line.glyphs.length > 0);

  return lineHasGlyphs
    || headerHasGlyphs
    || footerHasGlyphs
    || footnoteHasGlyphs
    || endnoteHasGlyphs
    || (page.floatingImages?.length ?? 0) > 0
    || (page.floatingShapes?.length ?? 0) > 0
    || (page.tableBorders?.length ?? 0) > 0
    || (page.columnSeparators?.length ?? 0) > 0
    || (page.lineNumbers?.length ?? 0) > 0;
}

export function collectCorpusEntries(phases: string[] = getDefaultValidationPhases()): CorpusEntry[] {
  const repoRoot = resolve(import.meta.dir, "..");
  const corpusRoot = join(repoRoot, "corpus");
  const entries: CorpusEntry[] = [];

  for (const phase of phases) {
    const references = WPS_REFERENCE_PAGE_COUNTS[phase];
    if (!references) {
      throw new Error(`Unknown corpus phase: ${phase}`);
    }
    const phaseDir = join(corpusRoot, phase);
    const files = readdirSync(phaseDir)
      .filter((fileName) => fileName.endsWith(".docx"))
      .sort((left, right) => left.localeCompare(right, "en"));

    for (const fileName of files) {
      const sampleId = getCorpusSampleId(fileName);
      const expectedPageCount = references[sampleId];
      if (expectedPageCount === undefined) {
        throw new Error(`Missing WPS page-count reference for ${phase}/${fileName}`);
      }
      entries.push({
        filePath: join(phaseDir, fileName),
        phase,
        sampleId,
        expectedPageCount,
      });
    }
  }

  return entries;
}

export function parseValidateCorpusArgs(argv: string[]): { asJson: boolean; phase?: string } {
  const asJson = argv.includes("--json");
  const phaseArg = argv.find((arg) => arg.startsWith("--phase="));
  if (phaseArg) {
    return {
      asJson,
      phase: phaseArg.slice("--phase=".length),
    };
  }

  const phaseIndex = argv.indexOf("--phase");
  if (phaseIndex >= 0) {
    return {
      asJson,
      phase: argv[phaseIndex + 1],
    };
  }

  return { asJson };
}

async function validateEntries(entries: CorpusEntry[]): Promise<ValidationResult> {
  const xmlParser = await createXmldomXmlParser();
  const failures: string[] = [];

  for (const entry of entries) {
    try {
      const reader = createNodeZipReader(entry.filePath);
      const imported = await importDocxFromZip(reader, { xmlParser });
      const { wpsOutput } = convertDocumentIRToWps(imported.document);
      const layoutDoc = createLayoutDocument(wpsOutput);
      const requestedFontNames = collectRequestedFontNames(layoutDoc);

      await preloadWpsWebFontMetricsForRequestedNames(requestedFontNames);

      const fallback = new EstimationFontMeasurer();
      fallback.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

      const measurer = new WpsWebFontMetricsMeasurer(fallback);
      const layouter = new DocumentLayouter(layoutDoc, measurer);
      const pages = layouter.layoutAll();

      if (pages.length !== entry.expectedPageCount) {
        failures.push(
          `${entry.phase}/${entry.sampleId}: expected ${entry.expectedPageCount} pages, got ${pages.length}`,
        );
      }

      for (let pageIndex = 0; pageIndex < pages.length; pageIndex += 1) {
        const page = pages[pageIndex]!;
        const svg = renderPageToString(page);
        const sanitizedSvg = svg.replace(/data:[^"']+/g, "data:STRIPPED");

        if (/\b(?:NaN|undefined)\b/.test(sanitizedSvg)) {
          failures.push(`${entry.phase}/${entry.sampleId} page ${pageIndex + 1}: SVG contains NaN/undefined`);
        }

        if (
          pageHasDrawableContent(page)
          && !/<(?:text|image|path|line|use|polygon|polyline|ellipse|circle|rect)\b/.test(svg)
        ) {
          failures.push(`${entry.phase}/${entry.sampleId} page ${pageIndex + 1}: SVG is empty`);
        }
      }
    } catch (error) {
      failures.push(
        `${entry.phase}/${entry.sampleId}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  return {
    entryCount: entries.length,
    failures,
  };
}

function printValidationSummary(result: ValidationResult): void {
  if (result.failures.length === 0) {
    console.log(`Validated ${result.entryCount} corpus samples with no SVG failures.`);
    return;
  }

  console.error(`Validated ${result.entryCount} corpus samples; found ${result.failures.length} issues.`);
  for (const failure of result.failures) {
    console.error(`- ${failure}`);
  }
}

async function main(): Promise<void> {
  const { asJson, phase } = parseValidateCorpusArgs(Bun.argv);
  const result = await validateEntries(collectCorpusEntries(phase ? [phase] : undefined));

  if (asJson) {
    console.log(JSON.stringify(result));
  } else {
    printValidationSummary(result);
  }

  if (result.failures.length > 0) {
    process.exitCode = 1;
  }
}

if (import.meta.main) {
  await main();
}
