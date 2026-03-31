# sample-065-show-revisions-and-comments-hide-with-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: hide revisions and comments while both the format revision and
  tracked delete revision are present

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles display state through
  `setShowRevisionsAndComments(false)`.
- The step is layout-stable, preserves both underlying revision
  entries, and clears all rendered revision cards.
- The current runtime emits no `doc_viewupdater` hook records for this
  dual-revision display transition, so the formal trace is intentionally
  empty.
- The live document is restored to the visible display state after
  capture.
