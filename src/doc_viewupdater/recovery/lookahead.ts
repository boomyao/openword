import type { Lookahead, Rollback, OutdatedRange } from "../types";

export function resumeByLookaheads(lookaheads: Lookahead[] = []): Lookahead[] {
  return lookaheads.slice();
}

export function closureRollback(rollbacks: Rollback[] = []): Rollback[] {
  return rollbacks.slice();
}

export function pendingByOutdatedAndResumeInfo(
  outdated: OutdatedRange[] = [],
  lookaheads: Lookahead[] = [],
): { outdated: OutdatedRange[]; lookaheads: Lookahead[] } {
  return {
    outdated: outdated.slice(),
    lookaheads: resumeByLookaheads(lookaheads),
  };
}

