import type { Pack, Rect, TextLine } from "../types";

export interface LinePolicy {
  name: string;
  allowBreak: boolean;
}

export function makePackUpdater(pack: Pack) {
  return {
    pack,
    update(next?: Partial<Pack>): Pack {
      return {
        ...pack,
        ...next,
      };
    },
  };
}

export function makeLinePolicies(): LinePolicy[] {
  return [
    { name: "default", allowBreak: true },
    { name: "inline", allowBreak: true },
    { name: "table", allowBreak: false },
  ];
}

export function collectWrapCardsByRect(_rect?: Rect): TextLine[] {
  return [];
}

export function onCommitTextLineForTable(line: TextLine): TextLine {
  return line;
}

