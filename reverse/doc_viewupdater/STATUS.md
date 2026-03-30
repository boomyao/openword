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

## In Progress

- Extending the implementation scaffold from the first three verified step types to the next reproducible sample class while keeping all regressions green.

## Next Entry

- Use the now-green paragraph-break baseline as the reference point for the next style-aware replay primitive.
- Capture and wire the next real layout-changing sample such as style change.
