import type { SchedulerPackTask, StaticTextLine } from "../types";

export interface EmbedPolicy {
  commit(line: StaticTextLine, index: number): StaticTextLine;
}

export interface LayersPolicy {
  createAndAdd(line: StaticTextLine, index: number, top: number): StaticTextLine;
}

export interface LanePolicy {
  name: string;
  getFirstPackInHost(packs: SchedulerPackTask[]): SchedulerPackTask | null;
  getFinalPackInHost(packs: SchedulerPackTask[]): SchedulerPackTask | null;
  getPrevPack(
    pack: SchedulerPackTask,
    packs: SchedulerPackTask[],
  ): SchedulerPackTask | null;
  getNextPack(
    pack: SchedulerPackTask,
    packs: SchedulerPackTask[],
  ): SchedulerPackTask | null;
  isFinalPackInHost(
    pack: SchedulerPackTask,
    packs: SchedulerPackTask[],
  ): boolean;
}

export interface PackToolkit {
  lanePolicy: LanePolicy;
  embedPolicy: EmbedPolicy;
  layersPolicy: LayersPolicy;
}

function findPackIndex(pack: SchedulerPackTask, packs: SchedulerPackTask[]): number {
  return packs.findIndex(
    (candidate) =>
      candidate.hostPath === pack.hostPath &&
      candidate.pageIndex === pack.pageIndex &&
      candidate.range.begin === pack.range.begin &&
      candidate.range.end === pack.range.end,
  );
}

export function makePackToolkit(): PackToolkit {
  return {
    lanePolicy: {
      name: "default-pack-lane",
      getFirstPackInHost(packs) {
        return packs[0] ?? null;
      },
      getFinalPackInHost(packs) {
        return packs.length ? packs[packs.length - 1] ?? null : null;
      },
      getPrevPack(pack, packs) {
        const index = findPackIndex(pack, packs);
        return index > 0 ? packs[index - 1] ?? null : null;
      },
      getNextPack(pack, packs) {
        const index = findPackIndex(pack, packs);
        return index >= 0 && index + 1 < packs.length ? packs[index + 1] ?? null : null;
      },
      isFinalPackInHost(pack, packs) {
        const index = findPackIndex(pack, packs);
        return index >= 0 && index === packs.length - 1;
      },
    },
    embedPolicy: {
      commit(line: StaticTextLine): StaticTextLine {
        return {
          ...line,
          embedCommitted: true,
        };
      },
    },
    layersPolicy: {
      createAndAdd(line: StaticTextLine): StaticTextLine {
        return {
          ...line,
          layerCreated: true,
          packStatus: "committed",
        };
      },
    },
  };
}

export function commitTextLineWithToolkit(
  line: StaticTextLine,
  index: number,
  top: number,
  packToolkit: PackToolkit = makePackToolkit(),
): StaticTextLine {
  const embedded = packToolkit.embedPolicy.commit(line, index);
  return packToolkit.layersPolicy.createAndAdd(embedded, index, top);
}
