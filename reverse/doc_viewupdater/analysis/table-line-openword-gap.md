# TableLine OpenWord Gap

Purpose: capture how current OpenWord table layout differs from the reverse model, and what the minimum row-band-oriented implementation plan would need to change.

## 1. Current OpenWord Emission

Current OpenWord behavior in [`src/viewer/layout/table-layouter.ts`](../../../src/viewer/layout/table-layouter.ts):

- `scanTable()` builds rows and cells from `\x07` and row-end `\r`, storing `colIndex`, `gridSpan`, `rowSpan`, and `isMergeContinue`, but it creates no row-band line object. See lines 471-743.
- `layoutCellContent()` is cell-scoped. It resets `cell.lines = []` at line 1001 and only pushes line-breaker output into that single cell at line 1107.
- Empty cells do not get placeholder lines in OpenWord today, because `layoutCellContent()` only runs the breaker over actual text/nested-table segments. If a cell has no content, `cell.lines` stays empty. See lines 1015-1114.
- `layoutTableRow()` loops cell-by-cell and computes `rowHeight` as the max of per-cell content contributions. See lines 1160-1205.
- Transposed cells get a second per-cell pass, but still as child `LayoutLine`s with `cellTransform`, not a row host. See lines 1207-1275.
- `renderRowBorders()` only emits border/shading SVG; it does not emit any row-level line structure. See lines 1309-1455.
- `layoutTable()` flattens every cell's lines into one list with `allLines.push(...cell.lines)`. See lines 1514-1520.
- The export layer marks a line as `TableLine` only when `line.isTableLine || line.cellTransform`. See [`src/viewer/debug/export-geometry-snapshot.ts`](../../../src/viewer/debug/export-geometry-snapshot.ts) lines 325-359.
- `LayoutLine` has an optional `isTableLine?: boolean`, but `table-layouter.ts` never sets it. See [`src/viewer/types.ts`](../../../src/viewer/types.ts) lines 188-196.

So the current OpenWord model is:

- per-cell `LayoutLine`s
- row height = max child height
- no explicit row-band host
- no placeholder synthesis
- no live `tablecells[*].cell_page` hierarchy

That is exactly why the earlier tag-only experiments regressed geometry: they changed the exported label, but not the structure.

## 2. Minimum Viable TableLine Plan

This is the smallest plan that matches the reverse model without pretending the current flat line list is enough.

### Functions to change

1. `src/viewer/layout/table-layouter.ts`
   - split the current row code into:
     - `buildTableRowBand(...)`
     - `layoutTableRowCellPages(...)`
     - `emitTableRowBand(...)`
2. `src/viewer/layout/document-layouter.ts`
   - accept a row-band object instead of only flattened child lines
   - keep pagination decisions at the band level, not per cell
3. `src/viewer/debug/export-geometry-snapshot.ts`
   - recurse into row-band cell pages the same way WPS `geometry-capture.js` does
   - do not export the outer host as a standalone geometry line if the WPS baseline does not
4. `src/viewer/render/svg-page-renderer.ts`
   - render the row-band children using shared band geometry, especially for transposed cells and continuations

### New helper that is missing today

Add one row-band builder helper in `table-layouter.ts`, roughly:

- input: `TableRow`, `Table`, row index, absolute row origin
- output:
  - row host `range`
  - row host `rect`
  - cell slot rects
  - per-cell local content containers
  - placeholder policy for empty/control-only cells
  - merge/transpose metadata

This helper is the missing architectural layer. Current OpenWord jumps directly from table row data to flat cell text lines.

### Guard tests to add

1. A unit test that an empty table cell emits a placeholder TableLine with:
   - one-character control range
   - no visible text digest
   - full cell-slot width
2. A unit test that a simple four-cell row exports one row band whose child cell pages flatten to four TableLines at one shared top.
3. A unit test that a multi-line row expands the row band to the tallest cell while shorter cells stop after their own child-line count.
4. A unit test that export recursion matches WPS flattening: outer row host omitted, child `cell_page.lines` exported as `TableLine`.
5. A targeted geometry fixture around `corpus-edu-005` first-row placeholders and one approval row with leading `\r` placeholders.

### Risks

1. The current `LayoutLine`-only pipeline is too flat. Introducing a row host can break pagination, rendering, and export ordering if done halfway.
2. Placeholder ranges are control-character sensitive (`\x07` vs `\r`). Choosing the wrong marker changes structural diffs immediately.
3. Merge handling is row-band-sensitive. If `FIRST/MIDDLE/LAST` cells stay on the old per-cell code path, the round-37 geometry blow-up is likely to come back.
4. Export can easily double-count if both the outer row host and its child cell lines are emitted.
5. Transposed and diagonal cells depend on the shared row-band height finalization in the reverse code; copying only the basic shape without the `calcTableLineHeight()` semantics will still drift.

## Bottom Line

WPS `TableLine` is a row host with child cell pages. The checked-in geometry baseline does not serialize that host directly; it serializes the child lines after flattening. OpenWord today emits flat per-cell lines with no row host and no placeholder synthesis. The next patch should therefore start by adding the missing row-band abstraction, not by adding another `layoutType` tag.
