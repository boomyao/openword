# Phase 22 Corpus

Phase 22 expands the local LibreOffice-backed corpus with 15 additional Writer QA export fixtures from:

- `sw/qa/extras/ooxmlexport/data` for round-trip OOXML export coverage

The batch focuses on compact table and footnote layout, two-column headers and ending section properties, TOC and field-heavy documents, CJK and legal numbering, watermark and shadow effects, textbox picture fills, and table/cell layout pressure that spans multiple pages.

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-libreoffice-194-one-table-one-page.docx` | `sw/qa/extras/ooxmlexport/data/1-table-1-page.docx` | Single-page table layout that should stay compact without accidental pagination | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-195-footnote.docx` | `sw/qa/extras/ooxmlexport/data/footnote.docx` | Footnote reference/body flow in a minimal export-roundtrip sample | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-196-two-column-header.docx` | `sw/qa/extras/ooxmlexport/data/2col-header.docx` | Header layout in a two-column section | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-197-multi-page-toc.docx` | `sw/qa/extras/ooxmlexport/data/multi-page-toc.docx` | Table-of-contents field results and TOC paragraph layout from export fixtures | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-198-cjk-list-30.docx` | `sw/qa/extras/ooxmlexport/data/cjklist30.docx` | CJK list numbering and label rendering | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-199-legal-numbering.docx` | `sw/qa/extras/ooxmlexport/data/listWithLgl.docx` | Legal-style list numbering (`isLgl`) in exported numbering definitions | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-200-picture-watermark.docx` | `sw/qa/extras/ooxmlexport/data/pictureWatermark.docx` | Picture watermark rendering anchored behind document content | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-201-header-border.docx` | `sw/qa/extras/ooxmlexport/data/header-border.docx` | Header border preservation around top-of-page text flow | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-202-ending-section-props.docx` | `sw/qa/extras/ooxmlexport/data/endingSectionProps.docx` | Trailing section properties at document end without losing the final section layout | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-203-ninety-nine-fields.docx` | `sw/qa/extras/ooxmlexport/data/99_Fields.docx` | Dense mixed-field coverage in one compact document | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-204-table-section-columns.docx` | `sw/qa/extras/ooxmlexport/data/tdf104061_tableSectionColumns.docx` | Multi-page table content interacting with section-column layout | `audit-corpus-pages`: 4 pages |
| `corpus-libreoffice-205-textbox-picture-fill.docx` | `sw/qa/extras/ooxmlexport/data/textbox_picturefill.docx` | Textbox shape rendering with picture fill content | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-206-outer-shadow.docx` | `sw/qa/extras/ooxmlexport/data/testOuterShdw.docx` | Large outer-shadow sample that stresses anchored shape effects across many pages | `audit-corpus-pages`: 15 pages |
| `corpus-libreoffice-207-layout-in-cell-b.docx` | `sw/qa/extras/ooxmlexport/data/tdf160077_layoutInCellB.docx` | `layoutInCell` anchor behavior inside table-local layout | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-208-lost-paragraph.docx` | `sw/qa/extras/ooxmlexport/data/tdf104420_lostParagraph.docx` | Paragraph retention around export-roundtrip edge cases that previously dropped content | `audit-corpus-pages`: 2 pages |

## Notes

1. `corpus-libreoffice-204`, `corpus-libreoffice-206`, and `corpus-libreoffice-208` are the multi-page anchors in this phase, extending pagination pressure beyond the mostly one-page phase 19-21 additions.
2. `corpus-libreoffice-194` through `corpus-libreoffice-203` add compact layout regressions for tables, footnotes, headers, TOCs, numbering, fields, and watermarks without changing existing corpus baselines.
3. `corpus-libreoffice-205` through `corpus-libreoffice-207` concentrate on drawing fidelity: picture-filled textboxes, outer shadows, and table-cell-local anchored layout.
