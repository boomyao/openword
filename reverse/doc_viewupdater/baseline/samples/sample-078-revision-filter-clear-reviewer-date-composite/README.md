# sample-078-revision-filter-clear-reviewer-date-composite

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: clear the empty-reviewer plus bounded-date composite back to the default open filter state through `handleRevisionFilterParamsChange(...)`

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable while restoring the default reviewer and clearing both date bounds together.
- The rendered revision stack remains visually stable in this runtime even though `annotations.revisionFilterParams.users/from/to` all reset together.
- The live document is restored to the closed revision-filter baseline after capture.
