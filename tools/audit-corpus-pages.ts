import { readdirSync } from "node:fs";
import { join } from "node:path";

import { importDocxFromZip } from "../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../src/ooxml/xml/xmldom-parser";
import type { WpsLineSpacing } from "../src/ooxml/wps/types";
import { getCorpusPageCountReference, getCorpusSampleId } from "../src/corpus/page-count-references";
import { createLayoutDocument } from "../src/viewer/document/layout-document";
import { collectRequestedFontNames } from "../src/viewer/font/collect-requested-font-names";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../src/viewer/layout/document-layouter";
import { EstimationFontMeasurer } from "../src/viewer/measurement/canvas-measurer";

type CountEntry = { label: string; count: number };

interface SectionGridSummary {
  sectionIndex: number;
  gridHeightTw: number;
  gridSnapMode: number;
  gridCharWidthTw: number;
}

interface FileAuditResult {
  fileName: string;
  sampleId: string;
  pageCount: number | null;
  referencePageCount?: number;
  sections: SectionGridSummary[];
  lineSpacing: CountEntry[];
  snapToGrid: CountEntry[];
  lineUnitMargins: CountEntry[];
  error?: string;
}

function incrementCount(map: Map<string, number>, key: string): void {
  map.set(key, (map.get(key) ?? 0) + 1);
}

function mapToSortedEntries(map: Map<string, number>): CountEntry[] {
  return [...map.entries()]
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0], "zh-Hans-CN");
    })
    .map(([label, count]) => ({ label, count }));
}

function formatLineSpacing(spacing: WpsLineSpacing | undefined): string {
  if (!spacing) return "default";
  return `${spacing.rule}:${spacing.value}`;
}

function formatSections(sections: SectionGridSummary[]): string {
  return sections
    .map(
      (section) =>
        `#${section.sectionIndex}(heightTw=${section.gridHeightTw}, snapMode=${section.gridSnapMode}, charWidthTw=${section.gridCharWidthTw})`,
    )
    .join("; ");
}

function formatCounts(entries: CountEntry[]): string {
  if (entries.length === 0) return "none";
  return entries.map((entry) => `${entry.label} x${entry.count}`).join(", ");
}

async function auditDocx(filePath: string, xmlParser: Awaited<ReturnType<typeof createXmldomXmlParser>>): Promise<FileAuditResult> {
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
  const pages = layouter.layoutAll();

  const mainStart = layoutDoc.subdocMap.mainText.pos;
  const mainEnd = layoutDoc.getMainTextEnd();
  const lineSpacingCounts = new Map<string, number>();
  const snapToGridCounts = new Map<string, number>();
  const lineUnitMarginCounts = new Map<string, number>();

  for (const run of layoutDoc.papxRuns) {
    const runStart = run.pos;
    const runEnd = run.pos + run.len;
    if (runEnd <= mainStart || runStart >= mainEnd) continue;

    incrementCount(lineSpacingCounts, formatLineSpacing(run.prop.lineSpacing));

    const snapToGridLabel = run.prop.snapToGrid === undefined ? "unset" : run.prop.snapToGrid ? "true" : "false";
    incrementCount(snapToGridCounts, snapToGridLabel);

    const before = run.prop.paraLineUnitMarginBefore ?? 0;
    const after = run.prop.paraLineUnitMarginAfter ?? 0;
    if (before !== 0 || after !== 0) {
      incrementCount(lineUnitMarginCounts, `before=${before},after=${after}`);
    }
  }

  return {
    fileName: filePath.split("/").pop() ?? filePath,
    sampleId: getCorpusSampleId(filePath),
    pageCount: pages.length,
    sections: layoutDoc.sections.map((section, sectionIndex) => ({
      sectionIndex,
      gridHeightTw: section.props.grid?.height ?? 0,
      gridSnapMode: section.props.grid?.snapMode ?? 0,
      gridCharWidthTw: section.props.grid?.width ?? 0,
    })),
    lineSpacing: mapToSortedEntries(lineSpacingCounts),
    snapToGrid: mapToSortedEntries(snapToGridCounts),
    lineUnitMargins: mapToSortedEntries(lineUnitMarginCounts),
  };
}

async function main(): Promise<void> {
  const corpusDir = Bun.argv[2] ?? "corpus/phase1";
  const asJson = Bun.argv.includes("--json");
  const entries = readdirSync(corpusDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".docx"))
    .map((entry) => join(corpusDir, entry.name))
    .sort((a, b) => a.localeCompare(b, "en"));

  const xmlParser = await createXmldomXmlParser();
  const results: FileAuditResult[] = [];
  const referenceCounts = getCorpusPageCountReference(corpusDir);

  for (const filePath of entries) {
    try {
      const result = await auditDocx(filePath, xmlParser);
      result.referencePageCount = referenceCounts?.[result.sampleId];
      results.push(result);
    } catch (error) {
      const fileName = filePath.split("/").pop() ?? filePath;
      results.push({
        fileName,
        sampleId: getCorpusSampleId(fileName),
        pageCount: null,
        sections: [],
        lineSpacing: [],
        snapToGrid: [],
        lineUnitMargins: [],
        referencePageCount: referenceCounts?.[getCorpusSampleId(fileName)],
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  if (asJson) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  let mismatches = 0;
  for (const result of results) {
    const referenceSuffix = result.referencePageCount === undefined
      ? ""
      : ` ref=${result.referencePageCount}${result.pageCount === result.referencePageCount ? " [match]" : " [mismatch]"}`;
    console.log(`${result.fileName}: pages=${result.pageCount ?? "error"}${referenceSuffix}`);
    if (result.error) {
      console.log(`  error: ${result.error}`);
      continue;
    }
    if (
      result.referencePageCount !== undefined
      && result.pageCount !== null
      && result.pageCount !== result.referencePageCount
    ) {
      mismatches += 1;
    }
    console.log(`  sections: ${formatSections(result.sections)}`);
    console.log(`  lineSpacing: ${formatCounts(result.lineSpacing)}`);
    console.log(`  snapToGrid: ${formatCounts(result.snapToGrid)}`);
    console.log(`  lineUnitMargins: ${formatCounts(result.lineUnitMargins)}`);
  }

  if (referenceCounts) {
    const missingRefs = results.filter((result) => result.referencePageCount === undefined).map((result) => result.sampleId);
    if (missingRefs.length > 0) {
      console.log(`missing refs: ${missingRefs.join(", ")}`);
    }
    if (mismatches > 0 || missingRefs.length > 0) {
      process.exitCode = 1;
    }
  }
}

await main();
