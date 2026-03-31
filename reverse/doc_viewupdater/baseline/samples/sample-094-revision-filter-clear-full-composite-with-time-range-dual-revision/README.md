# sample-094-revision-filter-clear-full-composite-with-time-range-dual-revision

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: restore the default revision-filter state from the active full-composite reviewer/date/timeRange state on the dual-revision document

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable and expands the rendered annotation stack back from the reduced full-composite result to the default dual-revision view.
- The live document remains at the same visible status-bar position after the step.
