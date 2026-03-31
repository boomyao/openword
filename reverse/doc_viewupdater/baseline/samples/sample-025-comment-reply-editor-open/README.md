# sample-025-comment-reply-editor-open

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: open the reply editor on an existing root comment without submitting

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow targets thread-state only; it does not submit or delete a reply.
- The live document is restored after capture by canceling any temp reply state and deleting the temporary root comment.
