# edu-002 line 338:28 space width anomaly (R114 notes)

**Sample**: `corpus-edu-002-speech-template`
**Line**: `line|338:28|TextLine|main|root|9370d5ef` (center-aligned, charCount 28, groups 17)
**Round**: R114 (2026-04-14) — research notes only, no code change this round.

## Observed

Text content (both sides agree): `（页码：Times New Roman 小五号，居中...）`

Per-group WPS vs OW (`.widthSum`):

| idx | text | WPS widthSum | OW widthSum | delta | notes |
|----:|:-----|-------------:|------------:|------:|:------|
| 0 | （ | 21.33 | 21.33 | 0 | full-width CJK punc |
| 1 | 页码 | 42.67 | 42.67 | 0 | CJK, charCount 2 |
| 2 | ： | 21.33 | 21.33 | 0 | full-width colon |
| 3 | T | **12.28** | **13.03** | **+0.75** | single western cap |
| 4 | imes | 40.29 | 40.29 | 0 | 4 lowercase |
| 5 | `" "` | **5.33** | **10.67** | **+5.34** | space between Times/New |
| 6 | N | 15.41 | 15.41 | 0 | |
| 7 | ew | 24.88 | 24.88 | 0 | |
| 8 | `" "` | **5.33** | **10.67** | **+5.34** | space between New/Roman |
| 9 | R | 14.23 | 14.23 | 0 | |
| 10 | oman | 47.40 | 47.40 | 0 | |
| 11 | `" "` | 10.67 | 10.67 | 0 | space between Roman/小五号 — matches |
| 12 | 小五号 | 64.00 | 64.00 | 0 | CJK sz 21.33 |
| 13 | ， | 21.33 | 21.33 | 0 | |
| 14 | 居中 | 42.67 | 42.67 | 0 | |
| 15 | ） | 21.33 | 21.33 | 0 | |
| 16 | \r | 0 | 0 | 0 | paramark |

Total extra OW width = `+0.75 + 5.34 + 5.34 = +11.43`. Line is center-aligned,
so the centering math spreads the extra 11.43 symmetrically: left-half groups
shift -5.71, right-half groups shift +5.71. All per-group x deltas are
accounted for by this single widthSum excess.

## Size analysis

Solving `widthSum = (advanceUnits / 2048) × sz` using TNR module `b51a`-style
hmtx estimates:

- `" "` at 5.33 → 910/2048 × sz = 5.33 → **sz = 12.0** (TNR @ 12pt space)
- `" "` at 10.67 → 910/2048 × sz = 10.67 → **sz = 24.0** (TNR @ 24pt space)
- `"T"` at 12.28 → 1182/2048 × sz = 12.28 → **sz ≈ 21.28** (odd)
- `"imes"` at 40.29 → (236+1944+1139+836)/2048 × sz = 40.29 → **sz ≈ 19.86** (odd)

The two internal spaces (groups 5, 8) should be sz 12 in WPS but we render at
sz 24. The trailing space before CJK (group 11) is sz 24 in both. Letters
have non-standard sizes ~21 — likely means the run is at sz 21 and our
hmtx table estimates are slightly off, OR letter glyphs are being rendered
with a different font.

## Hypothesis

Paragraph has multiple chpx runs with different `sizePx`:
- `（页码：` at sz 21.33 (CJK)
- `T` at sz 21.28 — split run (may be intentional, some form field / placeholder)
- `imes` at sz 19.86 (slightly smaller — ascii slot vs eastAsia slot?)
- `" "` (group 5) should be sz 12 per WPS, we give sz 24
- `N ew` same split pattern
- `" "` (group 8) should be sz 12 per WPS, we give sz 24
- `R oman` same
- `" "` (group 11) sz 24 matches
- `小五号，居中` at sz 21.33 CJK

WPS appears to use **different sz for the three spaces**. That implies the
chpx run boundaries differ between groups 5/8 vs 11. Possibilities:

1. WPS splits "Times New Roman" chpx runs differently — each space belongs to
   its own mini-run at sz 12, while surrounding letters are sz 21.28 runs.
2. WPS has a glyph-cluster merging rule where an ASCII space between two ASCII
   letter runs collapses to the smallest adjacent font sz, while a space on a
   boundary with CJK keeps its own chpx sz.
3. Our chpx reader merges a size-12 space run into the adjacent size-24 run.

## Next round plan

1. Dump raw chpx runs for line 338:28 from our ooxml reader — look at byte
   range `posStart..posEnd` for chars 338..366 and print `sizePx` per char.
2. Cross-check against the WPS parsed document model — compare each char's
   expected sizePx to verify where the size-12 chpx-run boundaries are.
3. If raw chpx already has sz 12 for those spaces, the bug is in our line
   breaker / glyph grouper promoting the run size incorrectly.
4. If raw chpx has sz 24 for all spaces, the bug is in WPS's line formatter
   applying a size-override rule we're missing — then reverse the rule from
   `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js` (search for
   `measureChars` callers and space-width overrides near byte ~615932).

## Chunk pointers (to investigate next round)

- `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`
  - `measureChars` at byte ~615932 (§3 of font-metrics-reverse.md)
  - Look nearby for "space width override" or `charCode == 32 && ...`
- `decompiled/beautified/doc_viewupdater.3441a37e.chunk.en-US.js` — line layout
- `src/viewer/layout/line-breaker.ts` — glyph group creation
- `src/viewer/document/property-resolver.ts` — chpx resolution
- `src/ooxml/wps/*` — chpx run decoding

## Baseline status at round start

- structural 6704, geometry 2863, charGeometry 2421.

## R115 findings (2026-04-14, tools/dump-edu002-line338.ts)

**All 28 chars of line 338:28 have `sizePx = 21.33` in our chpx resolver.**
CJK chars resolve to `冬青黑体简体中文` (macOS remote alias), western chars
(incl. spaces) resolve to `Times New Roman`. No chpx size split exists.

Raw `WpsWebFontMetricsMeasurer.measureChar` for each char (CDN 华文宋体 hmtx
for CJK, TNR hmtx for western):

| pos | ch | rawWidth | notes |
|----:|:---|---------:|:------|
| 338-341 | （页码： | 21.3333 | CJK full em |
| 342 | T | 13.0313 | |
| 343-346 | imes | 5.93/16.59/9.47/8.30 | sum = 40.29 ✓ |
| **347** | **" "** | **5.3333** | **expected WPS: 5.33 ✓** |
| 348-350 | New | 15.41/9.47/15.41 | |
| **351** | **" "** | **5.3333** | **expected WPS: 5.33 ✓** |
| 352-356 | Roman | 14.23/10.67/16.59/9.47/10.67 | |
| **357** | **" "** | **5.3333** | **expected WPS: 10.67 ❌ raw mismatch** |
| 358-365 | 小五号，居中） | 21.3333 each | |

### Observation

Raw hmtx gives 5.33 for **all three** spaces. Two of them (347, 351) match
WPS. The third (357, adjacent to CJK) WPS renders at 10.67 — that's raw 5.33
**plus** a `fontSize/4 = 5.33` boundary gap = 10.66 ≈ 10.67.

This matches the `asiaAnsiGapMeasurer` formula at
`decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js` byte ~28405-28449
(referenced in `src/viewer/layout/line-breaker.ts:1051-1064`) — gap size
`fontSize / getAdjCalcFactor() ≈ fontSize / 4`.

### Bug in `src/viewer/layout/line-breaker.ts:973-978`

```ts
if (char === SPACE) {
  charWidth = font.sizePx * 0.5;  // HARDCODED 0.5 em, wrong
  charMinWidth = charWidth;
  charLineHeaderWidth = charWidth;
  charLineTailWidth = charWidth;
}
```

This forces every space to 0.5 em (10.67 at sz 21.33), overriding the correct
raw hmtx value of 5.33. Combined with the fact that
`asiaAnsiGapMeasurer` at line 1055 is gated by `char !== SPACE`, the boundary
gap never fires for spaces — so we emit 10.67 on non-boundary spaces (too
wide) and 10.67 on boundary spaces (right by coincidence because
`0.5 em = hmtx + fontSize/4`).

For TNR sz 21.33: hmtx 0.25 em (5.33) + gap 0.25 em (5.33) = 0.5 em (10.67)
— the coincidence is exact.

### Reason the override exists

Per `feedback_space_width_hardcode` memory: removing the override regresses
~8000 charGeometry batch-wide. This means many samples depend on spaces
being 10.67 even between two western runs, OR many samples ARE at CJK
boundaries where our asiaAnsiGap doesn't fire because it skips spaces.

### Safe fix (not applied this round)

Correct semantic: use raw hmtx for space base width; then extend the CJK
boundary gap rule to also fire when the CURRENT char is SPACE and one of
its neighbours (`text[pos-1]` or `text[pos+1]`) is CJK.

Concretely, the space-override block at line 973-978 should be deleted, and
line 1055 `if (char !== TAB && char !== SPACE)` should be relaxed to
`if (char !== TAB)`, with the boundary-check logic adjusted so that a SPACE
with a CJK neighbour on either side gets the gap applied.

Risk: until the boundary logic is correct, raw hmtx space regresses batch.
Need to run batch after EACH sub-change and keep whichever net-positive.

### Chunk pointers needing verification next round

- `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js` byte ~28405-28449
  — asiaAnsiGapMeasurer formula; confirm exact gap = `fontSize / 4` vs
  `fontSize / getAdjCalcFactor()` (the latter may depend on CJK font em).
- The chunk probably has a measureChars caller that SPECIFICALLY handles
  spaces differently when at a CJK boundary (grep for `isSpace` or
  `=== 32` or `charCode == 32`).
- Check whether `asiaAnsiGapMeasurer` is called per-char or per-cluster, and
  whether it respects `autoSpaceDE` / `autoSpaceDn` for space-char case.

### Next-round plan

1. Reverse `asiaAnsiGapMeasurer` body in app-ready-common near byte 28405,
   write the exact gap formula into `font-metrics-reverse.md § 7` (new
   section: auto-spacing gap for spaces).
2. Carefully remove the 0.5 em space override while adding space-boundary
   gap logic; run batch-geometry-diff after each step and rollback
   regression.
3. "T" width 13.03 vs 12.28 (Δ=+0.75) is a separate bug — TNR "T" followed
   by "i" likely has a pair kerning in WPS that we miss. Not in scope for
   the space-width fix.

## R116 findings (2026-04-14) — asiaAnsiGapMeasurer chunk evidence

**Chunk**: `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`

### Enum registration (byte ~644625)

```js
e[e.asiaAnsiGapMeasurer=5]="asiaAnsiGapMeasurer"
// ...
this.measurers[Q.asiaAnsiGapMeasurer]=new P
```

`asiaAnsiGapMeasurer` is index **5** in the measurer chain. Class `P` is
instantiated at the `ie.prototype.init` registry (byte ~645500).

### Class P measureChars body (byte ~628000–628900)

```js
P = function(e) {
  function t() { return e.call(this) || this; }
  // ... extends base measurer l ...
  t.prototype.measureChars = function(e, t, n, i, r) {
    var o = t[i], s = n[i];
    if (e.bHaveAsiaAnsiAdj = !1,
        !e.isRealComplex && (e.bAdjAsiaAnsiSpace || e.bAdjAsiaNumSpace)) {
      var c, l = function(t, n, i) {
        // t = startPos, n = prevGroup, i = currGroup
        if (n && n.isVisible() && i && i.isVisible()) {
          var o = t + n.len - 1;            // last char pos of prev group
          var s = r.getCharCode(o);          // last char code of prev
          var c = r.getCharCode(i.begin);    // first char code of curr
          var l = !1;
          // Branch A — bAdjAsiaAnsiSpace:
          //   (prev is CJK  AND curr is Alpha/SpecialAlpha) OR
          //   (prev is Alpha/SpecialAlpha AND curr is CJK)
          e.bAdjAsiaAnsiSpace &&
            (n.charInfo.isRealAsia &&
               (i.charInfo.isAlpha || d.a.isSpecialAlpha(c)) ||
             (n.charInfo.isAlpha || d.a.isSpecialAlpha(s)) &&
               i.charInfo.isRealAsia) && (l = !0);
          var u = !1;
          if (!l && e.bAdjAsiaNumSpace &&
              (d.a.isRealAsia(s) && i.charInfo.isDigit ||
               n.charInfo.isDigit && d.a.isRealAsia(c))) u = !0;
          if (l || u) {
            // GAP FORMULA: fontSize / getAdjCalcFactor(fontFace, bDiffSBMB)
            var h = e.fontArg.size / _.getAdjCalcFactor(e.fontFace, e.bDiffSBMB);
            n.isLowerAlphaSmallCaps() && (h *= .8);
            var f = r.getMi(o);
            if (f.shared) { var p = f.clone(); delete p.shared;
                            r.setMi(o, p); f = p; }
            var g = f.asiaAnsiGap;
            f.asiaAnsiGap = h;
            h -= g || 0;
            // Add gap to the LAST char of the prev glyph group
            f.width += h;
            f.charLineHeaderWidth += h;
            f.lineHeaderWidth += h;
            e.bHaveAsiaAnsiAdj = !0;
          }
        }
      };
      // Iterate pairs (prev, curr); call l(pos, prev, curr)
      // ... loop over glyph groups ...
    }
  };
};
```

### getAdjCalcFactor (byte ~618565)

```js
e.getAdjCalcFactor = function(e, t) {
  // e = fontFace, t = bDiffSBMB
  var n = 0;
  if (t) n = 4;                           // SBMB mode: fixed /4
  else {
    var i = e.getTextMeasure().tmEmSize;  // font em
    var r = e.getAvgCharWidth();          // avg char width
    n = (i <= 0 || r <= 0) ? 4 : 2 * i / r;
  }
  console.assert(0 !== n);
  return n;
};
```

### Interpretation for edu-002 line 338:28

- `bDiffSBMB` defaults **true** for Word97-compat docs → factor = **4**.
- Gap for TNR at fontSize 21.33 → `21.33 / 4 = 5.3325 ≈ 5.33`.
- Group 11 space (prev=space-group, curr=CJK-group) matches Branch B via
  `d.a.isSpecialAlpha(s=0x20)` — SPACE is a SpecialAlpha.
  - prev group `" "`: `isAlpha` unclear, but `isSpecialAlpha(" ")` is true.
  - curr group `小`: `charInfo.isRealAsia` is true.
  - → Branch B fires; gap 5.33 added to `f.width` of the space's mi.
  - Final: raw 5.33 + gap 5.33 = **10.67** ✓ matches WPS baseline.
- Groups 5, 8 (spaces between Western runs): both adjacent groups are
  alpha, NOT real-asia. Neither branch fires. Space stays at raw 5.33 ✓.

**This confirms the "coincidence" observation in R115**: WPS adds the gap
surgically via a second measurer pass, while OW's hardcoded 0.5 em is the
**accidentally-correct sum** for spaces at a CJK boundary but **wrong** for
spaces between two Western runs.

### Fix design (to implement R117)

1. **Delete** `src/viewer/layout/line-breaker.ts:973-978` space override.
   Space `charWidth` becomes raw `measureChar(" ", font)` = 0.25 em for
   TNR.
2. **Extend** asiaAnsiGap logic in `src/viewer/layout/line-breaker.ts:1051`
   (currently `if (char !== TAB && char !== SPACE)`) to also fire when
   `char === SPACE` **if** the neighbour check equates to the WPS Branch
   A/B test. Concretely, for a SPACE at position `p`:
   - let `prevCh = text[p-1]`, `nextCh = text[p+1]`
   - if `isRealAsia(prevCh)` OR `isRealAsia(nextCh)` → add `fontSize/4` gap
     to the current space's width.
3. Run batch-geometry-diff after step 2 **before** any further changes;
   compare charGeometry delta. If regression >0, attribute to samples
   where our peek logic differs from WPS's glyph-group-boundary logic, and
   investigate.

### Remaining risks for R117

- **Glyph-group vs char peek**: WPS checks `prevGroup.charInfo` /
  `currGroup.charInfo`, not raw neighbour chars. At a split like
  `imes| |New`, WPS sees three groups — space as its own group, alpha
  groups on either side. Our per-char walk in line-breaker sees char-level
  context which should agree in simple cases but may diverge at run
  boundaries (e.g., italic-to-regular switch where WPS might still treat
  both as `isAlpha`).
- **`bDiffSBMB` default**: need to verify our document settings resolver
  sets `bDiffSBMB=true` by default (it drives the /4 vs emSize-based
  factor). If we inadvertently resolve to false for fonts without valid
  `tmEmSize/avgCharWidth`, gap divisor collapses to 4 anyway (fallback
  path), so either way factor=4 for the edu-002 TNR case.
- **`isSpecialAlpha` inclusion set** — RESOLVED: byte 322789 definition is
  `isSpecialAlpha(e) { return 1046 == e; }` — matches ONLY codepoint 1046
  (U+0416 = Cyrillic Ж). **Space is NOT in this set.**
  Implication: Branch B for the edu-002 group 11 space must fire via the
  `n.charInfo.isAlpha` path (glyph-group-level flag on the space group),
  not the codepoint-peek path. This means WPS's glyph-group classifier
  marks a pure-space group as `isAlpha=true`, treating the space as part
  of the Latin flow. We should mirror that: when peeking from a space for
  gap eligibility, **treat space as alpha** and check whether either
  neighbour is real-asia.

### Baseline status (post-R116)

Unchanged from R115 / R114: `structural 6704, geometry 2863, charGeometry
2421`. No code changes this round — research + documentation only.

## R117 attempted fix + rollback (2026-04-14)

**Applied**: replaced the `line-breaker.ts:973-978` hardcoded
`charWidth = font.sizePx * 0.5` with raw hmtx (from
`measurer.measureChar(" ", font)`) plus a conditional
`fontSize * 0.25` gap when either text neighbour satisfies `isCJKChar`.

**Result**:

| bucket        | before | after  | delta   |
|---------------|-------:|-------:|--------:|
| structural    | 6704   | 6729   | +25     |
| geometry      | 2863   | 2878   | +15     |
| charGeometry  | 2421   | **9379** | **+6958** |

Big regression batch-wide. edu-002 went 21 → 5 ✓ (target fixed) but
consulate-002 exploded 0 → 223, gov-001 512 → 4635, bid-002 1635 → 3792.
**Rolled back** to the 0.5 em hardcode. Baseline restored to 6704/2863/2421.

### Root cause of the regression

The R116 reverse of `asiaAnsiGapMeasurer` was correct, but it is **not**
the measurer responsible for base space width — the normal space width
comes from `whiteSpaceMeasurer` (enum index **1**, class `b` in
`app-ready-common.5fec8cd2.chunk.en-US.js` at byte ~644435). Class `b`
does NOT simply return `measureChar(" ", font)` — it applies its own
formula that evidently produces `0.5 em` for most fonts regardless of
raw hmtx. That's why our current 0.5 em hardcode is surprisingly close
to WPS across the batch, and the raw-hmtx path undershoots most spaces
batch-wide.

### Chunk pointers for R118

- `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`
  - **whiteSpaceMeasurer** enum: byte 644435
  - Class `b` registration: `this.measurers[Q.whiteSpaceMeasurer]=new b`
    at byte ~645317
  - Class `b` constructor + measureChars body: **find it**. Likely near
    the `m` (normalCharMeasurer) class body. Grep for `function b(` or
    a constructor pattern `b=function(e){function t(){return e.call(this)||this}`
    similar to class P shown in R116.
- WPS setting `getDiffSBMB()` (see the `ie.prototype.load` slice) flips
  `g.bDiffSBMB=!this.doc.settings.getDiffSBMB()` — note the NEGATION.
  So `bDiffSBMB` in the measurer context is the OPPOSITE of the
  document setting "区分全半角". Need to verify which value phase1 samples
  resolve to.

### Plan for R118

1. **Reverse `whiteSpaceMeasurer` class `b`** body. Grep the chunk for
   class definitions near byte 645317, extract the measureChars formula.
2. Only then touch `line-breaker.ts:973-978`. The goal is to match
   WPS's whiteSpaceMeasurer formula (not the raw hmtx). The current
   `0.5 em` may be an approximation that breaks for Latin-heavy
   paragraphs — need to check what whiteSpaceMeasurer returns exactly.
3. Re-run batch-geometry-diff with each sub-change; rollback any
   net-negative charGeometry delta.

### Risk

The 0.5 em hardcode is LOAD-BEARING for ~8000 charGeometry mismatches
(feedback memory now quantified precisely: `9379 - 2421 = 6958` new
mismatches when removed without a proper replacement). Do not touch
this code path again without first having the `whiteSpaceMeasurer`
formula fully in hand.

## R119 (2026-04-14) — root cause confirmed: font-resolution drift

Research round; no code change. Batch unchanged at 6704 / 2863 / 2421.

### Smoking-gun diagnostic

Built `tools/dump-consulate002-space-font.ts` to probe the space glyph
in consulate-002 line 299:12 header (SimSun @ 24). Output:

```
pos=300 code=0x0020 ch=" " sz=24.00 family="华文宋体" rawWidth=6.0000 hardcoded0.5em=12.0000
```

WPS baseline `baselines/.../sample.geometry.wps.json` shows the same
space at **widthSum = 12**. So the line-breaker `0.5 em` hardcode is
not arbitrary — it exactly matches the WPS on-wire value. Our raw
measurer returns 6 (0.25 em) for the same glyph.

The drift is entirely a **font-resolution mismatch**:

- OW's `src/viewer/font/font-resolver.ts:207 resolveWpsRenderFamily`
  rewrites `宋体 / SimSun → 华文宋体`
- Our `WpsWebFontMetricsMeasurer.measureChar` path looks up the
  CDN-loaded 华文宋体 hmtx (space ≈ 0.25 em)
- The CDN 华文宋体 file has a genuinely narrower space than the
  Windows SimSun bundled with WPS (0.5 em)

### WPS font-width resolution chain (three tiers)

Reverse from `decompiled/beautified/doc_application_pc.dc05fd15.chunk.en-US.js`.

#### Tier 1 — base class canvas measurer (byte 389390)

```js
e.prototype.getCharWidth = function(t, n, i, a, o) {
  if (void 0 === o) o = e.defaultEmsize;  // 256
  var r = ir.a.getFontNameForRender(t);   // resolve family → render name
  this.ctx.font = "10px sans-serif";
  this.ctx.font = (i + " " + a + " " + o + "px " + r).trim();
  var s = Kn.a.isNoWidthSpace(n.charCodeAt(0)) ? "0" : n;
  var l = this.ctx.measureText(s).width;
  return l;
};
e.defaultEmsize = 256;
```

This is the fallback path — pure browser `ctx.measureText` at 256px
with the **resolved family name**. On Windows where SimSun exists as
a system font, the canvas gives the real SimSun space width directly.
This is the "Tier 1" fallback.

#### Tier 2 — cached family+char lookup (byte 391377)

```js
e.prototype.getCharWidth = function(e) {
  var t = String.fromCharCode(e);
  var n = this.getTextMeasure().tmEmSize;  // 256 for SimSun (module b98f)
  var i = function(e, t, n) {
    var i = vr[e];                          // vr = family→char→metrics cache
    if (i && i[t]) {
      var a = i[t];
      if (a.italic == n.italic && a.bold == n.bold) return a;
    }
    return null;
  }(this._family, t, {});
  if (i) return i.width / i.size * n;
  if (n != this._cacheEmSize) this._cache.clear();
  if (this._cache.has(t)) return this._cache.get(t);
  var a = this._measureTool.getCharWidth(this._family, t, "", "", n);
  this._cache.set(t, a);
  this._cacheEmSize = n;
  return a;
};
```

`vr` is a process-global `family → {char → {width, size, italic, bold}}`
cache populated ahead-of-time for the top few glyphs of each family.
When a hit exists it bypasses canvas entirely.

#### Tier 3 — parsed font-file hmtx (byte 400299)

```js
t.prototype.getCharWidth = function(t) {
  if (!this.fontData) return e.prototype.getCharWidth.call(this, t);
  var n = this.fontData.cmap.index(t);
  if (n <= 0) return e.prototype.getCharWidth.call(this, t);
  var i = this.fontData.hmtx.advanceWidths;
  console.assert(i.length, "fontface: advance length 0");
  if (0 === i.length) return 0;
  return n < i.length ? i[n] : i[i.length - 1];
};
```

This is the **true hmtx path**: only used when WPS has actually
downloaded, parsed, and attached the opentype font data (`this.fontData`
with `cmap.index()` and `hmtx.advanceWidths`). Returns the raw
advance in font-design-units, to be divided by `tmEmSize` later.

### Module b98f — SimSun's built-in metrics

Extracted from `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`
byte 1680800:

```js
b98f: function(e) {
  e.exports = JSON.parse('{"measure":{"tmAscent":220,"tmDescent":36,"tmHeight":294,"tmEmSize":256},"os2":{...},"range":[[32,127],...]}');
}
```

Critical observation: **module b98f has NO hmtx table**. Only
`measure` (TM metrics), `os2`, and `range`. So when WPS fontFace
wraps SimSun using b98f:

- `tmEmSize = 256` comes from b98f
- `getCharWidth(codePoint)` falls through to Tier 1/2 (canvas
  measureText on the resolved render name)

### OW divergence

OW's `src/viewer/font/wps-web-font-metrics-measurer.ts`:

- `WPS_BUILTIN_FONT_MEASURES` (lines 168-179) likewise stores only
  TM metrics for SimSun — matches WPS
- `measureChar` / `getLoadedFaceMatchForFont` then looks up an
  **actual loaded font face** keyed on the already-rewritten family
  (`font.family === "华文宋体"` after `resolveWpsRenderFamily`)
- The loaded face is a CDN 华文宋体 TTF with genuine hmtx, parsed
  and cached
- That 华文宋体 hmtx gives space advance ≈ 0.25 em

So OW is effectively running WPS's Tier-3 path (parsed hmtx) but
against the WRONG font file — we substitute CDN 华文宋体 for what
WPS would measure via Tier 1/2 (canvas with resolved render name).

### Why the 0.5 em hardcode works batch-wide

WPS's Tier-1 canvas measurement on Windows/Mac against the resolved
SimSun render name gives space ≈ 0.5 em consistently. The same
canvas-measure path for `华文宋体` via system fallback ALSO gives
≈ 0.5 em, because browsers' fallback for missing Chinese Ming fonts
uses the platform system Ming (PingFang SC, Songti SC, Microsoft
YaHei, etc.) all of which have 0.5 em space.

Our measurer bypasses this by using a downloaded 华文宋体 TTF,
which happens to have a physically narrower space. The hardcode
works because *every* CJK built-in family in OW resolves to a
CDN file with the same narrow-space issue.

### Next-round plan (R120+)

Two candidate narrow fixes, evaluate in sequence:

1. **Measurer-layer fix** (preferred): in
   `wps-web-font-metrics-measurer.ts measureChar`, when the
   requested (pre-rewrite) family is in `WPS_BUILTIN_FONT_MEASURES`
   AND the character is `U+0020 SPACE`, return
   `0.5 * sizePx` directly. This matches what WPS tier-1 canvas
   returns and is local to the measurer — line-breaker's
   SPACE branch can then use raw `measureChar` safely for the
   non-CJK case.
2. **Whitelist hardcode in line-breaker**: keep 0.5 em override
   only when `font.family` ∈ CDN CJK alias targets
   (华文宋体, PingFang SC, Microsoft YaHei-remapped, etc.);
   use raw `measureChar` for TNR / Arial / Calibri. This
   fixes edu-002 line 338 internal TNR spaces while preserving
   the batch-wide CJK win.

Option 1 is cleaner and also benefits any code path that calls
`measureChar` for SPACE outside line-breaker. Try it first.

### Open question: TNR `"T"` at +0.75 (edu-002 line 338 group 3)

Separate from space width. Even after fixing the internal spaces,
the leading `T` has width 13.03 vs WPS 12.28. Likely TNR `Ti`
kerning adjustment (negative pair kern) — investigate in R120
after space fix lands.

### Chunk pointers found this round

- `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`
  - Module `28ca6` family map (byte 362400): `{"宋体":r, SimSun:r,
    "Times New Roman":n("e7f6"), Arial:n("b51a"), ...}` where
    `r = n("b98f")` — all CJK built-ins share module b98f
  - Module `b98f` (byte 1680839): SimSun TM metrics JSON (no hmtx)
  - `m.prototype._measureChar` normalCharMeasurer call site
    (byte 619941): `r.getCharWidth(t.codePointAt(0))/o.tmEmSize*i.size`
- `decompiled/beautified/doc_application_pc.dc05fd15.chunk.en-US.js`
  - base fontFace `getCharWidth` (byte 389390) — Tier 1 canvas
  - cached fontFace `getCharWidth` (byte 391377) — Tier 2 cache+fallback
  - parsed fontFace `getCharWidth` (byte 400299) — Tier 3 hmtx

## R120 (2026-04-14) — measurer-layer override landed, line-breaker rollback

Baseline entering: 6704 / 2863 / 2421. Baseline after R120: same
(measurer path added, line-breaker hardcode reinstated).

### Code changes kept

`src/viewer/font/wps-web-font-metrics-measurer.ts`:

1. Added `isCjk: boolean` field to `LoadedWpsMetricsFace`, populated
   in `parseMetricsFace` from the manifest entry's `cjk` flag.
2. In `measureChar`, when `face?.isCjk && codePoint === 0x20` return
   `font.sizePx * 0.5` (half-em). For `codePoint === 0x3000` return
   `font.sizePx` (full em). This matches WPS tier-1 canvas measurement
   on CJK built-ins and replaces our narrow-space CDN fallback hmtx
   for the two whitespace codepoints only.

This change is CURRENTLY UNREACHED by the line-breaker path because
the line-breaker still overrides SPACE to 0.5 em unconditionally.
It is reachable by any future callsite that reads `measureChar` for
CJK whitespace directly, and it is a no-op regression-wise.

### Code changes rolled back

`src/viewer/layout/line-breaker.ts:973-978` — removing the 0.5 em
SPACE override regressed **+7 structural / +0 geometry / +685
charGeometry** batch-wide. Restored verbatim.

### Why the removal regressed

Per-char dump `tools/dump-edu002-line338.ts`:

```
pos=347 code=0x0020 " " sz=21.33 family="Times New Roman" rawWidth=5.3333
pos=351 code=0x0020 " " sz=21.33 family="Times New Roman" rawWidth=5.3333
pos=357 code=0x0020 " " sz=21.33 family="Times New Roman" rawWidth=5.3333
```

WPS baseline shows these at widthSum = 5.33 → **raw TNR hmtx matches**.
So for edu-002 line 338 the hardcode (giving 10.67) is objectively
wrong; removing it fixes that line.

But batch-wide the removal adds +685 char-geometry mismatches —
meaning roughly 340 other TNR/Arial/Calibri-style spaces across the
corpus flip from matching (with 0.5 em) to not-matching (with raw
hmtx). Something ELSE is compensating for the 0.5 em hardcode on
those spaces that this round did not uncover:

- Possibly WPS applies an auto-space gap (see `asiaAnsiGapMeasurer`
  class P at byte 628119) that adds `fontSize/getAdjCalcFactor()`
  per CJK↔Alpha boundary, and our OW line-breaker is not honoring
  that yet. The 0.5 em hardcode may be double-duty acting as both
  "space width" AND "CJK gap proxy".
- Possibly the `charScaleMeasurer` or `charSpacingMeasurer` widens
  spaces post-base, and raw-hmtx + those additions drifts further
  than hardcode + those additions.

### Next-round plan (R121)

Build a **space delta histogram**: for every space in every sample
where `OW.widthSum ≠ WPS.widthSum`, record
`(family, sizePx, rawWidth, wpsWidth, hardcodeWidth, surrounding chars)`.
Group by family+size. The picture should show:

- Cases where raw matches → keep raw (TNR/edu-002)
- Cases where 0.5 em matches → the hardcode is right; investigate
  whether it's truly 0.5 em or coincidental with WPS's actual width
- Cases where neither matches → WPS pipeline has an extra pass
  (asiaAnsiGap, charSpacing, etc.) that we're missing

Only after the histogram is clean can we craft a fix that reduces
the net char-geometry count. **Do not touch the line-breaker
hardcode again without this histogram in hand.**

### Deferred

The TNR "T" +0.75 width drift (group 3 of edu-002 line 338) is still
present, likely a TNR "Ti" kerning pair. Separate bug from spaces;
address only after space path is clean.
