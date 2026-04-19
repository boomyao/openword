---
R170 reverse note — edu-005 table-cell vertical alignment runtime model
---

# Why the old standard was wrong

For `corpus-edu-005-internship-application-form.docx`, the previous
table-cell visual check relied on `contentRect.top`, which was derived from:

- `line.baseline - line.ascent`
- flattened `cell_page.lines[*].rect`

That misses one critical WPS runtime term:

- `cell.cell2page_offset`

As a result, the captured `contentRect.top` tracked the glyph ink top inside
the unshifted `cell_page`, not the final rendered line-box position inside the
table cell. On short CJK label cells this makes WPS look artificially
"top-aligned", even though the visual result is centered.

# Reverse path

## 1. Runtime enum

`decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js:13492-13501`

```js
{
  TOP: 0,
  Center: 2,
  Bottom: 3
}
```

## 2. Row host / cell-page construction

`decompiled/beautified/doc_viewupdater.3441a37e.chunk.en-US.js:14331-14455`

Key points from `makeTableLine(...)`:

- `p.align_type = e.vertAlign || We.a.TOP`
- `1 === p.align_type && (p.align_type = We.a.TOP)`
- `I.rect.top = m`
- `m += En.b.getTableTopSpacing(r)`

This confirms:

- runtime layout uses `0 / 2 / 3` for top / center / bottom
- imported `1` is normalized to top before cell-page layout
- the cell-page itself is only the pre-offset container

## 3. Actual vertical alignment offset

`decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js:16423-16452`

`calcOffset(...)` is the decisive step:

```js
if (t.align_type === s.a.TOP || r > 0) {
  t.cell2page_offset.y = 0;
} else {
  g = e - this.btmSpacingExtend - this.maxBottomMargin - n.rect.top;
  c = lastLine.rect.bottom + lastLine.after_space;
  t.cell2page_offset.y = t.align_type === s.a.Center ? (g - c) / 2 : (g - c);
}
```

For horizontal LTR cells, the final visual top gap is therefore driven by:

`cell_page.rect.top + cell2page_offset.y + firstLine.rect.top`

not by:

`baseline - ascent`

## 4. Post-row update path

`decompiled/beautified/doc_viewupdater.3441a37e.chunk.en-US.js:7886-7902`

After `calcTableLineHeight()` / `adjustTableLineHeight()`, WPS calls
`new En.a(e).calcOffset(e.rect.height, o)` for eligible cells. That means the
alignment offset is a late row-band adjustment, not just a property of the
inner line geometry.

# Live edu-005 evidence

From live WPS page 0, first visible form row (`19:9`):

- label cells (`姓名`, `学号`, `专业`) have `align_type = 2`
- the blank value cell has `align_type = 0`
- label cells have:
  - `cell_page.rect.top = 0.67`
  - `cell2page_offset.y = 6.6`
  - `first line.rect.top = 0`

So the rendered line-box top gap is:

- `0.67 + 6.6 + 0 = 7.27 px`

That matches the user's visual judgement much better than the old
`contentRect.top gap ≈ 1.99 px`.

# Consequence for snapshot standards

For table cells, the primary visual metric should be:

- `lineBoxRect`

where:

- WPS side: union of `cell_page.lines[*].rect` after applying
  `cell2page_offset`
- OW side: union of the already-laid-out `cell.lines[*].rect`

`contentRect` can remain as a diagnostic ink-box metric, but it should not be
the primary pass/fail standard for short table labels.

# Repository follow-up

R170 landed the standard-side change:

- `runtime/geometry-capture.js`
  - adds table-cell `lineBoxRect`
  - computes it with `cell2page_offset`
- `src/viewer/debug/export-geometry-snapshot.ts`
  - exports OW-side `lineBoxRect`
- `src/viewer/debug/diff-geometry-snapshots.ts`
  - prefers `lineBoxRect` over `contentRect` when both snapshots have it

No layout behavior change was made in this round.
