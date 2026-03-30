# sample-006-style-font-size-increase

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- action: select the initial `40` characters, then click the toolbar font-size increase button once

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: structured baseline derived from the same step
- `baseline.seed.json`: compact summary for quick inspection

Notes:
- The visible status changed from `Line 1 / Column 1 / Words 1687` to `Line 5 / Column 10 / Words 29/1687`.
- This sample is geometry-affecting: the enlarged range rewrites line breaks and pushes layout invalidation across pages `[0,1,2,3]`.
- The live document was restored after capture with `Meta+Z` followed by `ArrowLeft`.
