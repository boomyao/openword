---
R128 pivot — edu-005 internship-application-form: TableLine vs TextLine mismatch
---

> Historical note: this investigation captured an earlier structural mismatch stage and is kept only for traceability. It is not the current strict standard or the current diagnosis for `edu-005`.

# Observation (R128, baseline 6919/2553/1956)

`corpus-edu-005-internship-application-form`: 167 structural, 0 geometry, 0
charGeometry. WPS page 0 = 67 lines, OW page 0 = 62 lines (5-line gap).

**Every single table-cell line in WPS is emitted as `layoutType: TableLine`
with a narrow rect (e.g. `L120 T96 R184` = 64 px wide) confined to a single
table cell.** Every corresponding OW line is `layoutType: TextLine` with a
full-width rect (`L120 T96 R674`), meaning OW is not classifying these
lines as table cells at all.

Sample head-to-head (WPS vs OW, page 0):

| idx | WPS                                      | OW                                       |
|-----|------------------------------------------|------------------------------------------|
| 0   | main:0:6 **TableLine** L120 R184 (64px)  | main:0:6 **TextLine** L120 R674 (554px)  |
| 1   | main:6:13 **TableLine** L253 R541        | main:6:13 **TextLine** L120 R674         |
| 2   | main:19:3 **TableLine** L126 R154        | main:26:1 TextLine L505 R702             |
| …   | … 67 WPS TableLine rows …                | … 62 TextLine rows …                     |

All 67 WPS lines on page 0 are `TableLine`. All 62 OW lines on page 0 are
`TextLine`. Range ordering also diverges because WPS emits cells in table
reading order while OW linearizes the text stream.

## Hypothesis

OW's table detection / cell routing is failing for this document — the
paragraphs are in a `w:tbl` that OW is either:
1. Dropping the table entirely and just flowing paragraphs inline, or
2. Recognising the table structurally but emitting its content as regular
   `TextLine`s instead of `TableLine`s.

Given OW DOES produce the correct text digests at roughly the correct Y
coordinates (e.g. `184277aa` at T96 in both, `5b230378` at T116.8 in both),
the paragraphs ARE flowing through layout — just not getting routed to the
table-cell layout path.

## Leverage

- edu-005 structural = 167 (4th biggest after bid-002 table drift, gov-001
  textbox, court-001 structural).
- edu-006 has similar signature (49 structural, 0/6) — may share root.
- gov-004 (140 structural, 0/0) is also pure-structural and worth
  checking for the same TableLine dropout.

If the fix is "recognise this table form and route through TableLine", the
blast radius could be the entire edu-005 + gov-004 + parts of edu-006
(potentially 300+ structural mismatches).

## Next round plan

1. Read edu-005 `word/document.xml` and locate the first `w:tbl` on page 0.
2. Check what shape/form the table uses: regular `w:tbl`, floating
   `w:tblpPr`, nested cell, etc.
3. Compare with OW's table layout router — find where the table content
   gets emitted as TextLines instead of TableLines.
4. Likely relevant code paths (from prior task history):
   - `#36 codex round 26 w:tblpPr floating tables`
   - `#48 codex round 37 TableLine type + coordinate convention`
   - `#50 codex round 39 TableLine empty-cell placeholder`
   - `#73 codex round 63 bid-002 table row bottom-band math`

This is the R129 target. R128 investigation on gov-003 48:33 is shelved.

## R129 — deeper breakdown & blocker

`sample.geometry.diff.json` shows the 167 structural mismatches split into:

- **86 WPS lines missing in OW** (`expected=true, actual=false`),
  85 of them `TableLine`, 1 `TextLine`.
- **81 OW lines extra not in WPS** (`expected=false, actual=true`),
  all `TextLine`.

Composite lineId is `line | {pos:len} | layoutType | source | hostPath |
textDigest`. If the only difference were the label, every missing WPS
TableLine would share a range with an OW extra TextLine. Measured:

```
missing ranges: 86   extra ranges: 81   range overlap: 10
```

**Only 10 of 86 overlap.** For the other 76, WPS emits lines at
`pos:len` combinations that OW NEVER emits. Examples:

```
missing (WPS): line|101:5|TableLine  line|106:1|TableLine
              line|108:1|TableLine  line|109:1|TableLine  line|110:1|TableLine
extra (OW):   line|101:1|TextLine   line|102:1|TextLine
              line|103:1|TextLine   line|104:1|TextLine   line|105:1|TextLine
```

WPS emits `108:1`, `109:1`, `110:1` TableLines — these are single-char
**empty-cell placeholders** (one control char per empty cell). OW emits
none of them. OW's `101:1 102:1 103:1` are unrelated TextLines from a
different segmentation.

## R129 — why tag-only flip is blocked (round-58 precedent)

From [`table-line-openword-gap.md`](./table-line-openword-gap.md) §1.1:

> I tested the obvious patch of setting `line.isTableLine = true` inside
> `layoutCellContent()`. It looked directionally right for the page-0
> `bid-002` symptom, but it overmatched the flat OpenWord lines against
> WPS's row-host-derived captures:
> - full guard regressed from `7057 structural / 2946 geometry` to
>   `3721 structural / 7829 geometry`
> - `bid-002` alone landed at `2676 structural / 6121 geometry`

Even for edu-005 specifically, a tag-flip would only address the 10
range-overlapping pairs. The other 76 structural mismatches need
placeholder synthesis: empty cells must emit a 1-char TableLine.

## R129 — architectural root cause (already documented)

Per `table-line-openword-gap.md` §1 & §2, the real gap is:

1. No row-band host object. OW pushes cell lines flat into `page.lines`.
2. No empty-cell placeholder synthesis. OW's `layoutCellContent()` only
   runs the line-breaker on actual text segments; empty cells stay with
   `cell.lines = []`.
3. No row-band export recursion. `export-geometry-snapshot.ts` infers
   TableLine from `line.isTableLine || line.cellTransform`, but OW never
   sets these.

WPS reference path confirmed in the same doc (via `pretty.js` byte
offsets 12756-13251):
- `Co.getLastTableLine()` — `pretty.js:13141-13142`
- `Co.makeTableLine()` — `pretty.js:13146-13251` (row host + cell_page)
- `calcBodyRange()` — `pretty.js:12756-12765`
- WPS baseline capture: `runtime/geometry-capture.js:451-474` flattens
  `cell_page.lines` back out as `layoutType: "TableLine"` with
  `{ isTableLine: true }`.

## R129 — the "empty-cell placeholder" lead

The single-char missing ranges like `108:1`, `109:1`, `110:1` correspond
to empty cells in edu-005 rows 1-3 (姓名/学号 and similar labeled fields
with blank value cells). Every empty cell in WPS emits a 1-char TableLine
placeholder, anchored at a control char position.

**Narrowest next step (R130):** implement empty-cell placeholder
synthesis in OW's `layoutCellContent()` when `cell.lines` would be empty
after processing. The placeholder should:
- Have `range: { pos: controlCharPos, len: 1 }`
- Have `isTableLine = true`
- Have a rect sized to full cell width × cell line height
- Be emitted even if the cell text is only `\x07` or `\r`

This is smaller than the full row-band rewrite but addresses the 76
no-overlap structural mismatches directly. Expected blast radius: edu-005
(167 → ~90), plus similar samples with empty table cells
(gov-004 140, edu-006 49 likely share root).

## R129 — outcome

No code change this round. Research extended: confirmed 76/86 missing
lines are empty-cell placeholders, not tag mismatches. Round-58 precedent
rules out the flat `isTableLine=true` patch.

R130 target: empty-cell placeholder synthesis in
`src/viewer/layout/table-layouter.ts:986+` (`layoutCellContent`). Needs
reverse of WPS `Co.makeTableLine()` around `pretty.js:13146-13251` to
determine the exact control-char anchor and rect.

## R130 — attempted and rolled back

### Reverse confirmed (from extracted method)

`decompiled/symbols/methods/0001_makeTableLine.js` (range
334702..340675): WPS `makeTableLine(e,t,n,a)` builds the row host and per-cell
`cell_page` containers. Key observations for placeholder scope:

- Row host `r.rect = O.a.initByRawRect({top:t.updatingLineTop,left:0,right:0,bottom:updatingLineTop})` — row rect initialized with zero width; final rect comes from grid columns `r.rect.right = c[c.length-1]-c[0]`.
- Each cell gets `p.cell_page = new In.a(...)` with `rect = {left: b, top: m, right: b+P, bottom: Number.MAX_SAFE_INTEGER}` where `b = cell.innerMargin.left + spacing/border adjustments`, `P = cell.width - left/right margins - borders - 2*spacing`.
- The cell_page's `lines` array is populated later by the inner line-breaker when the cell runs text; for empty cells, the runtime still emits a placeholder line during `layoutCellContent`-equivalent (see geometry-capture.js:510-537 — `captureTableCellLines` iterates `cell.cell_page.lines` and emits as TableLine).
- Placeholder anchor is the cell's `\x07` / `\r` control char; range `{pos: endPos-1, len: 1}` per edu-005 WPS baseline (pos 22, 26, 31, 35 correspond exactly to successive `\x07`/`\r` marks).

### Implementation attempted

Added empty-cell synthesis in `layoutCellContent` after the segment loop:
```ts
if (cell.lines.length === 0 && cell.endPos > cell.startPos) {
  const anchorPos = cell.endPos - 1;
  const ch = doc.text[anchorPos];
  if (ch === "\x07" || ch === "\r") {
    const papx = applyMirrorIndents(resolver.resolvePapx(anchorPos), doc.settings, pageIndex);
    const phResult = new LineBreaker(doc, resolver, measurer).breakLine(
      anchorPos, cell.endPos, availableWidthPx,
      cellTopPx + cellY, cellLeftPx, true, papx,
    );
    // ... resolve line height, rect, baseline, set isTableLine=true, push
  }
}
```

### Batch result (net regression)

|             | baseline | R130 attempt | Δ      |
|-------------|---------:|-------------:|-------:|
| structural  |     6919 |         7162 |  +243  |
| geometry    |     2553 |         2607 |   +54  |
| charGeom    |     1956 |         1956 |     0  |

Worst regressors: bid-002 +241 structural / +3 geometry; gov-004 0 structural / +21 geometry; bid-001 -7 structural / +21 geometry. **Rolled back per protocol.**

### Root cause of regression

Only **4 placeholders synthesized on edu-005 page 0** versus **29 in WPS**. Diagnosis by inspecting `sample.geometry.ow.json` after the patch:

```
OW synthesized (4):   pos=22,30,40,89
WPS expected (29):    pos=22,26,31,35,42,46,54,58,...
```

OW `scanTable` is **not producing cells at most of the expected empty positions** — meaning the deeper gap is not that `layoutCellContent` skips placeholders, it's that `scanTable` at `table-layouter.ts:471-604` is under-segmenting the text stream for edu-005. `cell.startPos/endPos` boundaries must drift from WPS's cell mark segmentation, so `cell.lines.length === 0` is not being reached at the positions WPS expects.

Second issue: the 4 placeholders that **did** synthesize have **rects offset** from WPS:

| field | OW   | WPS   | Δ      |
|-------|-----:|------:|-------:|
| left  | 202.47 | 184.67 | +17.80 |
| right | 414.87 | 397.07 | +17.80 |
| top   | 165.54 | 159.07 |  +6.47 |
| bottom| 185.93 | 179.87 |  +6.06 |
| height | 20.39 |  20.80 |  -0.41 |

Same-direction Δleft/Δright = +17.8 px means the cell content rect is shifted right uniformly — a table-level left-offset bug (default cell inner margin mismatch: WPS uses 108 dxa = 7.2 px per side, OW may be stacking differently). Δtop ≈ 6.5 px is a row-top bug, likely the row's inset/spacing calculation. These match the label cell offsets already observed (`owLabel1 top=165.54` vs `wpsLabel1 top=159.07`).

Consequence: even if scanTable produced all 29 cells, geometry bucket would still break on every placeholder due to the 17.8 / 6.5 px cell position offset.

### What bid-002 did

bid-002 has **371 expected placeholders** across all pages. Adding placeholder synthesis for bid-002 created many new OW TableLines that **don't match WPS ranges** (bid-002 scanTable also drifts from WPS segmentation), so every synthesized placeholder became a fresh "extra OW TableLine" mismatch. Net +241 structural, almost pure downside.

### R131 pivot

Placeholder synthesis is blocked behind two upstream gaps:

1. **scanTable cell-boundary drift** — OW is missing empty cells entirely. Need to trace `scanTable` at `table-layouter.ts:471-604` to find why consecutive `\x07` marks aren't producing cells.
2. **Cell rect position offsets** — 17.8 px left + 6.5 px top uniform drift across the whole table indicates a table-origin bug, probably in `layoutTableRow`'s `currentY + cellSpacingPx + rowTopInset` or `tableLeft + cellSpacingPx + insets.left` calculation.

Both must be fixed before placeholder synthesis can produce structural wins. R131 should focus on (1) — pick one empty-cell gap in edu-005, walk the text stream manually, and find where `scanTable`'s cell loop misses.

Chunk evidence for cell boundary logic: WPS `Co.makeRgdxa` (called from `makeTableLine` line ~5 in extracted method) computes a raw `dxa` column ladder; look for cell boundary determination by `\x07`/`\r` in a separate method, probably via `getLastTableLine` / `onCommitTableLine` in `extracted/methods/`.

## R131 — scanTable verified correct, four real blockers identified

Re-attempted R130 on gov-004 specifically as a smaller wedge (140 structural, 0/0 geometry, 7 cells in row 1: label "附件1：" + 6 empty cells). Same regression as R130: **6919/2553/1956 → 7162/2607/1956 (+243 / +54 / 0)**, rolled back per protocol.

### What R131 newly verified

1. **scanTable is NOT under-segmenting.** With debug instrumentation gated by `R131_DEBUG`, scanTable produced **all 71 cells** for gov-004 row 1+ correctly:
   ```
   [scanTable] startPos=0 endPos=703 cells=71
     cell[0] start=0 end=5 endCh=BEL  (label "附件1：" + cell-end)
     cell[1] start=5 end=6 endCh=BEL  (empty cell)
     cell[2] start=6 end=7 endCh=BEL  (empty cell)
     cell[3] start=7 end=8 endCh=BEL  (empty cell)
     cell[4] start=8 end=9 endCh=BEL  (empty cell)
     cell[5] start=9 end=10 endCh=BEL (empty cell)
     cell[6] start=10 end=11 endCh=CR (row-end placeholder)
     cell[7] start=11 end=31 endCh=CR (next row spanning content)
     ...
   ```
   **R130's "scanTable cell-boundary drift" diagnosis was wrong.** scanTable at `table-layouter.ts:484-548` correctly walks every `\x07` and pushes a cell.

2. **Real cause of empty cells emitting no lines:** `layoutCellContent` line 1076 skips control chars: `if (ch === "\x07" || ch === "\x0C" || ch === "\b") { segPos++; continue; }`. For an empty cell whose only content is `\x07`, the loop walks one position then exits — `cell.lines` remains empty.

3. **Placeholder synthesis succeeds locally for gov-004 row 1:**
   With `cell.lines.length === 0` branch added after the segment loop calling `phBreaker.breakLine(anchorPos, anchorPos+1, ...)` and setting `phLine.isTableLine = true`, OW now emits the missing 5 cells as TableLines:
   ```
   pos=5:1 type=TableLine L237.1 T98.2 R322.1 B121.5
   pos=6:1 type=TableLine L336.5 T98.2 R401.4 B121.5
   pos=7:1 type=TableLine L415.8 T98.2 R453.3 B121.5
   pos=8:1 type=TableLine L467.7 T98.2 R512.5 B121.5
   pos=9:1 type=TableLine L526.9 T98.2 R650.9 B121.5
   ```
   These match WPS's TableLine entries by descriptor (`line|5:1|TableLine|main|root` no digest).

### Why net regression: four orthogonal blockers

After running the patch on the full corpus the gov-004 structural stayed at 140 and **geometry rose by 21**. Inspecting `sample.geometry.diff.json` reveals four distinct blockers, each accounting for part of the +243 / +54 across the corpus:

**Blocker A — content cells stay TextLine.** The label cell at pos=0:5 is correctly emitted by the existing line-breaker path, but is never marked `isTableLine`. WPS expects `line|0:5|TableLine|...|c56af870`; OW produces `line|0:5|TextLine|...|c56af870`. Same for `10:1` (the row-end CR cell where `cell.lines.length === 1` so the placeholder branch never fires). These do not match by descriptor → 1 missing + 1 extra each. Round-58 already proved that flat `isTableLine = true` regresses by **+4883 geometry** because of Blocker C.

**Blocker B — cell content range drift.** WPS and OW disagree on the begin position of multi-char content cells:
| WPS pos | OW pos | digest |
|---:|---:|---|
| 12:20 | 11:20 | dcbf747f (row 2 spanning cell) |
| 135:5 | 129:5 | 1446391a |
| 141:5 | 135:5 | c32da2db |
| 147:2 | 141:2 | 916bf6a8 |
The drift is a constant +6 starting at row 4, +1 in row 2. Same digest → same content, but WPS skips a leading character. Likely caused by a hidden table-row-start char (vanish chpx? or `\b`?) that OW's text stream lacks. Without fixing this, content lines never match by lineId.

**Blocker C — row top offset (+2.19 px).** WPS row 1 `T=96`, OW row 1 `T=98.19`. lineTopBottom tolerance is `0.75` (diff-geometry-snapshots.ts:61), so every newly-matched placeholder line in row 1 contributes one rect.top + one rect.bottom + one baseline mismatch (3 geometry per cell). 5 cells × 3 fields = +15 geometry on gov-004 row 1 alone, plus more in row 2+. Total +21 on gov-004 / +54 batch-wide.

The 2.19 px equals roughly half the SimSun ascent delta. Unknown which vertical-inset constant differs — needs reverse on `Co.makeTableLine` byte 334702..335000 row.rect init (`updatingLineTop`).

**Blocker D — placeholder pos drift on later rows.** Because cell starts drift (Blocker B), my placeholder synthesis at `cell.endPos - 1` puts placeholders at OW positions that don't match WPS positions. e.g. OW emits `line|134:1|TableLine|main|root` but WPS expects `line|146:1|TableLine|main|root`. **+12 char gap** in row 4 means 12 fresh "extra" structural mismatches per row from the placeholder. Across bid-002 with 371 expected placeholders this is the source of the **+241 structural regression**.

### Critical exporter / matcher discrepancy noted

WPS baseline (geometry-capture.js:428) builds `lineId` with **7 fields** — no textDigest. OW exporter (export-geometry-snapshot.ts:541-552) builds `lineId` with **8 fields** including `textDigest ?? "empty"`. The diff matcher (`buildLineMatchDescriptor` at diff-geometry-snapshots.ts:107-125) reads from `line.textDigest` field directly (not lineId), and only appends the digest when present. Both empty-text lines collapse to the same descriptor, so this discrepancy doesn't break empty-cell matching — but it's a code-smell worth fixing later.

### Order of attack for R132+

R131 proves **placeholder synthesis is correct**, but it cannot ship until at least **Blocker B (range drift)** is fixed. Suggested order:

1. **Blocker B first** — find the leading hidden char that WPS skips. Diff OW's `text` against WPS's effective text positions for gov-004 rows 4+. Look for `\b`/vanish chpx in the OOXML importer that OW is omitting OR that WPS is stripping. Chunk pointer: WPS text stream construction is in `app-ready-common` around byte 32xxxx (need reverse).
2. **Blocker C** — row top offset 2.19 px. Reverse `Co.makeTableLine` row.rect.top init at extracted method 0001 line ~10-30 to find the row top formula (currently `t.updatingLineTop`).
3. **Blocker A** — once B+C are fixed, mark all cell lines `isTableLine = true` (the round-58 patch reduced structural from 7057 → 3721 = -3336, the only blocker was C exploding geometry).
4. **Blocker D** auto-resolves once B is fixed (placeholder positions then match WPS positions).

### Round 131 outcome

Net regression: rolled back. New facts captured:
- scanTable correctness verified (R130 diagnosis corrected)
- Real root cause: control-char skip at `table-layouter.ts:1076` + missing `isTableLine`
- 4 orthogonal blockers ranked by leverage (B → C → A → D)
- WPS lineId vs OW lineId exporter discrepancy noted

### R139 — isolated Blocker A attempt, confirming coordinate blocker

R139 tried the minimal Blocker-A-only fix: set `line.isTableLine = true`
at `table-layouter.ts:1155` (right before `cell.lines.push(line)`), plus
omit `textDigest` in `buildLineId` / `toGeometryLine` when `isTableLine`
is set (so OW's match key drops the `|digest` tail and aligns with the
7-field WPS baseline).

**Batch delta vs baseline 6433/3018/1948**:

| sample | before | after | Δ s/g/c |
|--------|--------|-------|---------|
| bid-002 | 4774/2724/1328 | 4748/2760/1336 | −26 / +36 / +8 |
| gov-001 | 325/170/423 | 299/208/436 | −26 / +38 / +13 |
| court-001 | 331/15/3 | 299/62/19 | −32 / +47 / +16 |
| edu-005 | 157/4/0 | 107/79/25 | −50 / +75 / +25 |
| gov-002 | 92/12/9 | 78/33/16 | −14 / +21 / +7 |
| edu-003 | 104/5/28 | 92/23/34 | −12 / +18 / +6 |
| gov-004 | 128/3/0 | 128/3/0 | 0 / 0 / 0 |
| **total** | 6433/3018/1948 | 6275/3250/2021 | **−158 / +232 / +73** → **+147 net** |

**Rolled back.**

Key findings:

1. **Structural gain (−158) is real**: flipping the tag matches 158 of the
   expected TableLine ids to previously-mismatched OW TextLines across
   6 samples. Gov-004 got **zero** structural improvement — confirming
   that gov-004's 75 missing + 53 extra are NOT simple tag swaps but
   reflect an actual cell emission divergence (Blocker B: OW generates
   53 cell paragraphs but WPS generates 75 — OW is fusing/dropping 22
   cell paragraphs into fewer lines).

2. **Geometry regression (+232) is pure exposure**: every newly-matched
   pair fails rect comparison. From R131's gov-004 sample:
   - OW rect: L=127.2 T=98.19 R=222.68
   - WPS rect: L=120 T=96 R=179.5 (width=59.5 vs OW 95.48)
   - deltas: Δleft = +7.2 (= `w:tblCellMar w:left="108"` = 7.2 px),
     Δtop = +2.19 (Blocker C), Δright = +43.18
   - OW's left includes the cell's left inset; WPS's `line.rect.left`
     starts at the cell's outer left (0 from cell origin, no inset).
   - OW's right extends to `cell.widthPx - rightInset`, i.e. the full
     usable line width; WPS's right stops at the actual glyph extent
     (`L120 + width 59.5 = R179.5`, where 59.5 = sum of glyph widths).

3. **charGeometry regression (+73) is also exposure**: WPS baseline
   glyphGroup[0].x starts at 0 for TableLine cells; OW emits
   `x = insets.left = 7.2`, offsetting every subsequent glyph x by +7.2
   as well.

### Revised attack order for R140+

Before re-attempting the TableLine tag, we need **ALL THREE** coordinate
conversions on cell lines when `isTableLine` is true, implemented inside
`toGeometryLine` / `buildGlyphGroups` (so it's a pure exporter rewrite,
no layout-engine changes):

- **A1 line.rect.left** → set to `cellTransform.cellX` (cell outer left,
  no inset). For non-transposed cells this equals `colX` saved at cell
  creation time.
- **A2 line.rect.right** → set to `cellTransform.cellX +
  max(glyph.x + glyph.width)`. Must compute from glyphs, not from the
  wide line.rect.right that OW uses.
- **A3 glyphGroup[*].x** → subtract `insets.left` from every glyph x
  (currently `x = originalX - line.rect.left + insets.left`; change to
  `originalX - cellTransform.cellX`).

Plus **Blocker C** (+2.19 px top offset) — still not chunk-verified.

If we implement A1-A3 as exporter-only transforms guarded on
`isTableLine`, we can enable the tag AND avoid the geometry/charGeometry
exposure. Expected net: −158 structural, 0 geometry (maybe ±2/row from
Blocker C), 0 charGeom. This is the attack for R140.

## R140 — layout-engine fix (grounded): `-108 dxa` auto-rgdxa shift

R139's diagnosis that "WPS rect.left = cellOuterLeft (no inset)" was wrong.
Chunk reverse of `makeRgdxa` / `makeTableLine` / `calcTableRowPos` (see
[`wps-table-rgdxa-minus108.md`](./wps-table-rgdxa-minus108.md)) revealed the
actual mechanism: WPS unconditionally prepends `-108` dxa to the auto-
generated column ladder, and the row gets offset by that value at position
time. The net effect is the table row origin sits at `pageContentLeft − 7.2`,
and cell[0] inner content (= row origin + leftMargin 7.2) lands at
`pageContentLeft` = 120 px — matching WPS's reported `rect.left = 120` for
gov-004 label cell.

OW was missing that -7.2 px shift. Applied in `table-layouter.ts:scanTable`:

```ts
const autoRgdxaOffsetPx = -twipsToPixels(108);
return { ..., leftOffsetPx: indentPx + autoRgdxaOffsetPx, ... };
```

**Batch outcome**: 6433/3018/1948 → 6433/3018/1948 (net zero). Gov-004 label
OW rect now `{left: 120, right: 215.48, ...}` (was `{left: 127.2, right:
222.68}`) — matching WPS L=120 exactly on the left edge; the right edge still
differs because OW still uses cell content width (95.48) while WPS uses glyph
extent (59.5). Totals don't move because the line is still tagged `TextLine`
with `c56af870` digest so the lineId never matches WPS's `TableLine:root` id.

The fix is **non-regressive and chunk-grounded**, so it stays. It unlocks
Blocker A without the A1 rect.left transform — the R140+ attack is now:

- ~~A1 rect.left~~ — **solved** by the layout-level -7.2 shift. rect.left
  already matches WPS for default-margin tables.
- **A2 rect.right** → compute from glyph extent, not cell content width.
- **A3 glyph.x** → already relative to line.rect.left (=cellInner); match
  WPS's glyph.x-from-rect.left convention by passing `xOriginLeft =
  line.rect.left` instead of `pageContentLeft`. This is a single
  buildGlyphGroups xOriginLeft swap guarded on `isTableLine`.
- **A4 tag flip** → `isTableLine = true` at `layoutCellContent`'s push site.
- **A5 drop textDigest** for TableLine in `buildLineId` (WPS baseline is
  7-field, no digest).

**R141 sequence**: apply A4 at layout (1 line), plumb `isTableLine` param,
apply A2+A3+A5 in exporter guarded on `isTableLine`. Bundle all five. Expect
Blocker C's +2.19 px row top to still cost ~50-80 geometry issues — that's
still unblocked. But the -158 structural win from R139 should re-materialize
with much less geometry exposure.
