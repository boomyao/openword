# sample-022-revision-show-current-user

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: show current-user revision marks after hiding them in setup

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow toggles revision visibility for boomyao through the runtime visibility API.
- The step is layout-stable and should be represented as annotation-state drift rather than page geometry drift.
- The live document is restored to revision-visible state after capture.
