# sample-032-comment-deactivate-existing

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: deactivate the active root-comment card after jumping to it in setup

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow targets comment active-state only; it closes the active placeholder editor and returns the comment card to its inactive render state.
- The live document is restored to the no-comment baseline after capture.
