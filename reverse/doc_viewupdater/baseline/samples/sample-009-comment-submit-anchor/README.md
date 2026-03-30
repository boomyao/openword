# sample-009-comment-submit-anchor

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: select the first character, open `Comments -> New Comment`, type `ok`, then commit the comment

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- This workflow did not emit `doc_viewupdater` hook records in the current runtime session, so `trace.ndjson` is intentionally empty.
- The committed comment appears in rendered annotation DOM state and reopens a blank draft editor immediately after submit.
- The first visible line range shifts from `0:1` to `0:2`, and the pre-existing format revision moves from `pos=0` to `pos=1`.
- The live document was restored after capture with `Escape`, `Meta+Z`, and `ArrowLeft`.
