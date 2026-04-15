# R121 — space-width histogram across phase1 corpus

Tool: `tools/space-width-histogram.ts`
Data: `analysis/issues/topics/space-width-histogram.json`

## Totals (422 SPACE glyphs across 16 phase1 baselines)

| metric | count | % |
| --- | --- | --- |
| total spaces | 422 | 100% |
| hardcode `sizePx*0.5` match | 388 | 91.9% |
| raw hmtx match | 230 | 54.5% |
| both match (raw == hc == wps) | 225 | 53.3% |
| raw-only match | 5 | 1.2% |
| hardcode-only match | 163 | 38.6% |
| neither | 29 | 6.9% |

Most 华文宋体 CDN sizes return hmtx = 0.5 em for U+0020, so the load-bearing
`line-breaker.ts:973-978` hardcode (`font.sizePx * 0.5`) and raw measurement
coincide on those rows. The asymmetry comes from the tail.

## The 29 outliers

### 5 raw-only matches (Latin-between-Latin spaces)
`Times New Roman@21.33` in edu-001 and edu-002 mixed Latin/CJK lines. The
raw TNR hmtx space (~5.33 at sz 21.33 ≈ 0.25 em) matches WPS because
`whiteSpaceMeasurer` class `b` (byte 640.5k in app-ready-common) assigns
`spacingRatio = 1` when `betweenWestWriteLetters(...)` is true, and ratio 2
otherwise. Different path from the hardcoded 0.5 em at the line-breaker level.

### 18 half-of-raw (~0.25 em) cases
`华文宋体@29.33` in edu-003 title (×9) and `华文宋体@18.67` in gov-003 (×9).
WPS renders these at exactly `rawWidth/2` ≈ 0.25 em despite font family
resolving to 华文宋体 in both OW and WPS.

Discriminator hunt:
- settings.xml diff (consulate-002 vs edu-003): `characterSpacingControl`
  differs (`compressPunctuation` vs `doNotCompress`), `compatibilityMode` 14
  vs 15, consulate-002 has `<w:balanceSingleByteDoubleByteWidth/>` compat
  flag which edu-003 lacks. Not found referenced in `decompiled/beautified/*.js`
  under those names — likely the parse layer rewrites them to a different
  token (possibly `bDiffSBMB` / `bAdjAsiaNumSpace` flags that appear in
  `whiteSpaceMeasurer` context at app-ready-common byte 641200).
- document.xml per-run rPr: edu-003 title SPACE runs carry
  `w:cs="Calibri"` that neighboring CJK runs do not. The Calibri complex-
  script font has a much narrower space hmtx, so if WPS resolves SPACE via
  the `w:cs` branch (complex-script fallback), the width would come from
  Calibri-space (≈0.22 em), close to the 0.25 em observed.
- gov-003 all runs use `w:ascii="SimSun" w:eastAsia="SimSun" w:hAnsi="SimSun"
  w:cs="SimSun"` uniformly (no `cs` divergence), yet WPS still renders space
  at 0.25 em. So the `w:cs="Calibri"` hypothesis only covers edu-003, not
  gov-003.
- Alternate hypothesis: in WPS, SimSun/宋体 resolve to module `b98f` which
  has tmMetrics only (no hmtx), so `getCharWidth` falls through Tier 1 →
  `canvas.measureText(" ", "SimSun ...")`. On macOS/Chrome, SimSun is a
  missing-glyph system fallback that returns ~0.25 em for U+0020. OW
  rewrites SimSun → 华文宋体 via `REMOTE_FONT_ALIASES`, which HAS a 0.5 em
  hmtx space, diverging from WPS.
- Why doesn't this regime apply to consulate-002 header 华文宋体@24 (which
  matches 0.5 em)? Needs per-sample rFonts drill-down — consulate-002 rFonts
  elements are all `<w:rFonts w:hint="eastAsia"/>` (empty!), meaning the
  effective font comes from the paragraph style or docDefault. Different
  resolution path than a direct `w:eastAsia="SimSun"` run property.

### 3 小 delta rounding (`<0.1 px`)
`新宋体@48` bid-002: raw=24, wps=24.1 — sub-pixel tie.
`汉仪仿宋KW@34.67` edu-004: raw=17.333, wps=17.4 — sub-pixel tie.
Not worth a fix; tolerance widening in geometry diff would absorb these.

### 3 TNR half-em cases
`Times New Roman@24` gov-002: raw=6 (0.25 em from CDN Times New Roman),
hc=12 (0.5 em), wps=4.68. WPS shows even narrower than raw — likely a
different Windows TNR whose U+0020 hmtx is slightly smaller than the
open-source CDN fallback we preload. Requires font swap to fix exactly.

## What the histogram proves

1. **The 0.5 em hardcode is load-bearing for 388/422 = 92 % of spaces.**
   Removing it (R120 attempt) regressed +7 structural / +685 charGeometry.
2. **Raw hmtx matches 54 % of spaces** — but that subset is almost
   entirely a subset of the hardcode set, because 华文宋体 CDN happens to
   ship with a 0.5 em space. Raw-only wins are just 5 Latin-context
   positions.
3. **The 18 "neither" half-em cases in edu-003 / gov-003 need a different
   formula**, not a different width constant. The likely formula is:
   "measure via SimSun canvas fallback" (WPS Tier 1) or "use the `w:cs`
   complex-script font at its own hmtx width." Either way, fixing those 18
   requires implementing a font-resolution rule that matches WPS's Tier 1
   canvas fallback on SimSun/宋体.

## R121 decision

No code change this round — any surgical "make 华文宋体 space 0.25 em"
would regress the 109 spaces in bid-001 / consulate-002 that want 0.5 em.

Baseline after histogram capture: 6704 / 2863 / 2421 (unchanged).

Next round (R122) target: implement a SimSun / 宋体 Tier 1 fallback in
the measurer — when the resolved family name canonicalizes to SimSun (via
`w:ascii`/`w:eastAsia` = SimSun and NOT via theme rewriting), return the
canvas fallback width `≈ 0.25 em` for U+0020. This should fix the 18
edu-003/gov-003 cases without touching the 华文宋体-via-theme rows.
