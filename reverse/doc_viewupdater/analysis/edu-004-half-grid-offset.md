# edu-004 header spacer note

- Sample: `corpus/phase1/corpus-edu-004-safety-board-template.docx`
- OOXML grid: `<w:docGrid w:type="lines" w:linePitch="312" .../>` in `word/document.xml`
- Section grid in OpenWord runtime: `snapMode=2`, `gridHeightTw=312`, `gridHeightPx=20.8`

## WPS anchor points

- `co.calcPackRect()` sizes header/footer packs from the last line bottom, then pins the pack to `header2Top` / `footer2Bottom` (`pretty.js:12388-12396`).
- `PageUpdater.pushCoreRect()` clamps main content to `header.rect.bottom` and `pageHeight - footer.rect.top` (`pretty.js:11825-11830`).
- `PackUpdater.commitUpdatingLine()` commits `line.rect.top = updatingLineTop + border.before_width + before_space` (`pretty.js:5386-5388`).
- `tt.onLineBegin()` is where paragraph `before_space` is zeroed/merged before that commit (`pretty.js:3167-3219`).

## Observed page-0 geometry

- WPS baseline:
  - header line `49:1` rect = `50.06..64.71`
  - first main line `2:7` rect.top = `66.05`
  - first affected main line `11:3` rect.top = `149.25`
- OpenWord exported geometry:
  - header line `49:1` rect = `58.40..71.81`
  - first main line `2:7` rect.top = `73.48`
  - first affected main line `11:3` rect.top = `156.68`
- Exported drift on the body cluster is therefore `+7.43px`, but the reserved header band itself is already `~7.10px` too tall.

## OpenWord runtime formula today

- One-off `layoutAll()` probe on the sample:
  - `shouldReserveDecorativeSubdocBand(...) = false`
  - `shouldReserveLeadingAnchorSpacerHeader(...) = true`
  - `getPageDecorativeBands()` returns `headerRect = { top: 56.73, bottom: 72.07 }`
  - `createPage()` therefore starts the body at `page.contentRect.top = 72.07`
- The reserve is driven by the empty header subdoc path, not by the body line grid:
  - `selectedHeaderHeight = layoutSubdocFlow(...).flowHeight = 15.34`
  - first body line starts from `page.contentRect.top`, then normal line placement runs.

## Conclusion

- The sample does have grid snap enabled, but the measured drift is not `gridHeight/2` for this file:
  - `linePitch/2 = 156 tw = 10.4px`, which does not match the `7.43px` cluster.
- The stronger hypothesis is upstream of the main-body line breaker:
  - OpenWord reserves an empty header spacer band for the leading anchor paragraph.
  - WPS also reserves something there, but its effective header pack bottom is much smaller (`64.71`) and appears to come from the committed empty-header line geometry, not OpenWord's `flowHeight`.
- No clean `src/` patch landed this round because the remaining `~4px` gap still needs the exact WPS empty-header line top / `getPageHeader2Top()` behavior.
