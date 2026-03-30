# `doc_viewupdater` Task Board

This board is the live control point for the reverse-engineering effort.
Keep it updated as new evidence lands.

## Done

- `README.md` created for the static reverse scaffold.
- Static scaffold scripts created:
  - `scripts/beautify.mjs`
  - `scripts/normalize-ast.mjs`
  - `scripts/extract-methods.mjs`
  - `scripts/build-callgraph.mjs`
- First analysis outputs generated:
  - `analysis/doc_viewupdater.normalized.meta.json`
  - `analysis/method-index.json`
  - `analysis/callgraph.json`
  - `analysis/callgraph.mmd`
  - `normalized/doc_viewupdater.pretty.js`
  - `normalized/doc_viewupdater.normalized.js`
- Method slices extracted under `extracted/methods/`.
- Runtime docs created:
  - `runtime/hook-points.md`
  - `runtime/log-schema.json`
  - `runtime/reconstruction.md`
  - `runtime/install-hooks.template.js`
  - `runtime/capture-playbook.md`
  - `runtime/capture-helper.js`
  - `runtime/capture-helper.js` repaired and validated with `node --check`
- Baseline docs created:
  - `baseline/sample-matrix.md`
  - `baseline/operation-replay.md`
  - `baseline/baseline-schema.json`
  - `baseline/diff-buckets.md`
- Canonical model docs created:
  - `analysis/canonical-model.md`
  - `analysis/canonical-model.json`
- Workplan created in `workplan.md`.
- Real WPS direct-session verification completed:
  - `APP.workspace.canvasHandler.view.updater` is reachable in the live iframe session.
  - Minimal hook set installed successfully.
  - One minimal edit plus undo produced a 510-event trace.
  - Observed method counts:
    - `updateUntil: 474`
    - `onBeforeInsertText: 4`
    - `pendingByOutdatedRange: 16`
    - `updatePage: 6`
    - `pageDone: 6`
    - `updateOnIdle: 4`
- First disk-backed sample seeded:
  - `baseline/samples/sample-001-insert-char/` created.
  - Sample contents landed:
    - `README.md`
    - `baseline.seed.json`
    - `trace.ndjson`
  - `trace.ndjson` is a single-step trace captured from the real WPS direct page with 96 lines.
  - Sample action is one-character `x` insertion.
  - Stable summary captured:
    - `page: 1/5`
    - `section: 1/2`
    - `line: 1`
    - `column: 2`
    - `words: 1688`
  - Sample was rolled back and the live document returned to `words: 1687`.
- First real layout snapshot seed obtained:
  - `baseline/samples/sample-001-insert-char/baseline.seed.json` was upgraded from a summary-only seed to a richer seed.
  - The seed now includes real page-0 `outerRect`.
  - The seed now includes the first 5 line snapshots.
  - Structural difference between `before` and `stableAfter` is now explicit:
    - before first line `range {pos:0,len:1}`
    - after first line `range {pos:0,len:2}`
    - following line ranges shift accordingly
  - The live document was rolled back again and returned to `words: 1687`.
- First formal baseline generated:
  - `baseline/samples/sample-001-insert-char/baseline.json` created.
  - `trace.ndjson` was recaptured with `seq` restarting at `1`.
  - The first logical operation is now `op-000001`.
  - The live document is back at `Words 1687 / Column 1`.
- Minimal implementation scaffold created under `src/doc_viewupdater/**`.
- First executable replay path verified:
  - `reverse/doc_viewupdater/scripts/run-sample-regression.ts` added and passing.
  - `reverse/doc_viewupdater/scripts/replay-sample-through-updater.ts` added and passing.
  - `src/doc_viewupdater/adapters/baseline.ts` and `src/doc_viewupdater/updater.ts` can now infer and replay the single-character insertion in `sample-001`.
- Second formal baseline and multi-sample regression verified:
  - `sample-002-delete-char` formal baseline generated.
  - `reverse/doc_viewupdater/scripts/run-all-regressions.ts` added and passing.
  - `replay-sample-through-updater.ts` generalized to `insert-char` and `delete-char`.
- `sample-001` and `sample-002` both pass replay and regression.
  - Current batch check resolves to `ok: true` across `sampleCount: 2`.
  - Replay validation now checks sections, all pages, all lines, and full engineState arrays rather than only the first line.
  - The local updater now reproduces the captured rollback/lookahead shapes for both current sample classes.
- Third real sample captured and promoted to the formal baseline set:
  - `baseline/samples/sample-003-insert-paragraph-break/` created.
  - Artifacts landed:
    - `README.md`
    - `baseline.json`
    - `baseline.seed.json`
    - `trace.ndjson`
  - Sample action is `Enter` at the current caret position to split the first paragraph.
  - Stable summary observed:
    - `page: 1/5`
    - `section: 1/2`
    - `line: 2`
    - `column: 1`
    - `words: 1687`
  - Trace summary observed:
    - `recordCount: 220`
    - `updatedPages: [0,1,2,3]`
    - `lookaheadCount: 17`
    - `rollbackCount: 17`
  - The live document was restored with one `Backspace` to `Words 1687 / Column 1`.
- Paragraph-break replay primitive implemented:
  - `src/doc_viewupdater/updater.ts` now handles `kind: "paragraph-break"` via line insertion plus cross-page carry.
  - `src/doc_viewupdater/adapters/baseline.ts` now infers replay deltas for `insert-char`, `delete-char`, and `insert-paragraph-break`.
  - `sample-003` now passes both trace regression and strict replay diff.
  - Current batch check resolves to `ok: true` across `sampleCount: 3`.

## Active

- Keep the canonical model aligned across static analysis, runtime capture, baseline schema, and the implementation scaffold.
- Expand runtime capture beyond `insert-char` and `delete-char` to the next reproducible step sequence.
- Extend the executable replay path from the first three step types to the next sample class while keeping all regressions green.
- Capture and implement the next real sample class beyond paragraph break, ideally style change.

## Blocked

- The next executable replay step will need style or formatting-aware recovery, not just line/paragraph restructuring.

## Backlog

- Replace the normalization placeholder with a parser-based AST pass.
- Tighten the call graph using extracted method slices and runtime evidence.
- Expand the baseline set from the first sample to the full coverage matrix.
- Move from method inventory to module-level pseudo-source reconstruction and executable components.
- Reconcile canonical model fields with live trace output and baseline schema.
