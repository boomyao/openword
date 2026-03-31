# sample-085-revision-filter-set-time-range-future-hide-cards-with-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: apply a future-only local `timeRange` on the open revision-filter panel while a tracked delete revision is present so the side deleted-card layer collapses

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- move the delete-only revision-filter state into a future-only local timeRange that hides the side rendered deleted-card layer while preserving the panel-local deleted entry
- The workflow keeps page geometry stable while exercising the live revision-filter state machine with the newly modeled `timeRange` field.
- The live document remains at the same visible status-bar position after the step.
