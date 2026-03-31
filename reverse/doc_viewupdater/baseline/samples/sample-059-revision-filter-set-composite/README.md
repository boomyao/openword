# sample-059-revision-filter-set-composite

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: set a composite revision-filter state with narrowed types plus
  bounded `from/to` dates through `handleRevisionFilterParamsChange(...)`

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable while changing multiple filter
  dimensions at once.
- The semantic delta spans `annotations.revisionFilterParams.types`,
  `from`, and `to`.
- The current runtime emits no `doc_viewupdater` hook records for this
  filter-param transition, so the formal trace is intentionally empty.
- The live document is restored to the closed revision-filter-panel
  baseline after capture.
