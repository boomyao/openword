# sample-093-revision-filter-panel-open-normalize-reset-full-composite-with-time-range-dual-revision

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: reopen the revision filter panel from the closed reset state on the dual-revision document so the runtime normalizes back to the default reviewer and type selection

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps layout stable while rehydrating the default filter state from the richer full-composite reset path.
- The live document remains at the same visible status-bar position after the step.
