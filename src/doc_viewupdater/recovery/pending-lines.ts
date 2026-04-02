import { pendingByRange } from "../invalidation/range";
import type {
  LayoutLineInvalidation,
  Lookahead,
  OutdatedRange,
  PendingLine,
  PendingRecoveryState,
  Rollback,
} from "../types";
import { closureRollback, makeLookaheadOfRollback, resumeByLookaheads } from "./lookahead";

function clonePendingLine(pendingLine: PendingLine): PendingLine {
  return {
    ...pendingLine,
    range: { ...pendingLine.range },
    lines: pendingLine.lines.map((line) => ({
      ...line,
      range: { ...line.range },
    })),
  };
}

function dedupePendingLines(pendingLines: PendingLine[]): PendingLine[] {
  const deduped: PendingLine[] = [];
  const seen = new Set<string>();
  for (const pendingLine of pendingLines) {
    const key = `${pendingLine.pageIndex}:${pendingLine.beginLineIndex}:${pendingLine.endLineIndex}:${pendingLine.range.begin}:${pendingLine.range.end}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    deduped.push(clonePendingLine(pendingLine));
  }
  return deduped.sort((left, right) =>
    left.range.begin - right.range.begin ||
    left.pageIndex - right.pageIndex ||
    left.beginLineIndex - right.beginLineIndex
  );
}

export function buildPendingLines(
  lineInvalidations: LayoutLineInvalidation[] = [],
): PendingLine[] {
  return dedupePendingLines(
    lineInvalidations.map((lineInvalidation) => ({
      pageIndex: lineInvalidation.pageIndex,
      hostPath: lineInvalidation.hostPath,
      beginLineIndex: lineInvalidation.beginLineIndex,
      endLineIndex: lineInvalidation.endLineIndex,
      range: {
        begin: lineInvalidation.beginPos,
        end: lineInvalidation.endPos,
      },
      lines: lineInvalidation.lines.map((line) => ({
        ...line,
        range: { ...line.range },
      })),
    })),
  );
}

export function pushPendingLines(
  pendingLines: PendingLine[] = [],
  settledPos = 0,
): PendingLine[] {
  if (!pendingLines.length) {
    return [];
  }
  const normalized = dedupePendingLines(pendingLines);
  const beginIndex = normalized.findIndex((pendingLine) => settledPos <= pendingLine.range.begin);
  if (beginIndex < 0) {
    return [];
  }
  return normalized.slice(beginIndex).map(clonePendingLine);
}

function deriveSettledPos(
  pendingLines: PendingLine[],
  outdated: OutdatedRange[],
): number {
  const pendingBegin = pendingLines[0]?.range.begin;
  const outdatedBegin = outdated
    .map((item) => item.begin)
    .filter((value) => Number.isFinite(value))
    .sort((left, right) => left - right)[0];
  if (typeof pendingBegin === "number" && typeof outdatedBegin === "number") {
    return Math.min(pendingBegin, outdatedBegin);
  }
  if (typeof pendingBegin === "number") {
    return pendingBegin;
  }
  return typeof outdatedBegin === "number" ? outdatedBegin : 0;
}

function buildFallbackLookaheads(
  rollbacks: Rollback[],
): Lookahead[] {
  return rollbacks.map((rollback) =>
    makeLookaheadOfRollback(
      rollback.end,
      rollback.host_path ?? rollback.hostPath ?? null,
      rollback.begin,
    ),
  );
}

export function pendingByOutdatedAndResumeInfo(
  outdated: OutdatedRange[] = [],
  lookaheads: Lookahead[] = [],
  rollbacks: Rollback[] = [],
  lineInvalidations: LayoutLineInvalidation[] = [],
): PendingRecoveryState & {
  outdated: OutdatedRange[];
  lookaheads: Lookahead[];
  rollbacks: Rollback[];
} {
  const pendingLines = buildPendingLines(lineInvalidations);
  const settledPos = deriveSettledPos(pendingLines, outdated);
  const outdatedPendingLines = outdated.flatMap((item) =>
    pendingByRange({ begin: item.begin, end: item.end }, pendingLines),
  );
  const retainedPendingLines = pushPendingLines(
    outdatedPendingLines.length ? outdatedPendingLines : pendingLines,
    settledPos,
  );

  const normalizedRollbacks = closureRollback(rollbacks);
  const normalizedLookaheads = resumeByLookaheads(
    lookaheads.length ? lookaheads : buildFallbackLookaheads(normalizedRollbacks),
  );

  return {
    pendingLines: retainedPendingLines,
    settledPos,
    outdated: outdated.map((item) => ({
      ...item,
      lines: item.lines?.map((line) => ({
        ...line,
        range: { ...line.range },
      })),
    })),
    lookaheads: normalizedLookaheads,
    rollbacks: normalizedRollbacks,
  };
}
