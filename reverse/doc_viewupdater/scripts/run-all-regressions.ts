import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { inferReplayDelta, toUpdaterSnapshot } from "../../../src/doc_viewupdater/adapters/baseline.ts";
import { compareStepToTrace, parseTrace } from "../../../src/doc_viewupdater/adapters/wps-trace.ts";
import { compareReplaySnapshot } from "../../../src/doc_viewupdater/adapters/replay-diff.ts";
import { DocViewUpdater } from "../../../src/doc_viewupdater/updater.ts";
import type { BaselineSample } from "../../../src/doc_viewupdater/types.ts";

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

  const inferred = inferReplayDelta(step);
  let replayOk = false;
  if (!inferred) {
    mismatches.push(`could not infer replay delta for ${baseline.sampleId}`);
  } else {
    const updater = new DocViewUpdater(toUpdaterSnapshot(baseline));
    const result = updater.applyTextDelta(inferred);
    const replayComparison = compareReplaySnapshot(
      step,
      updater.document.sections,
      updater.view,
      result,
      updater.annotations ?? undefined,
    );
    mismatches.push(...replayComparison.mismatches.map((item) => `${baseline.sampleId}: replay ${item}`));
    replayOk = replayComparison.ok;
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
