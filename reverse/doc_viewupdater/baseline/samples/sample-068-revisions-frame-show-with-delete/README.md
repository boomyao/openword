# sample-068-revisions-frame-show-with-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: show the revisions frame again from the hidden dual-revision
  state

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles display state through
  `setShowRevisionsFrame(true)`.
- The step restores rendered revision cards from the reduced hidden-frame
  state while preserving both underlying revision entries.
- The current runtime emits no `doc_viewupdater` hook records for this
  dual-revision frame transition, so the formal trace is intentionally
  empty.
- The live document is restored to the frame-visible state after
  capture.
