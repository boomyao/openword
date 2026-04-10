# Phase 18 Corpus

Phase 18 adds public fixtures that stress the layout and rendering areas audited in this round:

- missing-font substitution and symbol-font fallback pressure
- mixed CJK and Latin typography
- PAGE / NUMPAGES field substitution in headers and footers
- first-page and odd/even header-footer selection
- repeated header background or watermark-like shapes across many pages
- header distance from edge and inline header image rendering
- hyperlink fragments and long URL text

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-aspose-125-missing-font.docx` | Aspose.Words sample `Missing font.docx` | Missing family name (`28 Days Later`) plus fallback/substitution pressure in a compact fixture | `audit-corpus-pages`: 1 page |
| `corpus-aspose-126-asian-typography.docx` | Aspose.Words sample `Asian typography.docx` | Mixed Chinese and Latin text for full-width and line-metric checks | `audit-corpus-pages`: 1 page |
| `corpus-aspose-127-page-fields.docx` | Aspose.Words sample `Page fields.docx` | Footer textbox with `PAGE` and `NUMPAGES` fields across two pages | `audit-corpus-pages`: 2 pages |
| `corpus-aspose-128-header-footer-types.docx` | Aspose.Words sample `Header and footer types.docx` | First-page plus odd/even header-footer switching in one small document | `audit-corpus-pages`: 3 pages |
| `corpus-aspose-129-background-images.docx` | Aspose.Words sample `Background images.docx` | Repeated header-anchored background or watermark-like VML shapes across many pages | `audit-corpus-pages`: 49 pages |
| `corpus-docx4j-130-simple-hf-margin.docx` | docx4j fixture `simple_hf_margin.docx` | Large `header` distance from edge (`8cm`) for header placement fidelity | `audit-corpus-pages`: 1 page |
| `corpus-docx4j-131-header-simple-plus-image.docx` | docx4j fixture `header-simple-plus-image.docx` | Inline header image plus normal header text on the same page | `audit-corpus-pages`: 1 page |
| `corpus-python-docx-132-hlink-frags.docx` | python-docx fixture `par-hlink-frags.docx` | Hyperlink fragments with visible `https://...`, query-string, and fragment text | `audit-corpus-pages`: 1 page |

## Notes

1. `corpus-aspose-129` is the strongest regression anchor for the repeated header-shape path touched in this round because every page carries the same background shape through header content.
2. `corpus-aspose-125` and `corpus-aspose-126` together give better font-measure coverage than a single synthetic fixture: one stresses substitution, the other stresses mixed-script line metrics.
3. `corpus-aspose-127`, `corpus-docx4j-130`, `corpus-docx4j-131`, and `corpus-python-docx-132` were chosen to keep the batch small while still adding concrete coverage for footer fields, header geometry, header images, and URL-breaking text.
