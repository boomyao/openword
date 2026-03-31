# sample-090-revision-filter-panel-open-normalize-reset-state-dual-revision

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: Reopen the revision filter panel from the closed reset state while both a formatting revision and a tracked delete revision remain present.

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The sample starts from the closed reset state produced by the real revision-filter close action on a dual-revision document, then reopens the panel so the runtime normalizes reviewer and type filters back to the default visible state.
- The workflow keeps page geometry stable while exercising the live revision-filter state machine with the newly modeled `timeRange` field.
- The live document remains at the same visible status-bar position after the step.
