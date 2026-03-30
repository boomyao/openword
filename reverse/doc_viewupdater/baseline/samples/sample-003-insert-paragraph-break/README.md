# sample-003-insert-paragraph-break

This is a pending formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: press `Enter` at the current caret position to split the first paragraph

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The visible status changed from `Line 1 / Column 1 / Words 1687` to `Line 2 / Column 1 / Words 1687`.
- The structural result adds one extra line on page 0 and shifts downstream ranges across pages 1-5.
- The live document was restored after capture with a single `Backspace`.
