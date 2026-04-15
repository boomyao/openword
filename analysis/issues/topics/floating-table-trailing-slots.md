---
name: Floating table trailing \b slots — R138 investigation
description: OW text-stream-assembler emits one hidden `\b` per positioned-table row; removing it cleans consulate-002 but regresses bid-002 (+40 net).
type: reference
---

# Floating table trailing `\b` slots (R138)

## Current behavior

`src/ooxml/wps/text-stream-assembler.ts:1980-1987` (processTable tail):

```ts
if (isPositionedTable) {
  for (let ri = 0; ri < table.rows.length; ri++) {
    ctx.builder.appendHiddenMarker("\b");
  }
}
```

Every row in a floating/anchored table (`tblPr.positioning` truthy) gets
one trailing `\b` (vanish, special=true) marker appended AFTER the table
closes. For an 11-row table this adds 11 CP slots.

Introduced by commit `1e0983d Fix floating table range padding and wrap
layout` (2026-04-13) with an assertion-style test (`A\rB\r\b\b` for a
2-row positioned table). The commit comment carries **no chunk citation**
— the rule was inferred, not reversed.

## R138 evidence

**Consulate-002**: Single floating table with 11 rows at the top of the
body. All 6 downstream lines (main + header) are shifted **exactly +11**
chars vs WPS baseline:

| line | WPS pos | OW pos | Δ |
|------|---------|--------|---|
| header `委    托    书\r` | 299 | 310 | +11 |
| header `\r` | 311 | 322 | +11 |
| main `\r` | 178 | 189 | +11 |
| main `…35sp\r` | 179 | 190 | +11 |
| main `\r` | 214 | 225 | +11 |
| main `委托人…22sp\r` | 215 | 226 | +11 |

The 11 matches row count exactly, which is this block's output.

## Removal experiment

Deleted the entire `isPositionedTable` block and reran
`bun tools/geometry/batch-geometry-diff.ts`:

| bucket | before | after | Δ |
|--------|--------|-------|---|
| structural | 6433 | 6307 | **−126** |
| geometry | 3018 | 3188 | **+170** |
| charGeometry | 1948 | 1944 | −4 |

Per-sample, the movement concentrated on two docs:

- **consulate-002**: 4/0/0/6 → 0/0/0/0 (fully clean, **−10 net**)
- **bid-002**: 4774/2724/1328 → 4654/2891/1324 (**−120 structural,
  +167 geometry, −4 charGeom, −201 weak**; net +46)

Net batch: **+40** issues. Rolled back per protocol.

## Interpretation

The padding rule is **load-bearing for bid-002's structural layer** (120
TableLine presence matches rely on downstream CP positions lining up
after the padding). At the same time it is **wrong for consulate-002**
(the doc has one floating table followed by flow content with no wrap;
WPS produces no trailing hidden slots there).

Two possibilities worth chunk-verifying next round:

1. The trailing slot count depends on **wrap / following-content** —
   e.g. only add slots when the next block is wrapped around the table,
   or only when the table overlaps a page break.
2. The marker is **not `\b`** but something else (e.g. `\x0c` section
   break, or a special `\r` with `vanish=1` chpx but `isRowEnd=false`)
   so it is counted but displayed identically. Inspect
   `doc_viewupdater` chunk for `appendHiddenMarker`-equivalent or
   `KTxRun::*` wrap-padding entry points after
   `GenerateRowEndParagraph` (wpsio `0x0017a7dc`).

## Known chunks to search next round

- `decompiled/beautified/doc_viewupdater.3441a37e.chunk.en-US.js` — contains
  `horzAnchor` / `vertAnchor` token hits (unexplored).
- `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js` — same.
- `native-table-vertical-slice.md:212-251` cites
  `GenerateRowEndParagraph` (wpsio `0x0017a7dc`) — whatever emits the
  trailing slots lives near there in the C++ side.

Do NOT delete the block again without either (a) a chunk citation that
pins the exact rule, or (b) a sample-specific gate that doesn't touch
bid-002.
