# bid-002 empty-line gap

Round 59 fallback note. Current `src/` does **not** skip the three blank `main|root` paragraphs on page 0; it already emits them. The mismatch is that OpenWord's downstream ranges land **4 chars earlier** than WPS after the 4-row cover table, so the blank lines export as `132/133/134` instead of WPS `136/137/138`.

## Reverse grounding

- `Ne.isWeekChar()` marks paragraph breaks as weak chars, so WPS line metrics do account for para marks: `pretty.js:2054-2056`.
- `Ye.endLine()` still stamps the final line range from `update_begin .. n.pos` after line-end cleanup: `pretty.js:2842-2847`.
- `He.onLineEnd()` can roll back a hanging-punctuation break before that range reset, but it does not create a separate empty-line object: `pretty.js:1690-1698`.

## WPS evidence

From `reverse/doc_viewupdater/baselines/geometry/corpus-bid-002-tax-bureau-canteen-procurement/sample.geometry.wps.json` page 0:

- `line:0:main:11:1:TextLine:root`
- `line:0:main:136:1:TextLine:root`
- `line:0:main:137:1:TextLine:root`
- `line:0:main:138:1:TextLine:root`
- next visible line: `line:0:main:139:16:TextLine:root`

The three consecutive `136/137/138` entries are real blank paragraphs immediately after the cover table.

## OpenWord evidence

`LineBreaker.breakLine()` already emits blank paragraph lines:

- [line-breaker.ts](/Users/boomyao/minipo/openword/src/viewer/layout/line-breaker.ts:557) terminates on `\r` / `\x07` / `\f` and resolves para-mark metrics before leaving the loop.
- [line-breaker.ts](/Users/boomyao/minipo/openword/src/viewer/layout/line-breaker.ts:1321) applies the empty-line fallback when `maxAscent/maxDescent` stayed zero.
- [document-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/document-layouter.ts:2701) recognizes a blank paragraph line exactly as `glyphs.length === 0` plus `range.len === 1` and marker `\r` / `\x07`.

Current exported OW geometry for the same page already contains:

- `line:0:main:132:1:TextLine:root:empty`
- `line:0:main:133:1:TextLine:root:empty`
- `line:0:main:134:1:TextLine:root:empty`
- next visible line: `line:0:main:135:16:TextLine:root:2302ce34`

So the empty lines exist; they are not missing from layout.

## Why the ranges drift

The cover table in `bid-002` has 4 rows and 2 cells per row, with `positioning: undefined` in the imported IR. OpenWord's text stream after the table is:

- `132:<CR>`
- `133:<CR>`
- `134:<CR>`
- `135:国...`

That is already the correct blank-paragraph shape, but it starts 4 positions earlier than WPS.

The strongest upstream clue is [text-stream-assembler.ts](/Users/boomyao/minipo/openword/src/ooxml/wps/text-stream-assembler.ts:1816), which only appends hidden trailing `\b` slots for `tblProps.positioning` tables at [text-stream-assembler.ts](/Users/boomyao/minipo/openword/src/ooxml/wps/text-stream-assembler.ts:1959). A 4-row table plus a 4-char downstream drift is too aligned to ignore.

## Conclusion

Do **not** patch `line-breaker.ts` for this round. That would duplicate already-emitted blank lines and likely regress other main-flow samples.

The actual gap to investigate next is:

1. Why WPS advances post-table text positions by 4 slots for this non-`tblpPr` cover table.
2. Whether `bid-002` needs the same kind of hidden row separators/trailing slots that OpenWord currently reserves only for the `bid-001` inline form-table signature or `positioning` tables.

## Round 60 guard result

Reverse grounding still says the row/cell ranges are the only place this drift can originate:

- `Co.makeLine()` pulls the current row from `Object(An.b)(...)`: `pretty.js:12963-12966`.
- `Co.makeTableLine()` stamps the host range directly from `rowData.begin/end`: `pretty.js:13146-13176`.
- `calcBodyRange()` hands `outerRowData.cellDatas[*].begin/end` straight to the cell pack updater: `pretty.js:12756-12765`.
- `DOCHostAgent.onEnterPack()` seeds `bodyRange` from `calcBodyRange(...)` and advances `settledPos` from the previous pack's `packRange.end` / `settledPos(...)`: `pretty.js:3923-3940`.

That makes the row-slot hypothesis directionally plausible, and a narrow `src/` experiment confirmed the text-stream effect on the real sample:

- with one hidden `\b` reserved after each row of the 4x2 bid-002 cover table, OpenWord's page-0 stream moved to `134:<CR> 135:<BS> 136:<CR> 137:<CR> 138:<CR> 139:国...`
- this matches WPS's downstream blank-paragraph positions (`136/137/138`) instead of OpenWord's old `132/133/134`

But the guard still rejected the patch:

- broad inline-table row slots: `6576 structural / 3544 geometry`
- narrowed bid-002 signature only: `7043 structural / 2961 geometry`
- baseline is `7057 structural / 2946 geometry`

So the row-slot patch converts part of the bid-002 drift from **structural** into **geometry** without lowering total guard cost. The remaining error is visible on the now-aligned blank paragraphs: their ids line up, but their vertical geometry is still off (for example page-0 `line|136:1|TextLine|main|root` still lands about `10px` short on `rect.bottom`).

## Next candidate

Treat the missing row slot as **incomplete, not disproved**. The next candidate is the **post-table blank-line geometry path**, not the stream position alone:

1. empty-line metrics after a table tail (`Ne.calcHeight()` / `Ne.calcBaseLinePos()` / `Ne.isWeekChar()`)
2. table-bottom / paragraph handoff after the last row band (`Jn.calcTableLineHeight()` / `Jn.adjustTableLineHeight()`)
3. paragraph-before/after spacing conversion right after the table host (`_initParaSpacing()`)

## Round 61 ruled out: empty-line metrics alone

- Guard check before any experiment matched the required baseline: `7057 structural / 2946 geometry`.
- On page 0, WPS already shows the first post-table blank line starting at roughly the same top as OW, but with a taller box:
  `747.28 -> 788.88` in WPS versus `747.68 -> 778.88` in OW.
- The paragraph itself is `lineSpacing auto 360` in a `gridHeightTw=312`, `gridSnapMode=2` section. That makes `Ne.calcHeight()` / `Re.a.adjust(...)` the right place to inspect for the `+10px` gap (`pretty.js:1964-1971`).
- Reverse follow-up also found that normal page flow keeps `lineSpacingScale=1`; the runtime status only overrides it in mobile reading mode (`pretty.js:3570`, `16338`).
- A source-guided `src/` experiment that widened blank auto lines toward the WPS `41.6px` box did improve the first blank line’s height, but it also shifted upstream page-0 geometry and later line tops in the wrong direction. It was not guard-safe and was reverted.

Conclusion:

- Candidate 1 is **not sufficient as a standalone patch**. The empty-line line box is part of the story, but the bad geometry is coupled to how the table tail hands vertical state to the following paragraph.

Next candidate:

- Reinspect candidate 2 at the table/paragraph boundary: `Jn.calcTableLineHeight()` / `Jn.adjustTableLineHeight()` and the last committed TableLine bottom need to be compared against OW’s table exit path before touching line metrics again.

## Round 62: table tail handoff, no isolated offset bug

- Guard rechecked at the required baseline before analysis: `7057 structural / 2946 geometry`.
- Reverse grounding says WPS splits text-progress state from vertical state at pack entry:
  - `DOCHostAgent.onEnterPack()` seeds `settledPos` from `prev.packRange.end` or `packUpdater.settledPos(...)`: `pretty.js:3923-3937`.
  - `PackUpdater.enterPack()` seeds the next pack's Y from the committed last line only: `lastLine.rect.bottom + border.after_width + after_space`: `pretty.js:5261-5263`.
  - `DOCHostUpdater.cachePackInfo()` confirms `packRange` caches text-stream begin/end, not geometry: `pretty.js:6745-6749`.
- Table finalization keeps that same split:
  - `Jn.leaveHost()` finishes the row host, then `Object(En.c)(e)` / `pendingToUpper(...)` hands the finalized TableLine upward: `pretty.js:7293-7313`.
  - `Jn.adjustTableLineHeight()` extends the final row host's `rect.bottom` when `isTableLast`; only non-final rows explicitly zero `after_space`: `pretty.js:7590-7598`.

- OpenWord's counterpart has no separate post-table spacing channel:
  - table flow advances only by rendered row height via `currentY += row.heightPx`: [document-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/document-layouter.ts:699) and [document-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/document-layouter.ts:778)
  - after the table, the layouter resets paragraph-spacing state instead of carrying a synthetic table tail: [document-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/document-layouter.ts:783)
  - row height itself is currently just `applyRowHeightRule(...)` plus cell spacing: [table-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/table-layouter.ts:1205) and [table-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/table-layouter.ts:1278)

- Sample evidence rules out a standalone "missing after-table offset" fix for `bid-002` page 0:
  - WPS last cover-table row ends at `747.28`, and the first blank paragraph starts at `747.28`.
  - OW last cover-table row ends at `747.68`, and the first blank paragraph starts at `747.68`.
  - So both engines anchor the post-table paragraph at the table bottom; the visible drift is the blank line box height, not an extra table-to-paragraph gap.

Conclusion:

- No `src/` patch this round. A grounded table-tail offset mismatch was not found.
- The next concrete candidate is narrower: compare WPS row-band bottom accumulation in `Jn.calcTableLineHeight()` (`maxBottomMargin + Object(En.f)(e)`) and `Jn.adjustTableLineHeight()` (`Object(En.e)(e)` on the last row) against OW's simplified `rowBottomInset + cellSpacingPx * 2` path in `layoutTableRow()`. That keeps the search on the table bottom band without retrying the ruled-out blank-line metric widening.

## Round 63: row-height drill, no bottom-only patch

- Guard rechecked first and still matched the required baseline: `7057 structural / 2946 geometry`.
- Reverse grounding sharpened where WPS gets the row-band terms:
  - `Co.makeTableLine()` builds `maxBottomMargin` directly from the largest cell bottom inner margin, then converts it to px: `pretty.js:13177-13182`.
  - The same constructor seeds each child `cell_page.rect.top` from `maxTopMargin`, top borders, and for non-first rows the previous row's `maxBottomBorder`; only after that does it add `En.b.getTableTopSpacing(r)`: `pretty.js:13214-13215`.
  - `Jn.calcTableLineHeight()` takes the tallest child pack as `cell_page.rect.height + cell_page.rect.top`, then adds `maxBottomMargin + Object(En.f)(e)`, with one more separated-border add only on the last row: `pretty.js:7402-7421`.
  - `Jn.adjustTableLineHeight()` adds `Object(En.e)(e)` only when `isTableLast`, and `Jn.updateTransposeAndDiagonals()` subtracts the same helper back out of transposed cell heights, so `En.e` is a last-row trailer outside the core cell-page band: `pretty.js:7548-7556`, `7591-7595`.
- OpenWord comparison:
  - `getCellContentInsets()` already folds cell padding plus resolved top/bottom border widths into `top`/`bottom` insets, including separated-borders behavior: [table-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/table-layouter.ts:812).
  - `layoutCellContent()` returns `topInset + content + bottomInset`, so the per-cell contribution already includes both vertical insets before row aggregation: [table-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/table-layouter.ts:986), [table-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/table-layouter.ts:1122).
  - `layoutTableRow()` then uses `cellTop = currentY + cellSpacingPx + rowTopInset` and stores `row.heightPx = rowHeight + cellSpacingPx * 2`: [table-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/table-layouter.ts:1173), [table-layouter.ts](/Users/boomyao/minipo/openword/src/viewer/layout/table-layouter.ts:1278).

Conclusion:

- A narrow "missing bottom term" patch is not grounded yet. OpenWord already includes bottom padding/border in the returned cell height, while WPS splits row-top and row-bottom bands across `cell_page.rect.top`, `maxBottomMargin`, `Object(En.f)(e)`, and a last-row-only `Object(En.e)(e)`.
- The 4-row `bid-002` drift therefore does **not** currently justify adding another bottom-only spacer in `layoutTableRow()`.
- Next candidate: compare WPS's inter-row top-band handoff (`s.maxBottomBorder` feeding the next row's `maxTopGap`) against OW's flattened `cellTop = currentY + cellSpacingPx + rowTopInset` path. That is the remaining grounded place where a per-row subpixel drift can accumulate without another last-row-only heuristic.
