# sample-089-revision-filter-panel-close-reset-time-range-dual-revision

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: Close the open revision filter panel after applying a future-only timeRange while both a formatting revision and a tracked delete revision are present.

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The sample starts from a real dual-revision state with the revision filter panel open and a future-only timeRange applied, then closes the panel to trigger the runtime reset path on the richer revision set.
- The workflow keeps page geometry stable while exercising the live revision-filter state machine with the newly modeled `timeRange` field.
- The live document remains at the same visible status-bar position after the step.
