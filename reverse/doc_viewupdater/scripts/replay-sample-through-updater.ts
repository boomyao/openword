import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { inferSingleCharDelta, toUpdaterSnapshot } from "../../../src/doc_viewupdater/adapters/baseline";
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
  const beforeLine = step.before.pages[0]?.lines[0];
  const expectedLine = step.stableAfter.pages[0]?.lines[0];
  const actualLine = updater.view.layout_pages[0]?.lines[0];
  const mismatches: string[] = [];

  if (!beforeLine || !expectedLine || !actualLine) {
    mismatches.push("missing first-line snapshots for replay");
  } else {
    if (actualLine.range.pos !== expectedLine.range.pos) {
      mismatches.push(`first-line pos mismatch: expected ${expectedLine.range.pos}, got ${actualLine.range.pos}`);
    }
    if (actualLine.range.len !== expectedLine.range.len) {
      mismatches.push(`first-line len mismatch: expected ${expectedLine.range.len}, got ${actualLine.range.len}`);
    }
    const expectedDelta =
      inferred.kind === "insert"
        ? beforeLine.range.len + inferred.len
        : beforeLine.range.len - inferred.len;
    if (expectedDelta !== actualLine.range.len) {
      mismatches.push(
        `first-line delta mismatch: expected ${expectedDelta}, got ${actualLine.range.len}`,
      );
    }
  }

  const expectedUpdatedPages = step.stableAfter.engineState.updatedPages.join(",");
  const actualUpdatedPages = result.updated_pages.join(",");
  if (expectedUpdatedPages !== actualUpdatedPages) {
    mismatches.push(`updatedPages mismatch: expected [${expectedUpdatedPages}], got [${actualUpdatedPages}]`);
  }

  const report = {
    sampleId: baseline.sampleId,
    inferred,
    ok: mismatches.length === 0,
    result,
    actualLine,
    expectedLine,
    mismatches,
  };

  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.ok ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
