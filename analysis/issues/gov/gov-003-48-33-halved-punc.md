# R126 — gov-003 line 48:33 halved tail punctuation (investigation, no fix)

## Observation

gov-003 line 48:33 (font 14pt / 18.67px) has three cluster-width mismatches:

| idx | char | WPS widthSum | OW widthSum | delta |
|-----|------|-------------|-------------|-------|
| [2] | 》 | 18.93 | 9.47 | -9.46 (halved) |
| [6] | 》 | 18.93 | 9.47 | -9.46 (halved) |
| [7] | ， | 18.93 | 9.47 | -9.46 (halved) |
| [11]| " " | 4.67  | 9.33 | +4.66 (R125 target) |

The line text reads (reconstructed from `textDigest` + glyphGroups):
`施 办法》和《市场主体名称自主申报须知》，并对照《企业名称禁限用规 `

After the halvings, cumulative x-shifts ripple across groups [3..11]
(delta -9.47, -9.47, -9.47, -9.47, -18.93, -28.40, ..., -28.40, -28.40).

OW rect: `{left: 93.93, right: 700.07}` → effective width 606.14.
Last emitted glyph ends at x≈645 (page) = x≈552 (line-relative), with
~54 px free on the right. No overflow pressure from the line's own content.

## Ruled out this round

- **Compression loop at `line-breaker.ts:1137+`**: instrumented with
  `R126_DEBUG` env, logged `[R126] compression trigger` every time the
  overflow path fired with 》 / ， already in `glyphs`. No trigger ever
  fired while processing gov-003 line 48:33 glyphs (pos 48..80). Confirmed
  via `grep -B10 "施办法"` on debug output — zero matches.
- **Tail-punc kerning block at `line-breaker.ts:1058-1074`**: only halves
  `charWidth` when `nextChar` ∈ `HEAD_COMPRESS_PUNC ∪ TAIL_COMPRESS_PUNC`.
  For the three halved chars:
  - [2] 》 next='和' (CJK word, NOT compressible)  → should NOT halve
  - [6] 》 next='，' (TAIL_COMPRESS)               → halves (kerning)
  - [7] ， next='并' (CJK word, NOT compressible)  → should NOT halve
  So kerning only accounts for ONE of the three halvings. Two others come
  from somewhere else.
- **Head-punc topLinePunct at byte 1039**: only fires when `glyphs.length === 0`.
  Not applicable mid-line.
- **Grid-char half-width at byte 1030**: `isCJKGridChar` guard; applies to
  non-CJK grid chars. 》/， are CJK punc, should not fall to the 0.5x branch.

## Remaining hypothesis

There's a **non-compression-loop path** that mutates a previously-pushed
glyph's `width` for tail punctuation after it was emitted. Grep for
`g.width =` found ONLY the compression loop (line 1211) and the
sanitizer `if (g.width < 0) g.width = 0` at line 1513. So the mutation
must happen during the initial `pushGlyph` for these three chars, meaning
`charWidth` was already 0.5 em at push time.

Re-inspection needed of these candidate paths at push time:
- The CJK grid-char branch at `line-breaker.ts:1025-1035` when a doc has
  `papx.snapToGrid`. If snapToGrid is on and the char is NOT classified as
  `isCJKGridChar`, width becomes `gridCharWidthPx * 0.5`. 》 / ， are CJK
  chars and SHOULD be gridded → full cell width. Verify that
  `isCJKGridChar` correctly returns true for punctuation vs only real CJK
  syllables. **Likely root cause candidate** — WPS grids punctuation at
  full cell width, OW may be classifying it as half-width.
- Character-scale path at byte 1012-1015 (scale ≠ 100%). Unlikely but
  possible if this paragraph has `characterScale=50`.

Next round: add `pushGlyph` call-site instrumentation filtered to
`font.sizePx ≈ 18.67 && (char ∈ 》，《)`, log `charWidth, charMinWidth,
gridCharWidthPx, isCJKGridChar(char)`. Check whether gov-003 has
`snapToGrid` enabled on this paragraph.

## WPS reference behavior (must verify next round)

For a CJK grid paragraph, WPS treats CJK punctuation as taking a full grid
cell. Reverse search target: `app-ready-common` module that computes
`gridCharWidthPx` and its `isCJKGridChar` check. Grep candidates:
- `snapToGrid`, `docGrid`, `linePitch`, `charSpace` — OOXML grid settings
- In WPS: likely `docGridMeasurer` or similar class name. Should be near
  the `adjPuncMeasurer` / `charScaleMeasurer` block (app-ready-common
  byte ~627000-645000 range).

## Outcome

No code change this round. Research notes saved. Next round target: grid
classification of CJK punctuation at `line-breaker.ts:1025-1035` plus
reverse dig for WPS `isCJKGridChar` / `docGridMeasurer`.
