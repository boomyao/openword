import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { inferSingleCharDelta, toUpdaterSnapshot } from "../../../src/doc_viewupdater/adapters/baseline";
import { compareStepToTrace, parseTrace } from "../../../src/doc_viewupdater/adapters/wps-trace";
import { DocViewUpdater } from "../../../src/doc_viewupdater/updater";
import type { BaselineSample } from "../../../src/doc_viewupdater/types";

interface SampleReport {
  sampleId: string;
  regressionOk: boolean;
  replayOk: boolean;
  mismatches: string[];
}

async function loadSample(sampleDir: string): Promise<BaselineSample> {
  return JSON.parse(await readFile(path.join(sampleDir, "baseline.json"), "utf8")) as BaselineSample;
}

async function runSample(sampleDir: string): Promise<SampleReport> {
  const baseline = await loadSample(sampleDir);
  const traceText = await readFile(path.join(sampleDir, "trace.ndjson"), "utf8");
  const records = parseTrace(traceText);
  const step = baseline.steps[0];
  const regression = compareStepToTrace(step, records);
  const mismatches = [...regression.mismatches];

  const inferred = inferSingleCharDelta(step);
  let replayOk = false;
  if (!inferred) {
    mismatches.push(`could not infer single-char delta for ${baseline.sampleId}`);
  } else {
    const updater = new DocViewUpdater(toUpdaterSnapshot(baseline));
    const result = updater.applyTextDelta(inferred);
    const actualLine = updater.view.layout_pages[0]?.lines[0];
    const expectedLine = step.stableAfter.pages[0]?.lines[0];
    const actualUpdatedPages = result.updated_pages.join(",");
    const expectedUpdatedPages = step.stableAfter.engineState.updatedPages.join(",");

    if (!actualLine || !expectedLine) {
      mismatches.push(`missing replay line snapshot for ${baseline.sampleId}`);
    } else {
      if (actualLine.range.pos !== expectedLine.range.pos) {
        mismatches.push(
          `${baseline.sampleId}: replay first-line pos mismatch ${actualLine.range.pos} !== ${expectedLine.range.pos}`,
        );
      }
      if (actualLine.range.len !== expectedLine.range.len) {
        mismatches.push(
          `${baseline.sampleId}: replay first-line len mismatch ${actualLine.range.len} !== ${expectedLine.range.len}`,
        );
      }
    }

    if (actualUpdatedPages !== expectedUpdatedPages) {
      mismatches.push(
        `${baseline.sampleId}: replay updatedPages mismatch [${actualUpdatedPages}] !== [${expectedUpdatedPages}]`,
      );
    }

    replayOk = !mismatches.some((item) => item.startsWith(`${baseline.sampleId}: replay`));
  }

  return {
    sampleId: baseline.sampleId,
    regressionOk: regression.ok,
    replayOk,
    mismatches,
  };
}

async function main(): Promise<void> {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const sampleRoot = path.resolve(scriptDir, "../baseline/samples");
  const entries = await readdir(sampleRoot, { withFileTypes: true });
  const sampleDirs = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(sampleRoot, entry.name))
    .sort();

  const reports = await Promise.all(sampleDirs.map((sampleDir) => runSample(sampleDir)));
  const ok = reports.every((report) => report.regressionOk && report.replayOk && report.mismatches.length === 0);

  console.log(
    JSON.stringify(
      {
        ok,
        sampleCount: reports.length,
        reports,
      },
      null,
      2,
    ),
  );

  process.exitCode = ok ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
