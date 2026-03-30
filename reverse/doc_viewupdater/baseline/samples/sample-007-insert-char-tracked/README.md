# sample-007-insert-char-tracked

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: insert-x-at-document-start-with-track-changes-enabled

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- Track changes stayed enabled throughout the step, so the layout delta and the revision delta were captured together.
- The visible revision stack gained a new `Added: x` bubble and the pre-existing `Formatted: Font: NotBold` revision shifted from `pos=0` to `pos=1`.
- The live document was restored after capture with `Meta+Z`.
