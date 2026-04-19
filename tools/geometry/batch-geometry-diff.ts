/**
 * Batch geometry diff: compare WPS baselines against OpenWord layout output.
 *
 * Usage:
 *   bun tools/geometry/batch-geometry-diff.ts [--baselines-dir <dir>] [--sample <sampleId>]
 *
 * For each WPS baseline found, generates the OpenWord geometry snapshot
 * for the matching corpus file, then diffs them.
 */
import { readdirSync, readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve, relative } from "node:path";

import { getCorpusSampleId } from "../../src/corpus/sample-id";
import { importDocxFromZip } from "../../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../../src/viewer/document/layout-document";
import {
  exportGeometrySnapshotFromPages,
  isCurrentStrictGeometrySnapshot,
  describeGeometrySnapshotStandard,
} from "../../src/viewer/debug/export-geometry-snapshot";
import { diffGeometrySnapshots } from "../../src/viewer/debug/diff-geometry-snapshots";
import { collectRequestedFontNames } from "../../src/viewer/font/collect-requested-font-names";
import { createNodeWpsFontMeasurer } from "../../src/viewer/font/node-wps-font-measurer";
import {
  preloadWpsWebFontMetricsForRequestedNames,
} from "../../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../../src/viewer/layout/document-layouter";
import type { GeometrySnapshot } from "../../src/viewer/debug/export-geometry-snapshot";
import { Glob } from "bun";

const REPO_ROOT = resolve(import.meta.dir, "../..");
const DEFAULT_BASELINES_DIR = join(REPO_ROOT, "fixtures/geometry-baselines");

// Parse CLI args
let baselinesDir = DEFAULT_BASELINES_DIR;
let sampleFilter: string | null = null;

for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--baselines-dir" && process.argv[i + 1]) {
    baselinesDir = resolve(REPO_ROOT, process.argv[++i]!);
  } else if (process.argv[i] === "--sample" && process.argv[i + 1]) {
    sampleFilter = process.argv[++i]!;
  }
}

// Find all WPS baseline files
const baselineDirs = readdirSync(baselinesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .filter((name) => !sampleFilter || name.includes(sampleFilter))
  .sort();

if (baselineDirs.length === 0) {
  console.log("No WPS baselines found in " + relative(REPO_ROOT, baselinesDir));
  console.log("Run the capture server and capture some baselines first.");
  process.exit(0);
}

// Find matching corpus files
async function findCorpusFile(sampleId: string): Promise<string | null> {
  const glob = new Glob("raw/docx/**/*.docx");
  for await (const file of glob.scan(REPO_ROOT)) {
    const fileSampleId = getCorpusSampleId(file);
    if (fileSampleId === sampleId || file.includes(sampleId)) {
      return join(REPO_ROOT, file);
    }
  }
  return null;
}

const xmlParser = await createXmldomXmlParser();

let totalBaselines = 0;
let totalMatched = 0;
let totalOk = 0;
let totalGeometryMismatch = 0;
let totalStructuralMismatch = 0;
let totalCharGeometryMismatch = 0;
let totalLegacySkipped = 0;
const summaries: {
  sampleId: string;
  ok: boolean;
  structural: number;
  geometry: number;
  charGeometry: number;
  weak: number;
  pageCount: number;
}[] = [];

for (const dirName of baselineDirs) {
  const wpsBaselinePath = join(baselinesDir, dirName, "sample.geometry.wps.json");
  if (!existsSync(wpsBaselinePath)) continue;

  totalBaselines++;
  const wpsBaseline = JSON.parse(readFileSync(wpsBaselinePath, "utf-8")) as GeometrySnapshot;
  if (!isCurrentStrictGeometrySnapshot(wpsBaseline)) {
    totalLegacySkipped++;
    console.log(`⊘ ${dirName}: skipped legacy baseline (${describeGeometrySnapshotStandard(wpsBaseline)})`);
    continue;
  }
  const sampleId = wpsBaseline.sampleId || dirName;

  // Find corpus file
  const corpusPath = await findCorpusFile(sampleId);
  if (!corpusPath) {
    console.log(`⊘ ${sampleId}: no corpus file found`);
    continue;
  }

  totalMatched++;

  try {
    // Generate OpenWord layout
    const reader = createNodeZipReader(corpusPath);
    const imported = await importDocxFromZip(reader, { xmlParser });
    const { wpsOutput } = convertDocumentIRToWps(imported.document);
    const layoutDoc = createLayoutDocument(wpsOutput);
    const requestedFontNames = collectRequestedFontNames(layoutDoc);
    await preloadWpsWebFontMetricsForRequestedNames(requestedFontNames);

    const measurer = await createNodeWpsFontMeasurer({
      fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
    });
    const layouter = new DocumentLayouter(layoutDoc, measurer);
    const pages = layouter.layoutAll();

    const owSnapshot = exportGeometrySnapshotFromPages(pages, {
      sampleId: getCorpusSampleId(relative(REPO_ROOT, corpusPath)),
      sourcePath: relative(REPO_ROOT, corpusPath),
      documentText: layoutDoc.text,
      layoutDocument: layoutDoc,
    });

    // Save OW snapshot
    const owPath = join(baselinesDir, dirName, "sample.geometry.ow.json");
    writeFileSync(owPath, JSON.stringify(owSnapshot, null, 2) + "\n", "utf-8");

    // Diff
    const report = diffGeometrySnapshots(wpsBaseline as any, owSnapshot as any);

    // Save diff
    const diffPath = join(baselinesDir, dirName, "sample.geometry.diff.json");
    writeFileSync(diffPath, JSON.stringify(report, null, 2) + "\n", "utf-8");

    if (report.ok) {
      totalOk++;
      console.log(`✓ ${sampleId}: OK (${wpsBaseline.pageCount} pages)`);
    } else {
      totalGeometryMismatch += report.summary.geometryMismatchCount;
      totalStructuralMismatch += report.summary.structuralMismatchCount;
      totalCharGeometryMismatch += report.summary.charGeometryMismatchCount;
      console.log(`✗ ${sampleId}: ${report.summary.structuralMismatchCount} structural, ${report.summary.geometryMismatchCount} geometry, ${report.summary.charGeometryMismatchCount} charGeometry, ${report.summary.weakMatchCount} weak`);
    }

    summaries.push({
      sampleId,
      ok: report.ok,
      structural: report.summary.structuralMismatchCount,
      geometry: report.summary.geometryMismatchCount,
      charGeometry: report.summary.charGeometryMismatchCount,
      weak: report.summary.weakMatchCount,
      pageCount: wpsBaseline.pageCount,
    });
  } catch (e: any) {
    console.log(`✗ ${sampleId}: ERROR - ${e.message?.substring(0, 80)}`);
  }
}

console.log("\n=== GEOMETRY DIFF SUMMARY ===");
console.log(`Baselines found: ${totalBaselines}`);
console.log(`Corpus matched: ${totalMatched}`);
console.log(`Geometry OK: ${totalOk} / ${totalMatched}`);
console.log(`Legacy baselines skipped: ${totalLegacySkipped}`);
console.log(`Structural mismatches: ${totalStructuralMismatch}`);
console.log(`Geometry mismatches: ${totalGeometryMismatch}`);
console.log(`CharGeometry mismatches: ${totalCharGeometryMismatch}`);

if (summaries.filter((s) => !s.ok).length > 0) {
  console.log("\n=== SAMPLES WITH ISSUES ===");
  for (const s of summaries.filter((s) => !s.ok).sort((a, b) => b.structural + b.geometry - a.structural - a.geometry)) {
    console.log(`  ${s.sampleId}: structural=${s.structural} geometry=${s.geometry} charGeometry=${s.charGeometry} weak=${s.weak}`);
  }
}
