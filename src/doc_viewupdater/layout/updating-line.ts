import { acceptUpdatingLineByPolicies, onCommitTextLineByPolicies } from "./line-policy";
import { commitTextLineWithToolkit } from "./pack-toolkit";
import type { LayoutLinePolicyName, StaticTextLine } from "../types";

export interface UpdatingLineHostGeometry {
  usableHeight: number;
  maxBottomBorder: number;
  maxBottomMargin: number;
}

export interface UpdatingLineHostState {
  host: UpdatingLineHostGeometry;
  curPolicyNames?: LayoutLinePolicyName[];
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

function lineHeight(line: StaticTextLine): number {
  return line.bottom - line.top;
}

function getUsableHeightOfPack(hostState: UpdatingLineHostState): number {
  return hostState.host.usableHeight;
}

function canCompressLine(frame: UpdatingLineFrame): boolean {
  const line = frame.updatingLine;
  return Boolean(line.canCompress && !line.isControlLine);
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
  const { lastLine, updatingLine, updatingLineTop, hostState } = frame;
  if (!acceptUpdatingLineByPolicies(hostState.curPolicyNames, frame)) {
    return {
      accepted: false,
      hasReachBottom: false,
    };
  }
  const usableHeight = getUsableHeightOfPack(hostState);
  const baseHeight = lineHeight(updatingLine);
  const beforeSpace = updatingLine.beforeSpace ?? 0;
  const afterSpace = updatingLine.afterSpace ?? 0;
  const beforeBorder = updatingLine.border?.beforeWidth ?? 0;
  const afterBorder = updatingLine.border?.afterWidth ?? 0;
  let top = updatingLineTop;
  let consumed =
    top +
    baseHeight +
    beforeSpace +
    beforeBorder +
    afterBorder +
    (hostState.host.maxBottomBorder || 0) +
    (hostState.host.maxBottomMargin || 0);
  if (updatingLine.hasFootnotes) {
    consumed += afterSpace;
  }
  const reachesBottom = consumed >= usableHeight;

  if (updatingLine.isControlLine) {
    if (lastLine && lastLine.policy === updatingLine.policy) {
      top -= lastLine.afterSpace ?? 0;
      top -= lastLine.border?.afterWidth ?? 0;
    }
    return {
      accepted: usableHeight - top >= 0,
      hasReachBottom: reachesBottom,
    };
  }
  return {
    accepted: (() => {
      if (consumed <= usableHeight) {
        return true;
      }
      if (!canCompressLine(frame)) {
        return false;
      }
      const availableHeight = usableHeight - top - beforeSpace - beforeBorder;
      const nextHeight = Math.max(updatingLine.adjHeight || baseHeight, availableHeight);
      consumed =
        top +
        nextHeight +
        beforeSpace +
        beforeBorder +
        afterBorder +
        (updatingLine.hasFootnotes ? afterSpace : 0);
      if (consumed <= usableHeight) {
        frame.updatingLine.bottom = frame.updatingLine.top + nextHeight;
        return true;
      }
      return false;
    })(),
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
  const committed = commitTextLineWithToolkit(
    {
      ...line,
      index,
      top,
      bottom: top + height,
      range: { ...line.range },
    },
    index,
    top,
  );
  return onCommitTextLineByPolicies(
    line.linePolicy ? [line.linePolicy] : undefined,
    committed,
    index,
    top,
  );
}
