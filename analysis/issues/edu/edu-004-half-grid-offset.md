# edu-004 header spacer note

- Sample: `raw/docx/phase1/corpus-edu-004-safety-board-template.docx`
- Guard baseline for this round: `7057` structural / `2846` geometry
- Status: no `src/` patch landed; this round only records the measured header-band behavior and the failed reserve-only attempt

## OOXML facts

- `word/document.xml`
  - section page margin: `<w:pgMar w:top="720" ... w:header="851" w:footer="992" .../>`
  - grid: `<w:docGrid w:type="lines" w:linePitch="312" .../>`
- `word/header1.xml`
  - header subdoc is a single empty paragraph: `<w:p><w:pPr><w:pStyle w:val="3"/></w:pPr></w:p>`
- `word/styles.xml`
  - style `3` (`header`) has:
    - `<w:spacing w:line="240" w:lineRule="auto"/>`
    - `<w:snapToGrid w:val="0"/>`
    - `<w:pBdr>` with `top/bottom style="none" width="0" space="1"`

## Imported OW properties

- Resolved header paragraph (`range 49:1`) in OpenWord:
  - `baseStyleId=3`
  - `paraMarginBefore=0`, `paraMarginAfter=0`
  - `paraLineUnitMarginBefore=0`, `paraLineUnitMarginAfter=0`
  - `lineSpacing={ rule:"auto", value:240 }`
  - `borderTop={ style:0, width:0, space:1 }`
  - `borderBottom={ style:0, width:0, space:1 }`
  - resolved para-mark font = `Arial 12px`

## Reverse anchors

- `co.calcPackRect()` sizes the header pack from `e.lines[e.lines.length-1].getLineBottom()` and then pins the pack top to `header2Top` (`pretty.js:12388-12396`).
- `PageUpdater.pushCoreRect()` uses `header.rect.bottom` as the main-content top clamp (`pretty.js:11825-11830`).
- `PackUpdater.commitUpdatingLine()` only advances line top/bottom with `border.before_width`, `before_space`, `rect.height`, `border.after_width`, `after_space` (`pretty.js:5386-5388`).
- Newly located line-bottom helpers:
  - `gt(e)` = `rect.top + baseline - ascent` (`pretty.js:3447-3449`)
  - `ht(e)` = `Math.max(rect.top, gt(e))` (`pretty.js:3450-3452`)
  - `dt(e)` = `Math.max(0, gt(e) + e.textHeight - ht(e))` (`pretty.js:3453-3455`)
- Working inference:
  - WPS `getLineBottom()` consumed by `co.calcPackRect()` is effectively `ht(e) + dt(e)`, so the reserve comes from the committed line’s text-bottom band, not from OW’s `flowHeight`.

## Measured runtime

- WPS baseline, page 0:
  - header line `49:1` rect = `50.06..64.71`
  - first main line `2:7` rect.top = `66.05`
  - first affected main line `11:3` rect.top = `149.25`
- OpenWord current export, page 0:
  - header line `49:1` rect = `58.40..70.40`
  - first main line `2:7` rect.top = `72.07`
  - first affected main line `11:3` rect.top = `155.27`
- Temporary instrumentation in `getPageDecorativeBands()` showed:
  - `shouldReserveDecorativeSubdocBand(...) = false`
  - `shouldReserveLeadingAnchorSpacerHeader(...) = true`
  - `marginTop = 48`
  - `headerDistance = 56.7333`
  - `selectedHeaderHeight = flowHeight = 15.3367`
  - last header flow line = `rect.top 0`, `rect.height 12`, `baseline 9.6`, `ascent 9.6`, `descent 2.4`
  - provisional `headerRect = { top: 56.7333, bottom: 72.07 }`

## What this rules out

- `headerRect.top` / page origin is not the primary bug:
  - OpenWord is already anchoring the band at the OOXML header distance (`851 tw = 56.7333 px`).
- Paragraph before/after spacing is not the missing `~7px`:
  - the imported header paragraph has zero before/after spacing.
- The remaining drift is in the empty-header line geometry itself:
  - OpenWord reserves from `flowHeight`
  - WPS reserves from a smaller committed line-bottom value

## Attempted fix and outcome

- Attempted path:
  - reserve the leading-anchor spacer header from the laid-out header line bottom instead of `flowHeight`
  - ignore `style=none,width=0` border outsets when aligning that decorative-only header line
- Result on edu-004:
  - header line moved to `56.73..68.73`
  - first main line moved to `68.73`
  - sample still stayed at `0 structural / 49 geometry`
- Conclusion:
  - that reserve-only correction improves the drift by about `3.34px`, but the remaining `~2.7px` body offset and `~4px` header-bottom offset still keep the sample above mismatch tolerance
  - the next useful fix must reproduce WPS’s empty-header line metrics/top-band behavior, not just swap `flowHeight` for the current OW line bottom
