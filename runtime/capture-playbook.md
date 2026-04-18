# Capture Playbook

This playbook describes the first practical trace-capture loop for a real WPS
session. It is designed to produce the first golden baseline set for
`doc_viewupdater`.

## Goal

Capture one logical edit step at a time, then export a compact NDJSON trace that
can be replayed and compared against a later implementation.

## Prerequisites

- Open the target contract review page in Chrome.
- Open DevTools and focus the WPS iframe context when needed.
- Load or paste [`install-hooks.template.js`](./install-hooks.template.js) first.
- Load or paste [`geometry-capture.js`](./geometry-capture.js) when page-object geometry capture is needed.
- Keep the document stable before starting a capture step.

## Recommended capture order

1. Install the hook wrapper.
2. Reset the trace buffer.
3. Start one logical step.
4. Perform exactly one user-visible edit.
5. Wait for the editor to settle.
6. End the step.
7. Export NDJSON.
8. Repeat for the next step.

## Installation

Paste the hook template into the browser console or load it as a snippet.
Then run:

```js
const uninstall = installDocViewupdaterHooks();
```

Optional helper usage:

```js
const trace = window.__DOC_VIEWUPDATER_TRACE__;
trace.clear();
```

Geometry snapshot usage:

```js
const snapshot = await window.__DOC_VIEWUPDATER_GEOMETRY__.captureWhenSettled({
  sampleId: "corpus-edu-004",
  sourcePath: "raw/docx/phase1/corpus-edu-004-safety-board-template.docx",
});
```

If the updater cannot be found immediately, focus the WPS iframe and retry.

## Step Capture

Use one logical operation per step. Do not bundle multiple edits into one step.

Recommended step shape:

- `stepId`: stable id such as `sample-001-step-01`
- `type`: `insert-char`, `delete-range`, `style-change`, `undo`, etc.
- `input`: short human summary of the action

Suggested procedure:

1. Record the caret and selection state before the action.
2. Mark the step as active in your external notes.
3. Perform one user action only.
4. Wait until the UI and status bar stop changing.
5. Check `window.__DOC_VIEWUPDATER_TRACE__.records` for the new chain.
6. If multiple scheduler passes happened, keep the final stable pass.

## End Step

A step is complete when:

- the page count stops changing
- the status bar shows a settled page/line position
- the trace contains a final `stable: true` or an equivalent settled pass

If you use the helper file, you can also call:

```js
window.__DOC_VIEWUPDATER_TRACE__.currentOpId = null;
```

That forces the next logical action to begin a new chain.

## Export NDJSON

Export the current trace buffer as NDJSON:

```js
const ndjson = window.__DOC_VIEWUPDATER_TRACE__.toNDJSON();
```

Export the current geometry snapshot as formatted JSON:

```js
const geometryJson = await window.__DOC_VIEWUPDATER_GEOMETRY__.exportJSONWhenSettled({
  sampleId: "corpus-edu-004",
  sourcePath: "raw/docx/phase1/corpus-edu-004-safety-board-template.docx",
});
```

If you want a file on disk, copy the NDJSON out of DevTools or route it through
your local browser automation layer.

## Suggested first baseline set

Start with the smallest stable samples first:

- one insert-char sample on a plain paragraph
- one delete-range sample on a plain paragraph
- one style-change sample that changes only font size
- one undo sample after a single edit

These are enough to validate the basic event chain before moving to table,
annotation, wrap, and section-heavy samples.

## Capture Rules

- One step = one logical user action.
- Prefer a clean settle over maximum throughput.
- Keep the WPS window in focus during the step.
- Prefer `captureWhenSettled()` / `exportJSONWhenSettled()` over raw `capture()`.
- The settled capture path waits for stable `pageCount` / `layout_pages`,
  scrolls through the document once to force late page materialization, and
  requires two consecutive identical captures before returning.
- If the document was just opened from WPS Docs, keep the default 3-second
  initial wait. Immediate capture can read only the first materialized page
  instead of the final multi-page layout.
- Avoid background edits or unrelated UI navigation.
- Do not attempt to compare raw screenshots before the structured trace is
  stable.

## What To Preserve

Keep the following with each step:

- raw NDJSON export
- input summary
- caret and selection before/after
- the final stable page count
- the page indices touched by the step

## Notes

- This playbook assumes the hook template is already loaded.
- The helper file below can be used to make step boundaries more explicit, but
  it is optional for the first capture pass.
