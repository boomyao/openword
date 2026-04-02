import { makeLinePolicies, makePackUpdater, createSchedulerPackTask } from "./pack-updater";
import {
  cleanSchedulerPageTask,
  pushContentPageTask,
  pushDecorativePageTask,
  updateContentPageTask,
  updateDecorativePageTask,
} from "./page-updater";
import type {
  LayoutLinePolicyName,
  Pack,
  PendingHostRecovery,
  SchedulerHostTask,
  SchedulerPageTask,
  SchedulerPackTask,
} from "../types";

function cloneSchedulerPackTask(pack: SchedulerPackTask): SchedulerPackTask {
  return {
    ...pack,
    range: { ...pack.range },
    previousPackRange: pack.previousPackRange ? { ...pack.previousPackRange } : null,
    nextPackRange: pack.nextPackRange ? { ...pack.nextPackRange } : null,
  };
}

function makeSeedPack(host: PendingHostRecovery): Pack {
  return {
    range: {
      pos: host.range.begin,
      len: Math.max(0, host.range.end - host.range.begin),
    },
    host: host.hostPath,
    settledPos: host.range.begin,
  };
}

function cloneRange(range: { begin: number; end: number } | null | undefined) {
  return range ? { ...range } : null;
}

function cloneSchedulerHostTask(host: SchedulerHostTask): SchedulerHostTask {
  return {
    ...host,
    firstPackRange: cloneRange(host.firstPackRange),
    finalPackRange: cloneRange(host.finalPackRange),
    lastPackRange: cloneRange(host.lastPackRange),
    cachedPackRanges: host.cachedPackRanges.map((range) => ({ ...range })),
    pendingPacks: host.pendingPacks.map(cloneSchedulerPackTask),
  };
}

export function makeHostStatus(host: PendingHostRecovery): SchedulerHostTask {
  const linePolicies = makeLinePolicies();
  const packUpdater = makePackUpdater(makeSeedPack(host), linePolicies, []);
  const pendingPacks = host.pendingLines.map((pendingLine) =>
    createSchedulerPackTask(pendingLine, linePolicies),
  );
  const firstPack = packUpdater.packToolkit.lanePolicy.getFirstPackInHost(pendingPacks);
  const finalPack = packUpdater.packToolkit.lanePolicy.getFinalPackInHost(pendingPacks);
  return {
    hostPath: host.hostPath,
    pageIndex: host.pageIndex,
    conflicting: false,
    checked: false,
    entered: false,
    left: false,
    packUpdaterCreated: true,
    packToolkitBound: false,
    lanePolicyName: packUpdater.packToolkit.lanePolicy.name,
    firstPackRange: cloneRange(firstPack?.range),
    finalPackRange: cloneRange(finalPack?.range),
    lastPackRange: null,
    linePolicyNames: linePolicies.map((policy) => policy.name as LayoutLinePolicyName),
    cachedPackRanges: [],
    pendingPacks,
  };
}

function bindPackToolkit(
  packTask: SchedulerPackTask,
  hostStatus: SchedulerHostTask,
): { packTask: SchedulerPackTask; hostStatus: SchedulerHostTask } {
  return {
    packTask: cloneSchedulerPackTask({
      ...packTask,
      linePolicyNames: hostStatus.linePolicyNames,
      toolkitBound: true,
    }),
    hostStatus: cloneSchedulerHostTask({
      ...hostStatus,
      packToolkitBound: true,
    }),
  };
}

function pullPrevPack(
  packTask: SchedulerPackTask,
  previousPack: SchedulerPackTask | null,
): SchedulerPackTask {
  return cloneSchedulerPackTask({
    ...packTask,
    pulledPrev: Boolean(previousPack),
    previousPackRange: cloneRange(previousPack?.range),
  });
}

function cachePackInfo(host: SchedulerHostTask, packTask: SchedulerPackTask): SchedulerHostTask {
  return cloneSchedulerHostTask({
    ...host,
    lastPackRange: { ...packTask.range },
    cachedPackRanges: [...host.cachedPackRanges, { ...packTask.range }],
  });
}

function pushNextPack(
  packTask: SchedulerPackTask,
  nextPack: SchedulerPackTask | null,
  finalInHost: boolean,
): SchedulerPackTask {
  return cloneSchedulerPackTask({
    ...packTask,
    pushedNext: true,
    pushedNextHost: finalInHost,
    finalInHost,
    nextPackRange: cloneRange(nextPack?.range),
  });
}

export function updateHost(host: PendingHostRecovery): SchedulerHostTask {
  const hostStatus = cloneSchedulerHostTask({
    ...makeHostStatus(host),
    checked: true,
  });
  if (!hostStatus.pendingPacks.length) {
    return hostStatus;
  }

  const linePolicies = makeLinePolicies();
  const packUpdater = makePackUpdater(makeSeedPack(host), linePolicies, []);
  const pendingQueue = hostStatus.pendingPacks.map(cloneSchedulerPackTask);
  const hostPacks = hostStatus.pendingPacks.map(cloneSchedulerPackTask);
  const processed = new Map<string, SchedulerPackTask>();
  let currentHostStatus = cloneSchedulerHostTask({
    ...hostStatus,
    entered: true,
  });

  while (pendingQueue.length > 0) {
    const current = pendingQueue.pop()!;
    const key = `${current.range.begin}:${current.range.end}`;
    const previousPack = packUpdater.packToolkit.lanePolicy.getPrevPack(current, hostPacks);
    const nextPack = packUpdater.packToolkit.lanePolicy.getNextPack(current, hostPacks);
    const finalInHost = packUpdater.packToolkit.lanePolicy.isFinalPackInHost(current, hostPacks);
    const bound = bindPackToolkit(current, currentHostStatus);
    currentHostStatus = bound.hostStatus;
    const pulled = pullPrevPack(bound.packTask, previousPack);
    const updated = packUpdater.updatePack(
      {
        ...pulled,
        linePolicyNames: currentHostStatus.linePolicyNames,
      },
      {
        previousPack,
        nextPack,
      },
    );
    const pushed = pushNextPack(updated, nextPack, finalInHost);
    currentHostStatus = cachePackInfo(currentHostStatus, pushed);
    processed.set(key, pushed);
  }

  return cloneSchedulerHostTask({
    ...currentHostStatus,
    left: true,
    pendingPacks: hostStatus.pendingPacks.map((packTask, index, all) => {
      const updated =
        processed.get(`${packTask.range.begin}:${packTask.range.end}`) ?? packTask;
      return {
        ...cloneSchedulerPackTask(updated),
        previousPackRange: cloneRange(index > 0 ? all[index - 1].range : null),
        nextPackRange: cloneRange(index + 1 < all.length ? all[index + 1].range : null),
      };
    }),
  });
}

export function updatePage(pageIndex: number, hosts: PendingHostRecovery[]): SchedulerPageTask {
  const updatedHosts = hosts
    .filter((host) => host.pageIndex === pageIndex)
    .sort((left, right) => left.range.begin - right.range.begin || left.hostPath.localeCompare(right.hostPath))
    .map(updateHost);

  let pageTask: SchedulerPageTask = {
    pageIndex,
    entered: true,
    hasUpdate: false,
    usablePending: false,
    prevSettledPos: null,
    compatWithPrev: false,
    compatWithNext: false,
    pushSelected: false,
    pushDropped: false,
    pushClearCache: false,
    linked: false,
    linkedLayoutIndex: null,
    linkedOuterTop: null,
    oldOuterTop: null,
    pushMode: "none",
    pushPendingAt: false,
    pushMoved: false,
    pushMoveDirection: "none",
    pushUpSized: false,
    cleanedMotionFlags: false,
    pageDoneVisited: false,
    pageDoneTerminal: false,
    pageDoneBreakAfter: false,
    reused: false,
    remade: true,
    coreRectPushed: false,
    decorativeBound: false,
    firstPackEnsured: false,
    settledPos: 0,
    pendingPos: 0,
    decorativePushed: false,
    decorativeUpdated: false,
    contentPushed: false,
    contentUpdated: false,
    cleaned: false,
    left: true,
    hosts: [],
  };
  pageTask = pushDecorativePageTask(pageTask);
  pageTask = pushContentPageTask(pageTask, updatedHosts);
  pageTask = updateDecorativePageTask(pageTask);
  pageTask = updateContentPageTask(pageTask, updatedHosts);
  pageTask = cleanSchedulerPageTask(pageTask);
  return pageTask;
}

export function updatePages(pendingHosts: PendingHostRecovery[] = []): SchedulerPageTask[] {
  const pageIndexes = Array.from(new Set(pendingHosts.map((host) => host.pageIndex))).sort(
    (left, right) => left - right,
  );
  return pageIndexes.map((pageIndex) => updatePage(pageIndex, pendingHosts));
}
