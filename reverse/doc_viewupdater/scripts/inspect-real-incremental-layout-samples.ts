import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildStaticDocumentLayout } from "../../../src/doc_viewupdater/layout/incremental-reflow.ts";
import { sanitizeLayoutText } from "../../../src/doc_viewupdater/measurement/font-metrics.ts";
import { DocViewUpdater } from "../../../src/doc_viewupdater/updater.ts";
import type {
  LayoutLineInvalidation,
  LayoutPage,
  Lookahead,
  Rollback,
  TextDelta,
  UpdaterSnapshot,
} from "../../../src/doc_viewupdater/types.ts";
import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";

const LAYOUT_REGRESSION_CONFIG = buildLayoutRegressionConfig();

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
      engineState: { updatedPages: number[]; lookaheads: Lookahead[]; rollbacks: Rollback[] };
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

function clonePage(page: LayoutPage): LayoutPage {
  return {
    ...page,
    section: page.section ? { ...page.section } : undefined,
    mainRange: page.mainRange ? { ...page.mainRange } : undefined,
    outerRect: page.outerRect ? { ...page.outerRect } : undefined,
    lines: page.lines.map((line) => ({
      ...line,
      range: { ...line.range },
    })),
  };
}

function normalizeLookahead(lookahead: Lookahead | undefined) {
  if (!lookahead) {
    return null;
  }
  return {
    begin: lookahead.begin,
    end: lookahead.end,
    type: lookahead.type,
    host_path: lookahead.host_path ?? lookahead.hostPath ?? null,
  };
}

function normalizeRollback(rollback: Rollback | undefined) {
  if (!rollback) {
    return null;
  }
  return {
    begin: rollback.begin,
    end: rollback.end,
    host_path: rollback.host_path ?? rollback.hostPath ?? null,
  };
}

function createLayoutUpdaterSnapshot(
  sample: IncrementalLayoutSample,
  pages: LayoutPage[],
): UpdaterSnapshot {
  return {
    data: { sampleId: sample.sampleId },
    document: { sections: [] },
    view: {
      layout_pages: pages.map(clonePage),
      pageCount: pages.length,
    },
    staticLayout: {
      text: sample.before.text,
      styleSpans: [],
      config: LAYOUT_REGRESSION_CONFIG,
    },
  };
}

function createIncrementalDelta(sample: IncrementalLayoutSample): TextDelta {
  switch (sample.operation.kind) {
    case "insert-paragraph-break":
      return {
        kind: "paragraph-break",
        pos: sample.operation.diffStart,
        len: 1,
        nextLayoutText: sample.after.text,
        layoutStrategy: "templated",
      };
    case "delete-char":
      return {
        kind: "delete",
        pos: sample.operation.diffStart,
        len: sample.operation.beforeSegment.length,
        nextLayoutText: sample.after.text,
        layoutStrategy: "templated",
      };
    default:
      return {
        kind: "insert",
        pos: sample.operation.diffStart,
        len: sample.operation.afterSegment.length,
        nextLayoutText: sample.after.text,
        layoutStrategy: "templated",
      };
  }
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

    const base = buildStaticDocumentLayout(sample.before.text, LAYOUT_REGRESSION_CONFIG, []);
    const updater = new DocViewUpdater(createLayoutUpdaterSnapshot(sample, base.pages));
    const result = updater.applyTextDelta(createIncrementalDelta(sample));
    const expectedUpdatedPages = sample.after.layout.engineState.updatedPages;
    const actualUpdatedPages = result.updated_pages;
    const lineInvalidations = Array.isArray(
      (result.result as { line_invalidations?: LayoutLineInvalidation[] } | undefined)?.line_invalidations,
    )
      ? ((result.result as { line_invalidations?: LayoutLineInvalidation[] }).line_invalidations ?? [])
      : [];
    const touchedPageIndex = expectedUpdatedPages[0] ?? 0;
    const actualWindow = collectPageWindow(updater.view.layout_pages[touchedPageIndex], sample.operation.diffStart);
    const expectedWindow = collectPageWindow(sample.after.layout.pages[touchedPageIndex], sample.operation.diffStart);
    const expectedLookaheads = sample.after.layout.engineState.lookaheads.map(normalizeLookahead);
    const actualLookaheads = result.lookaheads.map(normalizeLookahead);
    const expectedRollbacks = sample.after.layout.engineState.rollbacks.map(normalizeRollback);
    const actualRollbacks = result.rollbacks.map(normalizeRollback);

    reports.push({
      sampleId: sample.sampleId,
      via: sample.operation.via ?? null,
      traceRecordCount: sample.trace.recordCount,
      expectedUpdatedPages,
      actualUpdatedPages,
      lineInvalidations: lineInvalidations.map((lineInvalidation) => ({
        pageIndex: lineInvalidation.pageIndex,
        beginLineIndex: lineInvalidation.beginLineIndex,
        endLineIndex: lineInvalidation.endLineIndex,
        beginPos: lineInvalidation.beginPos,
        endPos: lineInvalidation.endPos,
      })),
      updatedPagesExact: JSON.stringify(expectedUpdatedPages) === JSON.stringify(actualUpdatedPages),
      expectedLookaheads,
      actualLookaheads,
      lookaheadsExact: JSON.stringify(expectedLookaheads) === JSON.stringify(actualLookaheads),
      expectedRollbacks,
      actualRollbacks,
      rollbacksExact: JSON.stringify(expectedRollbacks) === JSON.stringify(actualRollbacks),
      touchedPageIndex,
      expectedWindow,
      actualWindow,
      windowExact: expectedWindow === actualWindow,
    });
  }

  const ok = reports.every(
    (report) => report.updatedPagesExact && report.windowExact && report.lookaheadsExact && report.rollbacksExact,
  );
  console.log(JSON.stringify({ ok, sampleCount: reports.length, reports }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
