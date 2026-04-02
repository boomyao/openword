import type {
  LayoutLinePolicy,
  LayoutLinePolicyName,
  Pack,
  PendingLine,
  Rect,
  SchedulerPackTask,
  TextLine,
} from "../types";
import { makeLinePolicies as makeStaticLinePolicies } from "./line-policy";
import { makePackToolkit } from "./pack-toolkit";

interface PackUpdaterContext {
  previousPack?: SchedulerPackTask | null;
  nextPack?: SchedulerPackTask | null;
}

function clonePackTask(packTask: SchedulerPackTask): SchedulerPackTask {
  return {
    ...packTask,
    range: { ...packTask.range },
    previousPackRange: packTask.previousPackRange ? { ...packTask.previousPackRange } : null,
    nextPackRange: packTask.nextPackRange ? { ...packTask.nextPackRange } : null,
  };
}

export function createSchedulerPackTask(
  pendingLine: PendingLine,
  linePolicies: LayoutLinePolicy[] = makeStaticLinePolicies(),
): SchedulerPackTask {
  return {
    hostPath: pendingLine.hostPath,
    pageIndex: pendingLine.pageIndex,
    beginLineIndex: pendingLine.beginLineIndex,
    endLineIndex: pendingLine.endLineIndex,
    lineCount: pendingLine.lines.length,
    range: { ...pendingLine.range },
    linePolicyNames: linePolicies.map((policy) => policy.name as LayoutLinePolicyName),
    toolkitBound: false,
    settled: false,
    cached: false,
    pulledPrev: false,
    pushedNext: false,
    pushedNextHost: false,
    finalInHost: false,
    settledPos: pendingLine.range.begin,
    previousPackRange: null,
    nextPackRange: null,
  };
}

export function makePackUpdater(
  pack: Pack,
  linePolicies: LayoutLinePolicy[] = makeStaticLinePolicies(),
  helpers: unknown[] = [],
) {
  return {
    pack,
    linePolicies,
    helpers,
    packToolkit: makePackToolkit(),
    update(next?: Partial<Pack>): Pack {
      return {
        ...pack,
        ...next,
      };
    },
    updatePack(packTask: SchedulerPackTask, context: PackUpdaterContext = {}): SchedulerPackTask {
      return clonePackTask({
        ...packTask,
        linePolicyNames: linePolicies.map((policy) => policy.name as LayoutLinePolicyName),
        toolkitBound: true,
        settled: true,
        cached: true,
        settledPos: packTask.range.end,
        previousPackRange: context.previousPack
          ? { ...context.previousPack.range }
          : null,
        nextPackRange: context.nextPack ? { ...context.nextPack.range } : null,
      });
    },
  };
}

export function makeLinePolicies(): LayoutLinePolicy[] {
  return makeStaticLinePolicies();
}

export function collectWrapCardsByRect(_rect?: Rect): TextLine[] {
  return [];
}

export function onCommitTextLineForTable(line: TextLine): TextLine {
  return line;
}
