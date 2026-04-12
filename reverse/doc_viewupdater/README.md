# doc_viewupdater Static Reverse Scaffold

This directory is the first-pass scaffold for reverse engineering the WPS `doc_viewupdater` bundle into a readable, testable model.

Native WPS parser reverse work and parser-first OOXML fixtures now live in
`wps_native_parser/`. This directory is only for the web `doc_viewupdater`
line.

## Inputs

- Raw WPS bundle copy in `reverse/doc_viewupdater/raw/`
- Optional pretty-printed and normalized copies in `reverse/doc_viewupdater/normalized/`
- Extracted method slices in `reverse/doc_viewupdater/extracted/methods/`
- Analysis artifacts in `reverse/doc_viewupdater/analysis/`

## Workflow

1. Copy the original WPS bundle into `reverse/doc_viewupdater/raw/`.
2. Run the formatter scaffold to create a readable intermediate bundle.
3. Run the normalization scaffold to create a canonical source-level version and metadata.
4. Extract method slices into `reverse/doc_viewupdater/extracted/methods/` and write the method index.
5. Build a heuristic call graph from the extracted method slices.
6. Use `reverse/doc_viewupdater/runtime/capture-playbook.md` and `reverse/doc_viewupdater/runtime/install-hooks.template.js` to capture the first live WPS baseline.
7. Use `reverse/doc_viewupdater/runtime/geometry-capture.js` to export page-object geometry snapshots from the same live session.

## Commands

```bash
node reverse/doc_viewupdater/scripts/beautify.mjs \
  /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js \
  reverse/doc_viewupdater/normalized/doc_viewupdater.pretty.js

node reverse/doc_viewupdater/scripts/normalize-ast.mjs \
  reverse/doc_viewupdater/normalized/doc_viewupdater.pretty.js \
  reverse/doc_viewupdater/normalized/doc_viewupdater.normalized.js

node reverse/doc_viewupdater/scripts/extract-methods.mjs \
  reverse/doc_viewupdater/normalized/doc_viewupdater.normalized.js \
  reverse/doc_viewupdater

node reverse/doc_viewupdater/scripts/build-callgraph.mjs \
  reverse/doc_viewupdater
```

## Outputs

- `normalized/*.pretty.js`: first-pass readable formatting
- `normalized/*.normalized.js`: canonicalized source-level output
- `analysis/*.meta.json`: normalization metadata
- `analysis/method-index.json`: extracted method inventory
- `analysis/callgraph.json`: heuristic call graph
- `analysis/callgraph.mmd`: Mermaid graph
- `runtime/capture-playbook.md`: first live capture procedure
- `runtime/install-hooks.template.js`: browser-side hook wrapper
- `runtime/capture-helper.js`: optional step-boundary helper
- `runtime/geometry-capture.js`: browser-side geometry snapshot exporter

## Notes

- The scripts are dependency-free on purpose.
- The current implementation is a scaffold, not a full AST decompiler.
- The `normalize-ast` step is a placeholder for a future parser-based rewrite pass.
