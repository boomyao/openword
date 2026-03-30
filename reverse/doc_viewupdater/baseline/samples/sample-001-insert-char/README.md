# sample-001-insert-char

This is the first formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: insert one character `x` at the current caret position

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: formal structured baseline derived from the same step
- `baseline.seed.json`: historical sparse precursor kept for comparison

Notes:
- This sample stays intentionally small: one inserted character at the current
  caret position.
- The formal baseline now includes full page snapshots for all five pages, two
  detected sections, one embedded shape object, and engine-state summaries.
- The live document is restored after capture with a single `Backspace`, ending
  at `Words 1687`, `Column 1`.
