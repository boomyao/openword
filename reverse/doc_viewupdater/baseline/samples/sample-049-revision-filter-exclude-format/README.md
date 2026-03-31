# sample-049-revision-filter-exclude-format

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: exclude the Formatting revision type from the open revision-filter panel through handleRevisionFilterParamsChange(...)

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow keeps page geometry stable, shrinks the rendered revision-filter stack from four layers to one, and emits a 4-record trace.
- The live document is restored to the closed revision-filter-panel baseline after capture.
