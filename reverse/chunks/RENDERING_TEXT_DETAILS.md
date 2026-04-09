# Rendering Text Details Reverse Notes

Source chunks:
- `reverse/chunks/app-ready-common.5fec8cd2.chunk.en-US.js`
- `reverse/beautified/app-ready-common.5fec8cd2.chunk.en-US.js`
- `reverse/beautified/doc_canvas_manager.93d728d1.chunk.en-US.js`

## 1. Justify / Adjustify

Primary logic lives in `app-ready-common` around `isAdjustifyWordSignal` and line survey (`~96282+`).

Observed behavior:
- Space groups contribute adjustify slots.
- Far East groups contribute inter-character slots.
- Non-FarEast text only contributes a slot when it borders Far East text.
- Tab groups reset previously collected adjustify slots for the line segment.
- Embedded drawings can contribute a slot when they are not line-final.

Practical standalone mapping:
- Reset earlier justify gaps after a tab.
- Keep CJK inter-character gaps.
- Keep Latin -> CJK boundaries.
- Do not force justify across pure Latin runs with no qualifying boundary.

## 2. Superscript / Subscript Position

Module `2e59` in `app-ready-common`.

Constant:
- `r = 0.6`

Alphabetic baseline path used by the standalone viewer:
- superscript: `y -= metrics.measureAscent * (1 - r)`
- subscript: `y += metrics.measureDescent * (1 - r)`

Important detail:
- The shift uses the glyph/run metrics, not the line max metrics.

## 3. Underline Position

`calcYPos` in `app-ready-common` (`~13137+`), then rendered by `renderSingleUnderline` in `doc_canvas_manager`.

Alphabetic baseline path:
- `underlineY = baselineY + metrics.measureDescent / 2`

Render-time alignment:
- if `lineWidth <= 1`, `y += 0.5`

Extra notes:
- Subscript underline segments are marked `doNoMerge` in WPS.
- Double underline draws the second line at `y + lineSpacing`.

## 4. Strikethrough Position

Strike collector in `app-ready-common` (`~9041+`), renderer in `doc_canvas_manager` (`~240+`).

Collector:
- `scale = scriptPos ? 0.6 : 1`
- `s = metrics.measureAscent * scale`
- `c = metrics.measureDescent * scale`
- alphabetic baseline: `y = baselineY - s + (s + c) / 2`

Render-time alignment:
- `y = Math.round(y) - 0.5`
- double strike second line at `y - Math.max(lineWidth + 2, 3)`

## 5. Textbox Text Layout

Textbox render path is the `Ei` class in `doc_canvas_manager` (`~7718-7805`).

Observed behavior:
- Clip against the inner textbox rect, not the outer shape rect.
- Inner rect is derived from shape bounds minus body padding.
- For rotated/transposed text flow, WPS may swap width/height before clipping.

Standalone change in this round:
- clip textbox text to `textBoxRect` (`x + leftPadding`, `y + topPadding`, `width - padding`, `height - padding`).

## 6. Inline Image Size / Alignment

Inline drawing sizing comes from drawing extents; textflow alignment is resolved in `shapeTypo.process`.

Observed behavior:
- Size is based on transformed extents, then textflow/baseline alignment is applied.
- Default inline case is bottom alignment:
  - `top = baseline - objectHeight`
- Additional position offsets can further adjust this when present.

Standalone status:
- current data model already follows bottom alignment for inline images.
- no extra IR fields were available in the inline anchor path for a broader alignment reconstruction this round.
