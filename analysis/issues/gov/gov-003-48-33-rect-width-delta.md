# R127 — gov-003 line 48:33 rect width 4.53 px delta (root cause of halved punc)

## Root cause identified (R127 update to R126)

R126 incorrectly ruled out the compression loop. R127 instrumented
`buildGlyphGroups` (`src/viewer/debug/export-geometry-snapshot.ts:386+`,
`R127_DEBUG`) and found that the three halved 》/，/》 glyphs on gov-003
line 48:33 have `glyph.renderWidth = 18.933` and `glyph.width = 9.467`.
`renderWidth` is ONLY set at `line-breaker.ts:1209` inside the compression
loop, so **the compression loop DID fire** — R126's grep-based exclusion was
a false negative.

## Why compression fires in OW but not WPS

Diff of line rects for gov-003 page 0:

| line | OW rect.right | WPS rect.right | Δ      |
|------|--------------:|---------------:|-------:|
|  3   |        700.07 |         704.60 |  4.53  |
| 10   |        700.07 |         704.60 |  4.53  |
| 13   |        700.07 |         704.60 |  4.53  |
| 14   |        700.07 |         704.60 |  4.53  |

All continuation lines in the `w:ind w:right="310"` paragraph shift WPS's
right edge 4.53 px to the right. `rect.left` is identical (93.94 / 93.93).

OW line width = 606.14, WPS = 610.66. Line content uncompressed ≈ 610.something
→ OW triggers compression, WPS fits without compression.

OOXML paragraph `w:ind`:
```
<w:ind w:left="874" w:right="310" w:firstLine="523"/>
```

OW treats `w:right="310"` as right indent = 310 twips = 20.67 px.
→ `effectiveWidth = 685.07 - 58.27 - 20.67 = 606.14` ✓ matches OW rect.

WPS effectively treats right indent as ≈ 242.4 twips = 16.13 px.
→ `685.07 - 58.27 - 16.13 = 610.67` ≈ WPS rect. **68 twip / 3.4 pt / 4.53 px
shortfall** from the OOXML value.

## What 68 twips might be

- Not the header/footer (`w:header="1240"`, `w:footer="530"`)
- Not the gutter (`w:gutter="0"`)
- Not charSpace / docGrid (type=lines, linePitch=312)
- `w:docDefault` rPr — not investigated yet
- `w:sectPr` might inherit / overwrite — not yet checked
- Section-level page margin in ½-point rounding? 1089 twip right margin
  rounds to 54.45 pt — already exact.

3.4 pt is suggestive but no chunk evidence yet. Next round should grep WPS
`app-ready-common` / `doc_viewupdater` chunks for `rightIndent`, `indRight`,
`indent` math and find where right indent is consumed by the line breaker.

## Blast radius across corpus

gov-003 has exactly **4** lines with Δ=4.53 px. If fixing this closes those
lines' rect geometry AND their 3-per-line halved punc cluster, that's up
to 4×3 = 12 charGeometry mismatches plus 4 geometry mismatches potentially
recovered. Not a huge swing but a clean wedge, and any fix applies to every
paragraph in phase1 that uses right-indent in continuation lines — probably
much bigger leverage than gov-003 alone.

## Instrumentation used

Temporary debug gate in `buildGlyphGroups`:
```ts
if (process.env.R127_DEBUG && (char === "》" || char === "《" || char === "，")) {
  // log glyph.x, glyph.width, glyph.renderWidth, renderGlyph.x, nominalX
}
```
Removed after confirming compression fired. `renderWidth` set on halved
glyphs is the signature.

## Outcome (R127)

No code change. Research saved. Next round target: find where WPS shrinks
right indent by 68 twips (≈ 3.4 pt) for non-first lines with `w:ind w:right`.
Candidate hunting grounds:
- `decompiled/beautified/doc_application_pc.dc05fd15.chunk.en-US.js` — papx
  indent handling
- `decompiled/beautified/doc_viewupdater.3441a37e.chunk.en-US.js` — line layout
  consumers of right indent
- `app-ready-common.5fec8cd2.chunk.en-US.js` — line breaker / typo layer

Look for formulas like `rightIndent - k`, `rightIndent - fontSize`,
`rightIndent - something`, or shifted rect.right by a constant. 68 twips is
likely `0.5 * default font size` at some point (68 twips ÷ 20 = 3.4 pt;
half-em of a 6.8 pt char? Or 1/6 of 400 twips = 1 char space?)

## R128 — _calcIndent traced, NOT the source of the 4.53 px delta

Two `_calcIndent` implementations found and both fully read:

1. **app-ready-common.5fec8cd2.chunk.en-US.js byte 652905+** (module `4304`,
   `c.a` exported). Full body spans bytes 652905..654200. Defaults on the
   object: `_maxWidth:0, _minWidth:28, _minBeforeIndent:14, _minAfterIndent:14`
   (twips in pt units throughout — `r.j` is twips→pt converter).
   Key signature:
   ```js
   _calcIndent:function(e,t,n,l){
     var u=l._maxWidth||this._maxWidth, h=l._minBeforeIndent||this._minBeforeIndent,
         d=l._minAfterIndent||this._minAfterIndent, f=l._cache||this._cache,
         p=l._para, g=l._chpx||this._chpx;
     ...
     if(u===Number.MAX_SAFE_INTEGER||M){...section-grid branch...}
     else {...overflow branch with q=Q+L+R>=X adjustment...}
   }
   ```

2. **doc_viewupdater.3441a37e.chunk.en-US.js byte 377900+** (`qo` object,
   simpler — no overflow branch, only grid-aware chars conversion).
   Full body ends at ~379800. Used in `getUnRevHidenPapx` with
   `_maxWidth:Number.MAX_SAFE_INTEGER` (doc_viewupdater byte 381631).

**Caller of #1 in PC mode** — `app-ready-common` byte 83436,
`_updatePropCache` method (class that owns `papx.getProps()`):
```js
var i = "pc"===this.data.typoinfo.environment
        ? Number.MAX_SAFE_INTEGER
        : this.data.typoinfo.width-2*this.data.typoinfo.horizontalPadding;
...
o = Object(c.b)(r[0].papx, c.a, {_maxWidth:i, _chpx:a, _cache:{}, _para:{begin:t,end:n}}, this.document);
```

→ In PC mode (our target) `_maxWidth = Number.MAX_SAFE_INTEGER`, so
_calcIndent takes branch 1 (section-grid). Tracing gov-003 para 2
(`w:ind w:left="874" w:right="310" w:firstLine="523"`, all `*_chars`=0):

- `T=left_indent_abs=43.7pt`, `I=right_indent_abs=15.5pt`, `O=first=26.15pt`
- `P=x=A=0` (no chars variants)
- `L = getBeforeIndent(0, 43.7, 0, 26.15) = 43.7`
- `R = A ? ... : I = 15.5`
- `x=0` → skip first_line_indent_chars block
- `A=0` → skip right_indent_chars block
- Return `{before_indent:43.7, after_indent:15.5, first_line_indent:26.15, min_text_width:28}`

**→ app-ready-common _calcIndent returns R=15.5pt = 310 twips = 20.67 px,
IDENTICAL to OW.** The Q+L+R overflow adjustment (else branch) never fires
because `_maxWidth=MAX_SAFE_INTEGER`. Both implementations return the same
value. **_calcIndent is NOT the source of the 4.53 px delta.**

## R128 — adjustMargin ruled out too

`doc_viewupdater` byte 27074 `H.adjustMargin` (class `H`, static method)
full code:
```js
adjustMargin: function(e,t,n){
  if(!e.isSubLine){
    var a=t.gridMode;
    if(E.d.Typo_GridMode_LineOnly!=a && E.d.Typo_GridMode_None!=a)
      if(n.papx.prop.getPropVal("adjust_right_indent")){
        var o=Object(B.f)(e.rect.width),
            i=function(e){var t=e.pos; return e.document.sections.getSection(t).getSrcGridWidth()+e.document.defFontSize()}(n),
            r=210/i*.01,
            s=Math.ceil(parseInt(o/i+r)*i);
        if(E.d.Typo_GridMode_CharAndLine==a){
          var l=...first_line_indent_chars...;
          if(Object(N.d)(o,s) && t.isFirstLineInPara && l && !l.isAbs && 0!=l.val && i<p) return;
          s++;
        }
        e.rect.updateByWidth(Object(B.j)(s))
      }
  }
}
```

GridMode enum in `app-ready-common` byte 992364:
```js
r = {Typo_GridMode_None:0, Typo_GridMode_CharAndLine:1, Typo_GridMode_LineOnly:2, Typo_GridMode_SnapText:3}
```

gov-003 has `<w:docGrid w:type="lines"/>` → LineOnly. **adjustMargin is
gated OFF** → cannot be the source.

## R128 — blast radius correction

Scanned all phase1 samples for rect.right delta ≈ 4.53 px
(`tools/geometry/batch-geometry-diff.ts` data used as driver):

- **No other sample shows exactly 4.53 px** (keyed by page+left+top).
- Cross-sample histogram finds only huge deltas (dozens of pixels) driven by
  table cells / textbox paths.
- The 4.53 px in gov-003 is essentially isolated to 4 lines in one
  paragraph. Blast radius ≤ 12 charGeometry + 4 geometry corpuswide.

**Leverage is low.** gov-003 total = 22 structural + 53 geometry + 26
charGeometry = 101. Compared to bid-002 (8829), gov-001 (944), court-001
(350), edu-005 (167), the 68-twip right-indent hunt is not the right use of
a 5-minute round.

## R128 — next round target (pivoted)

Drop gov-003 48:33 drilling; pivot to higher-leverage structural targets:
- **edu-005 internship-application-form**: 167 structural, 0 geometry, 0
  charGeometry. WPS page 0 = 67 lines, OW = 62 lines. **Clean 5-line
  structural gap on page 0** — probably missing lines in one table row
  or paragraph. Smallest clean non-table/non-textbox wedge in the corpus.
- **gov-004 medical-dual-channel**: 140 structural, 0 geometry, 0
  charGeometry. Also pure-structural.
- **court-001**: 343 structural, 6 geometry, 1 charGeometry.

Next round should start with edu-005 and diff line counts page-by-page to
find the missing lines.

## R128 — chunk pointer summary (add to index)

| Pointer | Chunk | Byte | Purpose |
|---------|-------|------|---------|
| `c.a._calcIndent` | app-ready-common | 652905 | Main PAPX indent resolver, PC mode uses `_maxWidth=MAX_SAFE_INTEGER` → grid branch |
| `_updatePropCache` caller | app-ready-common | 83436 | Sets `_maxWidth:i` where `i=MAX_SAFE_INTEGER` in PC |
| `qo._calcIndent` | doc_viewupdater | 377900 | Simpler variant, used only in hidden-rev path |
| `qo._maxWidth` caller | doc_viewupdater | 381631 | `_maxWidth:Number.MAX_SAFE_INTEGER` |
| `H.adjustMargin` | doc_viewupdater | 26965 | Grid-char right-indent snap, gated on `gridMode != LineOnly && != None && adjust_right_indent` |
| `updateRectByIndent` | doc_viewupdater | 25925 | Mutates `e.rect.left += beforeIndent; e.rect.right -= afterIndent`. Reads `e.before_indent / e.after_indent / e.first_line_indent`. Applies `first_line_indent` only on isFirstLineInPara |
| `Typo_GridMode` enum | app-ready-common | 992364 | `{None:0, CharAndLine:1, LineOnly:2, SnapText:3}` |
| `_ref2Px(doc, section, chars)` | app-ready-common | 652613 | Converts `*_chars` to pt via grid-width or defFontSize |

## Outcome (R128)

No code change. gov-003 48:33 research shelved — leverage too low. Next
round pivots to edu-005 (167 structural). `_calcIndent` and `adjustMargin`
ruled out as sources of the gov-003 4.53 px delta; cause remains unknown
but is no longer worth pursuing ahead of bigger wedges.
