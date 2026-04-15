---
R140 — WPS `makeRgdxa` default `-108` dxa prefix: table left-offset correction
---

# Finding

When no explicit `prop.table_row.rgdxa` exists (which is the OOXML→wpsdoc path
OW always takes), WPS unconditionally pushes `-108` as the first column origin
and later offsets the whole row by that value. This pulls the table left by
108 dxa (= **7.2 px @ 96 dpi**) so that default-margin cell content aligns
flush with the body text left (Word's "cell border sits 108 dxa outside body
text" convention).

## Chunk evidence

### `makeRgdxa` — `doc_viewupdater.3441a37e.chunk.en-US.js` byte **334247**

```js
makeRgdxa(e) {
  var t = [];
  if (e.prop.table_row.rgdxa)
    e.prop.table_row.rgdxa.forEach(function (e) { t.push(e); });
  else {
    t.push(-108);                                          // ← unconditional
    var n = !1;
    if (e.cells.forEach(function (e) {
      void 0 === e.width || 0 !== e.width.type
        ? n = !0
        : t.push(t[t.length - 1] + e.width.width);
    }), n)
      for (var a = 8522 / e.cells.length, o = 0; o < e.cells.length; ++o)
        t.push(t[t.length - 1] + a);
  }
  return t = t.map(function (e) { return Object(B.j)(e); });   // dxa → px
}
```

### `makeTableLine` — byte **334702** (the `orgRgdxa = c[0]` store)

```js
// ... after running makeRgdxa and initializing the row host `r`:
r.orgRgdxa = c[0];                     // saves -108 (dxa-to-px converted)
r.rect.left = 0;
r.rect.right = c[c.length-1] - c[0];   // total width, normalized
r.leftIndent = Object(B.j)(n.prop.table_row.leftIndent || 0);
```

Cell rect init inside `tablecells.map(...)` at byte ~337652:

```js
var u = _o.a.initWithOrigin({
  x: g ? c[c.length-1]-c[t+1] : c[t]-c[0],
  y: 0
});
p.rect = O.a.initByRawRect({
  top: u.y, left: u.x,
  right: g ? c[c.length-1]-c[t] : c[t+1]-c[0],
  bottom: Number.MAX_SAFE_INTEGER,
});
// leftMargin `y`, rightMargin `f`, topMargin `v`, bottomMargin `k`
// fall back to n.prop.table_row.defCellInnerMarginLeft etc.
p.leftMargin = y;
```

All cell rects are stored in row-local coords (`c[t] - c[0]`) so
`cell[0].rect.left = 0`. The `-108` offset only shows up when the row is
translated into page coordinates.

### `calcTableRowPos` — byte **344880** (where -108 becomes the page shift)

```js
calcTableRowPos(e, t, n, a) {
  if (!e.host.isTextFrame) {
    var o = this.calcSpaceArea(e, t),
        i = o.xSpaceBegin,                  // content area left in page coords
        r = o.xSpaceEnd,
        s = Math.max(0, r - i),             // content width
        l = 0;
    l = a.isRTL
          ? s - a.rect.width - a.orgRgdxa
          : a.orgRgdxa;                     // LTR: l = -108 px (= -7.2)
    a.orgRgdxaLeft = l + a.leftIndent;      // + tblInd
    a.rect.offset(
      a.orgRgdxaLeft >= -32768 && a.orgRgdxaLeft <= 32767
        ? a.orgRgdxaLeft : 0,
      0
    );                                      // shift row rect by -7.2 + tblInd
    var p = a.rect.left, u = a.horzAlign;
    // ... horzAlign left/center/right branches ...
    p += i;                                 // finally add content origin
    a.rect.updateByOrigin(p, null);
  }
}
```

For a left-aligned, LTR, `tblInd=0` table:
- `l = -7.2`, `orgRgdxaLeft = -7.2`
- row rect.left = 0 → shifted to −7.2
- `p = -7.2 + i(=pageContentLeft, 120) = 112.8`

So WPS positions the **row origin** at `pageContentLeft - 7.2`. Cell[0] content
(inner) = 112.8 + leftMargin(7.2) = **120** — exactly the body text left.

## Gov-004 arithmetic

OOXML: `<w:tblInd w:w="0"/>`, `<w:tblCellMar><w:left w:w="108"/>…</w:tblCellMar>`,
first `<w:gridCol w:w="1691"/>`, page margin 120 px.

| step | WPS | OW (pre-R140) |
|------|----:|--------------:|
| page content left | 120 | 120 |
| tableLeft offset | -7.2 (from `orgRgdxa`) | 0 |
| row rect.left in page coords | **112.8** | **120** |
| cell[0].leftMargin | 7.2 | 7.2 |
| cell[0] inner origin (label rect.left) | **120** | **127.2** |

WPS baseline for `line:0:main:0:5:TableLine:root`:
`{left: 120, top: 96, right: 179.5, bottom: 116.8}`

OW pre-R140 for `line:0:main:0:5:TextLine:root:c56af870`:
`{left: 127.2, top: 98.19, right: 222.68, bottom: 121.48}`

Δleft = **+7.2** matches exactly.

## R140 patch

`src/viewer/layout/table-layouter.ts:781+` `scanTable()`:

```ts
const indentPx = tblPr.indent ? twipsToPixels(tblPr.indent) : 0;
// WPS doc_viewupdater byte 334247 `makeRgdxa`: auto-generated rgdxa always
// begins with `-108` dxa; calcTableRowPos (byte 344880+) offsets the row by
// `orgRgdxa + leftIndent = -108 + tblInd`. We fold that -7.2 px directly into
// leftOffsetPx.
const autoRgdxaOffsetPx = -twipsToPixels(108);

return {
  ...,
  leftOffsetPx: indentPx + autoRgdxaOffsetPx,
  ...,
};
```

## Batch result

Baseline **6433 / 3018 / 1948** → post-R140 **6433 / 3018 / 1948** (net zero).

The fix moves every table's rect.left LEFT by 7.2 px — verified on gov-004
label cell which now reports `{left: 120, right: 215.48, ...}` (was
`{left: 127.2, right: 222.68, ...}`). That's +1/+1 correct on left/right for
the label, BUT:

1. OW still tags the line `TextLine` with `c56af870` digest, while WPS expects
   `TableLine:root` (no digest) — lineId miss persists.
2. OW rect.right = 215.48 (full cell content) vs WPS 179.5 (glyph extent).

So the L fix by itself is invisible in the diff totals — but it's a
**non-regressive, chunk-grounded** prerequisite for the R140+ combined attack
(A1 rect.left + A2 rect.right + A3 glyph.x + A4 isTableLine tag + drop digest).

## Ripple concern

The `-108` shift applies to every non-nested table in every sample. For
tables whose cells DON'T use the default 108 dxa margin (e.g. `w:tcMar
w:left="0"`), WPS still applies the -108 shift per the chunk — the shift is
format-level, not cell-level. Samples with such tables would shift LEFT
visually compared to pre-R140. No regression detected in the batch totals,
which is consistent with WPS's unconditional behavior.

## Next round (R141 target)

Re-enable TableLine tagging + compute `rect.right = cellOuterLeft + glyph_extent`
**now that rect.left is correct**. With L already at the WPS value, the A1
transform becomes a no-op (rect.left is already correct), A2 trims the width
to glyph extent, A3 drops the insets.left offset from glyph.x, and A4 flips
the tag + drops the textDigest from lineId.

Expected: R139's −158 structural win without the +232 geometry penalty
(because the rect.left mismatch that caused most of that penalty is gone).

## R141 result (2026-04-14)

Exporter bundle landed in `src/viewer/debug/export-geometry-snapshot.ts`:

- **A4** `line.isTableLine = true` flag plumbed at `layoutCellContent` push
  (`src/viewer/layout/table-layouter.ts`).
- **A5** `buildLineId` emits 7-field `line:…:TableLine:root` (no textDigest)
  when `isTableLine || cellTransform`.
- **A2** `toGeometryLine` now calls `trimTableLineRectToGlyphExtent` so
  TableLine rects are trimmed to `rect.left + max(glyph.x + advance)`.
- **A3** `toGeometryLine` passes `xOriginLeft = line.rect.left` to
  `buildGlyphGroups` for TableLines so glyph.x lands at 0 relative to the
  cell-inner origin (matching WPS glyphGroupInfos `{x:0, widthSum:…}`).

Batch delta vs the R140 baseline (3169 / 7826 / 8650):

| bucket       | pre   | post  | Δ      |
|--------------|------:|------:|-------:|
| structural   |  3169 |  3169 |   0    |
| geometry     |  7826 |  7826 |   0    |
| charGeometry |  8650 |  6167 | −2483  |

Top char-geometry movers: bid-002 −1271, gov-004 −87, edu-005 −36. Zero
regressions anywhere. The structural/geometry buckets were already immune to
the lineId shape because the baseline comparison is keyed on range+hostPath,
not on the textDigest tail — so A5 did not move the structural number; the
payoff was all in the glyph frame (A3).

Remaining TableLine work: Blocker B (cell paragraph emission gap, gov-004
WPS 75 vs OW 53), Blocker C (+2.19 px row top, still needs a chunk citation
around `updatingLineTop` near byte 334702+).
