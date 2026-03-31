# sample-061-revision-hide-current-user-with-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: hide current-user revision marks while both the format
  revision and tracked delete revision are present

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles revision visibility for `boomyao` through the
  runtime visibility API.
- The step is layout-stable and preserves both underlying revision
  entries while clearing all rendered revision cards.
- The current runtime emits no `doc_viewupdater` hook records for this
  dual-revision visibility transition, so the formal trace is
  intentionally empty.
- The live document is restored to revision-visible state after capture.
