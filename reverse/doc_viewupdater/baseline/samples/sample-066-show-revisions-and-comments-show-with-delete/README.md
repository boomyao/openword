# sample-066-show-revisions-and-comments-show-with-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: show revisions and comments again from the hidden dual-revision
  state

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles display state through
  `setShowRevisionsAndComments(true)`.
- The step is layout-stable, preserves both underlying revision
  entries, and restores the full rendered revision stack.
- The current runtime emits no `doc_viewupdater` hook records for this
  dual-revision display transition, so the formal trace is intentionally
  empty.
- The live document is restored to the visible display state after
  capture.
