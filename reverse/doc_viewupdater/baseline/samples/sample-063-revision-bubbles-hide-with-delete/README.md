# sample-063-revision-bubbles-hide-with-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: hide revision bubbles while both the format revision and
  tracked delete revision are present

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles revision bubbles through
  `revisionComment.showRevisionBubble(...)`.
- The step is layout-stable and preserves both underlying revision
  entries while clearing all rendered revision cards.
- The current runtime emits no `doc_viewupdater` hook records for this
  dual-revision bubble transition, so the formal trace is intentionally
  empty.
- The live document is restored to revision-bubble-visible state after
  capture.
