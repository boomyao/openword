# sample-011-comment-delete-existing

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: open the committed comment menu, choose `Delete`, then confirm

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The before state is a real committed-comment workflow state with a reopened blank draft editor.
- The first visible line contracts from `0:2` to `0:1` after delete-confirm.
- The pre-existing format revision shifts back from `pos=1` to `pos=0`.
- This workflow emits a real runtime trace with page invalidation on page `0`.
