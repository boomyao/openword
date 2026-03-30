# sample-010-delete-char-tracked

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: move the caret to `pos=1` with `ArrowRight`, then press `Delete` while track changes is enabled

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The visible layout ranges stay stable, but the rendered revision stack gains a new `Deleted: 民` bubble at `pos=1`.
- The runtime still invalidates page `0` and emits rollback spans on both `1..2` and the containing line span `1..6`.
- The live document was restored after capture with `Meta+Z`, then `ArrowLeft`.
