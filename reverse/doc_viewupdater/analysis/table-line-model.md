# TableLine Model

Purpose: compact TOC for TableLine reverse analysis. Extended notes live in the topical files below.

## Symbol pointers

- **`Ao.makeTableLinePolicy()`** — `pretty.js:13950-13952`
  > factory for the TableLine policy wrapper
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`Co.makeLine()`** — `pretty.js:12963-12966`
  > base line-policy factory (not table-specific)
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`Co.getLastTableLine()`** — `pretty.js:13141-13142`
  > returns the previous committed line only when it is already a `TableLine`, feeding repeat-header and top-gap decisions
  > `return e.lastLine&&e.lastLine.layoutType===S.c.TableLine?e.lastLine:null`

- **`Co.makeTableLine()`** — `pretty.js:13146-13251`
  > **creates the row host + per-cell `cell_page`**; does NOT calculate a placeholder range — the child cell lines fall out of generic cell-line layout
  > empty-cell placeholder "kind" of entries (`len:1` in baseline) are generic cell child lines, not a distinct object
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md) and [`table-line-anchors.md`](./table-line-anchors.md)

- **`Lo.makeTableLine()`** — `pretty.js:13386-13389`
  > placement wrapper for the TableLine policy
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`calcBodyRange()`** — `pretty.js:12756-12765`
  > reads `outerRowData.cellDatas[t.updatingCellIndex]` and hands cell `begin/end` to the inner updater
  > this is where cell pack body range enters the line engine
  > see [`table-line-anchors.md`](./table-line-anchors.md)

- **`ko.getUsableHeightOfPack()`** — `pretty.js:12770-12782`
  > table-cell host-agent split gate: exact rows, header/repeat-header rows, diagonal/transposed cells, and `cantSplit` rows all bypass normal height limits
  > `if(e.host.rowHeight&&e.host.rowHeight.exactly)return Number.MAX_SAFE_INTEGER; ... if(e.host.cantSplit&&(1!=e.host.layer||...))return Number.MAX_SAFE_INTEGER`

- **`DOCHostAgent.onEnterPack()`** — `pretty.js:3923-3940`
  > seeds `bodyRange` from `calcBodyRange(...)`, then advances `settledPos` from the previous pack's `packRange.end` or `settledPos(...)`
  > `var l=this.calcBodyRange(e,t),p=l.pos... if(c.packRange)... p=c.packRange.end ...`

- **`Jn.leaveHost()`** — `pretty.js:7293-7313`
  > finalization hook when leaving a TableLine host during layout
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`Jn.calcTableLineHeight()`** — `pretty.js:7387-7598`
  > computes row-band height across all cell pages (the "shared row band" height)
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`Jn.adjustTableLineHeight()`** — `pretty.js:7387-7598`
  > post-adjustment to row-band height (vertical merge, transposed cells, etc.)
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`TableLine.maxBottomMargin`** — `pretty.js:13177-13182`
  > row host caches the largest bottom inner margin across cells, then converts it to px before height resolution
  > `var h=...defCellInnerMarginBottom; void 0!==h&&(r.maxBottomMargin=Math.max(r.maxBottomMargin,h))`

- **`TableLine.maxTopGap`** — `pretty.js:13214-13215`
  > per-row top band seed for child cell pages; combines current top margin/border or previous-row bottom border, then adds table top spacing
  > `m=s?Math.max(s.maxBottomBorder,r.maxTopBorder+r.maxTopMargin):... r.maxTopGap=Math.max(m,r.maxTopGap) ... m+=En.b.getTableTopSpacing(r)`

- **`Jn.updateTransposeAndDiagonals()`** — `pretty.js:7491-7556`
  > transpose/diagonal reflow subtracts `Object(En.e)(e)` from last-row cell heights, showing that helper is an extra bottom trailer outside core cell-page height
  > `if(e.isTableLast&&(L=Object(En.e)(e)),u) { ... var U=e.rect.bottom-p.parent.rect.top-L; ... }`

- **Cell page sub-objects** — `pretty.js:13184-13247`
  > per-cell `cell_page` structures created inside `Co.makeTableLine()`
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

### Known extraction: baseline serialization
- **`geometry-capture.js:415-478`** — in `reverse/doc_viewupdater/runtime/geometry-capture.js`
  > how `sample.geometry.wps.json` is produced — flattens TableLine children after localization
  > `localizeRect(rectAbs, options.pageOrigin)` at `:394-400`; `getPageOrigin(...)` at `:212-258`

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
