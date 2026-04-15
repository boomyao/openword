---
name: R146 onLineEnd after_space has no page-bottom gate (WPS web)
description: Disproves R145's symmetric page-bottom after_space hypothesis via chunk inspection
type: project
---

# R146 — `onLineEnd` after_space has no page-bottom gate in WPS web

## Motivation

R145 fixed the `onLineBegin` before_space top-of-page suppression. Its
"next round" note speculated a symmetric bug might exist on the after_space
side — that WPS web unconditionally applies after_space at page bottom
while OW might be suppressing it.

## Chunk evidence — `doc_viewupdater.3441a37e.chunk` byte **93915**

The `para_space`/`before_space` `onLineEnd` method (found at byte 93915,
same mixin class as the `onLineBegin` at byte ~92400 from R145):

```js
{key:"onLineEnd",value:function(t,n,a,o){
  if (a.isHidden) return a.after_space = 0, void(a.before_space = 0);
  var i = n.dataStatus,
      r = i.final.getPapx(i.pos, d.b.Exclude),  // papx ending at pos
      s = i.final.getPapx(i.pos);                // papx starting at pos
  if (!r || !s || r.pos !== s.pos) {             // paragraph boundary
    var l = 0;
    if (i.pos > 0) {
      var p = i.makeGlyphAt(i.pos - 1);
      p && (l = p.charCode, p.free());
    }
    if (!(z.n === l && z.l === l ||  // break-char skip
          (r.prop.contextual_spacing &&
           _isObjectValueEqual(s.prop.basestyle, r.prop.basestyle) &&
           (o.paraSpace.afterSpace = 0,
            o.paraSpace.isAutoAfterSpace = !1),
           r.prop.hasAutoNum() && s.prop.hasAutoNum() &&
           r.prop.list_id === s.prop.list_id &&
           r.prop.para_margin_after_auto))) {
      if (t.isInTable && a.range.end == n.bodyRange.pos + n.bodyRange.len) {
        var u = n.isMergeParaSpacing;
        if (!a.auto_num && u && r.prop.para_margin_after_auto) return;
      }
      a.after_space = o.paraSpace.afterSpace;
    }
  }
}}
```

## Key observations

1. **No `isWebMode` branch.** Unlike `onLineBegin` (which has an explicit
   `o.isWebMode || 0 !== n.updatingLineTop || ...` gate that treats web
   mode specially), `onLineEnd` applies the same logic in both web and
   desktop modes.
2. **No page-bottom or `updatingLineTop` check.** There's no `z.p === l`
   (page-break char) guard that would suppress `after_space` at page bottom.
3. **Suppression conditions are identical to OW's `calcSpaceAfter`:**
   - `contextual_spacing` + `basestyle` equality → zero
   - autonum same-list + `para_margin_after_auto` → zero
   - `isInTable` last-line-of-cell + `isMergeParaSpacing` +
     `para_margin_after_auto` + not-autonum → zero (**OW may be missing
     this specific branch — audit next**)

## Disposition

The R145 "symmetric page-bottom" hypothesis is **wrong**. WPS does not
apply any page-bottom gate to after_space. OW's `calcSpaceAfter` also
unconditionally applies after_space (no `isPageBottom` gate found via
grep). So there is no fix to make in this area.

## Secondary finding — possibly-missing in-table last-cell-line suppression

The `t.isInTable && a.range.end == n.bodyRange.pos + n.bodyRange.len`
branch skips after_space for the last line of a cell body when:
- not auto-num
- `isMergeParaSpacing` (WPS web default true)
- `r.prop.para_margin_after_auto` (the ending paragraph uses auto
  margin-after)

OW's `calcSpaceAfter` (`src/viewer/layout/document-layouter.ts:3419+`)
does not special-case last-line-of-cell. If bid-002 or gov-004 have
table cells whose last paragraph has `para_margin_after_auto` with
auto margin, OW would add extra after_space that WPS skips.

This is a candidate for R147 — but verify first by counting how many
cell-last paragraphs across bid-002 have `paraMarginAfterAuto`. If the
population is tiny, leverage is low and we should pivot.

## Batch state

No code change this round. Baseline unchanged at **3169 / 7812 / 6167**.

## Next round candidates

1. **bid-002 line height over-count on page 0 (title paragraph).** Line
   `1:8` shows rect.bottom +17.9, baseline +7.5 — OW line height is
   83.2 px vs WPS 62.4 px, a ~20.8 px over-count. This dominates the
   2035 `rect.top` drifts because once the title paragraph advances
   ~20 px too far, every line below is on the wrong Y and every hash
   different → structural cascade of 2420 presence mismatches.
2. **In-table last-cell-line `after_space` suppression** (observation
   above). Low-effort check — add the condition to `calcSpaceAfter`
   and batch. If bid-002 gains any ground, keep it; otherwise revert.
3. **bid-002 line `9:1` glyphGroups[0].x = 0 vs 291.4** — this is a
   center-align / alignment anchor issue. TextLine with an expected
   glyph origin at 291.4 but OW puts it at 0. Possibly a missing
   `rect.left` rebase for the exporter or a real alignment drift.
