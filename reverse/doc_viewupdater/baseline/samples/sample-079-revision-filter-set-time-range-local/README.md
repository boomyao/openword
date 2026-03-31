# sample-079-revision-filter-set-time-range-local

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: apply a local `timeRange` value on the open revision-filter panel through the range-picker component callback

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable while adding a previously unmodeled `annotations.revisionFilterParams.timeRange` field.
- In this runtime the local time-range state does not change the rendered revision stack, but it survives inside the open panel state until an explicit close reset.
- The live document is restored after the paired close-reset sample completes.
