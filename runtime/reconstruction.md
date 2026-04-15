# Reconstruction From Runtime Logs

This document explains how to rebuild the edit-to-layout chain from NDJSON logs
captured in a real WPS session.

## Input

One log line per event, each line matching `log-schema.json`.

Required ordering keys:
- `session_id`
- `op_id`
- `seq`
- `ts`

## Reconstruction steps

1. Group logs by `session_id`.
2. Sort each session by `seq`.
3. Split the stream into logical operations using `op_id`.
4. Within one operation, build a phase chain:
   - edit entry
   - invalidation
   - lookahead / rollback collection
   - scheduler trigger
   - page update
   - line update
   - stable exit
5. Track the latest known state for:
   - `page_count`
   - `updated_pages`
   - `range`
   - `line`
   - `lookaheads`
   - `rollbacks`
6. Emit one reconstructed event record per operation step.

## Derived records

The reconstruction output should create these logical records:

- `EditEvent`
- `InvalidationEvent`
- `RecoveryEvent`
- `SchedulerEvent`
- `PageUpdateEvent`
- `LineUpdateEvent`
- `StableSnapshot`

Suggested fields:
- `op_id`
- `stage`
- `page_index`
- `section_index`
- `range`
- `line`
- `lookaheads`
- `rollbacks`
- `updated_pages`
- `stable`

## Causality rules

Use the following rules to connect the chain:

- `onBeforeInsertText` and `onBeforeDeleteText` start a new causal chain.
- `pendingByOutdatedRange` marks the first layout invalidation boundary.
- `resumeByLookaheads` and `collectResumeInfo` explain why a region was reopened.
- `updateOnIdle` and `updateUntil` show when the scheduler actually ran layout.
- `updatePage`, `linkPage`, and `pageDone` define the page update boundary.
- `processLine`, `checkLineBreak`, and `splitLineOrMoveDown` define the line-level branch.
- `stable: true` marks the last settled record for the operation.

## Practical rules

- Prefer summarized args and results over raw object dumps.
- Keep one record per logical phase, not one record per nested object.
- If a hook recurses, store only the outermost event in the canonical chain.
- If a single operation triggers multiple scheduler passes, keep them in order and
  mark the final stable pass explicitly.

## Output

The reconstructed output should be a small JSON or NDJSON set that can answer:

- which edit caused which invalidation
- which pages were touched
- which lines broke or moved
- whether rollback happened
- when the layout settled

That is enough to drive differential testing and to compare a reimplementation
against real WPS behavior.
