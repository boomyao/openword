---
name: WPS line compression via calcInitSpacing/doCompress
description: Reverse of He.canDoFirstCompress, He.calcInitSpacing, He.doCompress in doc_viewupdater — how WPS classifies glyphs into space/punc/other compression tiers and decides when to compress vs. break
type: reference
---

# WPS line compression (calcInitSpacing / doCompress)

**Location**: all inside the `He` line-compression class in
`decompiled/beautified/doc_viewupdater.3441a37e.chunk.en-US.js`.

## Byte offsets

| Symbol                | Byte offset | Notes |
|-----------------------|-------------|-------|
| `canDoFirstCompress`  | ~57580      | Gate deciding whether current overflow state allows compression |
| `reAdjustSpace`       | ~57200      | Subtracts `(width - minWidth)` from overflow when current glyph is tail punc |
| `calcInitSpacing`     | **58459**   | **Back-scan loop classifying every glyph on the line into 3 tiers** |
| `initTypoLineCompressInfo` | ~60700 | Resets spaceComList/puncComList/otherComList/maxComSpace |
| `hasEnoughSpace`      | ~60900      | Returns true when spaceMax+puncMax+otherMax >= needed |
| `doCompress`          | 56396, 61055, 64393, 64994, 74359, 78388 | Main entry; line-md-info update |

## `calcInitSpacing` — the classification loop

Extracted from byte 58459 (whitespace added):

```js
calcInitSpacing(e, t, n) {
  t.lineCompress.bCalcCompressSpace = true;
  if (n.pos == t.update_begin || t.ccp <= 0) return false;
  this.initTypoLineCompressInfo(t);
  var a = t.lineMdInfo;
  a.dxList.sort((e, t) => e.idx - t.idx);
  var o = a.dxList.length - 1;
  var i = Number.MAX_SAFE_INTEGER;
  var r = Number.MAX_SAFE_INTEGER;
  var s = t.lineCompress;
  var l = t.ccp - 1;   // char index (logical)
  var p = t.ccp - 1;   // char index (on line)
  var u = n.makeGlyphInLineAt(p, e);
  do {
    s.comAtom = {};
    s.comAtom.idx = l;
    if (this.isHiddenGlyph(false, false, u)) { --p; --l; u.prev(); }
    else {
      if (this.isTab(false, u)) break;
      // Space / head-compress-punc boundary walk
      if ((i >= s.comAtom.idx && Q.a.isHeadCompressPunc(u.charCode))
          || Q.a.isNormalSpace(u.charCode)) {
        if (p <= 0) break;
        var c = p;
        var g = n.makeGlyphInLineAt(c, e);
        if (c <= r) {
          for (; c > 0 && (--c, g.prev(),
                  this.isHiddenGlyph(false, false, g)
                  || !this.isTab(false, g) && Q.a.isNormalSpace(g.charCode));) {}
          r = c;
        } else { c = r; g.seek(c); }
        if (this.isTab(false, g)) break;
        if (c == 0) {
          var h = n.makeGlyphInLineAt(c, e);
          if (this.isHiddenGlyph(false, false, h)
              || Q.a.isNormalSpace(h.charCode)) break;
        }
      }
      // Classify compression capacity
      var d = u.width, y = u.minWidth;
      if (d > y) {
        for (; o >= 0; --o) {
          if (s.comAtom.idx == a.dxList[o].idx) d += a.dxList[o].dx;
          else if (s.comAtom.idx > a.dxList[o].idx) break;
        }
      }
      s.comAtom.bOffset = false;
      if (d > y) {
        s.comAtom.leftComSpace = d - y;
        if (Q.a.isNormalSpace(u.charCode) || Q.a.isFullWidthSpace(u.charCode)) {
          // TIER 0: space
          s.spaceMaxComSpace += s.comAtom.leftComSpace;
          s.spaceComList.push(s.comAtom);
        } else if (Q.a.isJPNSpecPunc(u.charCode)
                || Q.a.isHeadCompressPunc(u.charCode)
                || Q.a.isTailCompressPunc(u.charCode)) {
          // TIER 1: punctuation
          s.comAtom.bOffset = !Q.a.isTailPunc(u.charCode);
          s.puncMaxComSpace += s.comAtom.leftComSpace;
          s.puncComList.push(s.comAtom);
        } else {
          // TIER 2: other (half capacity)
          s.comAtom.leftComSpace /= 2;
          s.otherMaxComSpace += s.comAtom.leftComSpace;
          s.otherComList.push(s.comAtom);
        }
      }
      --l; --p; u.prev();
    }
  } while (p >= 0 && l >= 0);
  if (u.free, !s.spaceComList && !s.puncComList && !s.otherComList) return false;
  var f = s.spaceComList.length + s.puncComList.length + s.otherComList.length;
  return this.initCacheElem(t, f), true;
}
```

## Key observations

1. **All punctuation on the line gets scanned**, not just the tail. Mid-line
   head/tail/JPN-spec punc all contribute to `puncMaxComSpace`. OW's
   `getCompressionCapacity` loop at `line-breaker.ts:1137-1215` mirrors this.

2. **"Other" (tier 2) gets HALF the capacity**: `leftComSpace /= 2`. OW's
   `getCompressionCapacity` for CJK should match this halving when classifying
   non-punc CJK as tier 2 compressible.

3. **`(width - minWidth)` is the base capacity** per glyph. For tail-compress
   punc, minWidth = 0.5*width → capacity = 0.5*width. For CJK chars,
   minWidth should be `width` (no compression) unless grid mode / kinsoku is
   set — then the "other" tier fires.

4. **`reAdjustSpace` adjusts `a` (needed space)** by subtracting
   `(width - minWidth)` from the current-glyph iterator if it's tail punc AND
   not kinsoku. This lets the *overflowing* char's own compression
   participate in fitting itself.

5. **Back-scan walks space→space boundaries**, treating any span between
   spaces as one unit. This is how WPS enforces "don't compress across a
   space boundary we already passed".

## canDoFirstCompress gate (byte ~57580)

Relevant excerpts:
```js
if (n.document.settings.isLastChar(o.charCode, u, c, false)) {
  if (l) return true;   // l = papx.kinsoku
  if ((r.isGlyphFarEast() || r.isGlyphSharedFarEast())
      && Q.a.isTailPunc(o.charCode)) return false
}
```
→ If current overflow char is a tail-punc CJK and the PREVIOUS visible glyph
is also FarEast, **WPS refuses to compress**. This is a gate OW does NOT have.

```js
if (Q.a.isNonBreakSpace(o.charCode)) return true;  // always compress around NBSP
if (!p && t.lineCompress.lastNotSpaceGlyph) { s = (i = t.lineCompress.lastNotSpaceGlyph).glyphGroup }
if (Q.a.isNonBreakSpace(i.charCode) || s.isSpec() || s.isEmbedDrawing()) return true;
```

## Why consulate-001 diverges

Per-char width difference (R137 finding):
- WPS CJK (SimSun 16 pt) → **21.76 px**
- OW CJK (SimSun 16 pt) → **21.33 px** (exactly 1 em)
- Ratio: **1.02015** (0.43 px per char)

This consistent 1.02 scale is NOT from:
- `w:w` (character scale) — absent in consulate-001 rPrs (verified)
- `w:spacing` / `w:kern` — absent (verified)
- `w:docGrid w:type="lines" linePitch="312" charSpace="0"` — lines mode, no char grid
- Font size — `w:sz w:val="32"` = 16 pt, confirmed in document.xml

The 21.76 value is likely produced by **font-metrics layer**, not line-breaker:
either SimSun's canvas-measured advance differs from our 1 em assumption,
or a different font metric path is active (tier-1 / tier-2 canvas fallback).
Links to open work: R121 space histogram, R125 SimSun tier-1 rollback.

Consulate-001 line break divergence (pairs at lines 19/45, 290/314) are a
**downstream consequence** of this 0.43 px/char bias, not a compression bug.
Over 26 chars, OW saves 11.18 px → fits one extra char before break →
pushes break position right by 1.

## Next-step options

1. **Canvas tier-2 fallback** for SimSun — measure actual canvas advance
   for common CJK ranges and register in `wps-web-font-common.ts`. Narrow
   experiment: only override widths when `font.family === 宋体|SimSun` and
   char is in CJK Unified Ideographs range.
2. **FontFace measure trace** on a single consulate-001 line to see
   what chain OW uses vs what WPS reports.

Leverage estimate: consulate-001 has only 4 structural + 2 charGeom + 6 weak.
**Low priority** compared to bid-002 (4774/2724/1328).
