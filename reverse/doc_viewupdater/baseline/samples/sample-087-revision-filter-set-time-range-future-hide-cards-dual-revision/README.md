# sample-087-revision-filter-set-time-range-future-hide-cards-dual-revision

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: Apply a future-only timeRange on the open revision-filter panel while both a formatting revision and a tracked delete revision are visible.

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The sample starts from a real open revision-filter panel whose rendered revision stack contains both a formatting revision and a tracked delete revision, then applies a future-only timeRange to hide those visible cards on the richer revision set.
- The workflow keeps page geometry stable while exercising the live revision-filter state machine with the newly modeled `timeRange` field.
- The live document remains at the same visible status-bar position after the step.
