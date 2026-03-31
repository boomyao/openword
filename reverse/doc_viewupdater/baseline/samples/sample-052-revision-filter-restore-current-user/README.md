# sample-052-revision-filter-restore-current-user

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: restore the current reviewer in the revision-filter panel through handleRevisionFilterParamsChange(...)

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable, restores the rendered revision-filter stack from one layer back to four, and emits a 6-record trace.
- The live document is restored to the closed revision-filter-panel baseline after capture.
