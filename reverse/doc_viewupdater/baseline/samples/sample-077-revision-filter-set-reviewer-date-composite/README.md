# sample-077-revision-filter-set-reviewer-date-composite

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: apply an empty-reviewer plus bounded-date composite on the open revision-filter panel through `handleRevisionFilterParamsChange(...)`

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable while moving the semantic delta across both reviewer and date filter axes.
- The rendered revision stack remains visually stable in this runtime even though `annotations.revisionFilterParams.users/from/to` all change together.
- The live document is restored after the paired clear sample completes.
