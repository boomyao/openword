# sample-045-revisions-frame-hide

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: hide revision frames through openApi.setShowRevisionsFrame(false)

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow collapses the captured layout from five pages to one page, flips revisions mode from 0 to 1, and removes rendered revision cards.
- The live document is restored to the five-page default baseline after capture.
