# sample-092-revision-filter-panel-close-reset-full-composite-with-time-range-dual-revision

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: close the revision filter panel from the active full-composite dual-revision state through the real close button path

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps layout stable while proving that close-reset semantics also clear the richer reviewer/date/timeRange state on the same dual-revision document.
- The live document remains at the same visible status-bar position after the step.
