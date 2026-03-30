import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { BaselineSample, Range } from "../../../src/doc_viewupdater/types";
import { compareStepToTrace, parseTrace } from "../../../src/doc_viewupdater/adapters/wps-trace";

interface StatusSummary {
  page?: string;
  section?: string;
  line?: string;
  column?: string;
  words?: string;
}

function expectedLineLength(stepType: string, beforeLen: number): number {
  if (stepType === "insert-char") {
    return beforeLen + 1;
  }
  if (stepType === "delete-char") {
    return beforeLen - 1;
  }
  return beforeLen;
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

  const beforeLine = step.before.pages[0]?.lines[0];
  const afterLine = step.stableAfter.pages[0]?.lines[0];
  if (!beforeLine || !afterLine) {
    mismatches.push("missing first-line snapshots for step-0");
  } else {
    if (afterLine.range.pos !== beforeLine.range.pos) {
      mismatches.push(
        `first-line pos drifted: expected ${beforeLine.range.pos}, got ${afterLine.range.pos}`,
      );
    }
    const expectedLen = expectedLineLength(step.type, beforeLine.range.len);
    if (afterLine.range.len !== expectedLen) {
      mismatches.push(
        `first-line len mismatch: expected ${expectedLen}, got ${afterLine.range.len}`,
      );
    }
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
    trace: traceComparison.summary,
    layout: {
      pageCount: baseline.document.initialState.pageCount,
      sectionCount: baseline.document.initialState.sections.length,
      objectCount: baseline.document.initialState.objects.length,
      firstLineBefore: formatRange(beforeLine?.range),
      firstLineAfter: formatRange(afterLine?.range),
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
