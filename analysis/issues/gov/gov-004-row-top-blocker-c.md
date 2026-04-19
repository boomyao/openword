---
gov-004 row-0 +2.19 px rect.top drift — Blocker C research notes
---

> Historical note: this file records an earlier `gov-004` blocker hypothesis. The sample has since been re-aligned under the current strict standard, so keep this note only as reverse/debug history.

## Baseline (post-R141, 2026-04-14)

Line `line|0:5|TableLine|main|root|c56af870` (first label cell `附件1：`):

| field        | WPS   | OW     | Δ      |
|--------------|------:|-------:|-------:|
| rect.top     |  96   |  98.19 | +2.19  |
| rect.bottom  | 116.8 | 121.48 | +4.68  |
| rect.height  |  20.8 |  23.29 | +2.49  |
| baseline     | 106.4 | 115.59 | +9.19  |
| glyphGroups.length | 4 |    3 |  —    |

Subsequent table rows are drifting progressively (+16 px by row `102:32`), so
this is a **cumulative row top** bug, not per-line.

## OOXML facts (verified from /tmp/gov004/word/document.xml)

- Section top margin: 1440 twips → `page.contentRect.top = 96 px` ✓
- `<w:tblPr>`: `tblInd w:w=0`, all `tblBorders` `val="none" sz="0"`,
  `tblCellMar top=0 left=108 bottom=0 right=108`.
- Row 0 `<w:trPr><w:trHeight w:val="405" w:hRule="atLeast"/></w:trPr>`
  → 405 twips = **20.25 px** minimum row height.
- Cell 0: `tcBorders` all `nil`, `vAlign=center`, `sz=24` (12 pt) 宋体.
- First row is NOT preceded by any paragraph — table is the first block.

## WPS formula (doc_viewupdater chunk)

### `makeTableLine` — byte **335600+** (row rect init)

```js
r.rect = O.a.initByRawRect({
  top:    t.updatingLineTop,       // row rect.top = absolute advance
  left:   0,
  right:  0,
  bottom: t.updatingLineTop,
});
```

### `makeTableLine` — byte **337652** (cell content-top `m`)

```js
var m = r.maxTopMargin;      // max over cells of defCellInnerMarginTop
...
if (r.hasSpacing) {
  m += r.maxTopBorder;
  ...
} else {
  m = s
    ? Math.max(s.maxBottomBorder, r.maxTopBorder + r.maxTopMargin)
    : r.maxTopBorder + r.maxTopMargin;   // first row
}
// later:
r.maxTopGap = Math.max(m, r.maxTopGap);
m += En.b.getTableTopSpacing(r);

// then cell_page:
I.rect = O.a.initByRawRect({left: b, top: m, right: b+P, bottom: MAX});
```

For gov-004 row 0:
- `maxTopBorder = 0` (all borders none)
- `maxTopMargin = 0` (tblCellMar top=0, no tcMar override)
- `hasSpacing = false` (no tblCellSpacing)
- `s = null` (first row)
- ⇒ `m = 0 + 0 = 0`
- `En.b.getTableTopSpacing(r)` → **unknown, needs chunk drill**
  — if it returns 0, then `m = 0` and WPS line.top = `updatingLineTop + 0 = 96`. ✓

So WPS `line.rect.top = 96` is consistent with `updatingLineTop = 96` (page
content top) + `m = 0`. That matches the expected.

### `calcTableRowPos` region — already captured in `wps-table-rgdxa-minus108.md`

## OW formula (table-layouter.ts)

`layoutTableRow` (line 1196+):
```ts
const cellTop = currentY + cellSpacingPx + rowTopInset;  // = currentY (both 0)
layoutCellContent(..., cellLeftPx, cellTop, ..., rowTopInset, rowBottomInset);
```

`layoutCellContent` (line 1041+):
```ts
let cellY = 0;
// ... breakLine(...)
line.rect.top = cellTopPx + cellY;  // first line: = cellTop = currentY
```

So OW's first line rect.top = `currentY`. If expected is 96 and actual is
98.19, **`currentY` is arriving as 98.19, not 96**. The drift is upstream of
`layoutTableRow` — in `document-layouter` when it advances to the table.

## Hypothesis (unverified — next round to confirm)

The 2.19 px drift likely comes from one of:

1. **Paragraph leading added before the table.** If OW advances `currentY`
   via a phantom paragraph/section before the first table row, it would
   add ~20 px of leading × (ratio) before the table, but 2.19 is the wrong
   magnitude for a full paragraph.
2. **Section-top adjustment** (header flow? header offset?). The sample has
   a header — if OW's header occupies `headerEndPx > 96`, currentY starts
   late. Need to verify what `page.contentRect.top` returns and where it's
   applied into `currentY`.
3. **`scanTable.startPos`-to-currentY wiring.** Maybe document-layouter is
   adding a half-leading for a pre-table anchor/hidden paragraph.

The cumulative drift to +16 px by row `102:32` suggests each row adds ~1.5 px
extra on top of the initial +2.19 — meaning both the initial `currentY` AND
the `rowHeightContribution` per row are slightly off. `rowHeight` uses
`Math.max(innerContentHeightPx, specHeightPx) + outerInsetsPx`.

- specHeightPx = 20.25 (trHeight 405 w/ `atLeast`)
- OW actual row height = 23.29 per diff → innerContentHeightPx > 20.25

The ~2.49 px over-height on row 0 is the line's natural height (ascent+descent)
exceeding 20.25 — `line.rect.height = resolveLineHeight(papx.lineSpacing, natural)`.
If WPS returns 20.8 and OW returns 23.29, the bug is in `resolveLineHeight`
OR in `applyRowHeightRule` (treating trHeight=atLeast 405 but OW computes
natural > 20.25).

## Blocker C sub-targets (next round)

- **C1**: Verify `currentY` at entry of `layoutTableRow` for gov-004 row 0.
  Add a console.log or add to `scripts/investigate-fudan.ts`-style debug
  script. If it's 98.19, chase upstream; if 96, chase inside `layoutCellContent`.
- **C2**: Reverse-engineer `En.b.getTableTopSpacing` in chunk
  (`doc_viewupdater.3441a37e.chunk.en-US.js`, grep symbol). May be the
  source of a -2.19 px offset that WPS applies but OW doesn't.
- **C3**: Compare OW `line.rect.height` vs expected 20.8 for 12pt 宋体.
  If OW is returning ~23.29 for a single-glyph CJK line, the per-line
  ascent/descent calculation has a constant over-count.

## Not touched this round

Code changes deferred — this is an analysis-only note. Continue from C1.

## R143 follow-up (2026-04-14)

Instrumentation landed `DBG_GOV004` around `layoutTableRow`. Two signals:

```
[entry] currentY=96 cellSpacingPx=0 rowTopInset=0.3333
        cellTop=96.3333 insets={top:0.3333,bottom:0.3333,left:7.2,right:7.2}
[vAlign] contentHeight=23.9627 availableHeight=27.6667
         vertAlign=center offset=1.852 firstLineTopBefore=96.3333
```

Decomposition of OW’s 98.19:
- 96 (currentY = page content top, correct ✓)
- +0.3333 (rowTopInset, BOGUS — this is the bug)
- +1.852 (vAlign center = (avail−content)/2)
- ⇒ 98.185 ≈ 98.19 ✓

### Root cause of the 0.333 px inset (R143 fix)

`resolveCellContentInsetsForAxis` collapsed-borders branch:
```ts
const start = Math.max(startPadding, startBorderWidth * 0.5);
```
For gov-004 row 0 col 0: `startPadding = 0` (tcMar top=0). `startBorderWidth`
should be 0 (all borders `w:val="none"`), but was resolving to **0.667 px**
from `DEFAULT_BORDER`. Chain:

1. `src/ooxml/wps/table-mapper.ts:174` `convertBorder` returned `undefined`
   for both `"none"` and missing borders — no way to distinguish "no
   property" from "explicit none".
2. Both `cell.tcPr.borderTop` and `tblPr.borderTop` ended up `undefined`.
3. `resolveCellBorder` fallback: `b = DEFAULT_BORDER = {type:1, size:4}`
   → `widthPx = (4/8)*(96/72) = 0.667` px.
4. Inset = `max(0, 0.667*0.5) = 0.333` px.

### Fix

`src/ooxml/wps/table-mapper.ts` `convertBorder`: return
`{type: 0, size: 0, color: "#000000", space: 0}` for explicit `"none"`/`"nil"`
instead of `undefined`. `resolveCellBorder` now sees `type === 0` and
early-returns null, so the OOXML `w:val="none"` signal is preserved through
to the inset computation.

Semantics-preserving: documents with *absent* border props still fall
through the `!b || !b.type` early return, so `DEFAULT_BORDER` still applies
for completely unspecified tables — matches prior behavior.

### Batch result — R143 **ROLLED BACK** (2026-04-14)

Baseline **3169 / 7826 / 6167** → post-R143 **3169 / 7825 / 6167**
(geometry −1, others 0). **Rolled back on user report**: "所有表格都变得非常的坏"
— the −1 batch gain masked a widespread visual regression.

### R143 rollback post-mortem

The user's report is the critical signal: per-line rect geometry is what the
batch compares, but tables with explicit `<w:tcBorders><w:top w:val="nil"/>`
inheriting from a table-level `<w:tblBorders>` no longer drew the inherited
border, because `resolveCellBorder` now saw a type=0 cellBorder and returned
null **without consulting `tableBorder`** (per its `b = cellBorder ?? tableBorder`
short-circuit).

Strictly per OOXML spec, `val="nil"` at the cell side is supposed to
override the table border with "no border" — so R143 was semantically
correct. But WPS's `calcBorder`/`isNeedReplace` (doc_canvas_manager byte
~4822) does NOT early-return null for a type=0 cell border at shared edges;
the winner comes from the wider/darker of the two sides including the
adjacent cell. Our `resolveCellBorder` short-circuits before that resolution.

**What a correct R143 would have to look like**:

1. Keep `convertBorder` returning type=0 for explicit none/nil
   (or add a dedicated `explicit: true` flag on the border object),
2. Change `resolveCellBorder` so it returns the explicit-none sentinel
   rather than null — i.e. the collapsed-borders inset path stops treating
   null==no-border, and instead the type=0 sentinel contributes `widthPx=0`
   to `resolveCellContentInsetsForAxis` while still letting downstream
   shared-edge logic see "this side is explicitly none",
3. Change `resolveSharedBorder` / border-draw path to honor the "explicit
   none wins" rule only when the OOXML actually says so at BOTH sides of
   the shared edge, per WPS's actual behavior.

This is too large a change for a 5-minute window. Leaving as research notes.

### Smaller wins for the 0.333 px inset

- Option A: gate the inset floor entirely on `b.size === 0`, so DEFAULT_BORDER
  (size=4) still applies its width, but OOXML-specified `w:sz="0"` borders
  contribute 0 px. Requires threading the size through `resolveCellBorder`
  even for "no-border" returns — current signature returns `null`.
- Option B: stop using DEFAULT_BORDER as a fallback in `resolveCellBorder`
  when BOTH cellBorder and tableBorder are undefined. WPS's true default
  when no tblBorders/tcBorders is none (no border). But this also has
  corpus-wide visual implications — needs chunk verification of WPS's
  actual default-border handling.
- Option C: leave the 0.333 px inset alone; it's only 2 twips and won't
  move the batch numbers on its own. Focus on the larger
  `availableHeight − contentHeight = 3.7 px` over-count instead.

**Chosen next target: Option C.** The 1.85 px vAlign offset dominates, and
fixing `line.rect.height` overshoot (23.96 vs WPS 20.8) will naturally
eliminate the vAlign gap.

The small delta means most of gov-004’s +2.19 px isn’t from the inset at
all; it’s from **vAlign center + a ~3.7 px over-count of `availableHeight`
vs `contentHeight`**. Next sub-targets (C1 refined):

- **C1**: Find why `availableHeight` = 27.67 px on row 0. OOXML has
  `trHeight 405 atLeast` = 20.25 px min. Expected `availableHeight = 20.8`
  (WPS). The 6.87 px excess must come from one of: (a) another cell in the
  row emitting a taller line; (b) `specHeightPx` calc treating
  `atLeast` wrong; (c) `resolveLineHeight` per-line overshoot.
- **C2**: `contentHeight` = 23.96 vs WPS 20.8 → 3.17 px over. The 12pt
  宋体 single-line ascent+descent calculation is over-counting
  (`resolveLineHeight` or measurer). This is likely the same over-count
  that's also inflating `availableHeight`.
- **C3**: vAlign `offset = gap/2` is itself not wrong, but with `gap=3.7`
  instead of WPS `gap=0` it amplifies into visible drift.

Remaining +1.85 px drift in gov-004 row 0 is entirely downstream of the
height calculation, not the row `top` or inset path.
