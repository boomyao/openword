# sample-005-style-change-bold-toggle

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: select the first character, then press `Meta+B` to toggle bold

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The visible status changed from `Line 1 / Column 1 / Words 1687` to `Line 1 / Column 2 / Words 1687`.
- At the current snapshot granularity, line ranges and page geometry remain unchanged while `doc_viewupdater` still emits a style-change recovery chain.
- The live document was restored after capture with `Meta+B` followed by `ArrowLeft`.
