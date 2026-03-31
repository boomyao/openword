# sample-070-revisions-mode-show-with-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: switch revisions mode back to visible from the hidden
  dual-revision state

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles display mode through `setRevisionsMode(0)`.
- The step restores rendered revision cards from the hidden
  revisions-mode state while preserving both underlying revision
  entries.
- The current runtime emits no `doc_viewupdater` hook records for this
  dual-revision mode transition, so the formal trace is intentionally
  empty.
- The live document is restored to the visible revisions-mode state
  after capture.
