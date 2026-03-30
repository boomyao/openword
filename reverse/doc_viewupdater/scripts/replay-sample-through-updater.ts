import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { inferSingleCharDelta, toUpdaterSnapshot } from "../../../src/doc_viewupdater/adapters/baseline";
import { compareReplaySnapshot } from "../../../src/doc_viewupdater/adapters/replay-diff";
import { DocViewUpdater } from "../../../src/doc_viewupdater/updater";
import type { BaselineSample } from "../../../src/doc_viewupdater/types";

async function main(): Promise<void> {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const sampleDir =
    process.argv[2] ??
    path.resolve(scriptDir, "../baseline/samples/sample-001-insert-char");

  const baseline = JSON.parse(
    await readFile(path.join(sampleDir, "baseline.json"), "utf8"),
  ) as BaselineSample;
  const step = baseline.steps[0];
  const inferred = inferSingleCharDelta(step);
  if (!inferred) {
    throw new Error(`Could not infer a single-char delta from ${baseline.sampleId}.`);
  }

  const updater = new DocViewUpdater(toUpdaterSnapshot(baseline));
  const result = updater.applyTextDelta(inferred);
  const replayComparison = compareReplaySnapshot(step, updater.document.sections, updater.view, result);
  const mismatches = [...replayComparison.mismatches];

  const report = {
    sampleId: baseline.sampleId,
    inferred,
    ok: replayComparison.ok,
    result,
    expected: {
      pageCount: step.stableAfter.pageCount,
      sectionCount: step.stableAfter.sections.length,
      objectCount: step.stableAfter.objects.length,
    },
    mismatches,
  };

  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.ok ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
