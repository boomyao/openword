# Layout Source-First Backlog

This note records the direct WPS `doc_viewupdater` source evidence that should
drive the next layout/reflow translation tranche.

It is intentionally narrower than the full reverse-engineering corpus:

- focus on line/page/pack/recovery
- only list methods that can directly constrain `src/doc_viewupdater/layout/**`
- avoid sample-driven heuristics as a design input

## Why This Exists

Recent layout work proved two things:

- the behavior harness is strong enough to reject overfit runtime changes
- some remaining wrap debt is now blocked by missing source-derived execution
  structure, not by missing samples

The next useful work should therefore align runtime code with the extracted WPS
method pipeline rather than adding more scoring tweaks in isolation.

## Source Pipeline

### 1. Page update entry

Evidence:

- `extracted/methods/0001_updatePage.js`
- `extracted/methods/0005_updatePage.js`
- `extracted/methods/0001_updateHost.js`

Observed structure:

1. `updatePage(...)` enters page scope
2. `hostPendings` are consumed through `updateHost(...)`
3. `updateHost(...)` binds pack toolkit, updates packs, caches pack info, pushes
   the next pack, then leaves host scope
4. higher-level `updatePage(...)` variants split decorative/content page updates

Implication for translation:

- page update is not just "rebuild changed lines"
- it is a host/pack scheduler
- `page-updater.ts` and `incremental-reflow.ts` should converge toward explicit:
  - page scope
  - host scope
  - pack queue
  - post-pack cache / continuation

### 2. Pack / line policy construction

Evidence:

- `extracted/methods/0005_makePackUpdater.js`
- `extracted/methods/0003_makeLinePolicies.js`

Observed structure:

- pack updater is created from:
  - host updater
  - line policy list
  - optional extra policy helpers
- line policies are an explicit list:
  - snippet line policy
  - table line policy
  - text line policy

Implication for translation:

- current runtime still collapses too much into a single breaker path
- next runtime tranche should introduce an explicit `line policy` layer instead
  of letting `line-updater.ts` own every layout path monolithically

### 3. Text line creation / breaking

Evidence:

- `extracted/methods/0002_createInnerLine.js`
- `extracted/methods/0001_createInnerLineStatus.js`
- `extracted/methods/0001_processSpace.js`
- `extracted/methods/0001_doSpaceCompress.js`
- `extracted/methods/0001___checkLineBreakCode.js`
- `extracted/methods/0001_isPartOfWord.js`
- `extracted/methods/0001_adjustTextLineEnd.js`

Observed structure:

- line creation is stateful:
  - create line status
  - create inner line object
  - process chars / spaces
  - compress line content if needed
  - run end-of-line adjustment / line-break-code checks
- word breaking is script-sensitive and glyph-group-sensitive
- compression is explicit and cached:
  - space compression list
  - punctuation compression list
  - other compression list

Implication for translation:

- current `line-updater.ts` still approximates these stages with scorer-based
  boundary choice
- the next source-derived implementation should introduce explicit:
  - line status
  - break eligibility
  - space/punctuation compression state
  - line-end normalization stage

This is the clearest source-backed path for replacing the remaining
`paragraphWrapHints` debt.

### 4. Line acceptance / reuse / commit

Evidence:

- `extracted/methods/0004_acceptUpdatingLine.js`
- `extracted/methods/0003_acceptUpdatingLine.js`
- `extracted/methods/0003_reuseUpdatingLine.js`
- `extracted/methods/0001_onCommitTextLine.js`

Observed structure:

- line acceptance is a separate gate from line construction
- acceptance checks geometry, bottom reach, control-line special cases, and
  compression fallback
- existing lines can be reused when lookahead/layer constraints allow it
- commit phase attaches line output and then commits embeds/layers

Implication for translation:

- current incremental scheduler is still too page-slice centric
- a more source-aligned reflow path should expose:
  - updating line
  - accept/reject
  - reuse
  - commit side effects

### 5. Recovery / pending / rollback

Evidence:

- `extracted/methods/0001_pendingByRange.js`
- `extracted/methods/0001_pendingByOutdatedAndResumeInfo.js`
- `extracted/methods/0001_pushPendingLines.js`
- `extracted/methods/0001_makeLookaheadOfRollback.js`

Observed structure:

- outdated range does not update pages directly
- it first marks host agents / packs / lines as pending
- rollback produces lookahead objects anchored to host/page context
- pending lines are dropped relative to `settledPos`

Implication for translation:

- current `incremental-reflow.ts` already models `lookaheads` and `rollbacks`,
  but still too much as post-hoc derived ranges
- next source-derived tranche should move toward:
  - pending packs
  - pending lines
  - settled position
  - lookahead construction from rollback host context

## Immediate Runtime Targets

These are the next runtime pieces that should be translated from source
structure rather than behavior-only tuning.

### Target A: `TextLineStatus`

Add an explicit line status object in runtime that owns:

- current position / end position
- compressibility flags
- word-break state
- current line compression caches

Primary source anchors:

- `createInnerLineStatus`
- `processSpace`
- `doSpaceCompress`

### Target B: `LinePolicy` split

Separate text-line flow from future snippet/table paths, even if snippet/table
remain stubs initially.

Primary source anchors:

- `makeLinePolicies`
- `makePackUpdater`

### Target C: accept/reuse/commit scheduler

Move incremental layout from "recompute and diff lines" toward:

- build candidate line
- accept/reject candidate
- optionally reuse previous line
- commit line and side effects

Primary source anchors:

- `acceptUpdatingLine`
- `reuseUpdatingLine`
- `onCommitTextLine`

### Target D: pending-line recovery model

Refactor rollback handling to derive from pending lines / settled position, not
only from post-layout visual diff windows.

Primary source anchors:

- `pendingByRange`
- `pendingByOutdatedAndResumeInfo`
- `pushPendingLines`
- `makeLookaheadOfRollback`

## Round 57 Note: `bid-002` Grid Snap

What was ruled out:

- `corpus-bid-002-tax-bureau-canteen-procurement.docx` does contain
  `w:docGrid w:type="lines" w:linePitch="312"` in `w:sectPr`.
- WPS reads both section snap mode and paragraph `snap_to_grid` in
  `Ye.initLine()` (`pretty.js:2375-2393`), and `Ne.calcHeightMax()`
  (`pretty.js:2016-2023`) clearly routes non-exact line height through the
  grid-aware branch when `gridMode != None && snapToGrid`.
- OpenWord already parses `w:docGrid` and `w:snapToGrid`, and already applies a
  grid-snap pass in `computeLineVerticalBands(...)`.

Why this is not patch-ready:

- `bid-002` still differs on page `0` in ways that are not explained by missing
  grid height alone: the centered title/image paragraphs already have different
  widths/ranges, and the first-page table rows do not yet match WPS baseline
  structure.
- Because those structural differences exist before the later page drift, a new
  `src/` grid patch here would be a guess, not a source-grounded fix.

Next hypothesis:

- Investigate the page `0` centered title/logo block first: paragraph alignment,
  inline drawing width/placement, and the range split around the image paragraph
  are better candidates for the early drift than missing `docGrid` parsing.

## Round 64 Pivot: `gov-003` Auto Line Band

Sample:

- `corpus-gov-003-name-credit-commitment` is a cleaner non-table pivot than the
  current `bid-002` row-band dead end: only `8 structural / 76 geometry`.

Observed OW vs WPS drift:

- WPS page 0 line boxes stay compact through the body:
  `17:31` is `180.13 -> 202.22`, `48:33` is `202.22 -> 224.31`,
  `154:15` is `278.56 -> 299.54`.
- OW inflates the same body lines immediately:
  `17:31` is `193.19 -> 231.15`, `48:33` is `231.15 -> 269.11`,
  `154:15` is `355.09 -> 391.15`.
- OW also wraps one line earlier in the long underlined paragraph:
  WPS has `81:48` then `129:25`, while OW has `81:44` then `125:29`.

OOXML context:

- The section has `w:docGrid w:type="lines" w:linePitch="312"`.
- The mismatching body paragraphs use auto line spacing such as
  `w:line="219"` / `208` / `264` with non-zero `w:before`.

Reverse pointers to inspect next:

- `Ye.initLine()` reads `lineSpacing`, `gridHeight`, `gridMode`, and
  `snapToGrid`: `pretty.js:2375-2393`.
- `Ne.calcHeight()` resolves the final line band through `Re.a.adjust(...)`
  before the baseline is placed: `pretty.js:1964-1971`.
- `Ne.calcBaseLinePos()` applies the chosen band to baseline placement:
  `pretty.js:2031-2047`.
- `_initParaSpacing()` is the paragraph-start before/after conversion path and
  should only explain the paragraph-start jumps, not the inflated in-paragraph
  bands: `pretty.js:3244-3258`.

Conclusion:

- The next `gov-003` work should start in core grid-aware auto line-height
  translation, not in table layout, footer logic, or another `bid-002` table
  hypothesis.

## Next Translation Rule

For the next layout tranche, prefer changes that satisfy at least one of:

1. directly correspond to a named extracted method above
2. create an execution stage that clearly matches the source pipeline above

Avoid treating "sample turns green" as sufficient justification if the runtime
shape becomes less source-like.
