---
title: WPS row-end paragraph model (R132)
purpose: Explain Blocker B — the +1 per row monotonic drift between OW and WPS table text positions — and document the WPS native row emission model reverse-engineered from wpsio/kso.
---

# R132 — WPS `GenerateRowEndParagraph` and the +1 per-row drift (Blocker B)

## Symptom

gov-004 (edu-005 pattern). OW table cell ranges drift +1 per row vs WPS:

```
digest    WPS range   OW range   drift
dcbf747f  12:20       11:20      +1    (row 1 continuation)
9a594f1a  33:7        31:7       +2    (row 2)
2fd3ed1d  63:7        60:7       +3    (row 3)
76023177  71:7        68:7       +3
fc3aed65  79:3        76:3       +3
50e106a8  84:5        80:5       +4    (row 4)
ff7b4431  90:5        86:5       +4
9b5e7475  97:5        92:5       +5
804f3c31  102:32      97:32      +5
916bf6a8  147:2       141:2      +6
...
```

Drift is monotonically increasing. gov-004 has 27 rows × ~1 extra char = ~19 extra
chars (WPS text length 730 vs OW 711). The +1 per row is the signature.

## Ground truth: OW gov-004 text stream around row 1

From a scratch dump of `wpsOutput.textContent.text`:

```
  0 0x9644 "附"
  1 0x4ef6 "件"
  2 0x0031 "1"
  3 0xff1a "："
  4 0x0007 BEL   ← cell 0 end
  5 0x0007 BEL   ← cell 1 end
  6 0x0007 BEL   ← cell 2 end
  7 0x0007 BEL   ← cell 3 end
  8 0x0007 BEL   ← cell 4 end
  9 0x0007 BEL   ← cell 5 end
 10 0x000d CR    ← cell 6 end (doubles as row-end)
 11 0x6b66 "武"  ← row 2 cell 0 content starts
...
```

OW row 1 = 11 positions (0..10). Last cell uses `\r` which doubles as row-end.

## WPS row 1 line list (same row, same table)

```json
{"range":{"pos":0,"len":5}, "rectL":120    }  // cell 0, "附件1：" + BEL
{"range":{"pos":5,"len":1}, "rectL":232.73 }  // cell 1, BEL
{"range":{"pos":6,"len":1}, "rectL":334.73 }  // cell 2, BEL
{"range":{"pos":7,"len":1}, "rectL":416.07 }  // cell 3, BEL
{"range":{"pos":8,"len":1}, "rectL":469.4  }  // cell 4, BEL
{"range":{"pos":9,"len":1}, "rectL":530.07 }  // cell 5, BEL
{"range":{"pos":10,"len":1},"rectL":672.13 }  // cell 6, BEL
// pos 11 NOT emitted as any line
{"range":{"pos":12,"len":20},"rectL":168.64}  // row 2 content starts at 12, not 11
```

WPS row 1 consumes 12 positions (0..11). All 7 cells end in `\x07`; position 11 is
invisible — a separate row-end paragraph with `\r` that is never line-emitted.

## Why: `GenerateRowEndParagraph` (kso/wpsio native)

Source: `wps_native_parser/analysis/native-table-vertical-slice.md:212-251` (ProcessRow Phase 5),
and `:679-685` (table import flow step 7):

```
5. [wpsio] For each row:
   ... process cells ...
6. [wpsio] For each cell in row:
   - EnterCell(cellPropBag) (0x2626b8)
   - For each content item: ImportParagraph / ImportTable
   - LeaveCell() (0x262704)
7. [wpsio] End of row:
   a. Generate row-end paragraph (0x17a7dc)     ← KEY
   b. LeaveRow(endPara) (0x26266c)
```

And from `:222-236`:

```c
// Phase 5: Handle end-of-row paragraph
// (row termination paragraph generation)
UpdateCellContext(&localCtx, cellCount);            // 0x17b130
KTxParagraph* endPara = GenerateRowEndParagraph(row);  // 0x17a7dc

// Check if paragraph has sub-elements
void* elemBegin = *(void**)(endPara + 0x18);
void* elemEnd = *(void**)(endPara + 0x20);
if (elemBegin == elemEnd) {
    // Empty paragraph: vtable dispatch to add content
    void* vtbl = *(void**)endPara;
    vtbl[0x18](endPara);                           // virtual call
    KTxRun::AddParagraphEnd();                     // 0x28ed7c
}

// Phase 6: Leave row
docImp->LeaveRow(endPara);                         // 0x26266c
```

→ WPS emits an **extra paragraph** after every row's cells. If empty, it calls
`KTxRun::AddParagraphEnd()` (0x28ed7c), which appends a `\r` paragraph-end mark.

WPS row model:
```
<cell 0 content>\x07 <cell 1 content>\x07 ... <cell N-1 content>\x07 \r
                                                                      ^
                                                                  row-end para
```

Total length per row = sum(cell content) + N (one `\x07` per cell) + 1 (row-end `\r`).

OW row model (currently):
```
<cell 0 content>\x07 <cell 1 content>\x07 ... <cell N-1 content>\r
                                                                 ^
                                                       last cell's `\r`
                                                       doubles as row-end
```

Total length per row = sum(cell content) + (N-1) + 1 = sum + N. Off by **1 char
per row** — exactly Blocker B.

Relevant OW code:

- `src/ooxml/wps/text-stream-assembler.ts:1944-1948`:
  ```ts
  // Non-last cells in a row: replace final \r with \x07 (cell-end mark)
  // Last cell in the row keeps \r (row-end mark)
  if (ci < lastCellIndex) {
    ctx.builder.replacePreviousParaMarkWithCellMark();
  }
  ```
- `src/viewer/layout/table-layouter.ts:513-543` scanTable, recognizes last cell by
  `\r` with `tableRow.isCellEnd=true`.

## Fix plan (next round)

1. **text-stream-assembler.ts:1944-1948** — drop the `if (ci < lastCellIndex)` gate
   so *all* cells get `\x07`. Every cell's papx uses the same `tableRow` metadata.
2. After the cell loop (before `emitInlineRowSeparators` / positioned-table hidden
   markers at `text-stream-assembler.ts:1951-1966`), emit a **row-end paragraph**:
   - Push a new papx run spanning 1 char, `\r` in text, with `tableRow` marked as
     `{ ...tableRowData, isRowEnd: true }` (new flag, distinct from `isCellEnd`).
   - Needs a new builder primitive like `appendRowEndParagraph(papx)` OR just a
     direct `append("\r")` plus a new papx run with row-end metadata.
3. **table-layouter.ts scanTable:513-545** — recognize `\r` with `isRowEnd=true`:
   - Push the preceding cell range (the row's last `\x07` already did this — nothing
     extra to push).
   - Advance `cellStart = pos + 1`, stop the current row.
   - Do NOT add the `\r` as a cell entry.
4. **Keep isCellEnd logic** — still mark the last papx per cell as `isCellEnd` so
   `getTableRowAt(cellStart)` after the `\r` sees no table and terminates scanTable
   correctly when the table ends.

## Blast radius / risk

- Changing text stream length shifts *every* downstream position by `+1 per row in
  every table`. That means:
  - Bookmarks, fields, revisions, comments — whatever uses absolute positions must
    be assigned *after* text-stream-assembler finishes. Verify by running diff and
    inspecting `bookmarks[]` / `fields[]` range anchors in non-table samples.
  - `concernRanges` are computed at end of assembler — should auto-adjust.
  - `subdoc` ranges (headers/footers/textboxes/notes) — all are linear appends after
    the body, so a body length increase should NOT affect their internal positions.
- Bid-002 has lots of tables (5140 structural) — biggest leverage but also biggest
  risk vector. Run batch and watch bid-002, edu-005, gov-004, court-001.

## What Blocker B fix alone does NOT solve

- **Blocker A** — content cells still emit TextLine (not TableLine) because they use
  `textLine` path in line-breaker, independent of text format. Still need to flag
  those lines via the layoutCellContent path to set `isTableLine=true`.
- **Blocker C** — row top off by +2.19 px; geometry/metrics issue, unrelated to text.
- **Blocker D** — placeholder pos drift is caused by Blocker B; fixing B removes D.
  After B, R131-style placeholder synthesis for empty cells should land cleanly at
  WPS's cell-end positions.

## Chunk pointer summary (add to REVERSE_INDEX.md)

| Pointer                         | File / address                                       | Purpose                                             |
|---------------------------------|------------------------------------------------------|-----------------------------------------------------|
| `GenerateRowEndParagraph`       | wpsio native `0x0017a7dc`                            | Allocates a 0x38-byte row-end paragraph per row     |
| `ProcessRow` Phase 5            | wps native `:212-251`                                | Inserts row-end paragraph after all cells           |
| `KTxRun::AddParagraphEnd`       | wpsio native `0x0028ed7c`                            | Appends `\r` paragraph-end mark                     |
| Table import flow step 7        | native-table-vertical-slice.md `:679-685`            | Human-readable order: cells → row-end para → LeaveRow |
| `LeaveRow(endPara)`             | wpsio native `0x0026266c`                            | Consumes the row-end paragraph                      |
| `UpdateCellContext(cellCount)`  | wpsio native `0x0017b130`                            | Called before GenerateRowEndParagraph with index N  |

## Outcome (R132)

No code change this round. The fix is a 3-touch change (assembler, scanTable, types)
but has wide blast radius — needs a full 5-minute window dedicated to it, plus a
`replacePreviousParaMarkWithCellMark`-style builder primitive for the row-end para.

Next round target: implement steps 1-4 above, run `bun tools/geometry/batch-geometry-diff.ts`
and watch gov-004, edu-005, bid-002, court-001 deltas. If net positive, also attempt
R131 placeholder synthesis on top (Blocker D auto-resolved by B).

## R133 — Implemented, kept. Net −29 but geometry regressed +465.

### Chunk corroboration (web, in addition to native)

- `doc_viewupdater.3441a37e.chunk.en-US.js` byte ~334000 — `makeTableLine(e,t,n,a)`
  reads `n.prop.table_row.rgdxa`, `n.begin`, `n.end`, `n.cells`. Builds TableLine
  with `r.range = new M.a(n.begin, n.end, r)` and `r.tablecells`.
- `app-ready-common.5fec8cd2.chunk.en-US.js` byte ~232300 — `specTable.collectTapxs(t, n-t, u)`
  returns row tapxs.
- **`doc_application_pc.dc05fd15.chunk.en-US.js` byte ~72137** — `cellDatas` getter
  with explicit split logic that separates the row-end papx from the last cell's
  cellData entry:
  ```js
  cellDatas: function() {
    var e = this.cells;
    var t = this.cellList.mapInRange(this.pos, this.pos + this.len, ...);
    if (t.length && t.length < e.length) {
      var n = t[t.length - 1];
      var i = this.doc.getDataLogic("final").collectPapxs(n.begin, n.end - n.begin);
      if (i && i.length > 0) {
        var a = i[i.length - 1];
        t[t.length - 1].end = a.pos;
        t.push({ begin: a.pos, end: a.pos + a.len });
      }
    }
    return t;
  }
  ```
  Direct web-side evidence that the row-end papx is a separate entry, not folded
  into the last cell.

### Code changes landed

1. **`src/ooxml/wps/text-stream-assembler.ts`** (1934-1971, approx):
   - Removed `if (ci < lastCellIndex)` gate. Every cell unconditionally calls
     `replacePreviousParaMarkWithCellMark()` so every cell ends in `\x07`.
   - Removed now-dead `lastCellIndex` local.
   - After the cell loop, emits a row-end paragraph via
     `ctx.builder.appendParaMark(undefined, { tableRow: { tblPr, trPr, tcPr:{}, isRowEnd: true } })`.
2. **`src/viewer/layout/table-layouter.ts`** `scanTable` (471-600, approx):
   - Added `endsRow: boolean` to the cell record.
   - On `\r` with `tableRow.isRowEnd`: mark previous cell `endsRow=true`, skip the
     `\r` + hidden trailing markers without pushing a cell, check next papx for
     table continuation.
   - Kept legacy `\r` with `isCellEnd` fallback (marks cell as endsRow AND pushes
     it) for any residual code paths; current assembler output uses `isRowEnd`.
   - Grouping loop now splits rows on `cell.endsRow` instead of `endChar === "\r"`.
   - `tableEndConsumed` tracks the scanner's furthest position; `tableEndPos` uses
     `max(tableEndConsumed, lastCell.end)` so the row-end `\r` is consumed by the
     table range.
3. **`src/viewer/layout/table-layouter.ts`** `splitCellSegments` (336-362, approx):
   - Now accepts `tr.isCellEnd || tr.isRowEnd` as nested-table boundary markers.

### Batch deltas (correct baseline confirmed by git stash + re-run in R134)

**R133 summary-round reported stale 6919/2553/1956 baseline. The actual pre-R133
baseline is 6703/2866/2521.** R134 confirmed via `git stash && bun tools/geometry/batch-geometry-diff.ts`:

```
                 pre-R133   post-R133   delta
structural:      6703       6433        −270
geometry:        2866       3018        +152
charGeometry:    2521       1948        −573
total:          12090      11399        −691    <-- big win
```

Per-sample bid-002 (confirmed via stash/pop):
```
                 pre-R133       post-R133       delta
structural:      4981           4774            −207
geometry:        2599           2724            +125
charGeometry:    1570           1328            −242
weak:             999            346            −653
bid-002 total:  10149           9172            −977    <-- strong win
```

### R134 — Geometry regression investigation (+152 batch, +125 bid-002)

Dumped first 5 pages of bid-002 pre vs post R133 (via stash/pop + sample run).
Key findings:

**Page 0 vertical shift pattern** (pre→post):
```
line 0:1    top 96.00   → 96.00    (no change)
line 1:8    top 137.19  → 138.70   (+1.51)
line 9:1    top 213.91  → 215.43   (+1.52)
line 10:2   top 244.97  → 246.49   (+1.52)
line 12:1   top 453.74  → 455.26   (+1.52)
line 19:15  top 500.20  → 501.72   (+1.52)
line 13:6   top 512.30  → 513.82   (+1.52)
line 34:19  top 524.41  → 525.93   (+1.52)
line 53:6   top 581.67  → 54:6 top 583.19   (+1.52, +1 pos)
line 59:22  top 581.67  → 60:22 top 583.19  (+1.52, +1 pos)
```

**Interpretation**:
- Line 0:1 (top 96) is unchanged → first line lands identically.
- Line 1:8 onwards gets +1.52 px vertical offset → something inserted 1.52 px
  of height between line 0:1 (bottom 137.6) and line 1:8.
- Text position shifts (53→54, 59→60) appear LATER in the page when row-end
  `\r` per-row insertions accumulate. Early lines kept identical positions.
- Cumulative offset does NOT grow beyond 1.52 on page 0 — only ONE row got
  1.52 px taller. Every subsequent line just inherits it.

**1.52 px is suspicious**. Candidates:
- half of 3.04 px (no obvious meaning)
- 1.14 pt @ 96/72 DPI (also odd)
- Roughly a single-leading delta — maybe a `\x07` terminal empty-line metric vs
  `\r` terminal empty-line metric returning different values via
  `resolveEmptyLineMetrics(pos)` at `line-breaker.ts:592,597`.

**Read-trace to confirm**: `layoutCellContent` at `table-layouter.ts:1122-1124`:
```ts
while (segPos < seg.endPos) {
  const ch = doc.text[segPos];
  if (ch === "\x07" || ch === "\x0C" || ch === "\b") { segPos++; continue; }
```
→ **`\x07` is skipped by the outer loop**. For an empty cell whose sole char is
`\x07`, `breakLine` is NEVER called → **ZERO lines emitted**.

Compare pre-R133: empty LAST cell had `["\r"]`. `\r` is NOT in the skip list →
`breakLine` is called once → empty line emitted via `resolveEmptyLineMetrics`.

**So empty last cells in a row**:
- Pre-R133: emitted 1 empty line → contributed metric-height to row.
- Post-R133: emit 0 lines → row height driven by other non-empty cells only.

This is the OPPOSITE direction of the +1.52 px we observe, so it cannot be the
cause of *this* regression. But it IS a latent correctness bug — empty last
cells should still produce a placeholder line.

`breakLine` at `line-breaker.ts:587` DOES accept `\x07` as a paragraph terminator
when encountered during line breaking:
```ts
if (char === PARA_MARK || char === "\x07" || char === SECTION_BREAK_CHAR) {
```
But the outer `layoutCellContent` loop skips the char *before* calling
`breakLine`. So when the cell starts with `\x07` (empty cell), the outer loop
bypasses the breakLine call entirely.

### Quick-fix candidate for R135 (proposed, NOT implemented)

**Fix**: remove `\x07` from the `if (ch === "\x07" || ...)` skip list in
`layoutCellContent:1124`. The reason `\x07` was skipped was to avoid re-entering
breakLine on a stray cell mark between segments. But since breakLine *does*
terminate on `\x07` correctly, skipping it at the outer level drops empty cells
instead.

**Risk**: unknown; bid-002 has many empty cells. Effect could go either way.
Also may need a symmetric fix for `\x0C` / `\b` (section break / hidden marker)
to ensure they don't erroneously emit lines.

### Other R133 regression candidates (queued)

1. **`resolveEmptyLineMetrics(pos)`** — verify it returns identical values for
   `\r` at pos X vs `\x07` at pos X (same chpx run). Grep usage.
2. **gov-005 structural +21** (347 vs 326 stale-quoted) — different pattern,
   possibly multi-paragraph cell or empty-last-cell related.
3. **Row-end papx has no chpx** — `appendParaMark(undefined, papx)` gets
   `markChpx = { special: true }` with no font. If anything reads this position's
   chpx it'll default. Not currently observed to cause harm.

### R135 — FALSIFIED (rolled back)

Tried the gated `\x07` emit at `table-layouter.ts:1122-1124`:
```ts
if (ch === "\x0C" || ch === "\b") { segPos++; continue; }
if (ch === "\x07" && (cellY > 0 || cell.lines.length > 0)) {
  segPos++;
  continue;
}
// fall through to breakLine when cell is still empty
```

Result: 6433/3018/1948 → **6859/3024/1948** = structural **+426**, geometry **+6**,
charGeometry **0** (net **+432**). bid-002 went 4774→5119 structural,
gov-005 347→354, gov-004 128→152, court-001 331→335, edu-005 157→167.
**Rolled back immediately.**

**Lesson**: WPS does NOT emit a TextLine for a truly empty cell whose only char
is `\x07`. The native model's row height comes from the row-end `\r` paragraph
(which lives OUTSIDE the cell, consumed by scanTable) and/or from trPr height
rules — not from per-cell empty-line emission. The pre-R133 behavior of emitting
a placeholder line from the last cell's `\r` was itself a bug that happened to
compensate.

So the +152 geometry regression from R133 is NOT the empty-cell skip. Something
else is producing the +1.52 px on page 0 and similar shifts across bid-002 —
candidates (re-ordered):

1. **Row-end `\r` paragraph contributes to row height.** WPS may advance the
   row's `currentY` by the row-end paragraph's line height. OW currently discards
   the row-end `\r` entirely in scanTable (`continue; // skip row-end`), so that
   height is lost. Need to check if WPS layouter lays out the row-end paragraph
   as an extra line after all cells.
2. **`applyRowHeightRule` (table-layouter.ts:183-203)** — if trPr.height is
   `atLeast`, the row grows to the max of content vs spec. Under R133, empty
   cells' content is smaller, so if the row was previously driven by the last
   cell's 1-line metric, the row may now shrink… but we see it GROWING. Wrong
   direction again.
3. **`resolveEmptyLineMetrics` at `line-breaker.ts:592,597`** — reads chpx at the
   mark pos. Different chpx runs on `\r` vs `\x07` → different font metrics →
   different line height. But empty cells don't emit lines at all (from R135
   falsification), so this path isn't reached for them. Still worth checking for
   row-end `\r` emission.
4. **Cell content lines inherit `topPx` from row, row derives from prev row's
   bottom.** If prior row grew by +1.52, every subsequent line inherits the
   offset. First row of page 0 is unchanged → the growth happens at a specific
   row boundary, not accumulated across rows.

### R136 — FALSIFIED (no code change)

**Hypothesis**: WPS lays out the row-end `\r` paragraph as a visible line
contributing to row height; OW is missing this.

**Evidence gathered**:

1. **Module `86ca` — `Te` enum** at `app-ready-common.5fec8cd2.chunk` byte
   1185400:
   ```js
   "86ca":function(e,t,n){ "use strict";
     n.d(t,"a",() => i); n.d(t,"b",() => r); n.d(t,"d",() => o);
     n.d(t,"e",() => a); n.d(t,"c",() => s);
     var i=0, r=1, o=2, a=3, s=4
   }
   ```
   → `Te.a = 0` (regular), `Te.b = 1` (table/cell), `Te.d = 2` (row-end),
   `Te.e = 3`, `Te.c = 4`. **`para_type === 2` identifies row-end paragraphs.**

2. **`isInRow`** at `doc_application_pc.dc05fd15.chunk` byte 580638:
   ```js
   isInRow: function(e) { return e.para_type === z.d && e.nest_level >= 1 }
   ```
   Confirms row-end paragraphs have `para_type === Te.d (2)` and `nest_level >= 1`.

3. **Row-excluding paragraph filter** at `doc_application_pc` byte 73647:
   ```js
   return a=e.prop.getPropVal("nest_level"),
          o=e.prop.getPropVal("para_type"),
          !(a<r || e.pos+e.len<=l.pos) && (a!==r || o!==Te.d)
   ```
   Finding paragraphs WITHIN a row at nest_level=r EXCLUDES row-end
   paragraphs (`para_type !== Te.d`). Row-end is structurally separate.

4. **`cellDatas` getter** at `doc_application_pc` byte 72087:
   ```js
   cellDatas: get() {
     var e = this.cells;
     var t = this.cellList.mapInRange(this.pos, this.pos+this.len,
                                      v.b.mapToRange, v.b.strictIntersectTest);
     if (t.length && t.length < e.length) {
       var n = t[t.length - 1];
       var i = this.doc.getDataLogic("final").collectPapxs(n.begin, n.end-n.begin);
       if (i && i.length > 0) {
         var a = i[i.length - 1];
         t[t.length - 1].end = a.pos;      // trim last cellData
         t.push({ begin: a.pos, end: a.pos + a.len });  // push new entry
       }
     }
     return t;
   }
   ```
   When cellData count < cells count, split the LAST cellData's last papx into
   its own entry. This is the "row-end as phantom last cellData" split — but
   `cellDatas` is parallel to `tablecells` (1:1) — confirmed by viewupdater
   byte 193089 `l.range.end !== n[i].end` comparing cellDatas[i] to tablecells[i].

5. **`calcTableLineHeight`** at `doc_viewupdater.3441a37e.chunk` byte 195959:
   ```js
   calcTableLineHeight: function(e, t={}) {
     var n = e.view.data.doc.getDataLogic("final");
     var a = Object(Nn.b)(n.getChpx(e.range.end - 1).prop);  // vanish test
     if (!a) {
       var o = n.collectChpxs(e.range.begin, e.range.len-1)
                .some(e => !Object(Nn.b)(e.prop));
       a = !o;
     }
     var i = 0;
     if (!a) {
       e.tablecells.forEach(t => {
         var n = t.cell_page, a = 0;
         if (n && n.range) { a = n.rect.height; ... }
         else { ... }
         i = Math.max(i, a + n.rect.top);
       });
       if (e.rowHeight) { /* apply trPr.height atLeast/exactly */ }
       i += e.maxBottomMargin;
       i += Object(En.f)(e);
       // bottom border for last row
     }
     e.tablecells.forEach(e => { e.rect.bottom = e.rect.top + i });
     e.rect.bottom = e.rect.top + i;
   }
   ```

   **Row height formula**:
   - `i = MAX(cell.cell_page.rect.height + cell.cell_page.rect.top)` over all cells
   - `i` clamped by `e.rowHeight` (trPr.height spec)
   - `i += e.maxBottomMargin`
   - `i += En.f(e)` (some function)
   - Row-end paragraph's `chpx(range.end - 1)` is read **only** for the vanish
     test `Nn.b`. Its content height is **NOT** added.

**Conclusion**: WPS does **NOT** lay out the row-end `\r` as a visible content
line. OW's current behavior (scanTable consumes row-end `\r` without emitting
a line) is correct. R136's leading hypothesis is **falsified by code reading**
(no batch run needed).

### Where is the R133 +152 geometry coming from then?

Updated candidate list:

1. **PAPX at `\x07` vs `\r` position**. In R133 the last char of a cell moved
   from `\r` to `\x07`. If `resolvePapx(segPos)` returns a papx whose spec
   differs at the `\x07` vs what was there at the `\r` pre-R133 (e.g., different
   line spacing, different font size), empty-cell and content-last-line metrics
   diverge. Likely suspect: the chpx run that patches the `\r` papx with
   `tableRow.isCellEnd` may also affect line height via `resolveEmptyLineMetrics`.
2. **`resolveEmptyLineMetrics(pos)` at `line-breaker.ts:592,597`** reads
   `doc.getChpxAt(pos)` — at a `\x07` position, is the chpx the paragraph's
   trailing chpx run or a special empty run?
3. **`maxBottomMargin` / `getTableTopSpacing`** come from where? Rigorous
   review of how OW's `applyRowHeightRule` maps to WPS's formula above.

### Next round target (R137)

- **Primary**: per-row instrumentation on bid-002 page 0. Dump
  `(row, cell, line.top, line.height, line.ascent, line.descent, papx_ref,
  chpx_ref)` for every line. Diff against a stashed pre-R133 version.
  Find the FIRST row whose height differs and isolate which cell's last
  line's ascent+descent changed.
- Only touch code after the diff shows a reproducible 1.52 px discrepancy
  tied to a specific cell/chpx. Then reverse-engineer that specific cell's
  papx/chpx resolution and match the WPS side via `collectChpxs` / `getChpx`
  semantics (both in `doc_viewupdater` bytes 323786, 424779, 348467 where
  `rowData.cellDatas[i]` is indexed).
