# R125 — SimSun tier-1 canvas SPACE attempt (REGRESSED, rolled back)

## Hypothesis

R121 `space-width-histogram.md` identified 18 edu-003 / gov-003 "half-of-raw"
(~0.25 em) SPACE cases where the requested family is `宋体` / `SimSun`. The
model: WPS `SimSun` loads via module `b98f` with no hmtx, so
`getCharManorWithMeasure` (app-ready-common byte ~1159500) falls to
`getPureTextMeasure` → canvas `ctx.measureText` at 256 px, which on
macOS/Chrome resolves the OS SimSun fallback and yields ~0.25 em for U+0020.
OW's CJK SPACE override in `wps-web-font-metrics-measurer.ts:715` was
hardcoded to 0.5 em for every `face.isCjk` CDN face.

## WPS chunk evidence

**Function:** `getCharManorWithMeasure`
**Chunk:** `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`
**Byte offset:** `1159300+`

```js
getCharManorWithMeasure: function(e,t,n,i,r,o){
  ...
  var v = ((l.italic?f:"") + " " + (l.bold?p:"") + " 256px " + m).trim();
  ...
  y = this.getPureTextMeasure(e,v).width;
  this._checkIsDefaultSansSerifMeasureWidth(e,y) && (
    this.ctx.font = "256px sans-serif",
    y = this.ctx.measureText(e).width
  );
  y = y/256*_;
}
```

`_measureChar` at byte `617467`:
`r.getCharWidth(t.codePointAt(0))/o.tmEmSize*i.size`

## Attempted fix (rolled back)

Three-file patch gated on `isSimSunTier1Family(font.family)` where the set is
`{SimSun, 宋体, NSimSun, 新宋体, SimSun-ExtB}`:

1. `src/viewer/font/wps-web-font-common.ts` — added the helper + set
   (still retained in the file as a reverse artifact for future use).
2. `src/viewer/font/wps-web-font-metrics-measurer.ts:715` — swap 0.5 → 0.25
   when requested family is in the SimSun set.
3. `src/viewer/layout/line-breaker.ts:974` — skip the 0.5 em hardcode clobber
   when the helper fires, so measurer's 0.25 can propagate.

## Why it regressed

R124 baseline: **6919 / 2553 / 1956**
R125 attempt:  **6919 / 2553 / 1967** (charGeometry **+11**)

Structural / geometry unchanged — isolated to glyph-width deltas. Intended
wins on edu-003 / gov-003 (~20 SPACE cases) were offset and overshot by
regressions elsewhere. Hypotheses to investigate next round:

1. **Measurer is called BEFORE alias resolution only for some samples.**
   `font.family` at measurer time may already be the remote family
   (`华文宋体`) for some render paths and still the requested name (`宋体`)
   for others. A per-sample sweep of `font.family` values is needed.

2. **Actual WPS path may NOT be canvas-tier1 for 华文宋体 runs.**
   The hosted `华文宋体.ttf` in `wps-font-metrics-cache/` has its SPACE glyph
   at gid 0 (1 em raw). WPS renders those spaces at 0.5 em via the
   `measureSpacingRatio` ratio=2 path, NOT tier-1 canvas. So the 0.25 em
   target only applies when WPS actually enters tier-1 canvas for the
   requested SimSun family. Our 華文 alias rewrite short-circuits this,
   leaving ambiguity about which runs should be 0.25 vs 0.5.

3. **Line-breaker gate accidentally applied 0.25 em to runs that should
   have stayed 0.5 em.** If `font.family` at the line-breaker was the raw
   requested name for some 0.5-em-target runs (e.g. boundary spaces between
   CJK and Latin where WPS still returns 0.5 em because the hmtx fallback
   face doesn't enter tier-1), those runs would regress.

Need: per-sample diff of the 18 histogram outliers AFTER the patch to see
which regressed and their `font.family` at measurement time. The current
LSP-only diagnosis is insufficient — requires running with a targeted
trace on `measureChar` for U+0020.

## Outcome

Rolled back all three edits except the retained `isSimSunTier1Family` helper
and `SIMSUN_TIER1_NAMES` set in `wps-web-font-common.ts`, which survive as
indexed constants for future rounds.

R125 close-out: **net zero** (rollback to R124 baseline). No reverse-index
change claimed; R121's outstanding 18-case follow-up remains open.
