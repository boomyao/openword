# sample-004-style-bold-single-char

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: select the first character at the document start, then press `Meta+B`

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- This is the first style-change sample after text insert/delete and paragraph split.
- The visible status moved from `Line 1 / Column 1 / Words 1687` to `Line 1 / Column 2 / Words 1687` because the step includes selecting one character before toggling bold.
- The trace touches only page 0 and records a focused `onChpxChanged` chain.
- The live document was restored after capture with `Meta+Z`, then `ArrowLeft`, ending at `Words 1687`, `Column 1`.
