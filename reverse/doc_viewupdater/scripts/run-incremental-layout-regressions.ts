import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildStaticDocumentLayout } from "../../../src/doc_viewupdater/layout/incremental-reflow.ts";
import { DocViewUpdater } from "../../../src/doc_viewupdater/updater.ts";
import type {
  LayoutLineInvalidation,
  LayoutPage,
  OutdatedRange,
  PendingLine,
  SchedulerRecoveryTask,
  StaticStyleSpan,
  TextDelta,
  UpdaterSnapshot,
} from "../../../src/doc_viewupdater/types.ts";
import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";

const LAYOUT_REGRESSION_CONFIG = buildLayoutRegressionConfig();

interface IncrementalCase {
  caseId: string;
  createBaseState(text: string): {
    text: string;
    styleSpans: StaticStyleSpan[];
  };
  createNextState(base: { text: string; styleSpans: StaticStyleSpan[] }): {
    text: string;
    styleSpans: StaticStyleSpan[];
  };
  createDelta(
    base: { text: string; styleSpans: StaticStyleSpan[] },
    next: { text: string; styleSpans: StaticStyleSpan[] },
  ): TextDelta;
}

function decodeSampleMarkers(text: string): string {
  return text
    .replaceAll("\\b", "")
    .replaceAll("\\f", "")
    .replaceAll("\\v", "");
}

function compareLine(left: LayoutPage["lines"][number] | undefined, right: LayoutPage["lines"][number] | undefined): boolean {
  if (!left || !right) {
    return left === right;
  }
  return (
    left.range.pos === right.range.pos &&
    left.range.len === right.range.len &&
    left.top === right.top &&
    left.bottom === right.bottom &&
    left.indentX === right.indentX &&
    left.fontSize === right.fontSize &&
    (left as { text?: string }).text === (right as { text?: string }).text
  );
}

function compareLineVisual(
  left: LayoutPage["lines"][number] | undefined,
  right: LayoutPage["lines"][number] | undefined,
): boolean {
  if (!left || !right) {
    return left === right;
  }
  return (
    left.top === right.top &&
    left.bottom === right.bottom &&
    left.indentX === right.indentX &&
    left.fontSize === right.fontSize &&
    (left as { text?: string }).text === (right as { text?: string }).text
  );
}

function comparePage(left: LayoutPage | undefined, right: LayoutPage | undefined): boolean {
  if (!left || !right) {
    return left === right;
  }
  if (left.lines.length !== right.lines.length) {
    return false;
  }
  for (let index = 0; index < left.lines.length; index += 1) {
    if (!compareLine(left.lines[index], right.lines[index])) {
      return false;
    }
  }
  return true;
}

function comparePageVisual(left: LayoutPage | undefined, right: LayoutPage | undefined): boolean {
  if (!left || !right) {
    return left === right;
  }
  if (left.lines.length !== right.lines.length) {
    return false;
  }
  for (let index = 0; index < left.lines.length; index += 1) {
    if (!compareLineVisual(left.lines[index], right.lines[index])) {
      return false;
    }
  }
  return true;
}

function diffPageIndexes(prevPages: LayoutPage[], nextPages: LayoutPage[]): number[] {
  const updatedPages: number[] = [];
  const pageCount = Math.max(prevPages.length, nextPages.length);
  for (let index = 0; index < pageCount; index += 1) {
    if (!comparePageVisual(prevPages[index], nextPages[index])) {
      updatedPages.push(index);
    }
  }
  return updatedPages;
}

function findFirstMismatch(actual: LayoutPage[], expected: LayoutPage[]): string | null {
  const pageCount = Math.max(actual.length, expected.length);
  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const actualPage = actual[pageIndex];
    const expectedPage = expected[pageIndex];
    if (!actualPage || !expectedPage) {
      return `page-count mismatch: actual=${actual.length} expected=${expected.length}`;
    }
    if (actualPage.lines.length !== expectedPage.lines.length) {
      return `line-count mismatch on page ${pageIndex + 1}: actual=${actualPage.lines.length} expected=${expectedPage.lines.length}`;
    }
    for (let lineIndex = 0; lineIndex < actualPage.lines.length; lineIndex += 1) {
      const actualLine = actualPage.lines[lineIndex];
      const expectedLine = expectedPage.lines[lineIndex];
      if (!compareLine(actualLine, expectedLine)) {
        return `line mismatch on page ${pageIndex + 1}, line ${lineIndex + 1}: actual=${JSON.stringify((actualLine as { text?: string }).text ?? "")} expected=${JSON.stringify((expectedLine as { text?: string }).text ?? "")}`;
      }
    }
  }
  return null;
}

function replaceAt(text: string, pos: number, deleteLen: number, insertText = ""): string {
  return text.slice(0, pos) + insertText + text.slice(pos + deleteLen);
}

function normalizeSpans(styleSpans: StaticStyleSpan[]): StaticStyleSpan[] {
  return styleSpans
    .map((span) => ({ ...span }))
    .sort((left, right) => left.begin - right.begin || left.end - right.end);
}

function collectRecoveryConsistencyErrors(
  updatedPages: number[],
  outdatedRanges: OutdatedRange[],
  lineInvalidations: LayoutLineInvalidation[],
): string[] {
  const errors: string[] = [];
  const invalidationPages = lineInvalidations.map((item) => item.pageIndex).sort((left, right) => left - right);
  if (JSON.stringify(invalidationPages) !== JSON.stringify(updatedPages)) {
    errors.push(
      `lineInvalidations pages mismatch: actual=${JSON.stringify(invalidationPages)} expected=${JSON.stringify(updatedPages)}`,
    );
  }
  if (outdatedRanges.length !== lineInvalidations.length) {
    errors.push(
      `outdatedRanges length mismatch: actual=${outdatedRanges.length} expected=${lineInvalidations.length}`,
    );
  }
  lineInvalidations.forEach((lineInvalidation, index) => {
    const outdated = outdatedRanges[index];
    if (!outdated) {
      return;
    }
    if (outdated.pageIndex !== lineInvalidation.pageIndex) {
      errors.push(
        `outdatedRanges[${index}].pageIndex mismatch: actual=${outdated.pageIndex} expected=${lineInvalidation.pageIndex}`,
      );
    }
    if (outdated.beginLineIndex !== lineInvalidation.beginLineIndex) {
      errors.push(
        `outdatedRanges[${index}].beginLineIndex mismatch: actual=${outdated.beginLineIndex} expected=${lineInvalidation.beginLineIndex}`,
      );
    }
    if (outdated.endLineIndex !== lineInvalidation.endLineIndex) {
      errors.push(
        `outdatedRanges[${index}].endLineIndex mismatch: actual=${outdated.endLineIndex} expected=${lineInvalidation.endLineIndex}`,
      );
    }
    if (outdated.begin !== lineInvalidation.beginPos || outdated.end !== lineInvalidation.endPos) {
      errors.push(
        `outdatedRanges[${index}] range mismatch: actual=${JSON.stringify({ begin: outdated.begin, end: outdated.end })} expected=${JSON.stringify({ begin: lineInvalidation.beginPos, end: lineInvalidation.endPos })}`,
      );
    }
  });
  return errors;
}

function summarizeLineInvalidations(lineInvalidations: LayoutLineInvalidation[]) {
  return lineInvalidations.map((lineInvalidation) => ({
    pageIndex: lineInvalidation.pageIndex,
    beginLineIndex: lineInvalidation.beginLineIndex,
    endLineIndex: lineInvalidation.endLineIndex,
    beginPos: lineInvalidation.beginPos,
    endPos: lineInvalidation.endPos,
    lineCount: lineInvalidation.lines.length,
    hostPath: lineInvalidation.hostPath,
  }));
}

function summarizeOutdatedRanges(outdatedRanges: OutdatedRange[]) {
  return outdatedRanges.map((outdatedRange) => ({
    begin: outdatedRange.begin,
    end: outdatedRange.end,
    pageIndex: outdatedRange.pageIndex,
    beginLineIndex: outdatedRange.beginLineIndex,
    endLineIndex: outdatedRange.endLineIndex,
    lineCount: outdatedRange.lines?.length ?? 0,
    hostUpdater: outdatedRange.hostUpdater,
    hostPath: outdatedRange.hostPath,
  }));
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
      decorativePushed: page.decorativePushed,
      decorativeUpdated: page.decorativeUpdated,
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
  expectedPush: ReturnType<typeof summarizeExpectedPushUpdatingPage>,
): "none" | "pending-at" | "move-up" | "move-down" | "up-size" | "stable" {
  if (expectedPush.activeOffset !== pageOffset) {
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

function computeExpectedOldOuterTop(
  pageIndex: number,
  reused: boolean,
): number | null {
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

function collectPendingRecoveryConsistencyErrors(
  pendingLines: PendingLine[],
  settledPos: number | null,
  schedulerTask: SchedulerRecoveryTask | null | undefined,
): string[] {
  const errors: string[] = [];
  if (typeof settledPos !== "number") {
    errors.push("settledPos is missing");
  }
  for (let index = 1; index < pendingLines.length; index += 1) {
    if (pendingLines[index - 1].range.begin > pendingLines[index].range.begin) {
      errors.push("pendingLines are not sorted by begin position");
      break;
    }
  }
  if (typeof settledPos === "number") {
    pendingLines.forEach((pendingLine, index) => {
      if (pendingLine.range.begin < settledPos) {
        errors.push(
          `pendingLines[${index}] begins before settledPos: begin=${pendingLine.range.begin} settledPos=${settledPos}`,
        );
      }
    });
  }
  if (!schedulerTask) {
    errors.push("scheduler_task is missing");
    return errors;
  }
  if (typeof settledPos === "number" && schedulerTask.settledPos !== settledPos) {
    errors.push(
      `scheduler_task.settledPos mismatch: actual=${schedulerTask.settledPos} expected=${settledPos}`,
    );
  }
  if (schedulerTask.scheduling !== (pendingLines.length > 0)) {
    errors.push(
      `scheduler_task.scheduling mismatch: actual=${schedulerTask.scheduling} expected=${pendingLines.length > 0}`,
    );
  }
  const nextPendingLine = pendingLines[0];
  if (!nextPendingLine && schedulerTask.nextPendingLine) {
    errors.push("scheduler_task.nextPendingLine exists without pendingLines");
  }
  if (nextPendingLine && !schedulerTask.nextPendingLine) {
    errors.push("scheduler_task.nextPendingLine is missing");
  }
  if (nextPendingLine && schedulerTask.nextPendingLine) {
    if (
      nextPendingLine.range.begin !== schedulerTask.nextPendingLine.range.begin ||
      nextPendingLine.range.end !== schedulerTask.nextPendingLine.range.end ||
      nextPendingLine.pageIndex !== schedulerTask.nextPendingLine.pageIndex
    ) {
      errors.push("scheduler_task.nextPendingLine does not match first pending line");
    }
  }
  const expectedHosts = new Map<string, { pageIndex: number; begin: number; end: number; count: number }>();
  pendingLines.forEach((pendingLine) => {
    const key = `${pendingLine.hostPath}:${pendingLine.pageIndex}`;
    const existing = expectedHosts.get(key);
    if (!existing) {
      expectedHosts.set(key, {
        pageIndex: pendingLine.pageIndex,
        begin: pendingLine.range.begin,
        end: pendingLine.range.end,
        count: 1,
      });
      return;
    }
    existing.begin = Math.min(existing.begin, pendingLine.range.begin);
    existing.end = Math.max(existing.end, pendingLine.range.end);
    existing.count += 1;
  });
  if (schedulerTask.pendingHosts.length !== expectedHosts.size) {
    errors.push(
      `scheduler_task.pendingHosts length mismatch: actual=${schedulerTask.pendingHosts.length} expected=${expectedHosts.size}`,
    );
  }
  schedulerTask.pendingHosts.forEach((host, index) => {
    const expected = expectedHosts.get(`${host.hostPath}:${host.pageIndex}`);
    if (!expected) {
      errors.push(`scheduler_task.pendingHosts[${index}] is unexpected`);
      return;
    }
    if (
      host.range.begin !== expected.begin ||
      host.range.end !== expected.end ||
      host.pendingLineCount !== expected.count
    ) {
      errors.push(
        `scheduler_task.pendingHosts[${index}] mismatch: actual=${JSON.stringify(host)} expected=${JSON.stringify(expected)}`,
      );
    }
  });
  const expectedPageIndexes = Array.from(
    new Set(pendingLines.map((pendingLine) => pendingLine.pageIndex)),
  ).sort((left, right) => left - right);
  const expectedDropIndex = schedulerTask.pages.findIndex((page) => page.usablePending);
  const expectedDropCount = expectedDropIndex > 0 ? expectedDropIndex : 0;
  const expectedUpdatingPage = schedulerTask.pages.length
    ? schedulerTask.pages[expectedDropIndex >= 0 ? expectedDropIndex : 0]
    : null;
  const expectedPush = summarizeExpectedPushUpdatingPage(schedulerTask.pages);
  const expectedPageDone = summarizeExpectedPageDoneChain(schedulerTask.pages);
  if (schedulerTask.dropCount !== expectedDropCount) {
    errors.push(
      `scheduler_task.dropCount mismatch: actual=${schedulerTask.dropCount} expected=${expectedDropCount}`,
    );
  }
  if (schedulerTask.updatingPageIndex !== (expectedUpdatingPage?.pageIndex ?? null)) {
    errors.push(
      `scheduler_task.updatingPageIndex mismatch: actual=${schedulerTask.updatingPageIndex} expected=${expectedUpdatingPage?.pageIndex ?? null}`,
    );
  }
  if (schedulerTask.updateViewOuterRectsDirty !== (schedulerTask.pages.length > 0)) {
    errors.push(
      `scheduler_task.updateViewOuterRectsDirty mismatch: actual=${schedulerTask.updateViewOuterRectsDirty} expected=${schedulerTask.pages.length > 0}`,
    );
  }
  if (schedulerTask.updateViewFromPageIndex !== expectedPush.startPageIndex) {
    errors.push(
      `scheduler_task.updateViewFromPageIndex mismatch: actual=${schedulerTask.updateViewFromPageIndex} expected=${expectedPush.startPageIndex}`,
    );
  }
  if (schedulerTask.updateViewDropCount !== expectedDropCount) {
    errors.push(
      `scheduler_task.updateViewDropCount mismatch: actual=${schedulerTask.updateViewDropCount} expected=${expectedDropCount}`,
    );
  }
  const expectedPushPendingAtPageIndex =
    expectedUpdatingPage?.remade ? expectedUpdatingPage.pageIndex : null;
  const expectedPushModeValue = expectedUpdatingPage
    ? expectedPushMode(expectedUpdatingPage, expectedPush.activeOffset, expectedPush)
    : "none";
  const expectedPushMovedPageIndex =
    expectedPushModeValue === "move-up" || expectedPushModeValue === "move-down"
      ? expectedUpdatingPage?.pageIndex ?? null
      : null;
  const expectedPushMoveDirectionValue = expectedPushMoveDirection(expectedPushModeValue);
  const expectedPushUpSizedPageIndex = null;
  const expectedCleanPageIndex = expectedUpdatingPage?.pageIndex ?? null;
  if (schedulerTask.pushPendingAtPageIndex !== expectedPushPendingAtPageIndex) {
    errors.push(
      `scheduler_task.pushPendingAtPageIndex mismatch: actual=${schedulerTask.pushPendingAtPageIndex} expected=${expectedPushPendingAtPageIndex}`,
    );
  }
  if (schedulerTask.pushMovedPageIndex !== expectedPushMovedPageIndex) {
    errors.push(
      `scheduler_task.pushMovedPageIndex mismatch: actual=${schedulerTask.pushMovedPageIndex} expected=${expectedPushMovedPageIndex}`,
    );
  }
  if (schedulerTask.pushMoveDirection !== expectedPushMoveDirectionValue) {
    errors.push(
      `scheduler_task.pushMoveDirection mismatch: actual=${schedulerTask.pushMoveDirection} expected=${expectedPushMoveDirectionValue}`,
    );
  }
  if (schedulerTask.pushUpSizedPageIndex !== expectedPushUpSizedPageIndex) {
    errors.push(
      `scheduler_task.pushUpSizedPageIndex mismatch: actual=${schedulerTask.pushUpSizedPageIndex} expected=${expectedPushUpSizedPageIndex}`,
    );
  }
  if (schedulerTask.cleanPageIndex !== expectedCleanPageIndex) {
    errors.push(
      `scheduler_task.cleanPageIndex mismatch: actual=${schedulerTask.cleanPageIndex} expected=${expectedCleanPageIndex}`,
    );
  }
  if (schedulerTask.pushStartPageIndex !== expectedPush.startPageIndex) {
    errors.push(
      `scheduler_task.pushStartPageIndex mismatch: actual=${schedulerTask.pushStartPageIndex} expected=${expectedPush.startPageIndex}`,
    );
  }
  if (schedulerTask.pushDropFromPageIndex !== expectedPush.dropFromPageIndex) {
    errors.push(
      `scheduler_task.pushDropFromPageIndex mismatch: actual=${schedulerTask.pushDropFromPageIndex} expected=${expectedPush.dropFromPageIndex}`,
    );
  }
  if (schedulerTask.pushDropToPageIndex !== expectedPush.dropToPageIndex) {
    errors.push(
      `scheduler_task.pushDropToPageIndex mismatch: actual=${schedulerTask.pushDropToPageIndex} expected=${expectedPush.dropToPageIndex}`,
    );
  }
  if (
    schedulerTask.pushLayoutIndexUpdatedAtPageIndex !==
    expectedPush.layoutIndexUpdatedAtPageIndex
  ) {
    errors.push(
      `scheduler_task.pushLayoutIndexUpdatedAtPageIndex mismatch: actual=${schedulerTask.pushLayoutIndexUpdatedAtPageIndex} expected=${expectedPush.layoutIndexUpdatedAtPageIndex}`,
    );
  }
  if (schedulerTask.pushClearCachePageIndex !== expectedPush.clearCachePageIndex) {
    errors.push(
      `scheduler_task.pushClearCachePageIndex mismatch: actual=${schedulerTask.pushClearCachePageIndex} expected=${expectedPush.clearCachePageIndex}`,
    );
  }
  if (schedulerTask.reusedUpdatingPage !== (expectedUpdatingPage?.reused ?? false)) {
    errors.push(
      `scheduler_task.reusedUpdatingPage mismatch: actual=${schedulerTask.reusedUpdatingPage} expected=${expectedUpdatingPage?.reused ?? false}`,
    );
  }
  if (schedulerTask.remadeUpdatingPage !== (expectedUpdatingPage?.remade ?? false)) {
    errors.push(
      `scheduler_task.remadeUpdatingPage mismatch: actual=${schedulerTask.remadeUpdatingPage} expected=${expectedUpdatingPage?.remade ?? false}`,
    );
  }
  if (schedulerTask.pageDoneTerminalPageIndex !== expectedPageDone.terminalPageIndex) {
    errors.push(
      `scheduler_task.pageDoneTerminalPageIndex mismatch: actual=${schedulerTask.pageDoneTerminalPageIndex} expected=${expectedPageDone.terminalPageIndex}`,
    );
  }
  if (schedulerTask.pageDoneRectDirtyPageIndex !== expectedPageDone.rectDirtyPageIndex) {
    errors.push(
      `scheduler_task.pageDoneRectDirtyPageIndex mismatch: actual=${schedulerTask.pageDoneRectDirtyPageIndex} expected=${expectedPageDone.rectDirtyPageIndex}`,
    );
  }
  const actualPageIndexes = schedulerTask.pages.map((page) => page.pageIndex);
  if (JSON.stringify(actualPageIndexes) !== JSON.stringify(expectedPageIndexes)) {
    errors.push(
      `scheduler_task.pages mismatch: actual=${JSON.stringify(actualPageIndexes)} expected=${JSON.stringify(expectedPageIndexes)}`,
    );
  }
  schedulerTask.pages.forEach((page, pageIndex) => {
    const previousPage = pageIndex > 0 ? schedulerTask.pages[pageIndex - 1] : null;
    const nextPage = pageIndex + 1 < schedulerTask.pages.length ? schedulerTask.pages[pageIndex + 1] : null;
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
    const expectedPushSelected = expectedPush.activeOffset === pageIndex;
    const expectedPushDropped = expectedPush.activeOffset > 0 && pageIndex < expectedPush.activeOffset;
    const expectedPushClearCache =
      expectedPush.activeOffset === pageIndex && page.reused;
    const expectedLinked = expectedPush.activeOffset === pageIndex && expectedPush.startPageIndex !== null;
    const expectedLinkedLayoutIndex = expectedLinked ? expectedPush.startPageIndex : null;
    const expectedLinkedOuterTopValue = computeExpectedLinkedOuterTop(expectedLinkedLayoutIndex);
    const expectedPagePushMode = expectedPushMode(page, pageIndex, expectedPush);
    const expectedOldOuterTop = expectedPush.activeOffset === pageIndex
      ? computeExpectedOldOuterTop(page.pageIndex, page.reused)
      : null;
    const expectedPagePushPendingAt = expectedPush.activeOffset === pageIndex && page.remade;
    const expectedPagePushMoveDirection = expectedPushMoveDirection(expectedPagePushMode);
    const expectedPagePushMoved = expectedPagePushMoveDirection !== "none";
    const expectedPagePushUpSized = false;
    const expectedCleanedMotionFlags = expectedPush.activeOffset === pageIndex;
    const expectedPageDoneVisited = expectedPageDone.visitedOffsets.has(pageIndex);
    const expectedPageDoneTerminal = expectedPageDone.terminalOffset === pageIndex;
    const expectedPageDoneBreakAfter =
      expectedPageDone.terminalOffset === pageIndex &&
      pageIndex + 1 < schedulerTask.pages.length &&
      !page.compatWithNext;
    if (!page.entered || !page.left) {
      errors.push(`scheduler_task.pages[${pageIndex}] page scope is not closed`);
    }
    if (!page.hasUpdate) {
      errors.push(`scheduler_task.pages[${pageIndex}] hasUpdate is false`);
    }
    if (!page.decorativePushed) {
      errors.push(`scheduler_task.pages[${pageIndex}] decorative phase was not pushed`);
    }
    if (!page.coreRectPushed) {
      errors.push(`scheduler_task.pages[${pageIndex}] core rect was not pushed`);
    }
    if (!page.decorativeBound) {
      errors.push(`scheduler_task.pages[${pageIndex}] decorative binding is incomplete`);
    }
    if (!page.firstPackEnsured) {
      errors.push(`scheduler_task.pages[${pageIndex}] first pack was not ensured`);
    }
    if (!page.contentPushed || !page.contentUpdated || !page.cleaned) {
      errors.push(`scheduler_task.pages[${pageIndex}] content update lifecycle is incomplete`);
    }
    if (page.prevSettledPos !== expectedPrevSettledPos) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] prevSettledPos mismatch: actual=${page.prevSettledPos} expected=${expectedPrevSettledPos}`,
      );
    }
    if (page.usablePending !== expectedUsablePending) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] usablePending mismatch: actual=${page.usablePending} expected=${expectedUsablePending}`,
      );
    }
    if (page.compatWithPrev !== expectedCompatWithPrev) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] compatWithPrev mismatch: actual=${page.compatWithPrev} expected=${expectedCompatWithPrev}`,
      );
    }
    if (page.compatWithNext !== expectedCompatWithNext) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] compatWithNext mismatch: actual=${page.compatWithNext} expected=${expectedCompatWithNext}`,
      );
    }
    if (page.pushSelected !== expectedPushSelected) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pushSelected mismatch: actual=${page.pushSelected} expected=${expectedPushSelected}`,
      );
    }
    if (page.pushDropped !== expectedPushDropped) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pushDropped mismatch: actual=${page.pushDropped} expected=${expectedPushDropped}`,
      );
    }
    if (page.pushClearCache !== expectedPushClearCache) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pushClearCache mismatch: actual=${page.pushClearCache} expected=${expectedPushClearCache}`,
      );
    }
    if (page.linked !== expectedLinked) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] linked mismatch: actual=${page.linked} expected=${expectedLinked}`,
      );
    }
    if (page.linkedLayoutIndex !== expectedLinkedLayoutIndex) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] linkedLayoutIndex mismatch: actual=${page.linkedLayoutIndex} expected=${expectedLinkedLayoutIndex}`,
      );
    }
    if (page.linkedOuterTop !== expectedLinkedOuterTopValue) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] linkedOuterTop mismatch: actual=${page.linkedOuterTop} expected=${expectedLinkedOuterTopValue}`,
      );
    }
    if (page.oldOuterTop !== expectedOldOuterTop) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] oldOuterTop mismatch: actual=${page.oldOuterTop} expected=${expectedOldOuterTop}`,
      );
    }
    if (page.pushMode !== expectedPagePushMode) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pushMode mismatch: actual=${page.pushMode} expected=${expectedPagePushMode}`,
      );
    }
    if (page.pushPendingAt !== expectedPagePushPendingAt) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pushPendingAt mismatch: actual=${page.pushPendingAt} expected=${expectedPagePushPendingAt}`,
      );
    }
    if (page.pushMoved !== expectedPagePushMoved) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pushMoved mismatch: actual=${page.pushMoved} expected=${expectedPagePushMoved}`,
      );
    }
    if (page.pushMoveDirection !== expectedPagePushMoveDirection) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pushMoveDirection mismatch: actual=${page.pushMoveDirection} expected=${expectedPagePushMoveDirection}`,
      );
    }
    if (page.pushUpSized !== expectedPagePushUpSized) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pushUpSized mismatch: actual=${page.pushUpSized} expected=${expectedPagePushUpSized}`,
      );
    }
    if (page.cleanedMotionFlags !== expectedCleanedMotionFlags) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] cleanedMotionFlags mismatch: actual=${page.cleanedMotionFlags} expected=${expectedCleanedMotionFlags}`,
      );
    }
    if (page.pageDoneVisited !== expectedPageDoneVisited) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pageDoneVisited mismatch: actual=${page.pageDoneVisited} expected=${expectedPageDoneVisited}`,
      );
    }
    if (page.pageDoneTerminal !== expectedPageDoneTerminal) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pageDoneTerminal mismatch: actual=${page.pageDoneTerminal} expected=${expectedPageDoneTerminal}`,
      );
    }
    if (page.pageDoneBreakAfter !== expectedPageDoneBreakAfter) {
      errors.push(
        `scheduler_task.pages[${pageIndex}] pageDoneBreakAfter mismatch: actual=${page.pageDoneBreakAfter} expected=${expectedPageDoneBreakAfter}`,
      );
    }
    if (page.reused !== page.compatWithPrev) {
      errors.push(`scheduler_task.pages[${pageIndex}] reused/compatWithPrev mismatch`);
    }
    if (page.remade === page.reused) {
      errors.push(`scheduler_task.pages[${pageIndex}] remade/reused flags are inconsistent`);
    }
    const expectedHostCount = page.hosts.length;
    if (page.hosts.length > 0) {
      const firstHost = page.hosts[0];
      const lastHost = page.hosts[page.hosts.length - 1];
      const expectedPendingPos = firstHost.firstPackRange?.begin ?? 0;
      const expectedSettledPos = lastHost.finalPackRange?.end ?? 0;
      if (page.pendingPos !== expectedPendingPos) {
        errors.push(
          `scheduler_task.pages[${pageIndex}] pendingPos mismatch: actual=${page.pendingPos} expected=${expectedPendingPos}`,
        );
      }
      if (page.settledPos !== expectedSettledPos) {
        errors.push(
          `scheduler_task.pages[${pageIndex}] settledPos mismatch: actual=${page.settledPos} expected=${expectedSettledPos}`,
        );
      }
    }
    page.hosts.forEach((host, hostIndex) => {
      if (host.pageIndex !== page.pageIndex) {
        errors.push(
          `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] pageIndex mismatch: actual=${host.pageIndex} expected=${page.pageIndex}`,
        );
      }
      if (host.pendingPacks.length === 0) {
        errors.push(`scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] has no pending packs`);
      }
      if (!host.checked || !host.entered || !host.left) {
        errors.push(
          `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] host lifecycle is incomplete`,
        );
      }
      if (host.cachedPackRanges.length !== host.pendingPacks.length) {
        errors.push(
          `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] cached pack count mismatch`,
        );
      }
      if (!host.packUpdaterCreated || !host.packToolkitBound || !host.lanePolicyName) {
        errors.push(
          `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] pack ownership state is incomplete`,
        );
      }
      if (host.pendingPacks.length > 0 && !host.firstPackRange) {
        errors.push(
          `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] firstPackRange is missing`,
        );
      }
      if (host.pendingPacks.length > 0 && !host.finalPackRange) {
        errors.push(
          `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] finalPackRange is missing`,
        );
      }
      if (host.pendingPacks.length > 0 && !host.lastPackRange) {
        errors.push(
          `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] lastPackRange is missing`,
        );
      }
      if (host.pendingPacks.length > 0) {
        const firstPack = host.pendingPacks[0];
        const finalPack = host.pendingPacks[host.pendingPacks.length - 1];
        if (
          host.firstPackRange?.begin !== firstPack.range.begin ||
          host.firstPackRange?.end !== firstPack.range.end
        ) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] firstPackRange mismatch`,
          );
        }
        if (
          host.finalPackRange?.begin !== finalPack.range.begin ||
          host.finalPackRange?.end !== finalPack.range.end
        ) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}] finalPackRange mismatch`,
          );
        }
      }
      host.pendingPacks.forEach((pack, packIndex) => {
        if (!pack.toolkitBound || !pack.cached) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] toolkit/cache state is incomplete`,
          );
        }
        if (!pack.settled) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] is not settled`,
          );
        }
        if (pack.settledPos !== pack.range.end) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] settledPos mismatch`,
          );
        }
        if (pack.pageIndex !== host.pageIndex || pack.hostPath !== host.hostPath) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] host/page mismatch`,
          );
        }
        const expectedHasPrev = packIndex > 0;
        const expectedFinal = packIndex === host.pendingPacks.length - 1;
        if (pack.pulledPrev !== expectedHasPrev) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] pulledPrev mismatch`,
          );
        }
        if (Boolean(pack.previousPackRange) !== expectedHasPrev) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] previousPackRange mismatch`,
          );
        }
        if (!pack.pushedNext) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] pushedNext is false`,
          );
        }
        if (pack.finalInHost !== expectedFinal) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] finalInHost mismatch`,
          );
        }
        if (pack.pushedNextHost !== expectedFinal) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] pushedNextHost mismatch`,
          );
        }
        if (Boolean(pack.nextPackRange) !== !expectedFinal) {
          errors.push(
            `scheduler_task.pages[${pageIndex}].hosts[${hostIndex}].pendingPacks[${packIndex}] nextPackRange mismatch`,
          );
        }
      });
    });
    if (expectedHostCount === 0) {
      errors.push(`scheduler_task.pages[${pageIndex}] has no hosts`);
    }
  });
  return errors;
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

function createLayoutUpdaterSnapshot(
  caseId: string,
  text: string,
  pages: LayoutPage[],
  styleSpans: StaticStyleSpan[],
): UpdaterSnapshot {
  return {
    data: { caseId },
    document: { sections: [] },
    view: {
      layout_pages: pages.map(clonePage),
      pageCount: pages.length,
    },
    staticLayout: {
      text,
      styleSpans: normalizeSpans(styleSpans),
      config: LAYOUT_REGRESSION_CONFIG,
    },
  };
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const samplesRoot = path.resolve(scriptDir, "../baseline/layout-samples");
  const l06Sample = JSON.parse(
    await readFile(path.join(samplesRoot, "layout-l06-multi-page-basic-flow", "sample.json"), "utf8"),
  ) as {
    textRange: { text: string };
  };

  const baseText = decodeSampleMarkers(l06Sample.textRange.text);
  const baseCases: IncrementalCase[] = [
    {
      caseId: "incremental-mixed-script-insert-char",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        const pos = base.text.indexOf("160400.00元为基") + "160400.00元为".length;
        return { text: replaceAt(base.text, pos, 0, "基"), styleSpans: [] };
      },
      createDelta(base, next) {
        const pos = base.text.indexOf("160400.00元为基") + "160400.00元为".length;
        return {
          kind: "insert",
          pos,
          len: 1,
          nextLayoutText: next.text,
        };
      },
    },
    {
      caseId: "incremental-mixed-script-delete-char",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        const pos = base.text.indexOf("贷款市场报价利率（LPR四倍）") + "贷款市场报价利率".length;
        return { text: replaceAt(base.text, pos, 1), styleSpans: [] };
      },
      createDelta(base, next) {
        const pos = base.text.indexOf("贷款市场报价利率（LPR四倍）") + "贷款市场报价利率".length;
        return {
          kind: "delete",
          pos,
          len: 1,
          nextLayoutText: next.text,
        };
      },
    },
    {
      caseId: "incremental-paragraph-split-before-legal",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        const pos = base.text.indexOf("根据《中华人民共和国民法典》");
        return { text: replaceAt(base.text, pos, 0, "\r"), styleSpans: [] };
      },
      createDelta(base, next) {
        const pos = base.text.indexOf("根据《中华人民共和国民法典》");
        return {
          kind: "paragraph-break",
          pos,
          len: 1,
          nextLayoutText: next.text,
        };
      },
    },
    {
      caseId: "incremental-paragraph-merge-before-legal",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        const pos = base.text.indexOf("\r根据《中华人民共和国民法典》");
        return { text: replaceAt(base.text, pos, 1), styleSpans: [] };
      },
      createDelta(base, next) {
        const pos = base.text.indexOf("\r根据《中华人民共和国民法典》");
        return {
          kind: "delete",
          pos,
          len: 1,
          nextLayoutText: next.text,
        };
      },
    },
    {
      caseId: "incremental-style-title-span",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        return {
          text: base.text,
          styleSpans: normalizeSpans([
            {
              begin: 0,
              end: 40,
              fontSize: 22,
            },
          ]),
        };
      },
      createDelta(base, next) {
        return {
          kind: "style-change",
          pos: 0,
          len: 40,
          nextLayoutText: next.text,
          nextStyleSpans: next.styleSpans,
        };
      },
    },
  ];

  const reports = [];
  for (const testCase of baseCases) {
    const baseState = testCase.createBaseState(baseText);
    const baseLayout = buildStaticDocumentLayout(baseState.text, LAYOUT_REGRESSION_CONFIG, baseState.styleSpans);
    const nextState = testCase.createNextState(baseState);
    const fullLayout = buildStaticDocumentLayout(nextState.text, LAYOUT_REGRESSION_CONFIG, nextState.styleSpans);
    const updater = new DocViewUpdater(
      createLayoutUpdaterSnapshot(
        testCase.caseId,
        baseState.text,
        baseLayout.pages,
        baseState.styleSpans,
      ),
    );
    const result = updater.applyTextDelta(testCase.createDelta(baseState, nextState));
    const expectedUpdatedPages = diffPageIndexes(baseLayout.pages, fullLayout.pages);
    const firstMismatch = findFirstMismatch(updater.view.layout_pages, fullLayout.pages);
    const expectedReusedPages = Array.from(
      { length: Math.max(baseLayout.pages.length, fullLayout.pages.length) },
      (_, index) => index,
    ).filter((pageIndex) => !expectedUpdatedPages.includes(pageIndex));
    const updatedPagesMatch =
      JSON.stringify(result.updated_pages) === JSON.stringify(expectedUpdatedPages);
    const actualReusedPages = Array.isArray((result.result as { reused_pages?: number[] } | undefined)?.reused_pages)
      ? ((result.result as { reused_pages?: number[] }).reused_pages ?? [])
      : [];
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
    const recoveryConsistencyErrors = collectRecoveryConsistencyErrors(
      result.updated_pages,
      updater.pendingOutdated,
      lineInvalidations,
    );
    const pendingRecoveryConsistencyErrors = collectPendingRecoveryConsistencyErrors(
      pendingLines,
      settledPos,
      schedulerTask,
    );
    const reusedPagesMatch =
      JSON.stringify(actualReusedPages) === JSON.stringify(expectedReusedPages);
    reports.push({
      caseId: testCase.caseId,
      ok:
        !firstMismatch &&
        updatedPagesMatch &&
        reusedPagesMatch &&
        recoveryConsistencyErrors.length === 0 &&
        pendingRecoveryConsistencyErrors.length === 0,
      expectedUpdatedPages,
      actualUpdatedPages: result.updated_pages,
      reusedPages: actualReusedPages,
      lineInvalidations: summarizeLineInvalidations(lineInvalidations),
      pendingLines: summarizePendingLines(pendingLines),
      settledPos,
      schedulerTask: summarizeSchedulerTask(schedulerTask),
      anchorParagraphIndex: (result.result as { anchorParagraphIndex?: number } | undefined)?.anchorParagraphIndex,
      anchorPageIndex: (result.result as { anchorPageIndex?: number } | undefined)?.anchorPageIndex,
      outdatedRanges: summarizeOutdatedRanges(updater.pendingOutdated),
      lookaheads: result.lookaheads,
      rollbacks: result.rollbacks,
      mismatch: firstMismatch,
      updatedPagesMatch,
      reusedPagesMatch,
      recoveryConsistencyErrors,
      pendingRecoveryConsistencyErrors,
    });
  }

  const ok = reports.every((report) => report.ok);
  console.log(JSON.stringify({ ok, caseCount: reports.length, reports }, null, 2));
  process.exitCode = ok ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
