# Diff Buckets

These buckets classify baseline mismatches into the smallest useful diagnosis
unit. The goal is to map a failed diff to one or two suspect modules, not to a
generic "layout mismatch".

## Buckets

| Bucket | Symptom | First Suspect | Secondary Suspects |
| --- | --- | --- | --- |
| `range-diff` | Text ranges, anchors, or selection boundaries differ | Range update chain | Field, comment, revision sync |
| `line-break-diff` | Line `pos/len`, line count, or break reason differs | `checkLineBreak`, `dealLineExceed`, `typoOneLine`, `typoTwoLines` | Font metrics, width measurement |
| `page-break-diff` | Page count or section-to-page mapping differs | `updateUntil`, `updatePage`, `pageDone`, `getSectionInfoAt`, `calcSectionInfo` | Scheduler, section bookkeeping |
| `wrap-diff` | Floating object wrap, split, or move-down behavior differs | `splitLineOrMoveDown` | Object anchoring, host packing |
| `annotation-anchor-diff` | Comment or revision anchors move | Annotation anchor update chain | Range invalidation, line reassignment |
| `footnote-placement-diff` | Footnote or endnote page placement differs | Note placement flow | Page break flow, section rules |
| `geometry-diff` | Rect, baseline, width, or height drift | Layout metrics and render-prep geometry | Fonts, fallback fonts, scale, DPI |
| `state-machine-diff` | Stable state never settles or settles differently | `pendingByOutdatedRange`, `resumeByLookaheads`, `updateOnIdle`, `updateUntil` | Scheduler, rollback closure |

## Triage Rule

- Start from the narrowest bucket that explains the first mismatch.
- If the mismatch cascades, keep the root bucket and record the propagated ones as secondary.
- Never treat screenshot-only drift as the primary diagnosis unless the structure is already stable.

## Module Mapping

- `line-break-diff` maps to line updater logic and local width measurement.
- `page-break-diff` maps to page updater logic and section/page counters.
- `wrap-diff` maps to object interaction and line split logic.
- `annotation-anchor-diff` maps to comment/revision anchoring and range propagation.
- `footnote-placement-diff` maps to note collection and settled page bookkeeping.
- `state-machine-diff` maps to updater scheduling, lookahead, and rollback recovery.

