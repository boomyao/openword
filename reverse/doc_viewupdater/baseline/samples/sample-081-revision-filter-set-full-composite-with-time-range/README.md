# sample-081-revision-filter-set-full-composite-with-time-range

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: apply a full composite revision-filter state that includes users, types, dates, and local `timeRange` through `handleRevisionFilterParamsChange`

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- move the revision-filter semantic delta across users, types, from, to, and timeRange together inside the open panel state
- The workflow keeps page geometry stable while exercising the live revision-filter state machine with the newly modeled `timeRange` field.
- The live document remains at the same visible status-bar position after the step.
