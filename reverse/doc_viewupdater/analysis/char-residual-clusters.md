# charGeometry residual clusters (post-R82)

Round: R83 doc-only triage. Snapshot state: 6713 / 2791 / 3011.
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

## consulate-001 — 83 char (numbered-list label reservation)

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

Post-R82 gov-003 dropped 144 → 34. Remaining dominant cluster is
trailing-Latin-space compression (13 × +4.66 delta). Example
`line|169:32` terminal " ": WPS widthSum=4.67, OW=9.33 — exactly half.
Appears on lines where a Latin space is the last glyph of a wrapped
line. WPS line-breaker halves the trailing space so wrapped content
packs right; OW emits the full advance. Fix candidate: `line-breaker.ts`
at the line-commit step where the last glyph of a wrapped line should
drop half its trailing advance. Not yet cited to `pretty.js:<line>` —
defer until a clear hook is located.

Other gov-003 residuals: 4 × −28.4, ~11 of −9.5/−9.47 — likely ×2/×3
multiples of the same half-space mechanism on lines with multiple
trailing spaces.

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
