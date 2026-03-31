# sample-037-comment-panel-open

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: open comment-panel mode through revisionComment.onCommentShowStatusUpdate({ commentPanel: true })

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles comment-panel state while a real root comment exists; it suppresses workspace revisionVisibleStatus without changing layout.
- The live document is restored to the no-comment baseline after capture.
