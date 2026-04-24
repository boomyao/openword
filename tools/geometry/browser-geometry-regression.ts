#!/usr/bin/env bun
/**
 * Browser geometry regression guard.
 *
 * This is the alignment gate used after sample-specific fixes: it re-captures
 * OW geometry through the browser renderer, diffs it against the WPS baseline,
 * then fails if any metric is worse than fixtures/geometry-baselines/regression-lock.json.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, relative, resolve } from "node:path";

import { Glob } from "bun";
import { getCorpusSampleId } from "../../src/corpus/sample-id";
import type {
  GeometryBorderSegment,
  GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";
import type { GeometryDiffReport } from "../../src/viewer/debug/diff-geometry-snapshots";

const REPO_ROOT = resolve(import.meta.dir, "../..");
const DEFAULT_BASELINES_DIR = join(REPO_ROOT, "fixtures/geometry-baselines");
const DEFAULT_REGRESSION_LOCK_PATH = join(DEFAULT_BASELINES_DIR, "regression-lock.json");
const DEFAULT_VIEWER_URL = "http://127.0.0.1:3100/";
const BORDER_OVERDRAW_GROUP_TOLERANCE_PX = 0.05;
const BORDER_OVERDRAW_LOCK_TOLERANCE_PX = 1.25;

interface CliArgs {
  baselinesDir: string;
  samples: string[];
  viewerUrl: string;
  regressionLockPath: string;
  writeRegressionLock: boolean;
  failOnIssues: boolean;
}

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

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    baselinesDir: DEFAULT_BASELINES_DIR,
    samples: [],
    viewerUrl: DEFAULT_VIEWER_URL,
    regressionLockPath: DEFAULT_REGRESSION_LOCK_PATH,
    writeRegressionLock: false,
    failOnIssues: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]!;
    if (arg === "--baselines-dir" && argv[index + 1]) {
      args.baselinesDir = resolve(REPO_ROOT, argv[++index]!);
    } else if (arg === "--sample" && argv[index + 1]) {
      args.samples.push(...argv[++index]!.split(",").map((part) => part.trim()).filter(Boolean));
    } else if (arg === "--viewer-url" && argv[index + 1]) {
      args.viewerUrl = argv[++index]!;
    } else if (arg === "--regression-lock" && argv[index + 1]) {
      args.regressionLockPath = resolve(REPO_ROOT, argv[++index]!);
    } else if (arg === "--write-regression-lock") {
      args.writeRegressionLock = true;
    } else if (arg === "--fail-on-issues") {
      args.failOnIssues = true;
    }
  }

  return args;
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf-8")) as T;
}

function getBaselineDirs(args: CliArgs): string[] {
  return readdirSync(args.baselinesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => existsSync(join(args.baselinesDir, name, "sample.geometry.wps.json")))
    .filter((name) => args.samples.length === 0 || args.samples.some((sample) => name.includes(sample)))
    .sort();
}

async function findCorpusFile(sampleId: string): Promise<string | null> {
  const glob = new Glob("raw/docx/**/*.docx");
  for await (const file of glob.scan(REPO_ROOT)) {
    const fileSampleId = getCorpusSampleId(file);
    if (fileSampleId === sampleId || file.includes(sampleId)) {
      return file;
    }
  }
  return null;
}

function runCommand(args: string[]): void {
  const result = spawnSync(args[0]!, args.slice(1), {
    cwd: REPO_ROOT,
    env: process.env,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    throw new Error(`${args.join(" ")} exited with ${result.status ?? "unknown"}`);
  }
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
  diffReport: GeometryDiffReport,
): RegressionMetrics {
  return {
    pageCountExpected: diffReport.summary.pageCountExpected,
    pageCountActual: diffReport.summary.pageCountActual,
    structural: diffReport.summary.structuralMismatchCount,
    pageAnchor: diffReport.summary.pageAnchorMismatchCount,
    geometry: diffReport.summary.geometryMismatchCount,
    charGeometry: diffReport.summary.charGeometryMismatchCount,
    weak: diffReport.summary.weakMatchCount,
    unexpectedTableBorderOverdraw: findUnexpectedTableBorderOverdraw(wpsBaseline, owSnapshot).length,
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
  for (const key of [
    "structural",
    "pageAnchor",
    "geometry",
    "charGeometry",
    "weak",
    "unexpectedTableBorderOverdraw",
  ] as const) {
    if (metrics[key] > locked[key]) {
      messages.push(`${sampleId}: ${key} regressed ${locked[key]} -> ${metrics[key]}`);
    }
  }
  return messages;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const baselineDirs = getBaselineDirs(args);
  if (baselineDirs.length === 0) {
    console.log("No matching WPS baselines found.");
    return;
  }

  const lock = existsSync(args.regressionLockPath)
    ? readJson<RegressionLockFile>(args.regressionLockPath)
    : { version: 1 as const, samples: {} };
  const nextLockSamples: Record<string, RegressionMetrics> = {};
  let regressionCount = 0;
  let issueCount = 0;

  for (const dirName of baselineDirs) {
    const sampleId = dirName;
    const corpusFile = await findCorpusFile(sampleId);
    if (!corpusFile) {
      console.log(`REGRESSION ${sampleId}: no corpus file found`);
      regressionCount += 1;
      continue;
    }

    const sampleDir = join(args.baselinesDir, dirName);
    const wpsPath = join(sampleDir, "sample.geometry.wps.json");
    const owPath = join(sampleDir, "sample.geometry.ow.json");
    const diffPath = join(sampleDir, "sample.geometry.diff.json");

    console.log(`\n=== ${sampleId} ===`);
    runCommand([
      "bun",
      "tools/geometry/capture-ow-browser-geometry.ts",
      corpusFile,
      "--viewer-url",
      args.viewerUrl,
      "--out",
      relative(REPO_ROOT, owPath),
    ]);
    runCommand([
      "bun",
      "tools/geometry/diff-geometry-snapshots.ts",
      relative(REPO_ROOT, wpsPath),
      relative(REPO_ROOT, owPath),
      "--out",
      relative(REPO_ROOT, diffPath),
    ]);

    const wpsBaseline = readJson<GeometrySnapshot>(wpsPath);
    const owSnapshot = readJson<GeometrySnapshot>(owPath);
    const diffReport = readJson<GeometryDiffReport>(diffPath);
    const metrics = buildRegressionMetrics(wpsBaseline, owSnapshot, diffReport);
    nextLockSamples[sampleId] = metrics;

    const regressionMessages = findRegressionMessages(sampleId, metrics, lock);
    issueCount += diffReport.ok && metrics.unexpectedTableBorderOverdraw === 0 ? 0 : 1;
    if (regressionMessages.length === 0) {
      console.log(
        `OK ${sampleId}: structural=${metrics.structural} pageAnchor=${metrics.pageAnchor} geometry=${metrics.geometry} charGeometry=${metrics.charGeometry} overdraw=${metrics.unexpectedTableBorderOverdraw}`,
      );
    } else {
      regressionCount += regressionMessages.length;
      for (const message of regressionMessages) {
        console.log(`REGRESSION ${message}`);
      }
    }
  }

  if (args.writeRegressionLock) {
    const mergedLock: RegressionLockFile = {
      version: 1,
      samples: {
        ...lock.samples,
        ...Object.fromEntries(Object.entries(nextLockSamples).sort(([a], [b]) => a.localeCompare(b))),
      },
    };
    writeFileSync(args.regressionLockPath, JSON.stringify(mergedLock, null, 2) + "\n", "utf-8");
    console.log(`Wrote regression lock to ${relative(REPO_ROOT, args.regressionLockPath)}`);
  }

  console.log(`\nChecked samples: ${baselineDirs.length}`);
  console.log(`Regression issues: ${regressionCount}`);
  if (regressionCount > 0 || (args.failOnIssues && issueCount > 0)) {
    process.exitCode = 1;
  }
}

await main();
