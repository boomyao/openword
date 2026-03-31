# sample-076-revision-filter-panel-open-normalize-reset-state

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: reopen the revision-filter panel after the close-reset workflow through `openApi.toggleRevisionFilterPanel(true)`

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow starts from the closed post-reset state where `annotations.revisionFilterParams` is an empty object.
- Reopening the panel normalizes that empty state back to the default current-user plus all-types filter selection and restores the open-panel rendered annotation layer.
- The live document is restored to the closed revision-filter baseline after capture.
