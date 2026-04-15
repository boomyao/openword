# R122 — tail-punc compression is elastic, not fixed 0.5 em

## Observation (gov-001 line 143:28)

Before R122 fix, OW produced per-char CJK width 21.72 vs WPS 21.33 (6-char group widthSum 130.34 vs 128). Ratio 21.72/21.33 = 1.01828. Natural unpadded line total = 28 × 21.33 = 597.24; line effective width = 597.20. Overflow by only 0.04 px. Both OW and WPS land at the same line right edge (597.20), but distributions differ:

| field | OW (before fix) | WPS |
| --- | --- | --- |
| groups[0..7] non-tail widthSum | 586.53 | 576.00 |
| groups[8] tail "、" widthSum | 10.67 (half em) | 21.20 (≈ full em) |
| sum | 597.20 | 597.20 |

OW policy (old): if overflow, slam tail punc to `0.5*charWidth` regardless of overflow magnitude → line becomes 586.58 → justification (`w:jc="both"`) stretches all 27 non-tail CJK chars by (597.20−586.58)/27 = **0.393 px each**, yielding 21.72.

WPS policy: shrink the tail punc only by the minimum needed to absorb the overflow; the rest of the line keeps natural widths.

## WPS chunk evidence

### adjPuncMeasurer — class `$` — `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js` byte **636851–638900**

```js
$=function(e){…t.prototype.measureChars=function(e,t,n,i,s){
  …
  if(d.a.isTailCompressPunc(m)&&d.a.needComPressAdjTailPunc(m,y,e.fontArg.family)&&
     (g.minWidth=.5*g.width, g.lineTailWidth=.5*g.width),u){…}
```

Key: WPS sets `g.minWidth = 0.5*g.width` and `g.lineTailWidth = 0.5*g.width`, but **does not** mutate `g.width` itself. The half-em value is stored as the *floor* (minimum allowed width), not a fixed compressed width. The actual rendered width during break/justify is therefore free to land anywhere in `[0.5*width, width]`.

### Line breaker — compression tiers — `doc_viewupdater.3441a37e.chunk.en-US.js` byte ≈ 2341 (`He.calcInitSpacing` / `doCompress`)

Compresses in 3 tiers: spaces → CJK punctuation → "other chars", walking from `width` toward `minWidth`. Stops at the minimum needed. Confirms the elastic model: compression amount is determined by overflow, not a fixed scalar.

## OW fix (line-breaker.ts:1092–1104)

Before:
```ts
if (currentX + charWidth > effectiveWidth + LINE_FIT_EPSILON && canUseLineTailWidth) {
  charRenderWidth = charRenderWidth ?? charWidth;
  charWidth = charLineTailWidth!;  // slams to 0.5 em
}
```

After:
```ts
if (currentX + charWidth > effectiveWidth + LINE_FIT_EPSILON && canUseLineTailWidth) {
  // Compress tail only as much as needed; bounded below by lineTailWidth.
  charRenderWidth = charRenderWidth ?? charWidth;
  const needed = effectiveWidth - currentX;
  charWidth = Math.max(charLineTailWidth!, needed);
}
```

`canUseLineTailWidth` already guarantees `currentX + charLineTailWidth ≤ effectiveWidth`, so `needed ≥ charLineTailWidth` whenever the branch is entered. The new formula always yields `[charLineTailWidth, charWidth]`, matching WPS.

## Batch delta

R121 baseline: **6704 / 2863 / 2421**
R122 post-fix: **6704 / 2863 / 2331**
Net: structural 0, geometry 0, **charGeometry −90**. gov-001 sample charGeometry: 512 → 439 (−73).

No structural or geometry regressions anywhere.

## Follow-ups for R123+

Residual widthSum-|delta|>5 cases after R122 include:
- `line|479:29` groups[3] exp=15.93 act=21.2 — not a tail-punc case; 15.93 / 21.33 = 0.747 ≠ 0.5 em, needs its own reverse.
- `line|1037:29` groups[8] exp=10.67 act=21.33 — inverse direction: WPS compresses where OW leaves full width. Likely a different compression trigger (line shorter than effective width, or head-compress of next line's first char stealing from current tail).
- 41 total widthSum-|delta|>5 lines remaining — candidate cluster for next round.
