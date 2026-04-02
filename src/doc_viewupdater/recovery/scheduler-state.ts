import type {
  PendingHostRecovery,
  PendingLine,
  SchedulerRecoveryTask,
} from "../types";
import { updatePages } from "../layout/host-updater";
import { summarizeUpdatingPageSchedule } from "../layout/page-updater";
import { pushPendingLines } from "./pending-lines";

export function clonePendingLine(pendingLine: PendingLine): PendingLine {
  return {
    ...pendingLine,
    range: { ...pendingLine.range },
    lines: pendingLine.lines.map((line) => ({
      ...line,
      range: { ...line.range },
    })),
  };
}

function clonePendingHostRecovery(host: PendingHostRecovery): PendingHostRecovery {
  return {
    ...host,
    range: { ...host.range },
    pendingLines: host.pendingLines.map(clonePendingLine),
  };
}

export function cloneSchedulerRecoveryTask(
  task: SchedulerRecoveryTask | null | undefined,
): SchedulerRecoveryTask | null {
  if (!task) {
    return null;
  }
  return {
    ...task,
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
    pages: task.pages.map((page) => ({
      ...page,
      settledPos: page.settledPos,
      pendingPos: page.pendingPos,
      hosts: page.hosts.map((host) => ({
        ...host,
        firstPackRange: host.firstPackRange ? { ...host.firstPackRange } : null,
        finalPackRange: host.finalPackRange ? { ...host.finalPackRange } : null,
        lastPackRange: host.lastPackRange ? { ...host.lastPackRange } : null,
        pendingPacks: host.pendingPacks.map((pack) => ({
          ...pack,
          range: { ...pack.range },
          previousPackRange: pack.previousPackRange ? { ...pack.previousPackRange } : null,
          nextPackRange: pack.nextPackRange ? { ...pack.nextPackRange } : null,
        })),
        cachedPackRanges: host.cachedPackRanges.map((range) => ({ ...range })),
      })),
    })),
    pendingHosts: task.pendingHosts.map(clonePendingHostRecovery),
    nextPendingLine: task.nextPendingLine ? clonePendingLine(task.nextPendingLine) : null,
  };
}

export function buildPendingHosts(
  pendingLines: PendingLine[] = [],
): PendingHostRecovery[] {
  const buckets = new Map<string, PendingHostRecovery>();
  for (const pendingLine of pendingLines) {
    const key = `${pendingLine.hostPath}:${pendingLine.pageIndex}`;
    const existing = buckets.get(key);
    if (!existing) {
      buckets.set(key, {
        hostPath: pendingLine.hostPath,
        pageIndex: pendingLine.pageIndex,
        range: {
          begin: pendingLine.range.begin,
          end: pendingLine.range.end,
        },
        pendingLineCount: 1,
        pendingLines: [clonePendingLine(pendingLine)],
      });
      continue;
    }
    existing.range.begin = Math.min(existing.range.begin, pendingLine.range.begin);
    existing.range.end = Math.max(existing.range.end, pendingLine.range.end);
    existing.pendingLineCount += 1;
    existing.pendingLines.push(clonePendingLine(pendingLine));
  }
  return Array.from(buckets.values())
    .sort(
      (left, right) =>
        left.range.begin - right.range.begin ||
        left.pageIndex - right.pageIndex ||
        left.hostPath.localeCompare(right.hostPath),
    )
    .map(clonePendingHostRecovery);
}

export function normalizePendingRecoveryState(
  pendingLines: PendingLine[] = [],
  settledPos = 0,
): { pendingLines: PendingLine[]; schedulerTask: SchedulerRecoveryTask } {
  const normalizedPendingLines = pushPendingLines(pendingLines, settledPos);
  const pendingHosts = buildPendingHosts(normalizedPendingLines);
  const pageSchedule = summarizeUpdatingPageSchedule(updatePages(pendingHosts));
  return {
    pendingLines: normalizedPendingLines.map(clonePendingLine),
    schedulerTask: {
      scheduling: normalizedPendingLines.length > 0,
      settledPos,
      dropCount: pageSchedule.dropCount,
      updatingPageIndex: pageSchedule.updatingPageIndex,
      updateViewOuterRectsDirty: pageSchedule.updateViewOuterRectsDirty,
      updateViewFromPageIndex: pageSchedule.updateViewFromPageIndex,
      updateViewDropCount: pageSchedule.updateViewDropCount,
      pushPendingAtPageIndex: pageSchedule.pushPendingAtPageIndex,
      pushMovedPageIndex: pageSchedule.pushMovedPageIndex,
      pushMoveDirection: pageSchedule.pushMoveDirection,
      pushUpSizedPageIndex: pageSchedule.pushUpSizedPageIndex,
      cleanPageIndex: pageSchedule.cleanPageIndex,
      pushStartPageIndex: pageSchedule.pushStartPageIndex,
      pushDropFromPageIndex: pageSchedule.pushDropFromPageIndex,
      pushDropToPageIndex: pageSchedule.pushDropToPageIndex,
      pushLayoutIndexUpdatedAtPageIndex: pageSchedule.pushLayoutIndexUpdatedAtPageIndex,
      pushClearCachePageIndex: pageSchedule.pushClearCachePageIndex,
      reusedUpdatingPage: pageSchedule.reusedUpdatingPage,
      remadeUpdatingPage: pageSchedule.remadeUpdatingPage,
      pageDoneTerminalPageIndex: pageSchedule.pageDoneTerminalPageIndex,
      pageDoneRectDirtyPageIndex: pageSchedule.pageDoneRectDirtyPageIndex,
      pages: pageSchedule.pages,
      pendingHosts,
      nextPendingLine: normalizedPendingLines.length
        ? clonePendingLine(normalizedPendingLines[0])
        : null,
    },
  };
}
