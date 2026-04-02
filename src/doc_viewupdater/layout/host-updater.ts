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

function cloneSchedulerHostTask(host: SchedulerHostTask): SchedulerHostTask {
  return {
    ...host,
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
    linePolicyNames: linePolicies.map((policy) => policy.name as LayoutLinePolicyName),
    pendingPacks: host.pendingLines.map((pendingLine) =>
      createSchedulerPackTask(pendingLine, linePolicies),
    ),
  };
}

export function updateHost(host: PendingHostRecovery): SchedulerHostTask {
  const hostStatus = makeHostStatus(host);
  if (!hostStatus.pendingPacks.length) {
    return hostStatus;
  }

  const linePolicies = makeLinePolicies();
  const pendingQueue = hostStatus.pendingPacks.map(cloneSchedulerPackTask);
  const processed = new Map<string, SchedulerPackTask>();

  while (pendingQueue.length > 0) {
    const current = pendingQueue.pop()!;
    const key = `${current.range.begin}:${current.range.end}`;
    const previousPack = pendingQueue.at(-1) ?? null;
    const currentHost = makePackHost(current);
    const packUpdater = makePackUpdater(currentHost, linePolicies, []);
    const updated = packUpdater.updatePack(current, {
      previousPack,
      nextPack: null,
    });
    processed.set(key, updated);
  }

  return cloneSchedulerHostTask({
    ...hostStatus,
    pendingPacks: hostStatus.pendingPacks.map((packTask, index, all) => {
      const updated =
        processed.get(`${packTask.range.begin}:${packTask.range.end}`) ?? packTask;
      return {
        ...cloneSchedulerPackTask(updated),
        previousPackRange: index > 0 ? { ...all[index - 1].range } : null,
        nextPackRange: index + 1 < all.length ? { ...all[index + 1].range } : null,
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
    hasUpdate: updatedHosts.some((host) => host.pendingPacks.length > 0),
    hosts: updatedHosts,
  };
}

export function updatePages(pendingHosts: PendingHostRecovery[] = []): SchedulerPageTask[] {
  const pageIndexes = Array.from(new Set(pendingHosts.map((host) => host.pageIndex))).sort(
    (left, right) => left - right,
  );
  return pageIndexes.map((pageIndex) => updatePage(pageIndex, pendingHosts));
}
