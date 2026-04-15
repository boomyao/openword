# R123 — U+3001 「、」 belongs in the tail-compress set

## Observation

Prior to R123, `getCompressionCapacity` in `src/viewer/layout/line-breaker.ts:174-185` explicitly excluded U+3001 (`、`) from the multi-tier compression pool (tier = −1, capacity = 0). This broke multi-punc distribution on lines like gov-001 **line 1037:29** — nine groups, four of them tail-compress puncs (「。，、、」), natural line total ≈ 618.53 px, `effectiveWidth` 597.20. WPS distributes the 21.3 px overflow across three inner puncs (each 21.33 → 17.73) *plus* the terminal `、` (21.33 → 10.67). OW skipped the terminal `、` in the compression pool, leaving only 3 × 10.67 = 32 px of capacity and producing a different distribution.

## WPS chunk evidence

**Function:** `isTailCompressPunc`
**Chunk:** `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`
**Byte offset:** `324131`

```js
isHeadCompressPunc: function(e){ return d.getUnicodeCharItem(e).isPunc && "'"〈《「『【〔〖（［｛".indexOf(String.fromCharCode(e))>-1 },
isTailCompressPunc: function(e){ return d.getUnicodeCharItem(e).isPunc && "·'"∶、。〃〉》」』】〕〗！｝］＇），．：；".indexOf(String.fromCharCode(e))>-1 },
isCompressPunc:     function(t){ return e.isTailCompressPunc(t) || e.isHeadCompressPunc(t) },
```

「、」 is in the `isTailCompressPunc` string between `∶` and `。`. `adjPuncMeasurer` class `$` (app-ready-common byte `636851`) subsequently sets `g.minWidth = 0.5*g.width` and `g.lineTailWidth = 0.5*g.width` for every char satisfying `isTailCompressPunc(m) && needComPressAdjTailPunc(m,y,family)`, so 、 carries the full 0.5-em compression capacity into `doCompress`.

## OW fix (one-line diff)

```diff
 function getCompressionCapacity(char: string, width: number, minWidth: number): { tier: CompressionTier; capacity: number } {
-  if (char === "\u3001") {
-    return { tier: -1, capacity: 0 };
-  }
+  // WPS `isTailCompressPunc` (app-ready-common byte 324131) includes U+3001.
   const tier = getCompressionTier(char);
```

## Batch delta

R122 baseline: **6704 / 2863 / 2331**
R123 post-fix: **6919 / 2553 / 1975**

Per-bucket: structural **+215**, geometry **−310**, charGeometry **−356**. Net **−451** mismatches.

Per-sample (total = sum of three buckets):
- bid-002: 9197 → 8829 (−368) ✓
- bid-001: 177 → 92 (−85) ✓
- consulate-001: 24 → 10 (−14) ✓
- gov-003: 111 → 101 (−10) ✓
- gov-001: 922 → 944 (+22) ✗ (regression on structural)
- edu-006: 50 → 55 (+5) ✗

Net win globally; gov-001 and edu-006 minor regressions deferred for R124 investigation — likely knock-on line-break shifts from the new 、 compression capacity.

## Follow-ups

- Investigate gov-001 structural +32 — does the new 、 compression move break points such that additional lines split/merge? Likely needs matching OW's `doCompress` distribution order (space → punc → other) *and* WPS's exact proportional split which still differs from OW's pure-proportional tier split.
- `calcInitSpacing` (doc_viewupdater.3441a37e.chunk byte **56170**) walks backwards from current position, collecting atoms into `spaceComList / puncComList / otherComList`. Compression respects `bLESsCanCompress`, `bPrevPrevIsFETailPunc`, and per-char exceptions via `isLastChar(...,false)` — OW does not yet mirror these guards.
