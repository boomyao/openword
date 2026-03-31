# sample-075-revision-filter-panel-close-reset-active-types

This is a formal baseline sample captured from a real WPS direct
session.

Source session:
- URL: https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...
- document title: 民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】
- action: close the revision-filter panel from the active `Insertions，Deletions` UI-filter state through the real close-button path

Artifacts:
- trace.ndjson: raw step trace from the runtime hook set
- baseline.json: structured baseline derived from the same step
- baseline.seed.json: compact summary for quick inspection

Notes:
- The workflow starts from a real active type-filtered panel state with a single rendered deletion revision.
- Closing the panel is not a pure visibility toggle in this runtime: it clears `annotations.revisionFilterParams` back to an empty object and restores the full rendered dual-revision stack.
- The live document is restored after the paired reopen sample completes.
