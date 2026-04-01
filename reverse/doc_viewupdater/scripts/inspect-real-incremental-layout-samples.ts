import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildStaticDocumentLayout, reflowStaticDocumentIncrementally } from "../../../src/doc_viewupdater/layout/incremental-reflow.ts";
import { DEFAULT_STATIC_LAYOUT_CONFIG, sanitizeLayoutText } from "../../../src/doc_viewupdater/measurement/font-metrics.ts";
import type { LayoutPage } from "../../../src/doc_viewupdater/types.ts";

interface IncrementalLayoutSample {
  sampleId: string;
  captureKind?: string;
  operation: {
    diffStart: number;
    beforeSegment: string;
    afterSegment: string;
    via?: string;
  };
  before: {
    text: string;
    layout: {
      pageCount: number;
      pages: LayoutPage[];
      engineState: { updatedPages: number[] };
    };
  };
  after: {
    text: string;
    layout: {
      pageCount: number;
      pages: LayoutPage[];
      engineState: { updatedPages: number[] };
    };
  };
  trace: {
    recordCount: number;
  };
}

function sanitizeLineText(text: string | undefined): string {
  return sanitizeLayoutText(text ?? "").replace(/[\u0000-\u001f]/g, "");
}

function collectPageWindow(page: LayoutPage | undefined, diffStart: number): string {
  if (!page) {
    return "";
  }
  return page.lines
    .filter((line) => line.range.pos + line.range.len >= diffStart - 40 && line.range.pos <= diffStart + 80)
    .map((line) => sanitizeLineText((line as { text?: string }).text))
    .join("");
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const samplesRoot = path.resolve(scriptDir, "../baseline/layout-samples");
  const entries = (await readdir(samplesRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("layout-l"))
    .map((entry) => entry.name)
    .sort();

  const reports = [];
  for (const entry of entries) {
    const sample = JSON.parse(
      await readFile(path.join(samplesRoot, entry, "sample.json"), "utf8"),
    ) as IncrementalLayoutSample;
    if (sample.captureKind !== "incremental-edit") {
      continue;
    }

    const base = buildStaticDocumentLayout(sample.before.text, DEFAULT_STATIC_LAYOUT_CONFIG, []);
    const incremental = reflowStaticDocumentIncrementally(base, sample.after.text, [], {
      strategy: "templated",
    });
    const expectedUpdatedPages = sample.after.layout.engineState.updatedPages;
    const actualUpdatedPages = incremental.updatedPages;
    const touchedPageIndex = expectedUpdatedPages[0] ?? 0;
    const actualWindow = collectPageWindow(incremental.pages[touchedPageIndex], sample.operation.diffStart);
    const expectedWindow = collectPageWindow(sample.after.layout.pages[touchedPageIndex], sample.operation.diffStart);

    reports.push({
      sampleId: sample.sampleId,
      via: sample.operation.via ?? null,
      traceRecordCount: sample.trace.recordCount,
      expectedUpdatedPages,
      actualUpdatedPages,
      updatedPagesExact: JSON.stringify(expectedUpdatedPages) === JSON.stringify(actualUpdatedPages),
      touchedPageIndex,
      expectedWindow,
      actualWindow,
      windowExact: expectedWindow === actualWindow,
    });
  }

  const ok = reports.every((report) => report.updatedPagesExact && report.windowExact);
  console.log(JSON.stringify({ ok, sampleCount: reports.length, reports }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
