import type { StaticTextLine } from "../types";

export interface UpdatingLineHostState {
  usableHeight: number;
  lookaheadPosOfLayers?: number;
}

export interface UpdatingLineFrame {
  lastLine?: StaticTextLine;
  updatingLine: StaticTextLine;
  updatingLineTop: number;
  hostState: UpdatingLineHostState;
}

export interface UpdatingLineAcceptance {
  accepted: boolean;
  hasReachBottom: boolean;
}

function sameReusableSurface(
  left: StaticTextLine | undefined,
  right: StaticTextLine | undefined,
): boolean {
  if (!left || !right) {
    return left === right;
  }
  return (
    left.text === right.text &&
    left.fontSize === right.fontSize &&
    left.indentX === right.indentX &&
    left.policy === right.policy &&
    left.linePolicy === right.linePolicy
  );
}

export function acceptUpdatingLine(
  frame: UpdatingLineFrame,
): UpdatingLineAcceptance {
  const { updatingLine, updatingLineTop, hostState } = frame;
  const lineHeight = updatingLine.bottom - updatingLine.top;
  const reachesBottom = updatingLineTop + lineHeight >= hostState.usableHeight;
  return {
    accepted: updatingLineTop + lineHeight <= hostState.usableHeight,
    hasReachBottom: reachesBottom,
  };
}

export function reuseUpdatingLine(
  template: StaticTextLine | undefined,
  candidate: StaticTextLine,
  hostState: UpdatingLineHostState,
): StaticTextLine | null {
  if (!template || candidate.range.len === 0) {
    return null;
  }
  if (
    typeof hostState.lookaheadPosOfLayers === "number" &&
    template.range.pos < hostState.lookaheadPosOfLayers
  ) {
    return null;
  }
  if (!sameReusableSurface(template, candidate)) {
    return null;
  }
  return {
    ...template,
    index: candidate.index,
    top: candidate.top,
    bottom: candidate.bottom,
    range: { ...candidate.range },
  };
}

export function onCommitTextLine(
  line: StaticTextLine,
  index: number,
  top: number,
): StaticTextLine {
  const height = line.bottom - line.top;
  return {
    ...line,
    index,
    top,
    bottom: top + height,
    range: { ...line.range },
  };
}
