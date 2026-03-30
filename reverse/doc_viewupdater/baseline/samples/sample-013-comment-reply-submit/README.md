# sample-013-comment-reply-submit

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: create the base comment `ok`, then submit one reply `reply` through `APP.view.openApi.comment.replyComment(...)`

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The before state is a real committed comment thread with one root comment and no visible draft editor.
- The after state adds one reply and expands the thread height while keeping the visible status at `Line 1 / Column 1 / Words 1687`.
- The first visible line range shifts from `0:2` to `0:3`, and the pre-existing format revision moves from `pos=1` to `pos=2`.
- This workflow emits a real runtime trace with page invalidation on page `0`.
