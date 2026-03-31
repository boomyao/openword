# sample-083-revision-filter-set-time-range-future-hide-cards

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: apply a future-only local `timeRange` on the open revision-filter panel so the rendered side revision cards collapse while the panel entry remains visible

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- move the open revision-filter panel into a future-only local timeRange that hides the side rendered revision cards while preserving the panel-local revision entry
- The workflow keeps page geometry stable while exercising the live revision-filter state machine with the newly modeled `timeRange` field.
- The live document remains at the same visible status-bar position after the step.
