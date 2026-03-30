# sample-017-comment-reply-delete

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: create one base comment and one reply, then delete the reply by id

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The before state is a live thread with root comment `ok` and one reply `reply`.
- The delete workflow removes only the reply and keeps the root comment alive.
- This workflow should reveal whether reply deletion behaves like root comment deletion or a smaller anchor contraction.
- The live document was restored after capture by deleting the remaining root comment and pressing `ArrowLeft`.
