# sample-080-revision-filter-panel-close-reset-time-range

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: close the revision-filter panel from the local `timeRange` state through the real close-button path

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow starts from an open panel state whose extra semantic delta is `annotations.revisionFilterParams.timeRange`.
- In this runtime the close button is not a pure visibility toggle: it resets `annotations.revisionFilterParams` back to empty `users/types` and clears `timeRange` with a real updater trace.
- The live document remains at the same visible status-bar position after the reset.
