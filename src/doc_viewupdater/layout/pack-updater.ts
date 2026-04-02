import type { LayoutLinePolicy, Pack, Rect, TextLine } from "../types";
import { makeLinePolicies as makeStaticLinePolicies } from "./line-policy";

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

export function makeLinePolicies(): LayoutLinePolicy[] {
  return makeStaticLinePolicies();
}

export function collectWrapCardsByRect(_rect?: Rect): TextLine[] {
  return [];
}

export function onCommitTextLineForTable(line: TextLine): TextLine {
  return line;
}
