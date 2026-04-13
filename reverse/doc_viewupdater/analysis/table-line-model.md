# TableLine Model

Purpose: compact TOC for TableLine reverse analysis. Extended notes live in the topical files below.

## Topical Files

- [`table-line-runtime-model.md`](./table-line-runtime-model.md)
  Runtime structure of WPS `TableLine`: row host construction, `tablecells`, flattened baseline export, row-band height, multi-line rows, and coordinate frame.
- [`table-line-anchors.md`](./table-line-anchors.md)
  Single-char `TableLine` anchor inventory, empty-cell vs populated-cell evidence, and the generic line-engine range finalization path.
- [`table-line-openword-gap.md`](./table-line-openword-gap.md)
  Current OpenWord table-line behavior, missing row-band abstraction, and the minimum implementation plan.

## Canonical Entry Points

- `Ao.makeTableLinePolicy()` -> `pretty.js:13950-13952`
- `Co.makeLine()` -> `pretty.js:12963-12966`
- `Co.makeTableLine()` -> `pretty.js:13146-13251`
- `Lo.makeTableLine()` -> `pretty.js:13386-13389`
- `Jn.leaveHost()` -> `pretty.js:7293-7313`
- `Jn.calcTableLineHeight()` / `Jn.adjustTableLineHeight()` -> `pretty.js:7387-7598`
- `calcBodyRange()` -> `pretty.js:12756-12765`
- `createInnerLine()` -> `pretty.js:4744-4756`, `5074-5086`
- `Ye.endLine()` -> `pretty.js:2842-2847`, `2981-2989`
- `geometry-capture.js` flattening -> `runtime/geometry-capture.js:415-478`

## Reading Order

1. Start with [`table-line-runtime-model.md`](./table-line-runtime-model.md) for the live WPS object graph.
2. Read [`table-line-anchors.md`](./table-line-anchors.md) before any placeholder or `len:1` work.
3. Use [`table-line-openword-gap.md`](./table-line-openword-gap.md) when planning `src/` changes.
