import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";

import { diffGeometrySnapshots } from "../../src/viewer/debug/diff-geometry-snapshots";
import {
  assertCurrentStrictGeometrySnapshot,
  type GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";

const REPO_ROOT = resolve(import.meta.dir, "../..");

interface CliArgs {
  expectedPath?: string;
  actualPath?: string;
  outPath?: string;
  stdout: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  let expectedPath: string | undefined;
  let actualPath: string | undefined;
  let outPath: string | undefined;
  let stdout = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]!;
    if (arg === "--stdout") {
      stdout = true;
      continue;
    }
    if (arg === "--out") {
      outPath = argv[index + 1];
      index += 1;
      continue;
    }
    if (arg.startsWith("--out=")) {
      outPath = arg.slice("--out=".length);
      continue;
    }
    if (!arg.startsWith("--") && !expectedPath) {
      expectedPath = arg;
      continue;
    }
    if (!arg.startsWith("--") && !actualPath) {
      actualPath = arg;
    }
  }

  return { expectedPath, actualPath, outPath, stdout };
}

function readSnapshot(path: string, label: string): GeometrySnapshot {
  const snapshot = JSON.parse(readFileSync(path, "utf-8")) as GeometrySnapshot;
  assertCurrentStrictGeometrySnapshot(snapshot, `${label} ${relative(REPO_ROOT, path)}`);
  return snapshot;
}

function getDefaultOutputPath(expectedPath: string): string {
  return resolve(dirname(expectedPath), "sample.geometry.diff.json");
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (!args.expectedPath || !args.actualPath) {
    throw new Error(
      "Usage: bun tools/diff-geometry-snapshots.ts <expected.json> <actual.json> [--out path] [--stdout]",
    );
  }

  const expectedPath = resolve(REPO_ROOT, args.expectedPath);
  const actualPath = resolve(REPO_ROOT, args.actualPath);
  const report = diffGeometrySnapshots(
    readSnapshot(expectedPath, "expected snapshot"),
    readSnapshot(actualPath, "actual snapshot"),
  );
  const json = JSON.stringify(report, null, 2);

  if (args.stdout) {
    console.log(json);
    return;
  }

  const outPath = args.outPath
    ? resolve(REPO_ROOT, args.outPath)
    : getDefaultOutputPath(expectedPath);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${json}\n`, "utf-8");

  console.log(`Wrote geometry diff to ${relative(REPO_ROOT, outPath)}`);
  console.log(
    `ok=${report.ok} structural=${report.summary.structuralMismatchCount} pageAnchor=${report.summary.pageAnchorMismatchCount} geometry=${report.summary.geometryMismatchCount} weak=${report.summary.weakMatchCount}`,
  );
}

await main();
