# sample-069-revisions-mode-hide-with-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: switch revisions mode to hidden while both the format
  revision and tracked delete revision are present

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles display mode through `setRevisionsMode(1)`.
- The step changes layout from the five-page visible state to the hidden
  revisions-mode state while preserving both underlying revision
  entries.
- The current runtime emits no `doc_viewupdater` hook records for this
  dual-revision mode transition, so the formal trace is intentionally
  empty.
- The live document is restored to the visible revisions-mode state
  after capture.
