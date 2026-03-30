# sample-008-comment-draft-open

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: select-first-character-then-open-comments-new-comment

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- This sample is layout-stable: page geometry stays the same while annotation render state changes.
- The rendered annotation layer gains a temporary comment modal and `commentDraft.visible === true`.
- The live document was restored after capture with `Escape` followed by `ArrowLeft`.
