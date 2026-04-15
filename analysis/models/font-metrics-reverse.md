# WPS Web Font Metrics Reverse-Engineering

Chunks referenced: `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`,
`decompiled/beautified/doc_application_pc.dc05fd15.chunk.en-US.js`.

## 1. Built-in font metric table (module `28c7`)

Chunk: `app-ready-common.5fec8cd2.chunk.en-US.js` starting at byte `361606`
(the `"28c7"` module entry). Exports class with the static methods used by
every `getTextMeasure` lookup:

```js
"28c7": function(e, t, n) {
  var i = n("9f1c"), r = n("b98f");
  var o = {
    "宋体": r,
    SimSun: r,
    "Times New Roman": n("e7f6"),
    Arial: n("b51a"),
    "仿宋_GB2312": { measure: { tmAscent: 220, tmDescent: 36, tmHeight: 294, tmEmSize: 256 } },
    BatangChe:    { measure: { tmAscent: 879, tmDescent: 145, tmHeight: 1117, tmEmSize: 1024 } },
    "楷体_GB2312": { measure: { tmAscent: 220, tmDescent: 36, tmHeight: 294, tmEmSize: 256 } },
    "文星标宋":   { measure: { tmAscent: 820, tmDescent: 204, tmHeight: 1177, tmEmSize: 1024 } }
  };
  var a = n("d131"), s = o.SimSun;
  var c = function () { function e() {} return e; }();
  e.getTextMeasure   = function(e) { return o[e]?.measure; };
  e.defaultTextMetrics = function() { return s.measure; };   // falls back to SimSun
  e.getOS2           = function(e) { return o[e]?.os2; };
  e.getUnicodeRanges = function(e) { return o[e]?.range; };
  e.isCJKFont        = function(e) { return i.b(e); };
  e.isSymbolFont     = function(e) { return a.a.isSymbolFontFamily(e); };
  e.hasKerning       = function(e) { return !!o[e]?.kern; };
  e.getKerning       = function(e, t, n) { return o[e]?.kern?.[`${t}-${n}`] || 0; };
}
```

Hardcoded `measure` values (byte offsets inside the same chunk):

| Family          | tmAscent | tmDescent | tmHeight | tmEmSize | module |
|-----------------|----------|-----------|----------|----------|--------|
| SimSun / 宋体    | 220      | 36        | 294      | 256      | `b98f` @ 1680921 |
| Times New Roman | 1825     | 443       | 2355     | 2048     | `e7f6` @ 2021903 |
| Arial           | 1854     | 434       | 2355     | 2048     | `b51a` @ 1635523 |
| 仿宋_GB2312     | 220      | 36        | 294      | 256      | inline @ 361822 |
| BatangChe       | 879      | 145       | 1117     | 1024     | inline @ 361882 |
| 楷体_GB2312     | 220      | 36        | 294      | 256      | inline @ 361948 |
| 文星标宋        | 820      | 204       | 1177     | 1024     | inline @ 362008 |

Notable: `tmHeight ≠ tmAscent + tmDescent` for TNR (2355 vs 2268, delta 87) and
Arial (2355 vs 2288, delta 67). For SimSun/仿宋_GB2312/楷体_GB2312 the height is
`tmAscent + tmDescent + floor(0.15 * (a + d) + 0.5)` (external line gap, see
§ 3). For BatangChe and 文星标宋 the values are chosen empirically.

## 2. CDN-loaded `FontFace.getTextMeasure` (module @ byte 398400)

Chunk: `doc_application_pc.dc05fd15.chunk.en-US.js` around byte `398400`. This
is the subclass (`t = ... extends _r`) used for fonts loaded from the CDN
metric cache.

```js
t.prototype.getTextMeasure = function () {
  e.prototype.getTextMeasure.call(this);
  var t = fr.a.getTextMeasure(this._family);   // module 28c7 table lookup
  if (t) return t;                               // <-- EARLY RETURN for built-ins

  var n = this.fontData.os2;
  t = {
    tmAscent: n.usWinAscent,
    tmDescent: n.usWinDescent,
    tmHeight: n.usWinAscent + n.usWinDescent,
    tmEmSize: this.fontData.head.unitsPerEm
  };

  var i = n.usWinAscent, a = n.usWinDescent;
  if (n.usWinAscent < n.usWinDescent && 32768 & n.usWinDescent) a = -a;

  if (this.isCJK()) {
    var o = 0.2996 * (n.usWinAscent + n.usWinDescent) / 2;
    t.tmAscent  = wr(n.usWinAscent);
    t.tmDescent = Math.abs(wr(n.usWinDescent));
    t.tmHeight  = t.tmAscent + t.tmDescent + o;
  } else if (128 & n.fsSelection) {             // USE_TYPO_METRICS flag
    t.tmAscent  = wr(n.sTypoAscender);
    t.tmDescent = Math.abs(wr(n.sTypoDescender));
    t.tmHeight  = t.tmAscent + t.tmDescent + n.sTypoLineGap;
  } else {
    if (i > wr(n.usWinAscent)) {
      t.tmAscent = i; t.tmDescent = Math.abs(a);
    } else if (i == wr(n.usWinAscent)) {
      t.tmAscent = i; t.tmDescent = Math.max(Math.abs(a), Math.abs(wr(n.usWinDescent)));
    } else {
      t.tmAscent  = wr(n.usWinAscent);
      t.tmDescent = Math.abs(wr(n.usWinDescent));
    }
    t.tmHeight = t.tmAscent + t.tmDescent;
  }

  t.tmHeight = Math.floor(t.tmHeight);
  return t;
};
```

### Key consequences

1. **Built-ins always use hardcoded measures.** Even though the CDN metric file
   is loaded for TNR/Arial/SimSun etc. (to get `cmap`, `hmtx`, kerning, glyph
   widths), the `tm*` values are never recomputed from os2. WPS trusts the
   module-`28c7` table.
2. For TNR/Arial the hardcoded `tmHeight` is ~1.15 × `unitsPerEm`, which yields
   the browser "normal" line height. Reading os2 directly as we do gives
   `usWinAscent + usWinDescent = 2268/2288`, missing the external line gap
   (delta 87/67 em units).
3. `wr(...)` appears to be a rounding/clamping helper — treat it as identity
   for signed 16-bit values (range ±32k). `usWinDescent > 32768` with the high
   bit set gets sign-flipped via `a = -a`.

## 3. `measureChars` consumer (text layout)

Chunk: `app-ready-common.5fec8cd2.chunk.en-US.js` byte `615932`.

```js
t.prototype.measureChars = function (e, t, n, i, r) {
  var o = t[i], a = e.fontArg, s = e.sFontFace;
  var c = s.getTextMeasure();
  var l = a.size, u = c.tmEmSize || 1;
  var h = s.isCJK();
  var d = e.fontService.getFontFamily(e.fontArg.fid);
  window.APP.isMobileMode() && !d.isSysFont && (h = false);

  var f = c.tmAscent, p = c.tmHeight, g = c.tmDescent;
  var _ = 0, m = 0, v = 0;

  if (h) {
    _ = 0.15 * (f + g);
    if (!e.useWord97LineBreakRule) _ = Math.floor(_ + 0.5);
    p = 2 * _ + f + g;           // CJK recomputes tmHeight
    v = _;                        // external padding
  } else {
    v = p - f - g;                // non-CJK external padding
  }

  var y = e.vertAlignMode;
  m = ("alphabetic" == y || y == 0 || y == 4) ? v + f
    : ("top"        == y || y == 1)           ? v
    : ("middle"     == y || y == 2)           ? 0.5 * p
    : ("bottom"     == y || y == 3)           ? (h ? p - 0.25 * g - _ : p - 0.5 * g)
    : v + f;

  var b = l * f / u;                 // measureAscent
  var w = l * g / u;                 // measureDescent
  return o.metrics = {
    ascent:  f = l * m / u,          // baseline position scaled
    height:  p = l * p / u,
    descent: g = p - f,
    measureAscent: b,
    measureDescent: w,
    external: v * l / u,
    fontSize: l
  };
};
```

Our `deriveAdjustedWpsMetrics` / `deriveWpsTextMeasure` mirror this shape, but
the inputs (`tmAscent/tmDescent/tmHeight`) must come from the same source WPS
uses. For built-ins that means the hardcoded module-`28c7` table, not os2.

## 4. Legacy native `.bin` reader (unused by web)

Chunk: `doc_application_pc.dc05fd15.chunk.en-US.js` byte `269600` (class `Fa`,
constants `Oa/Aa/Ea/Ia`).

`Fa.fromBinary` reads the native `WPSFM1.0` font metric blob with precomputed
`nEMSize / nAscent / nDescent / nHeight / nUnderlinePos / nUnderlineWidth /
nDescentPading / nDeletionPos / nDeletionWidth / nAscender / nDescender /
nLineGap` plus a full OS/2 struct. The web build ships JSON files instead
(`*.ttf.0.json` with `{cmap, header, hmtx, name, os2, version}`) so this reader
is dead code on web. The field list is useful as a template for fields WPS
considers part of "a full font metric record"; the web path derives these from
OS/2 via `getTextMeasure`.

## 5. Family-keyed em hardcoding for glyph bold scale

Chunk: `doc_application_pc.dc05fd15.chunk.en-US.js` byte `395000` (inside the
FontFace subclass, right above `getScaleWidth`). `_glyphBoldSacleWidth` dispatches
on hardcoded em values keyed on `this._family`:

```js
var ur = { FZHTGBK: ..., EMSize256: ..., EMSize1000: ..., EMSize2048: ... };
e.prototype.getScaleWidth = function(e, t, n) {
  if (t > 200 || !n) return this._getScaleWidth(e, t);
  if (t < 1) return 0;
  var i = 0;
  if ("方正黑体_GBK" == this._family)
    i = this._glyphBoldSacleWidth(ur.FZHTGBK, t - 1);
  if (new Set(["楷体_GB2312","宋体","仿宋","黑体","隶书","新宋体",
               "方正仿宋_GBK","方正小标宋简体","方正楷体_GBK","方正美黑_GBK",
               "方正大标宋简体","方正姚体","方正舒体"]).has(this._family))
    i = this._glyphBoldSacleWidth(ur.EMSize256, t - 1);
  if (new Set(["华文宋体","华文行楷","华文仿宋"]).has(this._family))
    i = this._glyphBoldSacleWidth(ur.EMSize1000, t - 1);
  if (new Set(["微软雅黑","等线"]).has(this._family))
    i = this._glyphBoldSacleWidth(ur.EMSize2048, t - 1);
  if (0 == i) i = this._getScaleWidth(e, t);
  return i;
};
```

### Key consequences

- For CJK families in the `EMSize256` set (including **SimSun / 宋体 / 新宋体 /
  仿宋 / 楷体_GB2312**), WPS always backs the family with an em=256 face. The
  glyph-width math assumes em=256 regardless of whatever CDN manifest alias you
  pick. Aliasing `宋体` → `华文宋体` (em=1000) in the font loader is incorrect
  — it yields glyph-width math keyed on the wrong em.
- For `华文宋体 / 华文行楷 / 华文仿宋`, em=1000 is hardcoded.
- For `微软雅黑 / 等线`, em=2048 is hardcoded.

Combined with § 2, this means SimSun/宋体 **always** use `{tmAscent:220,
tmDescent:36, tmHeight:294, tmEmSize:256}` for tm metrics AND em=256 for glyph
widths. Our `WPS_BUILTIN_FONT_MEASURES` table mirrors module `28c7` and is
keyed by the **original requested family** (alias name), not by the remote CDN
family, because `this._family` in the obfuscated code holds the original
requested name (see `updateData(e, t, n) { this._family = e }` in the same
chunk around byte 398100).

### Empty-line `\r` vertical math

For an empty TextLine (single paraMark `\r`), WPS sizes the line using the
paraMark's chpx font at its natural padded metrics. For TNR sz 12 this is
`2355 / 2048 × 12 = 13.80pt` total height with baseline `1912 / 2048 × 12 =
11.20pt`. No `1.15 ×` multiplier is applied — the 1.15 *is already baked into*
`tmHeight = 2355` relative to `usWinAscent + usWinDescent = 2268`.

Our `document-layouter.ts::computeRenderableHeaderFlowBands` currently uses
`measuredHeight × 1.15 / × 0.8` as an approximation. This matches CJK SimSun
within ~0.2pt (256 × 1.15 = 294.4 vs the true 332 → off by ~12% but scaled to
~0.2pt at sz 12) but for TNR sz 12 produces `13.29 × 1.15 = 15.28pt` instead
of the true 13.80pt (a ~1.5pt over-estimate).

**Regression reproducer (2026-04-14 R113 attempt, reverted):**

Naive replacement with `targetHeight = line.ascent + line.descent; baseline =
line.ascent` fixes 311:1 TNR but regresses 299:12 CJK 宋体 Bold by
`+3.82pt (h 31.13 → 34.95)` and `+3.00pt (baseline 24.19 → 27.19)`.

The regression proves line 299:12 DOES enter the renderable header flow branch
(`spacing.rule = auto`, `value = 240`), so conditional gating must happen
inside `computeRenderableHeaderFlowBands`, not outside it.

Expected values (from WPS module 28c7, scaled by sz/em):

| Line | Font | Size | a (padded) | d (padded) | total h | baseline (top) |
|------|------|------|-----------:|-----------:|--------:|---------------:|
| 299:12 | SimSun Bold | 24 | 24.19 | 6.94 | 31.13 | 24.19 |
| 311:1 (empty) | Times New Roman | 12 | 11.20 | 2.60 | 13.80 | 11.20 |

Observed under current `×1.15 / ×0.8` formula:

| Line | formula h | formula baseline | delta vs expected |
|------|----------:|-----------------:|-------------------|
| 299:12 | 24 × 1.15 = 27.60 | 22.08 | but OBSERVED 30.92 / 24.73 |
| 311:1 | 13.29 × 1.15 = 15.29 | 12.23 | matches observed (diff +1.61/+1.15) |

Line 299:12 observed 30.92 ≠ formula 27.60 → 299:12 does NOT actually execute
the `measuredHeight × 1.15` path in the pre-change baseline. Investigation
needed: either `computeRenderableHeaderFlowBands` returns null for 299:12 (e.g.
papx.lineSpacing has rule "singleLine" not "auto"), and 299:12 uses the regular
`computeLineVerticalBands` path with `naturalHeight = line.ascent+line.descent
= 30.92` (a 0.21pt rounding away from true 31.13), OR `line.ascent/descent` for
299:12 are not 24.19/6.94 but some truncated value (6.73 descent would match).

Next step: instrument `computeRenderableHeaderFlowBands` caller to log whether
renderableBands is null for 299:12, and what line.ascent/descent/measureAscent
actually are. Path: `src/viewer/layout/document-layouter.ts:2170-2180`.

### R113 landed fix (2026-04-14)

Narrowly gated `computeRenderableHeaderFlowBands` to pick the smaller of
`paddedNatural = line.ascent + line.descent` vs `measuredHeight × 1.15`. For
non-CJK built-ins the padded height (already includes the 1.15 external leading
baked into module-28c7 `tmHeight`) is always less than `measuredHeight × 1.15`,
so TNR sz 12 empty line gets 13.80pt / 11.20pt baseline (exact match). For CJK
lines under the current alias rewrite pipeline, padded is em=1000 inflated
(~1.30× measureSum), so `paddedNatural > scaledMeasure` → fallback keeps the
old `×1.15 / ×0.8` branch.

Result: consulate-002 311:1 delta 1.61/1.15 → 0/0. No regression on 299:12
(still uses scaledMeasure = 26.88 × 1.15 ≈ 30.91 within 0.22pt of expected
31.13). Net geometry 2865 → 2863.

**Deferred deep root cause**: the upstream bug is that
`font-resolver.ts:207` rewrites `宋体/SimSun → 华文宋体` via
`resolveWpsRenderFamily`, making the measurer look up the CDN 华文宋体 entry
(em=1000) instead of the SimSun override entry (em=256) in
`loadedAliasMetrics`. Both entries are preloaded, but
`getLoadedFaceMatchForFont` keys on the rewritten family. WPS's own
`this._family` stays as the original requested name (see § 5); our
render-family rewrite must be deferred to CSS output (`svg-page-renderer.ts:92`
already applies it at render time). Deferred because removing the rewrite
forces updates to `font-resolver.test.ts` (4 asserts) and risks regressing
samples where `measureSum × 1.15` currently compensates for the em-inflation.

## 7. asiaAnsiGapMeasurer — auto-spacing gap between CJK and Latin

**Chunk**: `app-ready-common.5fec8cd2.chunk.en-US.js`
**Enum**: `asiaAnsiGapMeasurer = 5` (byte ~644625)
**Class**: `P` (registered via `this.measurers[Q.asiaAnsiGapMeasurer] = new P`
at byte ~645500, measureChars body at ~628000–628900)

### Gap formula

```
gap = fontArg.size / getAdjCalcFactor(fontFace, bDiffSBMB)
    ≈ fontSize / 4                               (when bDiffSBMB=true)
```

`getAdjCalcFactor` definition at byte ~618565:

```js
e.getAdjCalcFactor = function (fontFace, bDiffSBMB) {
  if (bDiffSBMB) return 4;
  var em = fontFace.getTextMeasure().tmEmSize;
  var avg = fontFace.getAvgCharWidth();
  return (em <= 0 || avg <= 0) ? 4 : 2 * em / avg;
};
```

For `bDiffSBMB=true` (Word97-compat docs, default) the factor is a fixed **4**,
so the gap is **1/4 em = 0.25 × fontSize**. For TNR sz 21.33 → 5.33pt.

If the prev glyph group is in `isLowerAlphaSmallCaps()`, gap is further
multiplied by **0.8**.

### Trigger condition (glyph-group pair walk)

The measurer iterates pairs `(prev, curr)` of visible glyph groups. For each
pair, it calls an inner `l(pos, prev, curr)`:

```js
var s = r.getCharCode(pos + prev.len - 1);   // last char code of prev
var c = r.getCharCode(curr.begin);            // first char code of curr
var asiaAnsi = bAdjAsiaAnsiSpace && (
  (prev.charInfo.isRealAsia &&
     (curr.charInfo.isAlpha || isSpecialAlpha(c))) ||
  ((prev.charInfo.isAlpha || isSpecialAlpha(s)) &&
     curr.charInfo.isRealAsia)
);
var asiaNum = !asiaAnsi && bAdjAsiaNumSpace && (
  (isRealAsia(s) && curr.charInfo.isDigit) ||
  (prev.charInfo.isDigit && isRealAsia(c))
);
```

Only one side is checked at a time (the gap is attached to the prev group's
last mi, extending its `.width`, `.charLineHeaderWidth`, `.lineHeaderWidth`).

### `isSpecialAlpha`

Definition at byte 322789:

```js
isSpecialAlpha: function (e) { return 1046 == e; }   // U+0416 only (Cyrillic Ж)
```

Narrow — effectively does not affect space handling. That means spaces rely
on `prev.charInfo.isAlpha` being true to trigger the alpha-side branches,
i.e., WPS's glyph-group classifier marks pure-space groups as alpha.

### Per-sample validation (edu-002 line 338:28 center)

Line text (groups 3–12): `T imes " " N ew " " R oman " " 小五号`.

| groups | boundary | charInfo check | branch | gap |
|:------:|:---------|:---------------|:-------|-----|
| 5 (" ") | `imes` ↔ `" "` ↔ `New` | alpha↔alpha | none | 0 |
| 8 (" ") | `New` ↔ `" "` ↔ `Roman` | alpha↔alpha | none | 0 |
| 11 (" ") | `Roman` ↔ `" "` ↔ `小` | alpha↔asia | Branch B | 5.33 |

Raw hmtx for TNR space = `910/2048 × 21.33 = 5.33`. WPS baselines:
group 5 = 5.33, group 8 = 5.33, group 11 = **10.67** = `5.33 + 5.33`.

**OW** currently hardcodes `font.sizePx * 0.5 = 10.67` for every space at
`line-breaker.ts:973-978`, which only coincidentally equals the WPS sum at the
CJK-boundary case. Non-boundary spaces render 5.34pt too wide.

### Planned fix (R117)

1. Delete `line-breaker.ts:973-978` space-width override.
2. Relax the `char !== TAB && char !== SPACE` guard at `line-breaker.ts:1055`
   to `char !== TAB`.
3. Inside the adjusted branch: when `char === SPACE`, treat the current char
   as alpha and peek `text[pos-1]` / `text[pos+1]`; if either neighbour is
   `isRealAsia`, add `fontSize / 4` to `charWidth` of the space.
4. Re-run `bun tools/geometry/batch-geometry-diff.ts` after each step; rollback
   any net-negative charGeometry delta per `feedback_space_width_hardcode`.

## 8. whiteSpaceMeasurer — space minWidth adjustment (NOT width)

**Chunk**: `app-ready-common.5fec8cd2.chunk.en-US.js`
**Enum**: `whiteSpaceMeasurer = 1` (byte 644435)
**Class**: `b` (registered `this.measurers[Q.whiteSpaceMeasurer]=new b` at
byte ~645337)
**measureChars body**: byte **623372** (module `"3e0e"` starting at byte
614837; class order in module: base `l` → `u` textHeight → `m` normalChar
→ **`b` whiteSpace** → `T` fontChoose → `P` asiaAnsiGap → ...)

### Code

```js
t.prototype.measureChars = function (e, n, i, r, o) {
  var a = n[r];                       // glyph group
  var s = i[r];                       // glyph pos
  var c = a.chpx;
  if (1 == a.len && !c.getPropVal("o_math")) {
    if (!a.isHidden() && !a.isRevisionHidden()) {
      var h = o.getCharCode(s);
      if ((d.a.isNormalSpace(h) || d.a.isFullWidthSpace(h)) &&
          (!e.bDiffSBMB || !d.a.isFullWidthSpace(h))) {
        var f = o.getMi(s);
        if (!e.bKashidaAdjustify && !a.isComplex()) {
          var l = false, u = 0;
          if (!e.bWordWrap && !l) {
            l = true;
            u = _.getAdjCalcFactor(e.fontFace, e.bDiffSBMB);
          }
          if (e.bDiffSBMB) {
            if (e.bAppIsFELanguage || e.bUseFELayout || e.bDefaultFEFontIsCJKFont) {
              if (!e.bWordWrap && _.betweenWestWriteLetters(a, r, n, i, o)) {
                f.minWidth = Math.min(f.minWidth, e.fontArg.size / u);
              } else {
                this.adjSpaceWidthPolicyInUse.adjSpaceWidth(f, e.fontArg.size);
              }
            } else if (!e.bWordWrap) {
              f.minWidth = Math.min(f.minWidth, e.fontArg.size / u);
            }
            if (!e.bWordWrap && e.useWord97LineBreakRule && a.isCJKFont() &&
                t.supportCompress(e.fontArg.family) &&
                _.followWestWriteLetters(a, r, n, i, o)) {
              f.minWidth = Math.min(f.minWidth, e.fontArg.size / u);
            }
          } else if (!e.bWordWrap) {
            f.minWidth = Math.min(f.minWidth, e.fontArg.size / u);
          }
          t.adjBold(e, f);
        }
      }
    }
  }
};

// supportCompress — Latin-ish fonts skip compression
t.supportCompress = function (family) {
  var skip = ["Microsoft JhengHei", "PMingLiU", "MingLiU", "Arial Unicode Ms"];
  return skip.indexOf(family) < 0;
};
```

### Key insight

This measurer **only modifies `f.minWidth`**, never `f.width`. Space
base width comes from `normalCharMeasurer` (class `m`, module `"3e0e"`,
measureChars body at byte 621329) which uses raw hmtx via
`_measureChar(e, t, n) = n ? getTextWidth(t)/tmEmSize*size : getCharWidth(codePointAt)/tmEmSize*size`.

So per WPS itself: space **f.width = raw hmtx** (e.g. TNR 0.25 em at
sz 21.33 → 5.33pt), then only the **minWidth** (line-justify floor) is
tightened to `fontArg.size / getAdjCalcFactor ≈ size/4` for CJK/FE docs.

### Implication for R117 regression

OW's `line-breaker.ts:973-978` hardcodes **width** = `fontSize * 0.5`,
not minWidth. That deviates from WPS. Removing it and using raw hmtx
(R117 attempt) dropped edu-002 mismatches but regressed batch-wide by
~6958. The batch regression must therefore come from **font resolution
drift**, not from a missing width adjustment: our per-font
`measureChar` returns different values than WPS's runtime measurer for
the same (char, family, size) triple on many samples. The R117 delta
exposed this drift; the 0.5-em hardcode had been masking it.

### Pipeline order (registry `ie.prototype.load`, byte ~647800)

```
fontChooseMeasurer
textSymbolMeasurer
if (P || I): textHeightMeasurer, advancePosMeasurer
if (I || P): charScriptMeasurer
capsCharMeasurer
normalCharMeasurer       // sets f.width via raw hmtx (class m, 621329)
whiteSpaceMeasurer       // tightens f.minWidth only (class b, 623372)
asiaAnsiGapMeasurer      // adds fontSize/getAdjCalcFactor to f.width
                         //   at CJK↔Latin boundaries (class P, 628119)
kerningMeasurer
charScaleMeasurer
charSpacingMeasurer
charAndLineGridSpacingMeasurer
adjPuncMeasurer
adjEmphasisMeasurer
fitTextMeasurer
```

### Next-round plan

Do **not** touch `line-breaker.ts:973-978` until font resolution drift
is audited. Concretely:

1. Pick 3 samples that exploded in R117 (consulate-002, gov-001,
   bid-002). Dump per-space: (family resolved in OW, family resolved
   in WPS-hypothetical, OW raw hmtx, WPS expected widthSum).
2. Determine which fonts diverge — almost certainly the CJK-aliased
   families (`宋体 → 华文宋体`, `微软雅黑 → PingFang SC`, etc.) where
   WPS uses the ORIGINAL requested family's metrics while we use the
   rewritten CDN family's metrics.
3. Once the font-resolution mapping for SPACE is correct, repeat R117
   (raw hmtx from resolved font + asiaAnsiGap), expect the space
   charGeometry bucket to converge.

## 8.5 R119 — three-tier `getCharWidth` chain confirmed

Reverse target: `decompiled/beautified/doc_application_pc.dc05fd15.chunk.en-US.js`.
Grep pattern `getCharWidth=function` yielded three hits (bytes 389390,
391377, 400299), each one method on a different fontFace class in the
inheritance chain.

### Tier 1 — base class, canvas `measureText` (byte 389390)

```js
e.prototype.getCharWidth = function(t, n, i, a, o) {
  if (void 0 === o) o = e.defaultEmsize;   // 256
  var r = ir.a.getFontNameForRender(t);    // resolve family → real render name
  this.ctx.font = "10px sans-serif";
  this.ctx.font = (i + " " + a + " " + o + "px " + r).trim();
  var s = Kn.a.isNoWidthSpace(n.charCodeAt(0)) ? "0" : n;
  var l = this.ctx.measureText(s).width;
  this.ctx.font = this.defaultBrowserMeasureFont;
  this.ctx.measureText("A");
  return l;
};
e.defaultEmsize = 256;
```

Always-available fallback. Asks the browser to measure a single glyph
at `256px <resolved family name>`. Browser font substitution kicks in
if the family is missing — i.e. for 宋体 on a Mac without SimSun, the
browser falls back to Songti SC / PingFang / system Ming, all of which
have **0.5 em space**, not 0.25 em.

### Tier 2 — cached family+char lookup (byte 391377)

```js
e.prototype.getCharWidth = function(e) {
  var t = String.fromCharCode(e);
  var n = this.getTextMeasure().tmEmSize;   // b98f → 256 for SimSun
  var i = /* look up vr[family][char] */;
  if (i) return i.width / i.size * n;
  if (n != this._cacheEmSize) this._cache.clear();
  if (this._cache.has(t)) return this._cache.get(t);
  var a = this._measureTool.getCharWidth(this._family, t, "", "", n);
  this._cache.set(t, a);
  this._cacheEmSize = n;
  return a;
};
```

`vr` is a process-global `{family: {char: {width, size, italic, bold}}}`
precomputed cache. On miss it delegates to `_measureTool.getCharWidth`
(a tier-1 instance). Results are re-cached per-face.

### Tier 3 — parsed font-file hmtx (byte 400299)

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

Only activates when `this.fontData` is an actual parsed opentype with
`cmap.index()` + `hmtx.advanceWidths`. Both a missing `fontData` and a
zero cmap index fall through to the tier-1 base class, preserving the
canvas safety net.

### How SimSun/宋体 actually resolves in WPS

Module `28ca6` family map
(`decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js` byte 362400):

```js
var r = n("b98f");
var o = {
  "宋体": r, SimSun: r,
  "Times New Roman": n("e7f6"),
  Arial: n("b51a"),
  "仿宋_GB2312": { measure: { tmAscent: 220, tmDescent: 36, tmHeight: 294, tmEmSize: 256 } },
  ...
};
```

Module `b98f` (byte 1680839):

```js
b98f: function(e) {
  e.exports = JSON.parse('{"measure":{"tmAscent":220,"tmDescent":36,"tmHeight":294,"tmEmSize":256},"os2":{...},"range":[...]}');
}
```

**Key finding**: module `b98f` contains only `measure` (TM metrics) +
`os2` + `range`. **No `hmtx` table**. So when WPS wraps SimSun:

- TM metrics (tmEmSize = 256) come from b98f
- `getCharWidth()` falls through Tier-3 → Tier-1 because `this.fontData`
  is unset for bundled descriptors
- The character advance comes from the browser's canvas measuring a
  256px rendering of the resolved render name

On any platform with a real CJK Ming font installed (Windows SimSun,
Mac Songti, mobile PingFang, YaHei fallback), that canvas measurement
returns a **0.5 em** space — which is exactly what our WPS baselines
capture.

### OW drift

`src/viewer/font/wps-web-font-metrics-measurer.ts`:

- `WPS_BUILTIN_FONT_MEASURES` (lines 168-179) stores only TM metrics
  for SimSun / 宋体 — matches b98f exactly
- `measureChar` keys on `font.family` after `resolveWpsRenderFamily`
  has rewritten `宋体 → 华文宋体`, and looks up an actually-loaded
  CDN 华文宋体 TTF
- That CDN TTF has physically ~0.25 em spaces because it's an
  open-source derived Ming font with narrower advance widths

Effectively we are running **WPS tier-3 (parsed hmtx)** against the
**wrong font file**. The 0.5 em hardcode in `line-breaker.ts:973-978`
is a workaround that matches what WPS tier-1 canvas would return.

### Fix directions (for R120+)

Do **not** patch `line-breaker.ts` blindly. Two options:

1. **Measurer-layer override (preferred)**: in
   `wps-web-font-metrics-measurer.ts measureChar`, when the requested
   family matches a `WPS_BUILTIN_FONT_MEASURES` entry AND the char is
   `U+0020`, short-circuit to `0.5 * font.sizePx`. This mimics WPS
   tier-1 for built-ins without changing the ordinary hmtx path for
   Latin fonts. Line-breaker's SPACE branch can then drop the
   hardcode and use `measureChar(" ", font)` directly — TNR spaces
   will go through Tier-3 (real CDN hmtx) and match 0.25 em for the
   edu-002 TNR case.
2. **Line-breaker whitelist**: keep the 0.5 em hardcode only when
   `font.family` ∈ CDN CJK alias targets (华文宋体, PingFang SC,
   Microsoft YaHei remap…). Simpler but leaks resolver knowledge
   into line-breaker.

Option 1 keeps the layering clean and directly matches WPS's actual
resolution chain.

## 8.6 R121 — histogram-driven classification of 422 phase1 spaces

See `analysis/issues/topics/space-width-histogram.md` and
`.json` for raw data produced by `tools/space-width-histogram.ts`.

Summary of the 29 outliers (spaces where wps ≠ raw AND wps ≠ 0.5 em):

- **18** in edu-003 title (×9 @ 29.33 px) and gov-003 form lines (×9 @ 18.67 px).
  All `华文宋体`. WPS renders at ≈ 0.25 em (exactly `raw / 2`). Hypothesis:
  in WPS these resolve to SimSun/宋体 module `b98f` which has no hmtx, so
  Tier-3 fails and `getCharWidth` falls to Tier-1 `canvas.measureText` which
  on Chrome/macOS returns ≈ 0.25 em for a system-substituted SimSun space.
  OW currently rewrites SimSun → 华文宋体 via `REMOTE_FONT_ALIASES`, getting
  the CDN's 0.5 em hmtx and overshooting by 2×.
- **5** Times New Roman mixed-Latin-context in edu-001/edu-002 — raw TNR CDN
  hmtx ≈ 0.25 em matches WPS; correctly matches the `betweenWestWriteLetters`
  ratio-1 branch in `whiteSpaceMeasurer` class `b`.
- **3** `Times New Roman @ 24` in gov-002 — wps = 4.68, raw = 6 (CDN),
  hardcode = 12. WPS has a narrower TNR than our CDN alias.
- **3** sub-pixel rounding ties (`新宋体@48`, `汉仪仿宋KW@34.67`) — <0.1 px
  drift, within noise of tolerance widening.

**whiteSpaceMeasurer class `b`** (app-ready-common byte ~640500):
```js
t.measureSpacingRatio = function(e,t,n,i,r,o){
  if(t.isVisible() && !t.isComplex()){
    ...
    e.bHaveAsiaAnsiAdj && this.addSpacingRatio(u, .5);
    var s = o.getCharCode(a);
    if (d.a.isLineBreak(s)) return;
    if (e.bDiffSBMB) {
      if (e.bUseCJKFont || e.bPuncSpec && d.a.isPunc(s))
        return void (_.isKanaSpec(e.fontFace, s)
          ? this.addSpacingRatio(u, 1)
          : this.addSpacingRatio(u, 2));
      if (d.a.isNormalSpace(s))
        return !e.bWordWrap && _.betweenWestWriteLetters(t,n,i,r,o)
          ? void this.addSpacingRatio(u, 1)
          : void this.addSpacingRatio(u, 2);
    }
    this.addSpacingRatio(u, 1);
  }
}
```

Note: `spacingRatio` is ONLY consumed by the fit-text feature in
`doc_viewupdater` at byte ~127200 (`_makesureMiSpacingRatio`, `increaseSpacing`)
inside FitText paragraphs. So the ratio is **not** a general space-width
multiplier — `whiteSpaceMeasurer` does **not** affect regular space widths.
The whole class is only active inside `fitTextId` paragraphs, gated by:

```js
t.prototype.measureChars = function(e,n,i,r,o){
  if (e.fitTextId) {
    var a = n[r];
    t.measureSpacingRatio(e,a,r,n,i,o),
    t.measureMinWidth(a,r,i,o)
  }
}
```

So the space-width regime IS actually:
1. `getCharWidth` returns a raw width per the Tier-1/2/3 chain based on the
   resolved font family;
2. `asiaAnsiGapMeasurer` class `P` (app-ready-common byte ~626000) adds
   `fontSize/getAdjCalcFactor(fontFace, bDiffSBMB)` at CJK↔Alpha boundaries
   (this lives on `mi.asiaAnsiGap`, and is added to `mi.width`,
   `mi.charLineHeaderWidth`, `mi.lineHeaderWidth`);
3. FitText does its own adjustment via `spacingRatio` only when `fitTextId`
   is set on the paragraph.

That makes (1) the dominant factor for the gov-003/edu-003 discrepancy —
the resolved family must be the SimSun module (no hmtx, Tier-1 canvas
fallback ≈ 0.25 em) in WPS, and the 华文宋体 CDN (0.5 em hmtx) in OW.

### Proposed R122 fix direction

Split the OW measurer path:
- If the chpx font family canonicalizes to SimSun/宋体 (i.e. OW receives
  `w:eastAsia="SimSun"` directly, not via a theme that rewrites the font
  name later) **and** the char is `U+0020`, return `font.sizePx * 0.25`
  (the Tier-1 canvas fallback width). Keep the existing 0.5 em path for
  everything else so the 109 existing 华文宋体 matches don't regress.
- Revisit whether OW's `REMOTE_FONT_ALIASES` rewrite should gate on char
  class — it's safe for CJK glyphs (where hmtx = 1 em across both SimSun
  and 华文宋体) but unsafe for U+0020 because the two fonts disagree.

## 9. Open questions

- `wr(...)` exact body — likely a sign-extend/clamp on 16-bit OS/2 values.
  Need to locate the declaration (grep for `function wr` or `var wr =` inside
  the same module in `doc_application_pc`).
- How WPS decides which FontFace subclass (`_r` default vs the CDN override
  `t`) instantiates for a requested family. Hypothesis: a factory keyed off
  `this.fontData` (truthy → CDN subclass).
- Whether the `isCJK()` used inside the CDN `getTextMeasure` considers mobile
  system fonts — `measureChars` flips `h = false` for mobile non-sys fonts, but
  `getTextMeasure` itself may run earlier.
