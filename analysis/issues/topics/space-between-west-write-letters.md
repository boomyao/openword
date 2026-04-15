# R124 — SPACE between Western writing letters (ratio=1 path)

## Observation

`line-breaker.ts:974-979` unconditionally overrode SPACE to `font.sizePx * 0.5`,
producing 10.67 px for TNR @21.33. R121 histogram (`space-width-histogram.md`)
flagged 5 Latin-between-Latin spaces (edu-001 + edu-002) where WPS renders the
space at the raw hmtx advance (~5.33 px = 0.25 em). Example edu-002 line
338:28 "…Times New Roman 小五号…": inner `Times␣New` and `New␣Roman` spaces
want 5.33 px; the boundary `Roman␣小` space stays at 10.67 px.

## WPS chunk evidence

**Function:** `whiteSpaceMeasurer.measureSpacingRatio`
**Chunk:** `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`
**Byte offset:** `641231`

```js
if (e.bDiffSBMB) {
  if (e.bUseCJKFont || (e.bPuncSpec && d.a.isPunc(s))) {
    return void(_.isKanaSpec(e.fontFace,s)
      ? this.addSpacingRatio(u,1)
      : this.addSpacingRatio(u,2));
  }
  if (d.a.isNormalSpace(s)) {
    return !e.bWordWrap && _.betweenWestWriteLetters(t,n,i,r,o)
      ? void this.addSpacingRatio(u,1)   // raw hmtx advance
      : void this.addSpacingRatio(u,2);  // 2× raw ≈ 0.5 em
  }
}
this.addSpacingRatio(u,1);
```

`betweenWestWriteLetters` (byte **614950**):

```js
e.betweenWestWriteLetters=function(e,t,n,i,r){
  // prev glyph must be WestWriteLetter
  if (!(o && this.isWestWriteLetter(r.getCharCode(a), o))) return false;
  // next glyph must also be WestWriteLetter
  var l = r.getCharCode(c);
  return l !== h.o && l !== h.m && !!(s && this.isWestWriteLetter(l,s));
};
```

`isWestWriteLetter` (byte **614700**):

```js
e.isWestWriteLetter=function(e,t,n){
  if (h.B==e || h.E==e || h.A==e || (t && t.isLineBreak())) return false;
  if (!t && !n) return false;
  var i = t && t.charInfo || n && n.charInfo;
  var r = t && t.chpx || n && n.chp;
  var a = i.charClass;
  var s = r.getPropVal("share_hint");
  return p.a.CC_Ascii == a
      || p.a.CC_NoFarEast == a
      || (p.a.CC_Shared == a && o.a == s);
};
```

So for a normal SPACE in a `bDiffSBMB` CJK doc, the rule is:
- ratio 1 (raw hmtx) when the SPACE sits between two glyphs whose `charClass`
  is ASCII / NoFarEast / Shared-with-ansi-hint.
- ratio 2 (≈ 0.5 em) otherwise (boundary spaces, CJK-adjacent spaces).

## OW fix

`src/viewer/layout/line-breaker.ts:974-992` — gate the 0.5 em override on
`!betweenWestWriteLetters(prev, next)` where prev is the last emitted glyph's
char and next is `text[pos+1]`. Implemented via new `isAsciiLetterOrDigit`
helper (line-breaker.ts:124) covering `[A-Za-z0-9]`, which is the core subset
of WPS `CC_Ascii` — brackets/punctuation/whitespace are explicitly excluded
from `isWestWriteLetter` (the `h.B/h.E/h.A` early-returns).

## Batch delta

R123 baseline: **6919 / 2553 / 1975**
R124 post-fix: **6919 / 2553 / 1956**

Structural 0, geometry 0, charGeometry **−19**. Net **−19** with no
regressions on any sample.

Per-sample charGeometry wins:
- edu-002: 21 → 5 (−16) ✓  (line 338:28 Times␣New + New␣Roman nailed)
- edu-001: 66 → 64 (−2) ✓
- gov-002: 10 → 9 (−1) ✓

## Follow-ups

- R121 identified 18 additional "half-of-raw" cases in edu-003/gov-003 under
  `华文宋体` that want a SimSun Tier 1 canvas fallback (~0.25 em), separate
  from the `betweenWestWriteLetters` path. Still outstanding.
- `CC_Shared ∧ share_hint=ansi` edge (brackets/digits next to Latin) could
  pick up additional hits; our helper currently restricts to `[A-Za-z0-9]`.
  Revisit if edu-001 residual 64 cases cluster on quoted/bracketed tokens.
