import { runLayoutRegressionSuite } from "./layout-regression-harness.ts";
import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildStaticDocumentLayout } from "../../../src/doc_viewupdater/layout/incremental-reflow.ts";
import { sanitizeLayoutText } from "../../../src/doc_viewupdater/measurement/font-metrics.ts";
import { DocViewUpdater } from "../../../src/doc_viewupdater/updater.ts";
import type { LayoutPage, Lookahead, Rollback, StaticLayoutConfig, TextDelta, UpdaterSnapshot } from "../../../src/doc_viewupdater/types.ts";

type WrapHintFamily = "paragraphWrapHints" | "paragraphLeadingWrapHints";

interface WrapHintDependencyReport {
  family: WrapHintFamily;
  index: number;
  prefix: string;
  ok: boolean;
  staticOk: boolean;
  staticFailedSampleIds: string[];
  liveIncrementalOk: boolean;
  liveIncrementalFailedSampleIds: string[];
}

function summarizePrefix(prefix: string): string {
  return prefix.slice(0, 32);
}

interface IncrementalLayoutSample {
  sampleId: string;
  captureKind?: string;
  operation: {
    kind?: string;
    diffStart: number;
    beforeSegment: string;
    afterSegment: string;
  };
  before: {
    text: string;
    layout: {
      pages: LayoutPage[];
    };
  };
  after: {
    text: string;
    layout: {
      engineState: {
        updatedPages: number[];
        lookaheads: Lookahead[];
        rollbacks: Rollback[];
      };
      pages: LayoutPage[];
    };
  };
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

function collectPageWindow(page: LayoutPage | undefined, diffStart: number): string {
  if (!page) {
    return "";
  }
  return page.lines
    .filter((line) => line.range.pos + line.range.len >= diffStart - 40 && line.range.pos <= diffStart + 80)
    .map((line) => sanitizeLayoutText((line as { text?: string }).text ?? "").replace(/[\u0000-\u001f]/g, ""))
    .join("");
}

function createLayoutUpdaterSnapshot(
  sample: IncrementalLayoutSample,
  config: StaticLayoutConfig,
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
      config,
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

async function runLiveIncrementalDependencyCheck(config: StaticLayoutConfig): Promise<string[]> {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const samplesRoot = path.resolve(scriptDir, "../baseline/layout-samples");
  const entries = (await readdir(samplesRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("layout-l"))
    .map((entry) => entry.name)
    .sort();

  const failedSampleIds: string[] = [];
  for (const entry of entries) {
    const sample = JSON.parse(
      await readFile(path.join(samplesRoot, entry, "sample.json"), "utf8"),
    ) as IncrementalLayoutSample;
    if (sample.captureKind !== "incremental-edit") {
      continue;
    }
    const base = buildStaticDocumentLayout(sample.before.text, config, []);
    const updater = new DocViewUpdater(createLayoutUpdaterSnapshot(sample, config, base.pages));
    const result = updater.applyTextDelta(createIncrementalDelta(sample));
    const expectedUpdatedPages = sample.after.layout.engineState.updatedPages;
    const actualUpdatedPages = result.updated_pages;
    const touchedPageIndex = expectedUpdatedPages[0] ?? 0;
    const expectedWindow = collectPageWindow(sample.after.layout.pages[touchedPageIndex], sample.operation.diffStart);
    const actualWindow = collectPageWindow(updater.view.layout_pages[touchedPageIndex], sample.operation.diffStart);
    const expectedLookaheads = sample.after.layout.engineState.lookaheads.map(normalizeLookahead);
    const actualLookaheads = result.lookaheads.map(normalizeLookahead);
    const expectedRollbacks = sample.after.layout.engineState.rollbacks.map(normalizeRollback);
    const actualRollbacks = result.rollbacks.map(normalizeRollback);
    const ok =
      JSON.stringify(expectedUpdatedPages) === JSON.stringify(actualUpdatedPages) &&
      expectedWindow === actualWindow &&
      JSON.stringify(expectedLookaheads) === JSON.stringify(actualLookaheads) &&
      JSON.stringify(expectedRollbacks) === JSON.stringify(actualRollbacks);
    if (!ok) {
      failedSampleIds.push(sample.sampleId);
    }
  }
  return failedSampleIds;
}

async function main() {
  const baseConfig = buildLayoutRegressionConfig();
  const candidates: Array<{
    family: WrapHintFamily;
    index: number;
    prefix: string;
  }> = [
    ...(baseConfig.paragraphWrapHints ?? []).map((hint, index) => ({
      family: "paragraphWrapHints" as const,
      index,
      prefix: summarizePrefix(hint.prefix),
    })),
    ...(baseConfig.paragraphLeadingWrapHints ?? []).map((hint, index) => ({
      family: "paragraphLeadingWrapHints" as const,
      index,
      prefix: summarizePrefix(hint.prefix),
    })),
  ];

  const reports: WrapHintDependencyReport[] = [];
  for (const candidate of candidates) {
    const config = buildLayoutRegressionConfig();
    const nextHints = (config[candidate.family] ?? []).filter((_, index) => index !== candidate.index);
    config[candidate.family] = nextHints;
    const staticResult = await runLayoutRegressionSuite(config);
    const liveIncrementalFailedSampleIds = await runLiveIncrementalDependencyCheck(config);
    reports.push({
      family: candidate.family,
      index: candidate.index,
      prefix: candidate.prefix,
      ok: staticResult.ok && liveIncrementalFailedSampleIds.length === 0,
      staticOk: staticResult.ok,
      staticFailedSampleIds: staticResult.reports.filter((report) => !report.ok).map((report) => report.sampleId),
      liveIncrementalOk: liveIncrementalFailedSampleIds.length === 0,
      liveIncrementalFailedSampleIds,
    });
  }

  console.log(
    JSON.stringify(
      {
        ok: reports.every((report) => report.ok),
        hintCount: reports.length,
        removableHintCount: reports.filter((report) => report.ok).length,
        reports,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
