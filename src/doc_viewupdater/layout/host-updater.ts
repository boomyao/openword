import { makeLinePolicies, makePackUpdater, createSchedulerPackTask } from "./pack-updater";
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

function cloneRange(range: { begin: number; end: number } | null | undefined) {
  return range ? { ...range } : null;
}

function cloneSchedulerHostTask(host: SchedulerHostTask): SchedulerHostTask {
  return {
    ...host,
    cachedPackRanges: host.cachedPackRanges.map((range) => ({ ...range })),
    pendingPacks: host.pendingPacks.map(cloneSchedulerPackTask),
  };
}

function makePackHost(pack: SchedulerPackTask): Pack {
  return {
    range: {
      pos: pack.range.begin,
      len: pack.range.end - pack.range.begin,
    },
    host: pack.hostPath,
    settledPos: pack.settledPos,
  };
}

export function makeHostStatus(host: PendingHostRecovery): SchedulerHostTask {
  const linePolicies = makeLinePolicies();
  return {
    hostPath: host.hostPath,
    pageIndex: host.pageIndex,
    conflicting: false,
    checked: false,
    entered: false,
    left: false,
    linePolicyNames: linePolicies.map((policy) => policy.name as LayoutLinePolicyName),
    cachedPackRanges: [],
    pendingPacks: host.pendingLines.map((pendingLine) =>
      createSchedulerPackTask(pendingLine, linePolicies),
    ),
  };
}

function bindPackToolkit(
  packTask: SchedulerPackTask,
  linePolicies: LayoutLinePolicyName[],
): SchedulerPackTask {
  return cloneSchedulerPackTask({
    ...packTask,
    linePolicyNames: linePolicies,
    toolkitBound: true,
  });
}

function cachePackInfo(host: SchedulerHostTask, packTask: SchedulerPackTask): SchedulerHostTask {
  return cloneSchedulerHostTask({
    ...host,
    cachedPackRanges: [...host.cachedPackRanges, { ...packTask.range }],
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
  const pendingQueue = hostStatus.pendingPacks.map(cloneSchedulerPackTask);
  const processed = new Map<string, SchedulerPackTask>();
  let currentHostStatus = cloneSchedulerHostTask({
    ...hostStatus,
    entered: true,
  });

  while (pendingQueue.length > 0) {
    const current = pendingQueue.pop()!;
    const key = `${current.range.begin}:${current.range.end}`;
    const previousPack = pendingQueue.at(-1) ?? null;
    const boundPack = bindPackToolkit(
      current,
      linePolicies.map((policy) => policy.name as LayoutLinePolicyName),
    );
    const currentHost = makePackHost(boundPack);
    const packUpdater = makePackUpdater(currentHost, linePolicies, []);
    const updated = packUpdater.updatePack(boundPack, {
      previousPack,
      nextPack: null,
    });
    currentHostStatus = cachePackInfo(currentHostStatus, updated);
    processed.set(key, updated);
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

  return {
    pageIndex,
    entered: true,
    hasUpdate: updatedHosts.some((host) => host.pendingPacks.length > 0),
    decorativePushed: false,
    decorativeUpdated: false,
    contentPushed: true,
    contentUpdated: updatedHosts.some((host) => host.pendingPacks.length > 0),
    cleaned: true,
    left: true,
    hosts: updatedHosts,
  };
}

export function updatePages(pendingHosts: PendingHostRecovery[] = []): SchedulerPageTask[] {
  const pageIndexes = Array.from(new Set(pendingHosts.map((host) => host.pageIndex))).sort(
    (left, right) => left - right,
  );
  return pageIndexes.map((pageIndex) => updatePage(pageIndex, pendingHosts));
}
