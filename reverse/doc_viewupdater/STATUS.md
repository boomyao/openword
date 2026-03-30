# Status

## Completed This Round

- Built the live task board and the workplan scaffold.
- Recorded the current static reverse outputs, runtime capture docs, and baseline schema docs.
- Added a browser-side hook template for the first real WPS capture.
- Added `runtime/capture-playbook.md` and `runtime/capture-helper.js`.
- Repaired `runtime/capture-helper.js` and confirmed it passes `node --check`.
- Added `analysis/canonical-model.md` and `analysis/canonical-model.json`.
- Confirmed `APP.workspace.canvasHandler.view.updater` is visible in the real WPS direct-session page.
- Installed the minimal hook set and captured one minimal edit plus undo trace with 510 events.
- Observed trace counts: `updateUntil: 474`, `onBeforeInsertText: 4`, `pendingByOutdatedRange: 16`, `updatePage: 6`, `pageDone: 6`, `updateOnIdle: 4`.
- Seeded the first disk-backed sample at `baseline/samples/sample-001-insert-char/`.
- Landed `README.md`, `baseline.seed.json`, and `trace.ndjson` for that sample.
- Confirmed the real WPS single-step trace has 96 lines for one-character `x` insertion.
- Captured stable summary `page 1/5`, `section 1/2`, `line 1`, `column 2`, `words 1688`.
- Confirmed the sample was rolled back and the live document returned to `words 1687`.
- Upgraded `baseline.seed.json` from a summary-only seed to a richer real layout snapshot seed.
- Added real page-0 `outerRect` and the first 5 line snapshots to the seed.
- Confirmed structural `before` vs `stableAfter` line-range drift:
  - first line changed from `{pos:0,len:1}` to `{pos:0,len:2}`
  - following line ranges shifted after insertion
- Confirmed the live document was rolled back again and returned to `words 1687`.
- Generated the first formal sample baseline at `baseline/samples/sample-001-insert-char/baseline.json`.
- Recaptured `trace.ndjson` with `seq` restarting at `1` and first op id `op-000001`.
- Confirmed the live document is back at `Words 1687 / Column 1`.
- Built the minimal implementation scaffold under `src/doc_viewupdater/**`.
- Added `reverse/doc_viewupdater/scripts/run-sample-regression.ts` and confirmed it passes.
- Added `reverse/doc_viewupdater/scripts/replay-sample-through-updater.ts` and confirmed it passes.
- Confirmed `src/doc_viewupdater/adapters/baseline.ts` and `src/doc_viewupdater/updater.ts` can infer and replay the `sample-001` single-character insertion from the formal baseline.
- Generated the `sample-002-delete-char` formal baseline.
- Added `reverse/doc_viewupdater/scripts/run-all-regressions.ts` and confirmed it passes on `sample-001` and `sample-002`.
- Generalized `replay-sample-through-updater.ts` to `insert-char` and `delete-char`, with both samples passing.
- Confirmed the current batch regression output is `ok: true` with `sampleCount: 2`.
- Upgraded replay validation from first-line checks to full structural comparison across sections, all pages, all lines, and engineState arrays.
- Matched replayed `lookaheads` and `rollbacks` to the real baseline shape for `sample-001-insert-char` and `sample-002-delete-char`.
- Recovered the live Chrome DevTools browser-session attachment on the real WPS direct page.
- Captured `baseline/samples/sample-003-insert-paragraph-break/` as the first paragraph-split sample with `recordCount: 220` and `updatedPages: [0,1,2,3]`.
- Confirmed the paragraph-split sample changes the status bar from `Line 1 / Column 1 / Words 1687` to `Line 2 / Column 1 / Words 1687`.
- Confirmed the live document was restored after that capture to `Words 1687 / Column 1`.
- Implemented the first paragraph-level replay primitive and promoted `sample-003` into the formal sample set.
- Confirmed `run-all-regressions.ts` is now `ok: true` with `sampleCount: 3`.
- Captured `baseline/samples/sample-004-style-bold-single-char/` as the first style-change sample with `recordCount: 120` and `updatedPages: [0]`.
- Confirmed the style-change sample changes the status bar from `Line 1 / Column 1 / Words 1687` to `Line 1 / Column 2 / Words 1687` because the step includes selecting one character before toggling bold.
- Confirmed the live document was restored after that capture with `Meta+Z`, then `ArrowLeft`, to `Words 1687 / Column 1`.
- Implemented the first style-change replay primitive for a no-layout-drift bold toggle.
- Confirmed `run-all-regressions.ts` is now `ok: true` with `sampleCount: 4`.
- Captured `baseline/samples/sample-005-style-change-bold-toggle/` as the next formal style-change sample.
- Confirmed the promoted bold-toggle sample was restored to `Line 1 / Column 1 / Words 1687`.
- Extended `src/doc_viewupdater/types.ts`, `src/doc_viewupdater/adapters/baseline.ts`, and `src/doc_viewupdater/updater.ts` for the promoted style-change replay path.
- Confirmed `sample-004-style-bold-single-char` and `sample-005-style-change-bold-toggle` both pass trace regression and strict replay diff.
- Confirmed `run-all-regressions.ts` is now `ok: true` with `sampleCount: 5`.
- Captured `baseline/samples/sample-006-style-font-size-increase/` as the first geometry-affecting style sample.
- Confirmed the geometry-affecting style sample selects the initial 40 characters, then clicks the toolbar font-size increase button once.
- Confirmed the sample changes the visible status from `Line 1 / Column 1 / Words 1687` to `Line 5 / Column 10 / Words 29/1687`.
- Confirmed the sample produces `recordCount: 322`, `updatedPages: [0,1,2,3]`, `lookaheadCount: 51`, and `rollbackCount: 51`.
- Confirmed the live document was restored after that capture to `Words 1687 / Column 1`.
- Confirmed `sample-006` passes trace regression and strict replay diff.
- Confirmed `run-all-regressions.ts` is now `ok: true` with `sampleCount: 6`.
- Confirmed the live `Review` ribbon exposes actionable revision/comment controls:
  - `Comments`
  - `Track Changes`
  - `Revision Settings`
- Confirmed the direct-session runtime already exposes revision/comment entry points:
  - `APP.changeTrackRevisions`
  - `APP.view.openApi.comment`
  - `APP.view.openApi.revision`
  - `APP.view.workspace.revisionComment`
  - `APP.view.updater.commentUpdater`
- Confirmed the current live document reports `trackChanges: true` and already contains at least one revision object (`revisionType: 2`, range `0..1`), which is not yet represented in the baseline schema or replay diff.
- Extended the baseline schema, runtime capture helper, replay diff, and updater snapshot model so revision/comment state is now part of the executable contract.
- Captured `baseline/samples/sample-007-insert-char-tracked/` as the first tracked-insert sample with annotation deltas.
- Confirmed the tracked-insert sample changes the visible status from `Line 1 / Column 1 / Words 1687` to `Line 1 / Column 2 / Words 1688`.
- Confirmed the tracked-insert sample produces `recordCount: 128`, `updatedPages: [0]`, `lookaheadCount: 7`, and `rollbackCount: 7`.
- Confirmed the tracked-insert sample adds a new revision object for `Added: x` and shifts the pre-existing format revision from `pos: 0` to `pos: 1`.
- Captured `baseline/samples/sample-008-comment-draft-open/` as the first annotation-only comment workflow sample.
- Confirmed the comment-draft sample keeps page geometry stable while opening the temporary comment modal and setting `commentDraft.visible === true`.
- Confirmed the comment-draft sample produces `recordCount: 14` with empty `updatedPages`, `lookaheads`, and `rollbacks`.
- Fixed replay handling so single-character samples can carry their real captured engineState and annotation-only samples can preserve expected empty arrays.
- Confirmed `sample-007` and `sample-008` both pass trace regression and strict replay diff.
- Confirmed `run-all-regressions.ts` is now `ok: true` with `sampleCount: 8`.
- Captured `baseline/samples/sample-009-comment-submit-anchor/` as the first committed-comment sample.
- Confirmed the committed-comment workflow leaves the visible status at `Line 1 / Column 2 / Words 1687`.
- Confirmed the committed-comment sample reopens a blank draft editor immediately after submit and shifts the first visible line range from `0:1` to `0:2`.
- Confirmed the committed-comment sample shifts the pre-existing format revision from `pos: 0` to `pos: 1`, which indicates an anchor-like insert side effect.
- Confirmed the current runtime session emits no `doc_viewupdater` hook records for that UI workflow, so `sample-009` is a trace-less formal baseline with `traceRecordCount: 0`.
- Updated trace regression logic so zero-trace samples are treated as valid when the formal baseline explicitly expects `traceRecordCount: 0`.
- Confirmed `sample-009` passes trace regression and strict replay diff.
- Confirmed `run-all-regressions.ts` is now `ok: true` with `sampleCount: 9`.

## In Progress

- Extending the implementation scaffold from the first nine verified step types to the next durable revision/comment workflow while keeping all regressions green.
- Preparing the next promoted sample class so revision/comment handling moves from snapshot-backed state capture toward explicit semantic delta types for comment anchors and tracked deletions.

## Next Entry

- Use the now-green tracked insert, comment-draft, and committed-comment baselines as the reference point for the next revision/comment workflow sample, ideally tracked delete or comment deletion.
