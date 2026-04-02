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
  PendingLine,
  Rollback,
  SchedulerRecoveryTask,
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

function summarizePendingLines(pendingLines: PendingLine[]) {
  return pendingLines.map((pendingLine) => ({
    pageIndex: pendingLine.pageIndex,
    hostPath: pendingLine.hostPath,
    beginLineIndex: pendingLine.beginLineIndex,
    endLineIndex: pendingLine.endLineIndex,
    range: { ...pendingLine.range },
  }));
}

function summarizeSchedulerTask(task: SchedulerRecoveryTask | null | undefined) {
  if (!task) {
    return null;
  }
  return {
    scheduling: task.scheduling,
    settledPos: task.settledPos,
    dropCount: task.dropCount,
    updatingPageIndex: task.updatingPageIndex,
    updateViewOuterRectsDirty: task.updateViewOuterRectsDirty,
    updateViewFromPageIndex: task.updateViewFromPageIndex,
    updateViewDropCount: task.updateViewDropCount,
    pushPendingAtPageIndex: task.pushPendingAtPageIndex,
    pushMovedPageIndex: task.pushMovedPageIndex,
    pushMoveDirection: task.pushMoveDirection,
    pushUpSizedPageIndex: task.pushUpSizedPageIndex,
    cleanPageIndex: task.cleanPageIndex,
    pushStartPageIndex: task.pushStartPageIndex,
    pushDropFromPageIndex: task.pushDropFromPageIndex,
    pushDropToPageIndex: task.pushDropToPageIndex,
    pushLayoutIndexUpdatedAtPageIndex: task.pushLayoutIndexUpdatedAtPageIndex,
    pushClearCachePageIndex: task.pushClearCachePageIndex,
    reusedUpdatingPage: task.reusedUpdatingPage,
    remadeUpdatingPage: task.remadeUpdatingPage,
    pageDoneTerminalPageIndex: task.pageDoneTerminalPageIndex,
    pageDoneRectDirtyPageIndex: task.pageDoneRectDirtyPageIndex,
    nextPendingLine: task.nextPendingLine
      ? {
          pageIndex: task.nextPendingLine.pageIndex,
          hostPath: task.nextPendingLine.hostPath,
          beginLineIndex: task.nextPendingLine.beginLineIndex,
          endLineIndex: task.nextPendingLine.endLineIndex,
          range: { ...task.nextPendingLine.range },
        }
      : null,
    pendingHosts: task.pendingHosts.map((host) => ({
      hostPath: host.hostPath,
      pageIndex: host.pageIndex,
      range: { ...host.range },
      pendingLineCount: host.pendingLineCount,
    })),
    pages: task.pages.map((page) => ({
      pageIndex: page.pageIndex,
      entered: page.entered,
      hasUpdate: page.hasUpdate,
      usablePending: page.usablePending,
      prevSettledPos: page.prevSettledPos,
      compatWithPrev: page.compatWithPrev,
      compatWithNext: page.compatWithNext,
      pushSelected: page.pushSelected,
      pushDropped: page.pushDropped,
      pushClearCache: page.pushClearCache,
      linked: page.linked,
      linkedLayoutIndex: page.linkedLayoutIndex,
      linkedOuterTop: page.linkedOuterTop,
      oldOuterTop: page.oldOuterTop,
      pushMode: page.pushMode,
      pushPendingAt: page.pushPendingAt,
      pushMoved: page.pushMoved,
      pushMoveDirection: page.pushMoveDirection,
      pushUpSized: page.pushUpSized,
      cleanedMotionFlags: page.cleanedMotionFlags,
      pageDoneVisited: page.pageDoneVisited,
      pageDoneTerminal: page.pageDoneTerminal,
      pageDoneBreakAfter: page.pageDoneBreakAfter,
      reused: page.reused,
      remade: page.remade,
      coreRectPushed: page.coreRectPushed,
      decorativeBound: page.decorativeBound,
      firstPackEnsured: page.firstPackEnsured,
      settledPos: page.settledPos,
      pendingPos: page.pendingPos,
      contentPushed: page.contentPushed,
      contentUpdated: page.contentUpdated,
      cleaned: page.cleaned,
      left: page.left,
      hosts: page.hosts.map((host) => ({
        hostPath: host.hostPath,
        pageIndex: host.pageIndex,
        conflicting: host.conflicting,
        checked: host.checked,
        entered: host.entered,
        left: host.left,
        packUpdaterCreated: host.packUpdaterCreated,
        packToolkitBound: host.packToolkitBound,
        lanePolicyName: host.lanePolicyName,
        firstPackRange: host.firstPackRange ? { ...host.firstPackRange } : null,
        finalPackRange: host.finalPackRange ? { ...host.finalPackRange } : null,
        lastPackRange: host.lastPackRange ? { ...host.lastPackRange } : null,
        cachedPackCount: host.cachedPackRanges.length,
        pendingPackCount: host.pendingPacks.length,
        pendingPacks: host.pendingPacks.map((pack) => ({
          range: { ...pack.range },
          previousPackRange: pack.previousPackRange ? { ...pack.previousPackRange } : null,
          nextPackRange: pack.nextPackRange ? { ...pack.nextPackRange } : null,
          toolkitBound: pack.toolkitBound,
          cached: pack.cached,
          pulledPrev: pack.pulledPrev,
          pushedNext: pack.pushedNext,
          pushedNextHost: pack.pushedNextHost,
          finalInHost: pack.finalInHost,
        })),
      })),
    })),
  };
}

function summarizeExpectedPageDoneChain(
  pages: Array<{
    pageIndex: number;
    usablePending: boolean;
    compatWithNext: boolean;
  }>,
) {
  const activeOffset = pages.length
    ? Math.max(
        pages.findIndex((page) => page.usablePending),
        0,
      )
    : -1;
  const visitedOffsets = new Set<number>();
  let terminalOffset = -1;
  let rectDirtyPageIndex: number | null = null;

  if (activeOffset >= 0) {
    for (let index = activeOffset; index < pages.length; index += 1) {
      visitedOffsets.add(index);
      terminalOffset = index;
      const nextPage = pages[index + 1] ?? null;
      if (!nextPage || !pages[index].compatWithNext) {
        if (nextPage) {
          rectDirtyPageIndex = nextPage.pageIndex;
        }
        break;
      }
    }
  }

  return {
    activeOffset,
    terminalOffset,
    terminalPageIndex: terminalOffset >= 0 ? pages[terminalOffset]?.pageIndex ?? null : null,
    rectDirtyPageIndex,
    visitedOffsets,
  };
}

function summarizeExpectedPushUpdatingPage(
  pages: Array<{
    pageIndex: number;
    usablePending: boolean;
    reused: boolean;
    remade: boolean;
  }>,
) {
  const activeOffset = pages.length
    ? Math.max(
        pages.findIndex((page) => page.usablePending),
        0,
      )
    : -1;
  const startPageIndex = pages[0]?.pageIndex ?? null;
  const selectedPageIndex =
    activeOffset >= 0 ? pages[activeOffset]?.pageIndex ?? null : null;
  return {
    activeOffset,
    startPageIndex,
    selectedPageIndex,
    dropFromPageIndex: activeOffset > 0 ? startPageIndex : null,
    dropToPageIndex: activeOffset > 0 ? selectedPageIndex : null,
    layoutIndexUpdatedAtPageIndex:
      activeOffset >= 0 && (activeOffset > 0 || pages[activeOffset]?.remade)
        ? startPageIndex
        : null,
    clearCachePageIndex:
      activeOffset >= 0 && pages[activeOffset]?.reused ? selectedPageIndex : null,
  };
}

function computeExpectedLinkedOuterTop(layoutIndex: number | null): number | null {
  if (layoutIndex === null) {
    return null;
  }
  return 8 + layoutIndex * (LAYOUT_REGRESSION_CONFIG.pageHeight + LAYOUT_REGRESSION_CONFIG.pageGap);
}

function expectedPushMode(
  page: {
    pageIndex: number;
    reused: boolean;
    remade: boolean;
  },
  pageOffset: number,
  expectedPush: ReturnType<typeof summarizeExpectedPushUpdatingPage> | null,
): "none" | "pending-at" | "move-up" | "move-down" | "up-size" | "stable" {
  if (!expectedPush || expectedPush.activeOffset !== pageOffset) {
    return "none";
  }
  if (page.remade) {
    return "pending-at";
  }
  if ((expectedPush.startPageIndex ?? page.pageIndex) < page.pageIndex) {
    return "move-up";
  }
  if ((expectedPush.startPageIndex ?? page.pageIndex) > page.pageIndex) {
    return "move-down";
  }
  return "stable";
}

function computeExpectedOldOuterTop(pageIndex: number, reused: boolean): number | null {
  if (!reused) {
    return null;
  }
  return 8 + pageIndex * (LAYOUT_REGRESSION_CONFIG.pageHeight + LAYOUT_REGRESSION_CONFIG.pageGap);
}

function expectedPushMoveDirection(
  expectedPushModeValue: "none" | "pending-at" | "move-up" | "move-down" | "up-size" | "stable",
): "none" | "up" | "down" {
  if (expectedPushModeValue === "move-up") {
    return "up";
  }
  if (expectedPushModeValue === "move-down") {
    return "down";
  }
  return "none";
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
    const pendingLines = Array.isArray(
      (result.result as { pending_lines?: PendingLine[] } | undefined)?.pending_lines,
    )
      ? ((result.result as { pending_lines?: PendingLine[] }).pending_lines ?? [])
      : [];
    const settledPos =
      typeof (result.result as { settled_pos?: number } | undefined)?.settled_pos === "number"
        ? (result.result as { settled_pos?: number }).settled_pos ?? null
        : null;
    const schedulerTask = ((result.result as { scheduler_task?: SchedulerRecoveryTask } | undefined)?.scheduler_task ??
      null) as SchedulerRecoveryTask | null;
    const touchedPageIndex = expectedUpdatedPages[0] ?? 0;
    const actualWindow = collectPageWindow(updater.view.layout_pages[touchedPageIndex], sample.operation.diffStart);
    const expectedWindow = collectPageWindow(sample.after.layout.pages[touchedPageIndex], sample.operation.diffStart);
    const expectedLookaheads = sample.after.layout.engineState.lookaheads.map(normalizeLookahead);
    const actualLookaheads = result.lookaheads.map(normalizeLookahead);
    const expectedRollbacks = sample.after.layout.engineState.rollbacks.map(normalizeRollback);
    const actualRollbacks = result.rollbacks.map(normalizeRollback);
    const expectedPendingLines = lineInvalidations.length
      ? [
          {
            pageIndex: lineInvalidations[0].pageIndex,
            hostPath: lineInvalidations[0].hostPath,
            beginLineIndex: lineInvalidations[0].beginLineIndex,
            endLineIndex: lineInvalidations[0].endLineIndex,
            range: {
              begin: lineInvalidations[0].beginPos,
              end: lineInvalidations[0].endPos,
            },
          },
        ]
      : [];
    const actualPendingLines = summarizePendingLines(pendingLines);
    const pendingLinesExact =
      JSON.stringify(expectedPendingLines) === JSON.stringify(actualPendingLines);
    const settledPosExact = settledPos === (expectedPendingLines[0]?.range.begin ?? 0);
    const schedulerTaskSummary = summarizeSchedulerTask(schedulerTask);
    const expectedPush = schedulerTaskSummary
      ? summarizeExpectedPushUpdatingPage(schedulerTaskSummary.pages)
      : null;
    const expectedPageDone = schedulerTaskSummary
      ? summarizeExpectedPageDoneChain(schedulerTaskSummary.pages)
      : null;
    const schedulerPagesConsistent =
      !!schedulerTaskSummary &&
      schedulerTaskSummary.pages.every((page, pageIndex, pages) => {
        const previousPage = pageIndex > 0 ? pages[pageIndex - 1] : null;
        const nextPage = pageIndex + 1 < pages.length ? pages[pageIndex + 1] : null;
        const expectedPrevSettledPos = previousPage?.settledPos ?? null;
        const expectedUsablePending = previousPage
          ? page.pendingPos >= previousPage.settledPos
          : true;
        const expectedCompatWithPrev = previousPage
          ? previousPage.left &&
            page.entered &&
            !page.hosts.some((host) => host.conflicting) &&
            page.pendingPos === previousPage.settledPos
          : page.pendingPos === 0;
        const expectedCompatWithNext = nextPage
          ? page.left &&
            page.hosts.length > 0 &&
            nextPage.entered &&
            nextPage.hosts.length > 0 &&
            !nextPage.hosts.some((host) => host.conflicting) &&
            page.settledPos === nextPage.pendingPos
          : false;
        const expectedPushSelected = expectedPush?.activeOffset === pageIndex;
        const expectedPushDropped =
          (expectedPush?.activeOffset ?? -1) > 0 &&
          pageIndex < (expectedPush?.activeOffset ?? -1);
        const expectedPushClearCache =
          expectedPush?.activeOffset === pageIndex && page.reused;
        const expectedLinked =
          expectedPush?.activeOffset === pageIndex && (expectedPush?.startPageIndex ?? null) !== null;
        const expectedLinkedLayoutIndex = expectedLinked ? expectedPush?.startPageIndex ?? null : null;
        const expectedLinkedOuterTop = computeExpectedLinkedOuterTop(expectedLinkedLayoutIndex);
        const expectedPagePushMode = expectedPushMode(page, pageIndex, expectedPush);
        const expectedOldOuterTop =
          expectedPush?.activeOffset === pageIndex
            ? computeExpectedOldOuterTop(page.pageIndex, page.reused)
            : null;
        const expectedPagePushPendingAt =
          expectedPush?.activeOffset === pageIndex && page.remade;
        const expectedPagePushMoveDirection = expectedPushMoveDirection(expectedPagePushMode);
        const expectedPagePushMoved = expectedPagePushMoveDirection !== "none";
        const expectedPagePushUpSized = false;
        const expectedCleanedMotionFlags = expectedPush?.activeOffset === pageIndex;
        const expectedPageDoneVisited = expectedPageDone?.visitedOffsets.has(pageIndex) ?? false;
        const expectedPageDoneTerminal = expectedPageDone?.terminalOffset === pageIndex;
        const expectedPageDoneBreakAfter =
          expectedPageDone?.terminalOffset === pageIndex &&
          pageIndex + 1 < pages.length &&
          !page.compatWithNext;
        return (
          page.prevSettledPos === expectedPrevSettledPos &&
          page.usablePending === expectedUsablePending &&
          page.compatWithPrev === expectedCompatWithPrev &&
          page.compatWithNext === expectedCompatWithNext &&
          page.pushSelected === expectedPushSelected &&
          page.pushDropped === expectedPushDropped &&
          page.pushClearCache === expectedPushClearCache &&
          page.linked === expectedLinked &&
          page.linkedLayoutIndex === expectedLinkedLayoutIndex &&
          page.linkedOuterTop === expectedLinkedOuterTop &&
          page.oldOuterTop === expectedOldOuterTop &&
          page.pushMode === expectedPagePushMode &&
          page.pushPendingAt === expectedPagePushPendingAt &&
          page.pushMoved === expectedPagePushMoved &&
          page.pushMoveDirection === expectedPagePushMoveDirection &&
          page.pushUpSized === expectedPagePushUpSized &&
          page.cleanedMotionFlags === expectedCleanedMotionFlags &&
          page.pageDoneVisited === expectedPageDoneVisited &&
          page.pageDoneTerminal === expectedPageDoneTerminal &&
          page.pageDoneBreakAfter === expectedPageDoneBreakAfter &&
          page.reused === page.compatWithPrev &&
          page.remade === !page.reused
        );
      });
    const schedulerTaskChainConsistent =
      !!schedulerTaskSummary &&
      schedulerTaskSummary.dropCount ===
        Math.max(
          schedulerTaskSummary.pages.findIndex((page) => page.usablePending),
          0,
        ) &&
      schedulerTaskSummary.updatingPageIndex ===
        (schedulerTaskSummary.pages[
          Math.max(schedulerTaskSummary.pages.findIndex((page) => page.usablePending), 0)
        ]?.pageIndex ?? null) &&
      schedulerTaskSummary.reusedUpdatingPage ===
        (schedulerTaskSummary.pages[
          Math.max(schedulerTaskSummary.pages.findIndex((page) => page.usablePending), 0)
        ]?.reused ?? false) &&
      schedulerTaskSummary.remadeUpdatingPage ===
        (schedulerTaskSummary.pages[
          Math.max(schedulerTaskSummary.pages.findIndex((page) => page.usablePending), 0)
        ]?.remade ?? false) &&
      schedulerTaskSummary.updateViewOuterRectsDirty === (schedulerTaskSummary.pages.length > 0) &&
      schedulerTaskSummary.updateViewFromPageIndex ===
        (expectedPush?.startPageIndex ?? null) &&
      schedulerTaskSummary.updateViewDropCount ===
        Math.max(
          schedulerTaskSummary.pages.findIndex((page) => page.usablePending),
          0,
        ) &&
      schedulerTaskSummary.pushPendingAtPageIndex ===
        ((schedulerTaskSummary.pages[
          Math.max(schedulerTaskSummary.pages.findIndex((page) => page.usablePending), 0)
        ]?.remade ?? false)
          ? schedulerTaskSummary.pages[
              Math.max(schedulerTaskSummary.pages.findIndex((page) => page.usablePending), 0)
            ]?.pageIndex ?? null
          : null) &&
      schedulerTaskSummary.pushMovedPageIndex ===
        (() => {
          const activeOffset = Math.max(
            schedulerTaskSummary.pages.findIndex((page) => page.usablePending),
            0,
          );
          const activePage = schedulerTaskSummary.pages[activeOffset];
          const mode = activePage ? expectedPushMode(activePage, activeOffset, expectedPush) : "none";
          return mode === "move-up" || mode === "move-down" ? activePage?.pageIndex ?? null : null;
        })() &&
      schedulerTaskSummary.pushMoveDirection ===
        (() => {
          const activeOffset = Math.max(
            schedulerTaskSummary.pages.findIndex((page) => page.usablePending),
            0,
          );
          const activePage = schedulerTaskSummary.pages[activeOffset];
          const mode = activePage ? expectedPushMode(activePage, activeOffset, expectedPush) : "none";
          return expectedPushMoveDirection(mode);
        })() &&
      schedulerTaskSummary.pushUpSizedPageIndex === null &&
      schedulerTaskSummary.cleanPageIndex ===
        (schedulerTaskSummary.pages[
          Math.max(schedulerTaskSummary.pages.findIndex((page) => page.usablePending), 0)
        ]?.pageIndex ?? null) &&
      schedulerTaskSummary.pushStartPageIndex ===
        (expectedPush?.startPageIndex ?? null) &&
      schedulerTaskSummary.pushDropFromPageIndex ===
        (expectedPush?.dropFromPageIndex ?? null) &&
      schedulerTaskSummary.pushDropToPageIndex ===
        (expectedPush?.dropToPageIndex ?? null) &&
      schedulerTaskSummary.pushLayoutIndexUpdatedAtPageIndex ===
        (expectedPush?.layoutIndexUpdatedAtPageIndex ?? null) &&
      schedulerTaskSummary.pushClearCachePageIndex ===
        (expectedPush?.clearCachePageIndex ?? null) &&
      schedulerTaskSummary.pageDoneTerminalPageIndex ===
        (expectedPageDone?.terminalPageIndex ?? null) &&
      schedulerTaskSummary.pageDoneRectDirtyPageIndex ===
        (expectedPageDone?.rectDirtyPageIndex ?? null);
    const schedulerTaskConsistent =
      !!schedulerTaskSummary &&
      schedulerTaskSummary.scheduling === (pendingLines.length > 0) &&
      schedulerTaskSummary.settledPos === settledPos &&
      JSON.stringify(schedulerTaskSummary.nextPendingLine) === JSON.stringify(expectedPendingLines[0] ?? null) &&
      JSON.stringify(schedulerTaskSummary.pages.map((page) => page.pageIndex)) ===
        JSON.stringify(Array.from(new Set(expectedPendingLines.map((line) => line.pageIndex)))) &&
      schedulerPagesConsistent &&
      schedulerTaskChainConsistent;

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
      expectedPendingLines,
      actualPendingLines,
      pendingLinesExact,
      settledPos,
      settledPosExact,
      schedulerTask: schedulerTaskSummary,
      schedulerTaskConsistent,
      touchedPageIndex,
      expectedWindow,
      actualWindow,
      windowExact: expectedWindow === actualWindow,
    });
  }

  const ok = reports.every(
    (report) =>
      report.updatedPagesExact &&
      report.windowExact &&
      report.lookaheadsExact &&
      report.rollbacksExact &&
      report.pendingLinesExact &&
      report.settledPosExact &&
      report.schedulerTaskConsistent,
  );
  console.log(JSON.stringify({ ok, sampleCount: reports.length, reports }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
