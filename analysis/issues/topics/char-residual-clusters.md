# charGeometry residual clusters (post-R82)

Round: R83 doc-only triage, R85 gov-003 reframe. Snapshot state: 6713 / 2791 / 3011.
Sorted by residual char count (reachable samples only; bid-002 / gov-001 deferred as walls).

## edu-006 — 99 scattered char deltas

Shape: extremely fragmented. Single dominant driver is absent. Histogram:

| delta (px) | count | pattern                                                    |
|------------|-------|------------------------------------------------------------|
| +1.62      | 16    | `×` (U+00D7) widthSum 12.03 → 13.65 on repeats             |
| +1.5       | 6     | same "×" pattern, alt kerning tier                         |
| +0.77      | 5     | minor CJK advance drift                                    |
| −5.25      | 4     | mixed                                                      |
| −10.66/67  | ~5    | one-Latin-space-worth (0.25 em) drift                      |
| −291.07    | 2     | `line:N:header:1000:1` empty header `\r` at 0 vs centered  |
| misc       | ~60   | ≤2 instances each                                          |

Clean clusters:

### (a) Repeated `×` (U+00D7) advance
Line 336:29 "…于20××年××月××日第×次处长办" holds 7 instances of U+00D7. WPS
gives alternating widthSum 12.03 / 12.15 across the sequence; OW emits a
uniform 13.65 (≈0.5 em). Almost certainly a shaper-level kerning tier in
WPS (possibly gsub feature selecting a narrow variant after the first `×`).
Not trivially reproducible without font-table data; env-specific font
preload may also contribute. Skip for now.

### (b) Empty-header centered `\r` terminal x (2 instances)
`line:0:header:1000:1` and `line:2:header:1000:1` — the terminal carriage
return glyph on a centered empty header paragraph. WPS emits `glyph.x =
contentWidth / 2 = 291.07`; OW emits `0`. The rect is identical on both
sides (`[105.8, 56.73 .. 687.93, 95.4]`). OW synthesizes the empty line
via the `:empty` tail in `lineId`, and the pseudo-`\r` glyph lands at the
line origin rather than at the alignment pivot.

Fix location candidate: wherever `layoutType==="TextLine"` synthesizes
an empty paragraph line for a centered/right-aligned header (look for
the `:empty` suffix generator on `LayoutLine.lineId`). The glyph's local
x should follow the paragraph `jc` value: centered → `(rect.right -
rect.left) / 2`, right → `rect.right - rect.left`. Only fires twice, so
worth only if the fix is one-liner.

## consulate-001 — 39 char (post-R88; was 83)

R88 landed the label-width reservation in `document-layouter.ts` plus the
font-size inheritance fix in `numbering-resolver.ts` (fallback to first
content glyph's `sizePx` when `numChpx.fontSizeNormal` is absent, mirroring
WPS's chpx union at pretty.js:1428). Also gated PUA-bullet labels
(Wingdings F000-F8FF range) to return null — WPS Web drops them when the
symbol face isn't preloaded, so OW should not reserve space either.

Residual 39 are small char-advance tier drifts (5.33 / 6.53 / 10.20 / 0.77)
on lines post-label; unrelated to label reservation. Separate round.

## consulate-001 — 83 char (historical R83 note)

All 83 mismatches are `glyphGroups[N].x` / `glyphGroups[N].widthSum`.
Dominant: 32 × −42.67 on title lines for numbered list paragraphs. The
numbering `w:suff="nothing"` definition uses a 2-CJK-char label ("一、"
etc). WPS reserves 42.67 px (2 × 21.33 px at 16 pt CJK) of leading white
space for the invisible label; OW starts the first glyph at the indent
origin. This is structural — WPS rect itself slides right by 42.67 to
match (but the diff tool is silently not flagging rect mismatches here;
bug in geometry-bucket comparison for aligned lines).

Fix path: numbering-resolver / line-breaker must reserve label-width
even when `suff="nothing"`. Cross-check `pretty.js` list-label emission
around the numbering label width calc — search pretty.js for
`numLevel`/`labelWidth`. Deferred: needs a standalone round with clean
state.

Also 7 × −64 cluster: same mechanism but with longer labels (3 CJK).

## gov-003 — 34 residual char

Post-R82 gov-003 dropped 144 → 34. R85 reframe: the dominant cluster
is **all Latin spaces**, not just trailing ones — uniform `+4.66` wider
in OW vs WPS, regardless of line-end position. Histogram of `text==" "`
widthSums across the whole baseline:

| WPS   | OW   | n  |
|-------|------|----|
| 3.67  | 8.33 | 21 |
| 4.67  | 9.33 | 10 |
| 4.93  | 9.60 | 22 |
| 5.27  | 9.93 |  4 |
| —     | 9.67 |  1 |

Every Latin space in OW is exactly `~sizePx*0.25` (≈4.67 at 14 pt body)
wider than the matching WPS group. The delta is a constant per-glyph
offset, not a halving, not a trailing-only wrap rule — R84's
"trailing-space halving" hypothesis was wrong; only 13 of the 57 cases
landed in `diff.json` because most same-width groups fell inside
unchanged line buckets and the diff tool doesn't flag equal-totals.

Two viable hypotheses, both consistent with the constant +4.66 offset:

1. **Font pick for Latin space in CJK runs**: WPS selects the eastAsia
   font's narrow space glyph (~0.25em base) when the space is adjacent
   to CJK; OW's `WpsWebFontMetricsMeasurer` resolves the Latin face
   (`src/viewer/font/wps-web-font-metrics-measurer.ts:610`) and returns
   that face's wider space advance. `EstimationFontMeasurer.measureChar`
   already encodes `0x20 → sizePx*0.25` as a fallback
   (`src/viewer/measurement/canvas-measurer.ts:129`), which matches WPS;
   the real-face path does not.
2. **Unconditional +0.25em pad on Latin space**: OW adds a constant
   shim that WPS does not. Looks less likely given the four distinct
   WPS tiers (3.67/4.67/4.93/5.27) each translate to a distinct OW tier
   differing by ~4.67, i.e. the underlying face advances differ and OW
   adds exactly `sizePx*0.25` on top.

Fix direction: in the measurer, treat `0x20` in a CJK-context glyph run
as measured by the eastAsia font, not the Latin face. Or: always cap
Latin space to the fallback `sizePx*0.25` when the resolved Latin-face
advance exceeds that. Needs a measurement sandbox round; deferred.

**R86 probe (rejected)**: The real source is `line-breaker.ts:957-962`
which hardcodes `char === SPACE → charWidth = font.sizePx * 0.5` after
the measurer call. Changing the constant to `* 0.25` globally:
- gov-003 charGeometry: 34 → 15 (−19, confirms the hypothesis locally)
- Total charGeometry: 3011 → 10873 (+7862 regressions)
- Biggest regressions: gov-001 544→4868, bid-002 1801→4654, edu-006
  99→239, consulate-002 0→235, edu-001 152→267, gov-002 73→123
- Structural: 6713 → 6851 (+138, cascading wrap deltas)

So WPS's Latin space width is **context-dependent** — sometimes 0.5em,
sometimes 0.25em. Likely axes: whether the surrounding glyphs are CJK
or Latin (CJK context → 0.25em narrow space, Latin context → 0.5em
normal space), or whether the resolved ASCII font has a native half-em
space advance. A blanket change won't work. Fix needs per-run context
routing, likely via `isCJKChar` neighbor check at line 957. Deferred —
requires examining several of the regressions to find the discriminator.

**R87 probe — remove the override entirely** (let measurer control
width, i.e. trust `EstimationFontMeasurer.measureChar(" ", …)` which
returns `sizePx*0.25` via `canvas-measurer.ts:129`):

- gov-003 spaces become `{3.67:21, 4.67:11, 4.93:22, 5.27:4}` which
  **exactly matches** WPS (same counts, same widths). Per-sample
  charGeometry drops 34→15.
- gov-001 regresses 544→4868. WPS expects `{10.67:2252, 9.33:156, …}`
  — 0.5em tier. OW's measurer returns `{5.25:2036, 5.33:262, 4.59:162,
  7.33:111, …}` — 0.25em tier. Neither matches.
- Total charGeometry: 3011→10852.

**Conclusion**: the override is not simply wrong. In the server/bun
guard environment, `WpsWebFontMetricsMeasurer` falls through to
`EstimationFontMeasurer` for ASCII space (no loaded face metadata for
0x20), so the measurer uniformly returns `0x25em` for every sample.
The `*0.5` override papers over this by adding back half an em. For
gov-003 that's wrong (WPS really does use 0.25em there). For gov-001
etc. the override happens to match WPS's value because WPS itself
picks 0.5em there.

The real discriminator is in the **loaded font face** path —
`preloadWpsWebFontMetricsForRequestedNames` should populate a face
whose `space` glyph advance is what WPS would emit. Right now no face
is loaded for ASCII space in either sample, so the probe can't
discriminate. Fix plan:
1. Confirm the face lookup for space: which font family resolves for
   `char === " "` in gov-001 vs gov-003? If the same face in both,
   then WPS is using something other than face advance — likely the
   character_scale or per-run charSpacing.
2. If faces differ: audit `preloadWpsWebFontMetrics` to include the
   missing face's space glyph, then remove the override.
3. If faces are the same: look for a wider halving/expansion rule —
   maybe WPS compresses Latin space to 0.25em only when adjacent to
   a CJK `\r`-terminated line end (R84 was partially right about
   wrap-sensitive rule, just for the wrong reason).

Residual `−28.4` / `−9.5` clusters are unrelated — inspected after R85
reframe and they cluster on different lines than the space deltas.

## edu-001 — 152 residual char

Post-R81 edu-001 dropped 220 → 152. Residual is the
hanging-punctuation / compression mismatch on punctuation-rich lines.
Needs a dedicated round with the hanging-punct model (pretty.js:1677).

## edu-002 — 21 pure char

Line 338:28 "…Times New Roman…" — Latin-space widthSum WPS=5.33 vs
OW=10.67. Environment-specific: if `WpsWebFontMetricsMeasurer` falls
through to `EstimationFontMeasurer`, Latin space collapses correctly;
otherwise the real TNR face is not preloaded and a different measurer
returns 10.67. NOT a real bug until measured in a sandbox with the same
font table. Defer until a consistent preload path is enforced.

## gov-002 — 73 char / edu-004 — 41 / edu-003 — 37 / court-001 — 18

Not yet profiled. Smaller targets for future rounds.

## Suggested next rounds

1. Empty-header centered `\r` glyph-x (edu-006 · 2 instances) if the fix
   is trivial — clean reference sample.
2. consulate-001 numbering-label width reservation — high-leverage
   (−83 on a pure sample, plus likely transfers to any `suff="nothing"`
   numbered list).
3. gov-003 residual 34 — finish cleaning up the R82 cluster once the
   chpx-run split is proven stable.
