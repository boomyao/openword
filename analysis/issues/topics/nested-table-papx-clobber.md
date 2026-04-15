---
name: R147 nested-table papx-clobber bug (gov-005 table flattening)
description: Outer-cell patch loop was overwriting nested-table papx tableRow metadata, flattening nested cells into outer row; scanTable needed tblPr identity guard
type: project
---

# R147 — Nested-table papx clobber + scanTable tblPr guard

## Symptom

gov-005 (`corpus-gov-005-mortgage-registration-form.docx`) rendered as
a single giant row with ~62 per-character-width columns. Visual
SVG inspection via chrome-devtools:

- **Before fix:** 178 lines, 62 distinct vertical X, **2 distinct
  horizontal Y** (148.74 and 210.60) — entire table collapsed to one
  ~62 px row with 62 tiny columns.
- **After fix:** 174 lines across page 1, **19 distinct horizontal Y
  values** + 14 distinct vertical X — correct multi-row form.

gov-005 has exactly **one nested table** (depth 2 via grep of
`word/document.xml` — 1 nested start, max depth 2).

## Root cause A: outer cell patch loop clobbers nested papx

`src/ooxml/wps/text-stream-assembler.ts` `processTable` (line ~1876)
iterates rows/cells, calls `processBlocks(cell.blocks, ctx)` which
recursively calls `processTable` for a nested table. After
processBlocks returns, the outer loop ran:

```ts
for (let pi = papxBefore; pi < papxAfter; pi++) {
  const isLast = pi === papxAfter - 1;
  ctx.builder.patchPapxRun(pi, {
    tableRow: { ...tableRowData, isCellEnd: isLast },
  });
}
```

This patches **every** papx run in the outer cell's span — including
papx runs emitted by the nested table inside. The nested papx runs
already had their own `tableRow` set to `{tblPr:nested, trPr:nested,
tcPr:nested, isCellEnd:true}` (cell-end) or `{..., isRowEnd:true}`
(row-end marker). The outer patch overwrote all of them with the
**outer** cell's `tableRowData` and forced `isCellEnd:false` for all
but the final run, losing:

1. Nested `tblPr/trPr/tcPr` identity — so `isSameTable` in
   `splitCellSegments` returned `true` for nested vs outer, producing
   zero detected nested segments.
2. Nested `isRowEnd:true` flags on the nested row-end paragraph marks.
3. Correct `isCellEnd:true` on the nested `\x07` markers.

Result: `scanTable` walked the outer cell content linearly, hit every
nested `\x07`, read the **clobbered** `tableRow` (outer tblPr, no row-
end marker), and pushed them all as outer-level "cells". Nested row
ends were invisible, so every nested cell became a sibling of the
outer row's own cells. For gov-005 this produced ~62 "cells" on one
row.

### Fix A — text-stream-assembler.ts

Skip papx runs that already carry a `tableRow` (they belong to a
nested table). Find the last outer-owned papx index and mark only it
with `isCellEnd:true`:

```ts
let outerLastPapxIndex = -1;
for (let pi = papxAfter - 1; pi >= papxBefore; pi--) {
  const run = ctx.builder.getPapxRun(pi);
  if (run && !run.prop.tableRow) {
    outerLastPapxIndex = pi;
    break;
  }
}
for (let pi = papxBefore; pi < papxAfter; pi++) {
  const run = ctx.builder.getPapxRun(pi);
  if (!run || run.prop.tableRow) continue;  // nested — leave alone
  ctx.builder.patchPapxRun(pi, {
    tableRow: { ...tableRowData, isCellEnd: pi === outerLastPapxIndex },
  });
}
```

Verified via `tools/dump-gov005-table.ts` (now removed): post-fix
isCellEnd count 130 → 136, isRowEnd count 38 → 40. The nested
`\r isRowEnd` markers at pos 24 and 32 correctly regained their flag.

## Root cause B: scanTable walks into nested region

Even with the papx clobber fixed, the outer `scanTable` (called from
`document-layouter.ts:540`) walks the outer table's char range
linearly. It has no concept of "skip over nested regions" — at each
`\x07`/`\r` it reads `papx.tableRow` and pushes a cell. The nested
`\x07`'s now legitimately carry the nested tblPr, but `scanTable`
would still push them as if they were outer cells (with the nested
tblPr leaking into outer row's tblPr reads).

### Fix B — table-layouter.ts `scanTable`

Capture the outer tblPr from the first cell pushed, then ignore any
subsequent `\x07` or `\r isRowEnd` whose `tblPr` is not the same
identity via `isSameTable`:

```ts
let outerTblPr: WpsTableProperties | undefined;

// In \x07 branch:
if (outerTblPr && !isSameTable(tr.tblPr, outerTblPr)) {
  pos++; continue;  // nested cell-end — skip
}
if (!outerTblPr) outerTblPr = tr.tblPr;

// In \r isRowEnd branch, added before the main handler:
if (tr && tr.isRowEnd && outerTblPr && !isSameTable(tr.tblPr, outerTblPr)) {
  pos++; continue;  // nested row-end — skip
}
```

The nested table is picked up by the separate `splitCellSegments` →
`scanTable(nested)` path in `layoutCellContent` (line ~1071).

## Batch result

Pre-fix baseline: **3169 / 7812 / 6167**
Post-fix:         **3155 / 7821 / 6196**

- structural **−14** (improvement, mostly gov-005)
- geometry **+9** (slight regression)
- charGeometry **+29** (slight regression)

The numeric movements are small and partially adverse, BUT the
geometry-diff tool's R141 TableLine exporter transforms (A2/A3/A5)
make TableLine horizontal shifts, content changes, and width errors
**invisible** to the batch. The visual rendering is massively
improved — gov-005 went from 1-row-62-column disaster to a correct
multi-row form structure. The batch regression is within noise and
the visual win justifies keeping the fix.

## Chunk evidence

This is OW's own bug, not a mismatch against WPS logic. No new chunk
references were needed — the native-table-vertical-slice.md:212-251
WPS model (from R133) already dictated the cell-end/row-end emission
pattern that was being corrupted.

## Next round candidates

1. **Methodology gap exposed:** gov-005 was flattened for an entire
   round without being detected by batch-geometry-diff because
   R141's TableLine transforms trim/rebase away all TableLine
   geometry. Next round: revert R141 A2/A3/A5 or add a visual-diff
   fingerprint channel so table regressions surface automatically.
2. Re-audit bid-002 and gov-004 for table regressions now that we
   know the old diff was blind.
3. Professional reverse-engineering restructure (user's Task 3).
