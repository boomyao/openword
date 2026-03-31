# sample-091-revision-filter-set-full-composite-with-time-range-dual-revision

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: apply a full composite revision-filter state that includes reviewers, revision types, dates, and future `timeRange` while the dual-revision document remains open in the revision-filter panel

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable, contracts the rendered annotation stack from the default dual-revision view to the reduced full-composite filter result, and exercises all modeled revisionFilterParams fields on the richer revision set.
- The live document remains at the same visible status-bar position after the step.
