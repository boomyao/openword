# sample-014-revision-accept-single

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: accept the existing visible format revision at the document start, then restore the live document with `APP.editor.undo()`

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The before state contains one visible format revision at the document start.
- The after state removes that revision and clears the rendered revision sidebar while keeping the visible status at `Line 1 / Column 1 / Words 1687`.
- The first visible line range stays at `0:1`.
- This workflow emits a real runtime trace with page invalidation on page `0`.
