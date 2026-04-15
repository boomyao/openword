# Runtime Hook Points for `doc_viewupdater`

This document defines the smallest useful hook set for reconstructing the
layout pipeline from a live WPS session.

## Priority 1: edit entry points

These hooks establish the causal chain from user edits to invalidation.

- `onBeforeInsertText(e, pos, text, attrs)`
- `onInsertText(e, pos, text, attrs, extra)`
- `onBeforeDeleteText(e, pos, delInfo)`
- `onDeleteText(e, pos, delInfo)`
- `onChpxChanged(e, range)`
- `onPapxChanged(e, range, extra)`
- `onBeforeFontUpdate(e, ranges)`
- `onFontUpdate()`
- `onFieldChanged(e, field)`
- `onStyleChanged(e, ranges, ...)`
- `onSectionxChanged(e, section)`

Record:
- input range
- text length
- style/paragraph deltas
- current page index
- current section index
- whether core typo path is enabled

Risk:
- `onInsertText` and `onDeleteText` may trigger large range expansion.
- style hooks can touch many lines at once.
- field/style hooks may invalidate non-local regions.

## Priority 2: invalidation and recovery

These hooks reveal how the updater turns edits into affected ranges.

- `flagByRange(begin, end, cb)`
- `pendingByOutdatedRange(outdated)`
- `pendingByOutdatedField(field)`
- `makesureOutdatedInfo(outdated)`
- `resumeByLookaheads(outdated)`
- `collectResumeInfo(range, out)`
- `collectResumeInfoForLocal(range, out)`
- `closureRollback(host, range, mate, force)`
- `pendingByOutdatedAndResumeInfo(outdated, resumeInfo)`
- `guessHostUpdater(outdated)`

Record:
- begin/end or pos/len
- matched host path
- discovered breaking packs
- discovered breaking lines
- rollback intervals
- inferred updater type

Risk:
- these hooks can recurse through host/scene/page updaters
- range expansion may cascade into huge logs
- object graphs may be cyclic

## Priority 3: scheduler and page update

These hooks drive the actual layout loop.

- `schedulerUpdateTask()`
- `updateOnIdle()`
- `updateUntil(predicate, opts)`
- `updatePages(range, opts)`
- `updatePage(view, status)`
- `pageDone(view, status)`
- `linkPage(view, status)`
- `jumpTo(status, pageIndex)`
- `_findPendAfterIndex(startIndex)`
- `goodPages(opts)`
- `goodPage(...)`
- `reCalSafePage(...)`
- `checkUpdatePage(page)`
- `tryUpdatePage(page)`

Record:
- requested page range
- actual updated page range
- finished/stable state
- iteration count
- early exit reason
- whether a stable page count was recomputed

Risk:
- scheduler hooks may run repeatedly during idle windows
- `updateUntil` can iterate more than once for a single edit
- page updates may be interleaved with selection/save actions

## Priority 4: line-level layout

These hooks show the real line breaking behavior.

- `processLine(line, status)`
- `checkLineBreak(state)`
- `dealLineExceed(state, line, ...)`
- `splitLineOrMoveDown(...)`
- `typoOneLine(...)`
- `typoTwoLines(...)`
- `acceptUpdatingLine(...)`
- `revertCommitedLine(...)`
- `actionLineBroken(...)`
- `actionLineEnd(...)`
- `onLineBegin(...)`
- `onLineEnd(...)`
- `onTextLineBegin(...)`
- `onTextLineEnd(...)`
- `makeLineStatus(...)`
- `updateLine(...)`
- `splitLine(...)`
- `dropLines(...)`

Record:
- line range
- line top/bottom/baseline
- line policy
- break reason
- wrap cards involved
- rollback or move-down decision

Risk:
- this layer is the most performance-sensitive
- line objects are large and highly connected
- detailed dumps can be expensive; keep summaries by default

## Minimal capture set

If capture budget is tight, keep only:

- edit hook
- invalidation hook
- scheduler hook
- page update hook
- line break hook

That is enough to reconstruct the edit-to-layout chain at a useful granularity.
