# sample-054-revision-filter-restore-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: restore the `Deletions` revision type in the open
  revision-filter panel through `handleRevisionFilterParamsChange(...)`

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable and preserves the underlying
  revision data.
- The rendered revision stack expands from the filtered format-only
  state back to the full format+delete state.
- The current runtime emits no `doc_viewupdater` hook records for this
  filter-param transition, so the formal trace is intentionally empty.
- The live document is restored to the closed revision-filter-panel
  baseline after capture.
