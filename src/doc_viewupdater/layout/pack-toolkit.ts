import type { StaticTextLine } from "../types";

export interface EmbedPolicy {
  commit(line: StaticTextLine, index: number): StaticTextLine;
}

export interface LayersPolicy {
  createAndAdd(line: StaticTextLine, index: number, top: number): StaticTextLine;
}

export interface PackToolkit {
  embedPolicy: EmbedPolicy;
  layersPolicy: LayersPolicy;
}

export function makePackToolkit(): PackToolkit {
  return {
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
