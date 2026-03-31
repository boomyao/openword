# sample-046-revisions-frame-show

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: restore revision frames through openApi.setShowRevisionsFrame(true)

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow starts from the hidden-frame state, keeps the reduced two-page layout, and restores rendered revision cards while revisions mode returns from 1 to 0.
- The live document is restored to the five-page default baseline after capture.
