## gov-001 textbox 40px check

- Scope: R72 fallback note after verifying gov-001 decorative textboxes are not the source of the `+40px` cluster on pages 8, 9, 18, 19.
- Guard before/after investigation: `7057 structural / 2846 geometry`.

## What gov-001 textboxes actually are

- gov-001 has 5 real textbox anchors in footer subdocs, not 25.
- Parsed OW anchor dump:
  - `anchor.pos`: `7589, 7591, 7593, 7595, 7597`
  - `shape.textRange.pos`: `7603, 7634, 7665, 7696, 7727`
  - `vertRel = 2` (`paragraph`)
  - `horzRel = 0` (`margin`)
- Footer OOXML confirms the same path:
  - `word/footer1.xml` and `word/footer2.xml` use `<wp:positionV relativeFrom="paragraph"><wp:posOffset>0</wp:posOffset></wp:positionV>`
  - horizontal positioning is `<wp:positionH relativeFrom="margin"><wp:align>center</wp:align></wp:positionH>`

## Instrumentation result

- Temporary `TEXTBOX_DBG` in `layoutDecorativeTextboxLines()` logged only the footer textbox anchors above.
- Every logged textbox reported:
  - `vertRel: 2`
  - `horzRel: 0`
  - `lineMatch: true`
  - `resolvedY: 1041.7515625`
- This means gov-001 decorative textboxes do go through `layoutDecorativeTextboxLines()`, and `findAnchorLine(...)` does succeed for them.

## Reverse pointer

- WPS paragraph-relative Y dispatch is `getTop()` at `pretty.js:8894-8910`.
- For `vertRel = paragraph`, WPS uses `calcVertPos_RelPara()` at `pretty.js:8954-8955`:
  - `return n.paragraphRect.top+this.calcVertOffset_RelPara(e)`
- So once `lineMatch` exists, the controlling upstream input is the paragraph rectangle, not the page-relative header/footer band math.

## Why the `+40px` cluster is upstream

- The reported `+40px` hashes (`27b3b0a9`, `0c3ddfa7`, `2d5ea405`, `32673132`, `4155a381`, `6ebb2c7c`, `777a3024`, `79fee39d`, etc.) resolve in the OW snapshot as ordinary `page.lines` entries with `source: "main"`.
- None of those line ranges fall inside any textbox `shape.textRange`, so they are not textbox-body lines at all.
- Conclusion: the suspected cluster is not caused by decorative textbox anchor routing. The miscomputed parent field is earlier main-paragraph geometry feeding `paragraphRect.top` / the paragraph line box, and the textbox resolver only consumes that value.
