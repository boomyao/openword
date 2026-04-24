/**
 * Batch geometry diff: compare WPS baselines against OpenWord layout output.
 *
 * Usage:
 *   bun tools/geometry/batch-geometry-diff.ts [--baselines-dir <dir>] [--sample <sampleId>]
 *     [--fail-on-issues] [--fail-on-regression] [--write-regression-lock]
 *
 * For each WPS baseline found, generates the OpenWord geometry snapshot
 * for the matching corpus file, then diffs them.
 */
import { readdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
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
import type {
  GeometryBorderSegment,
  GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";
import { Glob } from "bun";

const REPO_ROOT = resolve(import.meta.dir, "../..");
const DEFAULT_BASELINES_DIR = join(REPO_ROOT, "fixtures/geometry-baselines");
const DEFAULT_REGRESSION_LOCK_PATH = join(DEFAULT_BASELINES_DIR, "regression-lock.json");
const BORDER_OVERDRAW_GROUP_TOLERANCE_PX = 0.05;
const BORDER_OVERDRAW_LOCK_TOLERANCE_PX = 1.25;

interface RegressionMetrics {
  pageCountExpected: number;
  pageCountActual: number;
  structural: number;
  pageAnchor: number;
  geometry: number;
  charGeometry: number;
  weak: number;
  unexpectedTableBorderOverdraw: number;
}

interface RegressionLockFile {
  version: 1;
  samples: Record<string, RegressionMetrics>;
}

interface BorderOverdrawIssue {
  pageIndex: number;
  axis: GeometryBorderSegment["axis"];
  cross: number;
  start: number;
  end: number;
}

// Parse CLI args
let baselinesDir = DEFAULT_BASELINES_DIR;
const sampleFilters: string[] = [];
let failOnIssues = false;
let failOnRegression = false;
let writeRegressionLock = false;
let regressionLockPath = DEFAULT_REGRESSION_LOCK_PATH;
let checkTableBorderOverdraw = true;

for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--baselines-dir" && process.argv[i + 1]) {
    baselinesDir = resolve(REPO_ROOT, process.argv[++i]!);
  } else if (process.argv[i] === "--sample" && process.argv[i + 1]) {
    sampleFilters.push(...process.argv[++i]!.split(",").map((part) => part.trim()).filter(Boolean));
  } else if (process.argv[i] === "--fail-on-issues") {
    failOnIssues = true;
  } else if (process.argv[i] === "--fail-on-regression") {
    failOnRegression = true;
  } else if (process.argv[i] === "--write-regression-lock") {
    writeRegressionLock = true;
  } else if (process.argv[i] === "--regression-lock" && process.argv[i + 1]) {
    regressionLockPath = resolve(REPO_ROOT, process.argv[++i]!);
  } else if (process.argv[i] === "--no-table-border-overdraw-check") {
    checkTableBorderOverdraw = false;
  }
}

const regressionLock: RegressionLockFile | null = failOnRegression
  ? loadRegressionLock(regressionLockPath)
  : null;

// Find all WPS baseline files
const baselineDirs = readdirSync(baselinesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .filter((name) => sampleFilters.length === 0 || sampleFilters.some((filter) => name.includes(filter)))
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

function loadRegressionLock(lockPath: string): RegressionLockFile {
  if (!existsSync(lockPath)) {
    throw new Error(`Regression lock not found: ${relative(REPO_ROOT, lockPath)}`);
  }
  const lock = JSON.parse(readFileSync(lockPath, "utf-8")) as RegressionLockFile;
  if (lock.version !== 1 || !lock.samples || typeof lock.samples !== "object") {
    throw new Error(`Unsupported regression lock format: ${relative(REPO_ROOT, lockPath)}`);
  }
  return lock;
}

function normalizeBorderSegment(segment: GeometryBorderSegment): GeometryBorderSegment {
  return {
    axis: segment.axis,
    start: Math.min(segment.start, segment.end),
    end: Math.max(segment.start, segment.end),
    cross: segment.cross,
  };
}

function collectTableBorderOverdrawIssues(snapshot: GeometrySnapshot): BorderOverdrawIssue[] {
  const issues: BorderOverdrawIssue[] = [];
  const seen = new Set<string>();
  for (const page of snapshot.pages) {
    const tableBorderSegments = page.tableBorderSegments ?? [];
    for (const axis of ["horizontal", "vertical"] as const) {
      const segments = tableBorderSegments
        .filter((segment) => segment.axis === axis)
        .map(normalizeBorderSegment)
        .filter((segment) => segment.end - segment.start > BORDER_OVERDRAW_GROUP_TOLERANCE_PX)
        .sort((a, b) => a.cross - b.cross || a.start - b.start || a.end - b.end);
      const groups: { cross: number; segments: GeometryBorderSegment[] }[] = [];
      for (const segment of segments) {
        const group = groups.find((candidate) =>
          Math.abs(candidate.cross - segment.cross) <= BORDER_OVERDRAW_GROUP_TOLERANCE_PX
        );
        if (group) {
          group.segments.push(segment);
        } else {
          groups.push({ cross: segment.cross, segments: [segment] });
        }
      }

      for (const group of groups) {
        const sortedSegments = group.segments.sort((a, b) => a.start - b.start || a.end - b.end);
        for (let i = 0; i < sortedSegments.length; i += 1) {
          const current = sortedSegments[i]!;
          for (let j = i + 1; j < sortedSegments.length; j += 1) {
            const next = sortedSegments[j]!;
            if (next.start >= current.end - BORDER_OVERDRAW_GROUP_TOLERANCE_PX) {
              break;
            }
            const start = Math.max(current.start, next.start);
            const end = Math.min(current.end, next.end);
            if (end - start <= BORDER_OVERDRAW_GROUP_TOLERANCE_PX) {
              continue;
            }
            const issue = {
              pageIndex: page.pageIndex,
              axis,
              cross: (current.cross + next.cross) / 2,
              start,
              end,
            };
            const key = [
              issue.pageIndex,
              issue.axis,
              issue.cross.toFixed(1),
              issue.start.toFixed(1),
              issue.end.toFixed(1),
            ].join("|");
            if (!seen.has(key)) {
              seen.add(key);
              issues.push(issue);
            }
          }
        }
      }
    }
  }
  return issues;
}

function isSameOverdrawIssue(a: BorderOverdrawIssue, b: BorderOverdrawIssue): boolean {
  return a.pageIndex === b.pageIndex
    && a.axis === b.axis
    && Math.abs(a.cross - b.cross) <= BORDER_OVERDRAW_LOCK_TOLERANCE_PX
    && Math.abs(a.start - b.start) <= BORDER_OVERDRAW_LOCK_TOLERANCE_PX
    && Math.abs(a.end - b.end) <= BORDER_OVERDRAW_LOCK_TOLERANCE_PX;
}

function findUnexpectedTableBorderOverdraw(
  expectedSnapshot: GeometrySnapshot,
  actualSnapshot: GeometrySnapshot,
): BorderOverdrawIssue[] {
  const expectedIssues = collectTableBorderOverdrawIssues(expectedSnapshot);
  return collectTableBorderOverdrawIssues(actualSnapshot)
    .filter((actualIssue) => !expectedIssues.some((expectedIssue) =>
      isSameOverdrawIssue(actualIssue, expectedIssue)
    ));
}

function buildRegressionMetrics(
  wpsBaseline: GeometrySnapshot,
  owSnapshot: GeometrySnapshot,
  report: ReturnType<typeof diffGeometrySnapshots>,
): RegressionMetrics {
  return {
    pageCountExpected: report.summary.pageCountExpected,
    pageCountActual: report.summary.pageCountActual,
    structural: report.summary.structuralMismatchCount,
    pageAnchor: report.summary.pageAnchorMismatchCount,
    geometry: report.summary.geometryMismatchCount,
    charGeometry: report.summary.charGeometryMismatchCount,
    weak: report.summary.weakMatchCount,
    unexpectedTableBorderOverdraw: checkTableBorderOverdraw
      ? findUnexpectedTableBorderOverdraw(wpsBaseline, owSnapshot).length
      : 0,
  };
}

function findRegressionMessages(
  sampleId: string,
  metrics: RegressionMetrics,
  lock: RegressionLockFile,
): string[] {
  const locked = lock.samples[sampleId];
  if (!locked) {
    return [`${sampleId}: missing from regression lock`];
  }
  const messages: string[] = [];
  if (metrics.pageCountExpected !== locked.pageCountExpected || metrics.pageCountActual !== locked.pageCountActual) {
    messages.push(
      `${sampleId}: pageCount ${locked.pageCountExpected}/${locked.pageCountActual} -> ${metrics.pageCountExpected}/${metrics.pageCountActual}`,
    );
  }
  const metricKeys = [
    "structural",
    "pageAnchor",
    "geometry",
    "charGeometry",
    "weak",
    "unexpectedTableBorderOverdraw",
  ] as const;
  for (const key of metricKeys) {
    if (metrics[key] > locked[key]) {
      messages.push(`${sampleId}: ${key} regressed ${locked[key]} -> ${metrics[key]}`);
    }
  }
  return messages;
}

const xmlParser = await createXmldomXmlParser();

let totalBaselines = 0;
let totalMatched = 0;
let totalOk = 0;
let totalGeometryMismatch = 0;
let totalStructuralMismatch = 0;
let totalCharGeometryMismatch = 0;
let totalUnexpectedTableBorderOverdraw = 0;
let totalLegacySkipped = 0;
let totalRegressionIssues = 0;
const summaries: {
  sampleId: string;
  ok: boolean;
  regressionOk: boolean;
  structural: number;
  pageAnchor: number;
  geometry: number;
  charGeometry: number;
  weak: number;
  unexpectedTableBorderOverdraw: number;
  pageCount: number;
}[] = [];
const regressionSamples: Record<string, RegressionMetrics> = {};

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
    const regressionMetrics = buildRegressionMetrics(wpsBaseline, owSnapshot, report);
    const overdrawIssues = checkTableBorderOverdraw
      ? findUnexpectedTableBorderOverdraw(wpsBaseline, owSnapshot)
      : [];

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
    if (overdrawIssues.length > 0) {
      totalUnexpectedTableBorderOverdraw += overdrawIssues.length;
      const preview = overdrawIssues.slice(0, 3)
        .map((issue) => `${issue.axis}@p${issue.pageIndex}:${issue.cross.toFixed(2)} ${issue.start.toFixed(2)}-${issue.end.toFixed(2)}`)
        .join("; ");
      console.log(`! ${sampleId}: unexpected table-border overdraw=${overdrawIssues.length}${preview ? ` (${preview})` : ""}`);
    }

    const regressionMessages = regressionLock
      ? findRegressionMessages(sampleId, regressionMetrics, regressionLock)
      : [];
    if (regressionMessages.length > 0) {
      totalRegressionIssues += regressionMessages.length;
      for (const message of regressionMessages) {
        console.log(`REGRESSION ${message}`);
      }
    }
    regressionSamples[sampleId] = regressionMetrics;

    summaries.push({
      sampleId,
      ok: report.ok,
      regressionOk: regressionMessages.length === 0,
      structural: report.summary.structuralMismatchCount,
      pageAnchor: report.summary.pageAnchorMismatchCount,
      geometry: report.summary.geometryMismatchCount,
      charGeometry: report.summary.charGeometryMismatchCount,
      weak: report.summary.weakMatchCount,
      unexpectedTableBorderOverdraw: overdrawIssues.length,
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
console.log(`Unexpected table-border overdraw: ${totalUnexpectedTableBorderOverdraw}`);
if (regressionLock) {
  console.log(`Regression lock: ${relative(REPO_ROOT, regressionLockPath)}`);
  console.log(`Regression issues: ${totalRegressionIssues}`);
}

if (writeRegressionLock) {
  const lock: RegressionLockFile = {
    version: 1,
    samples: Object.fromEntries(Object.entries(regressionSamples).sort(([a], [b]) => a.localeCompare(b))),
  };
  writeFileSync(regressionLockPath, JSON.stringify(lock, null, 2) + "\n", "utf-8");
  console.log(`Wrote regression lock to ${relative(REPO_ROOT, regressionLockPath)}`);
}

if (summaries.filter((s) => !s.ok).length > 0) {
  console.log("\n=== SAMPLES WITH ISSUES ===");
  for (const s of summaries.filter((s) => !s.ok).sort((a, b) => b.structural + b.geometry - a.structural - a.geometry)) {
    console.log(`  ${s.sampleId}: structural=${s.structural} pageAnchor=${s.pageAnchor} geometry=${s.geometry} charGeometry=${s.charGeometry} weak=${s.weak}`);
  }
}

if (summaries.some((s) => s.unexpectedTableBorderOverdraw > 0)) {
  console.log("\n=== SAMPLES WITH TABLE-BORDER OVERDRAW ===");
  for (const s of summaries.filter((s) => s.unexpectedTableBorderOverdraw > 0).sort((a, b) =>
    b.unexpectedTableBorderOverdraw - a.unexpectedTableBorderOverdraw
  )) {
    console.log(`  ${s.sampleId}: unexpectedTableBorderOverdraw=${s.unexpectedTableBorderOverdraw}`);
  }
}

if (failOnIssues && summaries.some((s) => !s.ok || s.unexpectedTableBorderOverdraw > 0)) {
  process.exitCode = 1;
}
if (failOnRegression && totalRegressionIssues > 0) {
  process.exitCode = 1;
}
