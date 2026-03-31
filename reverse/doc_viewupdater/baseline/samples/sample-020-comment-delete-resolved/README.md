# sample-020-comment-delete-resolved

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: create one comment, resolve it in setup, then delete the resolved root comment by id

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The before state is a resolved comment card with the checkbox icon checked.
- The delete action removes the comment and contracts the anchored first-line range back to the no-comment baseline.
- The action itself restores the live document to the baseline state.
