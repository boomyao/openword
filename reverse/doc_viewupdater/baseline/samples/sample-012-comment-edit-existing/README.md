# sample-012-comment-edit-existing

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: activate the committed comment, choose `Edit`, append `edited`, then press `Enter` to submit

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The before state is a real committed-comment card with content `ok`.
- The edited comment content becomes `okedited`.
- This workflow keeps the comment alive but advances the visible caret/status from `Column 1` to `Column 2`, so it is not a pure overlay-only change.
