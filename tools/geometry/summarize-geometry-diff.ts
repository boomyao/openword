/**
 * Summarize a geometry diff into actionable buckets.
 *
 * Usage:
 *   bun tools/geometry/summarize-geometry-diff.ts --sample corpus-bid-002
 *   bun tools/geometry/summarize-geometry-diff.ts fixtures/geometry-baselines/<sample>/sample.geometry.diff.json
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import type {
  GeometryDiffReport,
  GeometryMismatch,
} from "../../src/viewer/debug/diff-geometry-snapshots";
import type {
  GeometryBorderSegment,
  GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";

const REPO_ROOT = resolve(import.meta.dir, "../..");
const DEFAULT_BASELINES_DIR = join(REPO_ROOT, "fixtures/geometry-baselines");
const BORDER_PAIR_TOLERANCE_PX = 3;
const GLYPH_ORIGIN_DELTA_TOLERANCE_PX = 0.35;

interface CliArgs {
  diffPath?: string;
  sampleFilter?: string;
  baselinesDir: string;
  expectedPath?: string;
  actualPath?: string;
  json: boolean;
}

interface ParsedSegmentId {
  kind: "tableBorder" | "ruleSegment";
  axis: GeometryBorderSegment["axis"];
  cross: number;
  start: number;
  end: number;
}

interface CountEntry {
  key: string;
  count: number;
}

interface Summary {
  sampleId: string;
  diffPath: string;
  expectedPath?: string;
  actualPath?: string;
  summary: GeometryDiffReport["summary"];
  buckets: CountEntry[];
  entities: CountEntry[];
  fields: CountEntry[];
  pages: CountEntry[];
  lanes: CountEntry[];
  diagnostics: {
    tableBorderNearPairs: number;
    ruleSegmentsCoveredByActualBorders: number;
    glyphLineOriginMismatches: number;
    glyphLineOriginLines: number;
    glyphWidthMetricMismatches: number;
    fontFamilyMismatches: number;
    verticalGeometryMismatches: number;
    structuralPresenceMismatches: number;
  };
  topGlyphOriginDeltas: CountEntry[];
  topPagesByLane: Record<string, CountEntry[]>;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    baselinesDir: DEFAULT_BASELINES_DIR,
    json: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]!;
    if (arg === "--sample") {
      args.sampleFilter = argv[++index];
      continue;
    }
    if (arg.startsWith("--sample=")) {
      args.sampleFilter = arg.slice("--sample=".length);
      continue;
    }
    if (arg === "--baselines-dir") {
      args.baselinesDir = resolve(REPO_ROOT, argv[++index]!);
      continue;
    }
    if (arg.startsWith("--baselines-dir=")) {
      args.baselinesDir = resolve(REPO_ROOT, arg.slice("--baselines-dir=".length));
      continue;
    }
    if (arg === "--expected") {
      args.expectedPath = resolve(REPO_ROOT, argv[++index]!);
      continue;
    }
    if (arg.startsWith("--expected=")) {
      args.expectedPath = resolve(REPO_ROOT, arg.slice("--expected=".length));
      continue;
    }
    if (arg === "--actual") {
      args.actualPath = resolve(REPO_ROOT, argv[++index]!);
      continue;
    }
    if (arg.startsWith("--actual=")) {
      args.actualPath = resolve(REPO_ROOT, arg.slice("--actual=".length));
      continue;
    }
    if (arg === "--json") {
      args.json = true;
      continue;
    }
    if (!arg.startsWith("--") && !args.diffPath) {
      args.diffPath = resolve(REPO_ROOT, arg);
      continue;
    }
    throw new Error(`Unknown argument: ${arg}`);
  }

  return args;
}

function findSampleDir(baselinesDir: string, filter: string): string {
  const exactPath = join(baselinesDir, filter);
  if (existsSync(exactPath)) {
    return exactPath;
  }

  const candidates = new Bun.Glob("*").scanSync({ cwd: baselinesDir, onlyFiles: false });
  const matches = [...candidates].filter((entry) => entry.includes(filter));
  if (matches.length === 0) {
    throw new Error(`No baseline sample matches ${filter} in ${relative(REPO_ROOT, baselinesDir)}`);
  }
  if (matches.length > 1) {
    throw new Error(`Sample filter ${filter} is ambiguous: ${matches.join(", ")}`);
  }
  return join(baselinesDir, matches[0]!);
}

function resolveInputPaths(args: CliArgs): { diffPath: string; expectedPath?: string; actualPath?: string } {
  if (args.sampleFilter) {
    const sampleDir = findSampleDir(args.baselinesDir, args.sampleFilter);
    return {
      diffPath: args.diffPath ?? join(sampleDir, "sample.geometry.diff.json"),
      expectedPath: args.expectedPath ?? join(sampleDir, "sample.geometry.wps.json"),
      actualPath: args.actualPath ?? join(sampleDir, "sample.geometry.ow.json"),
    };
  }

  if (!args.diffPath) {
    throw new Error(
      "Usage: bun tools/geometry/summarize-geometry-diff.ts --sample <sampleId> "
        + "or <sample.geometry.diff.json>",
    );
  }

  const sampleDir = dirname(args.diffPath);
  return {
    diffPath: args.diffPath,
    expectedPath: args.expectedPath ?? join(sampleDir, "sample.geometry.wps.json"),
    actualPath: args.actualPath ?? join(sampleDir, "sample.geometry.ow.json"),
  };
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf-8")) as T;
}

function readSnapshotIfPresent(path: string | undefined): GeometrySnapshot | undefined {
  if (!path || !existsSync(path)) {
    return undefined;
  }
  return readJson<GeometrySnapshot>(path);
}

function countBy<T>(items: T[], getKey: (item: T) => string | number | undefined): CountEntry[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const rawKey = getKey(item);
    if (rawKey === undefined) {
      continue;
    }
    const key = String(rawKey);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((left, right) => right.count - left.count || left.key.localeCompare(right.key, "en"));
}

function parseSegmentId(id: string): ParsedSegmentId | undefined {
  const parts = id.split("|");
  const kind = parts[0];
  if (kind !== "tableBorder" && kind !== "ruleSegment") {
    return undefined;
  }
  const axis = parts[1];
  if (axis !== "horizontal" && axis !== "vertical") {
    return undefined;
  }
  const cross = Number(parts[2]);
  const start = Number(parts[3]);
  const end = Number(parts[4]);
  if (![cross, start, end].every(Number.isFinite)) {
    return undefined;
  }
  return { kind, axis, cross, start, end };
}

function normalizeSegment(segment: GeometryBorderSegment): GeometryBorderSegment {
  return {
    axis: segment.axis,
    cross: segment.cross,
    start: Math.min(segment.start, segment.end),
    end: Math.max(segment.start, segment.end),
  };
}

function segmentsNear(
  left: Pick<GeometryBorderSegment, "axis" | "cross" | "start" | "end">,
  right: Pick<GeometryBorderSegment, "axis" | "cross" | "start" | "end">,
  tolerance: number,
): boolean {
  return left.axis === right.axis
    && Math.abs(left.cross - right.cross) <= tolerance
    && Math.abs(left.start - right.start) <= tolerance
    && Math.abs(left.end - right.end) <= tolerance;
}

function findNearSegment(
  segment: ParsedSegmentId,
  candidates: GeometryBorderSegment[] | undefined,
  tolerance: number,
): boolean {
  return (candidates ?? [])
    .map(normalizeSegment)
    .some((candidate) => segmentsNear(segment, candidate, tolerance));
}

function countTableBorderNearPairs(mismatches: GeometryMismatch[]): number {
  const missing = mismatches
    .filter((mismatch) =>
      mismatch.bucket === "structural"
      && mismatch.entity === "tableBorder"
      && mismatch.field === "presence"
      && mismatch.expected === 1
      && mismatch.actual === 0
    );
  const extra = mismatches
    .filter((mismatch) =>
      mismatch.bucket === "structural"
      && mismatch.entity === "tableBorder"
      && mismatch.field === "presence"
      && mismatch.expected === 0
      && mismatch.actual === 1
    );
  const usedExtra = new Set<number>();
  let pairs = 0;

  for (const missingItem of missing) {
    const missingSegment = parseSegmentId(missingItem.id);
    if (!missingSegment) {
      continue;
    }
    const extraIndex = extra.findIndex((extraItem, index) => {
      if (usedExtra.has(index) || extraItem.pageIndex !== missingItem.pageIndex) {
        return false;
      }
      const extraSegment = parseSegmentId(extraItem.id);
      return !!extraSegment && segmentsNear(missingSegment, extraSegment, BORDER_PAIR_TOLERANCE_PX);
    });
    if (extraIndex >= 0) {
      usedExtra.add(extraIndex);
      pairs += 1;
    }
  }

  return pairs;
}

function countRuleSegmentsCoveredByActualBorders(
  mismatches: GeometryMismatch[],
  actualSnapshot: GeometrySnapshot | undefined,
): number {
  if (!actualSnapshot) {
    return 0;
  }
  const pages = new Map(actualSnapshot.pages.map((page) => [page.pageIndex, page]));
  let count = 0;
  for (const mismatch of mismatches) {
    if (
      mismatch.bucket !== "structural"
      || mismatch.entity !== "ruleSegment"
      || mismatch.field !== "presence"
      || mismatch.expected !== 1
      || mismatch.actual !== 0
      || mismatch.pageIndex === undefined
    ) {
      continue;
    }
    const segment = parseSegmentId(mismatch.id);
    if (!segment) {
      continue;
    }
    const actualPage = pages.get(mismatch.pageIndex);
    if (findNearSegment(segment, actualPage?.tableBorderSegments, BORDER_PAIR_TOLERANCE_PX)) {
      count += 1;
    }
  }
  return count;
}

function groupGlyphXMismatchesByLine(mismatches: GeometryMismatch[]): Map<string, GeometryMismatch[]> {
  const groups = new Map<string, GeometryMismatch[]>();
  for (const mismatch of mismatches) {
    if (
      mismatch.bucket !== "charGeometry"
      || mismatch.entity !== "line"
      || !/^glyphGroups\[\d+\]\.x$/.test(mismatch.field)
      || typeof mismatch.delta !== "number"
    ) {
      continue;
    }
    const bucket = groups.get(mismatch.id);
    if (bucket) {
      bucket.push(mismatch);
    } else {
      groups.set(mismatch.id, [mismatch]);
    }
  }
  return groups;
}

function collectGlyphLineOriginMismatchIds(mismatches: GeometryMismatch[]): Set<string> {
  const originLineIds = new Set<string>();
  for (const [lineId, lineMismatches] of groupGlyphXMismatchesByLine(mismatches)) {
    if (lineMismatches.length < 2) {
      continue;
    }
    const deltas = lineMismatches.map((mismatch) => mismatch.delta as number);
    const min = Math.min(...deltas);
    const max = Math.max(...deltas);
    if (max - min <= GLYPH_ORIGIN_DELTA_TOLERANCE_PX) {
      originLineIds.add(lineId);
    }
  }
  return originLineIds;
}

function summarizeGlyphOriginDeltas(mismatches: GeometryMismatch[], originLineIds: Set<string>): CountEntry[] {
  return countBy(
    mismatches.filter((mismatch) =>
      originLineIds.has(mismatch.id)
      && mismatch.bucket === "charGeometry"
      && /^glyphGroups\[\d+\]\.x$/.test(mismatch.field)
      && typeof mismatch.delta === "number"
    ),
    (mismatch) => `${Math.round((mismatch.delta as number) * 2) / 2}px`,
  ).slice(0, 8);
}

function isVerticalGeometryField(field: string): boolean {
  return field.endsWith(".top")
    || field.endsWith(".bottom")
    || field === "baseline"
    || field === "rect.top"
    || field === "rect.bottom"
    || field === "rect.height"
    || field === "contentRect.top"
    || field === "contentRect.bottom"
    || field === "lineBoxRect.top"
    || field === "lineBoxRect.bottom"
    || field === "renderedTextRect.top"
    || field === "renderedTextRect.bottom";
}

function classifyMismatch(
  mismatch: GeometryMismatch,
  glyphOriginLineIds: ReadonlySet<string>,
  pairedTableBorderIds: ReadonlySet<string>,
  coveredRuleSegmentIds: ReadonlySet<string>,
): string {
  if (pairedTableBorderIds.has(mismatch.id)) {
    return "standard:border-coordinate";
  }
  if (coveredRuleSegmentIds.has(mismatch.id)) {
    return "standard:rule-vs-table-border";
  }
  if (
    mismatch.bucket === "charGeometry"
    && glyphOriginLineIds.has(mismatch.id)
    && /^glyphGroups\[\d+\]\.x$/.test(mismatch.field)
  ) {
    return "standard:glyph-line-origin";
  }
  if (mismatch.field.includes("fontFamily")) {
    return "font:family";
  }
  if (mismatch.bucket === "charGeometry" && /widthSum|gapX|glyphGroups\.length/.test(mismatch.field)) {
    return "font-or-spacing:glyph-metrics";
  }
  if (mismatch.bucket === "geometry" && isVerticalGeometryField(mismatch.field)) {
    return "layout:vertical-flow";
  }
  if (mismatch.bucket === "geometry" && /left|right|start|end|cross/.test(mismatch.field)) {
    return "layout:horizontal-or-border";
  }
  if (mismatch.bucket === "structural" && mismatch.field === "presence" && mismatch.entity === "ruleSegment") {
    return "standard:rule-segment-presence";
  }
  if (mismatch.bucket === "structural" && mismatch.field === "presence" && mismatch.entity === "tableBorder") {
    return "layout-or-standard:border-presence";
  }
  if (mismatch.bucket === "structural" && mismatch.field === "presence") {
    return "layout:presence";
  }
  if (mismatch.bucket === "weak-match") {
    return "standard:matching-identity";
  }
  return `${mismatch.bucket}:other`;
}

function collectPairedTableBorderIds(mismatches: GeometryMismatch[]): Set<string> {
  const missing = mismatches
    .filter((mismatch) =>
      mismatch.bucket === "structural"
      && mismatch.entity === "tableBorder"
      && mismatch.field === "presence"
      && mismatch.expected === 1
      && mismatch.actual === 0
    );
  const extra = mismatches
    .filter((mismatch) =>
      mismatch.bucket === "structural"
      && mismatch.entity === "tableBorder"
      && mismatch.field === "presence"
      && mismatch.expected === 0
      && mismatch.actual === 1
    );
  const ids = new Set<string>();
  const usedExtra = new Set<number>();

  for (const missingItem of missing) {
    const missingSegment = parseSegmentId(missingItem.id);
    if (!missingSegment) {
      continue;
    }
    const extraIndex = extra.findIndex((extraItem, index) => {
      if (usedExtra.has(index) || extraItem.pageIndex !== missingItem.pageIndex) {
        return false;
      }
      const extraSegment = parseSegmentId(extraItem.id);
      return !!extraSegment && segmentsNear(missingSegment, extraSegment, BORDER_PAIR_TOLERANCE_PX);
    });
    if (extraIndex >= 0) {
      usedExtra.add(extraIndex);
      ids.add(missingItem.id);
      ids.add(extra[extraIndex]!.id);
    }
  }
  return ids;
}

function collectCoveredRuleSegmentIds(
  mismatches: GeometryMismatch[],
  actualSnapshot: GeometrySnapshot | undefined,
): Set<string> {
  const ids = new Set<string>();
  if (!actualSnapshot) {
    return ids;
  }
  const pages = new Map(actualSnapshot.pages.map((page) => [page.pageIndex, page]));
  for (const mismatch of mismatches) {
    if (
      mismatch.bucket !== "structural"
      || mismatch.entity !== "ruleSegment"
      || mismatch.field !== "presence"
      || mismatch.expected !== 1
      || mismatch.actual !== 0
      || mismatch.pageIndex === undefined
    ) {
      continue;
    }
    const segment = parseSegmentId(mismatch.id);
    if (!segment) {
      continue;
    }
    const actualPage = pages.get(mismatch.pageIndex);
    if (findNearSegment(segment, actualPage?.tableBorderSegments, BORDER_PAIR_TOLERANCE_PX)) {
      ids.add(mismatch.id);
    }
  }
  return ids;
}

function buildSummary(
  report: GeometryDiffReport,
  diffPath: string,
  expectedPath: string | undefined,
  actualPath: string | undefined,
  actualSnapshot: GeometrySnapshot | undefined,
): Summary {
  const glyphOriginLineIds = collectGlyphLineOriginMismatchIds(report.mismatches);
  const pairedTableBorderIds = collectPairedTableBorderIds(report.mismatches);
  const coveredRuleSegmentIds = collectCoveredRuleSegmentIds(report.mismatches, actualSnapshot);
  const lanesByMismatch = new Map<GeometryMismatch, string>();
  for (const mismatch of report.mismatches) {
    lanesByMismatch.set(
      mismatch,
      classifyMismatch(mismatch, glyphOriginLineIds, pairedTableBorderIds, coveredRuleSegmentIds),
    );
  }

  const lanes = countBy(report.mismatches, (mismatch) => lanesByMismatch.get(mismatch));
  const topPagesByLane: Record<string, CountEntry[]> = {};
  for (const lane of lanes.slice(0, 8)) {
    topPagesByLane[lane.key] = countBy(
      report.mismatches.filter((mismatch) => lanesByMismatch.get(mismatch) === lane.key),
      (mismatch) => mismatch.pageIndex,
    ).slice(0, 8);
  }

  return {
    sampleId: report.sampleId,
    diffPath: relative(REPO_ROOT, diffPath),
    expectedPath: expectedPath && existsSync(expectedPath) ? relative(REPO_ROOT, expectedPath) : undefined,
    actualPath: actualPath && existsSync(actualPath) ? relative(REPO_ROOT, actualPath) : undefined,
    summary: report.summary,
    buckets: countBy(report.mismatches, (mismatch) => mismatch.bucket),
    entities: countBy(report.mismatches, (mismatch) => mismatch.entity),
    fields: countBy(report.mismatches, (mismatch) => `${mismatch.entity}.${mismatch.field}`).slice(0, 20),
    pages: countBy(report.mismatches, (mismatch) => mismatch.pageIndex).slice(0, 20),
    lanes,
    diagnostics: {
      tableBorderNearPairs: countTableBorderNearPairs(report.mismatches),
      ruleSegmentsCoveredByActualBorders: countRuleSegmentsCoveredByActualBorders(report.mismatches, actualSnapshot),
      glyphLineOriginMismatches: report.mismatches.filter((mismatch) =>
        glyphOriginLineIds.has(mismatch.id)
        && mismatch.bucket === "charGeometry"
        && /^glyphGroups\[\d+\]\.x$/.test(mismatch.field)
      ).length,
      glyphLineOriginLines: glyphOriginLineIds.size,
      glyphWidthMetricMismatches: report.mismatches.filter((mismatch) =>
        mismatch.bucket === "charGeometry" && /widthSum|gapX|glyphGroups\.length/.test(mismatch.field)
      ).length,
      fontFamilyMismatches: report.mismatches.filter((mismatch) => mismatch.field.includes("fontFamily")).length,
      verticalGeometryMismatches: report.mismatches.filter((mismatch) =>
        mismatch.bucket === "geometry" && isVerticalGeometryField(mismatch.field)
      ).length,
      structuralPresenceMismatches: report.mismatches.filter((mismatch) =>
        mismatch.bucket === "structural" && mismatch.field === "presence"
      ).length,
    },
    topGlyphOriginDeltas: summarizeGlyphOriginDeltas(report.mismatches, glyphOriginLineIds),
    topPagesByLane,
  };
}

function formatEntries(entries: CountEntry[], limit = 10): string {
  if (entries.length === 0) {
    return "  (none)";
  }
  return entries.slice(0, limit).map((entry) => `  ${entry.count.toString().padStart(5)}  ${entry.key}`).join("\n");
}

function printSummary(summary: Summary): void {
  console.log(`Geometry diff taxonomy: ${summary.sampleId}`);
  console.log(`diff=${summary.diffPath}`);
  if (summary.expectedPath) console.log(`expected=${summary.expectedPath}`);
  if (summary.actualPath) console.log(`actual=${summary.actualPath}`);
  console.log("");
  console.log("Summary");
  console.log(`  pages=${summary.summary.pageCountExpected}/${summary.summary.pageCountActual}`);
  console.log(`  structural=${summary.summary.structuralMismatchCount}`);
  console.log(`  pageAnchor=${summary.summary.pageAnchorMismatchCount}`);
  console.log(`  geometry=${summary.summary.geometryMismatchCount}`);
  console.log(`  charGeometry=${summary.summary.charGeometryMismatchCount}`);
  console.log(`  weak=${summary.summary.weakMatchCount}`);
  console.log("");
  console.log("Lanes");
  console.log(formatEntries(summary.lanes, 20));
  console.log("");
  console.log("Diagnostics");
  console.log(`  tableBorderNearPairs=${summary.diagnostics.tableBorderNearPairs}`);
  console.log(`  ruleSegmentsCoveredByActualBorders=${summary.diagnostics.ruleSegmentsCoveredByActualBorders}`);
  console.log(
    `  glyphLineOrigin=${summary.diagnostics.glyphLineOriginMismatches}`
      + ` mismatches across ${summary.diagnostics.glyphLineOriginLines} lines`,
  );
  console.log(`  glyphWidthMetric=${summary.diagnostics.glyphWidthMetricMismatches}`);
  console.log(`  fontFamily=${summary.diagnostics.fontFamilyMismatches}`);
  console.log(`  verticalGeometry=${summary.diagnostics.verticalGeometryMismatches}`);
  console.log(`  structuralPresence=${summary.diagnostics.structuralPresenceMismatches}`);
  console.log("");
  console.log("Top fields");
  console.log(formatEntries(summary.fields, 20));
  console.log("");
  console.log("Top pages");
  console.log(formatEntries(summary.pages, 20));
  if (summary.topGlyphOriginDeltas.length > 0) {
    console.log("");
    console.log("Top glyph-origin deltas");
    console.log(formatEntries(summary.topGlyphOriginDeltas, 8));
  }
  console.log("");
  console.log("Top pages by lane");
  for (const [lane, pages] of Object.entries(summary.topPagesByLane)) {
    console.log(`  ${lane}: ${pages.map((entry) => `p${entry.key}:${entry.count}`).join(", ")}`);
  }
}

const args = parseArgs(process.argv.slice(2));
const paths = resolveInputPaths(args);
const report = readJson<GeometryDiffReport>(paths.diffPath);
const actualSnapshot = readSnapshotIfPresent(paths.actualPath);
const summary = buildSummary(report, paths.diffPath, paths.expectedPath, paths.actualPath, actualSnapshot);

if (args.json) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  printSummary(summary);
}
