# sample-016-comment-draft-cancel

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: open `Comments > New Comment` on the first selected character, then press `Escape` to cancel the empty draft

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The before state is the live empty comment draft opened at the document start.
- The cancel workflow closes the temporary draft and returns the visible status from `Column 2` to `Column 1`.
- This workflow keeps the first visible line range stable while removing the draft annotation render state.
