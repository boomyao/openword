import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { inferReplayDelta, toUpdaterSnapshot } from "../../../src/doc_viewupdater/adapters/baseline.ts";
import { compareReplaySnapshot } from "../../../src/doc_viewupdater/adapters/replay-diff.ts";
import { compareStepToTrace, parseTrace } from "../../../src/doc_viewupdater/adapters/wps-trace.ts";
import { DocViewUpdater } from "../../../src/doc_viewupdater/updater.ts";
import type { BaselineSample, Range } from "../../../src/doc_viewupdater/types.ts";

interface StatusSummary {
  page?: string;
  section?: string;
  line?: string;
  column?: string;
  words?: string;
}

function formatRange(range?: Range): string {
  if (!range) {
    return "null";
  }
  return `${range.pos}:${range.len}`;
}

async function main(): Promise<void> {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const sampleDir =
    process.argv[2] ??
    path.resolve(scriptDir, "../baseline/samples/sample-001-insert-char");

  const [baselineRaw, traceRaw] = await Promise.all([
    readFile(path.join(sampleDir, "baseline.json"), "utf8"),
    readFile(path.join(sampleDir, "trace.ndjson"), "utf8"),
  ]);

  const baseline = JSON.parse(baselineRaw) as BaselineSample;
  const records = parseTrace(traceRaw);
  const step = baseline.steps[0];
  const traceComparison = compareStepToTrace(step, records);
  const mismatches = [...traceComparison.mismatches];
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
    mismatches.push(...replayComparison.mismatches.map((item) => `replay ${item}`));
    replayOk = replayComparison.ok;
  }

  const finalSummary = ((step.input.revertedSummary ?? step.input.finalSummary ?? null) as StatusSummary | null);
  if (finalSummary && finalSummary.words !== "1687") {
    mismatches.push(`final words mismatch: expected 1687, got ${finalSummary.words ?? "null"}`);
  }
  if (finalSummary && finalSummary.column !== "1") {
    mismatches.push(`final column mismatch: expected 1, got ${finalSummary.column ?? "null"}`);
  }

  const report = {
    sampleId: baseline.sampleId,
    ok: mismatches.length === 0,
    replayOk,
    trace: traceComparison.summary,
    layout: {
      pageCount: baseline.document.initialState.pageCount,
      sectionCount: baseline.document.initialState.sections.length,
      objectCount: baseline.document.initialState.objects.length,
      firstLineBefore: formatRange(step.before.pages[0]?.lines[0]?.range),
      firstLineAfter: formatRange(step.stableAfter.pages[0]?.lines[0]?.range),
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
