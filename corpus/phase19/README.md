# Phase 19 Corpus

Phase 19 adds fixtures from local mirrored corpora already present in the workspace:

- `LibreOffice/core` Writer QA fixtures for float tables, fields, header/footer inheritance, CJK underline behavior, VML/textbox import, page borders, and wrap-through shape edge cases
- `ONLYOFFICE/sdkjs` fixtures for baseline deserialization coverage and a larger table-defaults document

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-libreoffice-143-float-table-two-columns.docx` | `LibreOffice/core` fixture `sw/qa/core/layout/data/floattable-2cols.docx` | Positioned float table inside a two-column layout, exercising column-aware table placement | `audit-corpus-pages`: 2 pages |
| `corpus-libreoffice-144-float-table-wrap-all-pages.docx` | `LibreOffice/core` fixture `sw/qa/core/layout/data/floattable-wrap-on-all-pages.docx` | Float table wrap behavior intended to stay stable through page traversal and repaint | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-145-field-styleref-flags.docx` | `LibreOffice/core` fixture `sw/qa/core/fields/data/styleref-flags.docx` | `STYLEREF` field switches and flag handling in a compact field-heavy sample | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-146-field-suppress-non-numerical.docx` | `LibreOffice/core` fixture `sw/qa/core/fields/data/suppress-non-numerical.docx` | Field formatting that suppresses non-numeric output instead of emitting raw tokens | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-147-header-link-to-prev.docx` | `LibreOffice/core` fixture `sw/qa/core/header_footer/data/headerfooter-link-to-prev.docx` | Multi-section header/footer inheritance through `link to previous` logic across repeated pages | `audit-corpus-pages`: 9 pages |
| `corpus-libreoffice-148-header-double-first-left-right.docx` | `LibreOffice/core` fixture `sw/qa/core/header_footer/data/DoubleFirstLeftRight.docx` | Combined first-page and odd/even left-right header-footer selection across multiple sections | `audit-corpus-pages`: 6 pages |
| `corpus-libreoffice-149-cjk-underline-trailing-space.docx` | `LibreOffice/core` fixture `sw/qa/extras/cjk/data/UnderlineTrailingSpace.docx` | CJK underline rendering when trailing spaces must preserve the underline extent | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-150-vertical-frame-vml.docx` | `LibreOffice/core` fixture `sw/qa/extras/ooxmlimport/data/btlr-frame-vml.docx` | VML textbox import with vertical `btLr` frame text | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-151-locked-canvas-two-shapes.docx` | `LibreOffice/core` fixture `sw/qa/extras/ooxmlimport/data/tdf143476_lockedCanvas_twoShapes.docx` | DrawingML locked-canvas import with multiple child shapes | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-152-columns-footnotes.docx` | `LibreOffice/core` fixture `sw/qa/extras/layout/data/tdf139336_ColumnsWithFootnoteDoNotOccupyEntirePage.docx` | Multi-column layout with footnotes and repeated section transitions in one document | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-153-double-page-border.docx` | `LibreOffice/core` fixture `sw/qa/core/layout/data/double-page-border.docx` | Double page-border rendering on a compact single-page sample | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-154-header-textbox.docx` | `LibreOffice/core` fixture `sw/qa/core/layout/data/header-textbox.docx` | Header-hosted textbox content and its page overlay placement | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-155-full-page-shape-wrap.docx` | `LibreOffice/core` fixture `sw/qa/core/text/data/full-page-shape-wrap.docx` | Large wrapped shape spanning multiple pages, useful for shape/background regression checks | `audit-corpus-pages`: 3 pages |
| `corpus-libreoffice-156-vmerge-cell-border.docx` | `LibreOffice/core` fixture `sw/qa/core/layout/data/vmerge-cell-border.docx` | Vertically merged cells with explicit table-border continuity requirements | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-157-vml-vertical-alignment.docx` | `LibreOffice/core` fixture `sw/qa/core/objectpositioning/data/vml-vertical-alignment.docx` | VML textbox vertical-alignment handling inside positioned drawing content | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-158-first-page-header-shape.docx` | `LibreOffice/core` fixture `sw/qa/core/header_footer/data/FirstPageHeaderShape.docx` | First-page header shape visibility and header selection logic | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-159-as-char-textbox.docx` | `LibreOffice/core` fixture `sw/qa/core/draw/data/as-char-textbox.docx` | Inline/as-character textbox anchoring rather than floating positioning | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-160-shape-left-padding-wrap-through-off-page.docx` | `LibreOffice/core` fixture `sw/qa/core/layout/data/shape-left-padding-wrap-through-off-page.docx` | Shape left-padding with wrap-through and off-page geometry | `audit-corpus-pages`: 1 page |
| `corpus-onlyoffice-143-deserialize-template.docx` | `ONLYOFFICE/sdkjs` fixture `build/deserializer/deserialize-template.docx` | Minimal deserializer round-trip sample with standard styles, notes, and relationships | `audit-corpus-pages`: 1 page |
| `corpus-onlyoffice-144-table-default-settings-ru.docx` | `ONLYOFFICE/sdkjs` fixture `word/Documents/Изменение настроек таблиц по умолчанию.docx` | Russian-language table-defaults document with sustained table layout pressure across multiple pages | `audit-corpus-pages`: 8 pages |

## Notes

1. `corpus-onlyoffice-144`, `corpus-libreoffice-143`, `corpus-libreoffice-147`, `corpus-libreoffice-148`, and `corpus-libreoffice-155` are the main multi-page anchors in this phase, covering table defaults, float tables, header/footer inheritance, and full-page wrapped shapes.
2. `corpus-libreoffice-145` and `corpus-libreoffice-146` are the field-focused fixtures in this batch, improving regression detection for import-time field markup without touching font code.
3. `corpus-libreoffice-149`, `corpus-libreoffice-150`, `corpus-libreoffice-151`, `corpus-libreoffice-152`, `corpus-libreoffice-157`, `corpus-libreoffice-158`, `corpus-libreoffice-159`, and `corpus-libreoffice-160` extend the corpus across CJK underline behavior, vertical VML text, locked-canvas shapes, columns with footnotes, header shapes, inline textboxes, and wrap-through shape geometry.
