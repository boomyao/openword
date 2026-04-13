# edu-001 punctuation gap

Guard status before/after this round stayed at `7059 structural / 2980 geometry`.

## Diff pattern

Source: `reverse/doc_viewupdater/baselines/geometry/corpus-edu-001-general-document-format/sample.geometry.diff.json`

- WPS line `250:28` vs OpenWord `250:30`
  `精神，坚定社会主义办学方向，把握新发展阶段，坚持新发展理`
  vs `精神，坚定社会主义办学方向，把握新发展阶段，坚持新发展理念，`
- WPS line `278:28` vs OpenWord `280:26`
  `念，构建新发展格局，遵循高等教育规律，抢抓独立学院发展机`
  vs `构建新发展格局，遵循高等教育规律，抢抓独立学院发展机`
- WPS line `337:26` vs OpenWord `337:27`
  `坚持新发展理念，科学分析学院发展面临的新形势，准确把`
  vs `坚持新发展理念，科学分析学院发展面临的新形势，准确把握`
- WPS line `363:28` vs OpenWord `364:29`
  `握转设契机，找准目标定位，明确发展思路、发展措施，坚持定`
  vs `转设契机，找准目标定位，明确发展思路、发展措施，坚持定性与`
- WPS line `391:19` vs OpenWord `393:17`
  `性与定量相结合，推动学院高质量发展。<BS>CR<BS>`
  vs `定量相结合，推动学院高质量发展。<BS>CR<BS>`
- WPS line `533:29` vs OpenWord `533:28`
  `坚持以国家战略为发展契机，积极拓展国际引智平台，……。<BS>CR<BS><FF>`
  vs `坚持以国家战略为发展契机，积极拓展国际引智平台，……。<BS>CR<BS>`

The dominant pattern is not a pure punctuation-only mismatch. OpenWord packs 1-2 extra normal characters into several full-width lines, and the punctuation difference appears only at the boundary that starts with `理念，`.

## Reverse grounding

- Hanging punctuation is not the first overflow discriminator in WPS.
  `Ye.dealLineExceed()` at `pretty.js:2611-2617` runs `processCharEx(...)` first, then `_e.execute(...)`.
- Current-glyph shrink happens before first-pass history compression.
  `Ye.processCharEx()` at `pretty.js:2621-2628` tries `minWidth` / `lineTailWidth`, then falls back to `He.doFirstCompress()`.
- Already-compressed lines use a different path.
  `He.doCompressAgain()` at `pretty.js:2321-2333` is the second-pass path and exits immediately when `hasPuncHang` is already set.
- The existing grounded hang branch is still valid, just insufficient here.
  `_e.execute()` / `_e.onLineEnd()` at `pretty.js:1677-1700` only explain cases where the current overflowing glyph can hang.
- `He.reAdjustSpace()` at `pretty.js:2094-2098` is too coarse to apply by itself here.
  A direct OpenWord gate that removed punctuation overflow savings under `kinsoku` regressed line-breaker tests and worsened `corpus-edu-001` to `12 structural / 50 geometry`.

## OpenWord counterpart

Relevant OpenWord flow is in `src/viewer/layout/line-breaker.ts`:

- `1063-1070`: uses `charLineTailWidth` before overflow compression.
- `1073-1152`: compresses prior glyphs to recover overflow space.
- `1154-1200`: checks hanging punctuation only after that compression attempt.

This means OpenWord currently conflates at least two WPS stages:

1. current-glyph `minWidth` / tail-width handling (`Ye.processCharEx`)
2. historical-glyph compression (`He.doFirstCompress` / `He.doCompressAgain`)

That is why the simple “hang punctuation first” theory does not hold for `edu-001`: WPS itself does not do that.

## Conclusion

No clean single-branch `src/` patch was justified this round.

Next grounded step:

- instrument or reason specifically about the `250:28 -> 250:30` boundary
- separate current-glyph shrink from historical-glyph compression in OpenWord
- only then test whether the extra capacity comes from the trailing comma on `理念，` or from earlier commas already present in the line
