# Phase 12 Corpus

Phase 12 adds focused coverage for pagination controls, note placement, and field-result rendering that are easy to get subtly wrong even when page counts already match:

- widow/orphan control near page boundaries
- `keepNext`, `keepLines`, and `pageBreakBefore` interactions
- footnote and endnote body placement
- TOC result text and hyperlink field output

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-docx4j-079-toc.docx` | `https://github.com/plutext/docx4j/blob/VERSION_11_5_7/docx4j-samples-docx4j/sample-docs/toc.docx` | docx4j TOC sample with rendered entry text, tab leaders, and page-number field results | `audit-corpus-pages`: 4 pages |
| `corpus-docx4j-080-hyperlinks-internal.docx` | `https://github.com/plutext/docx4j/blob/VERSION_11_5_7/docx4j-samples-docx4j/sample-docs/hyperlinks-internal.docx` | Internal hyperlink field sample to verify visible field results and SVG hyperlink text output | `audit-corpus-pages`: 2 pages |
| `corpus-poi-081-bug65649-footnotes-keepnext-keeplines.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/bug65649.docx` | Large Apache POI fixture mixing footnotes with `w:keepNext`, `w:keepLines`, and `w:widowControl` across many page breaks | `audit-corpus-pages`: 186 pages |
| `corpus-poi-082-footnotes.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/footnotes.docx` | Compact footnote sample for note body matching, separator placement, and note-marker rendering | `audit-corpus-pages`: 1 page |
| `corpus-poi-083-table-footnotes.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/table_footnotes.docx` | Footnote references inside table content to verify body-space reduction and bottom-band placement | `audit-corpus-pages`: 1 page |
| `corpus-poi-084-endnotes.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/endnotes.docx` | Endnote sample for section-end note collection and endnote body output | `audit-corpus-pages`: 1 page |
| `corpus-poi-085-footnote-endnote-mixed.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/Bug54849.docx` | Mixed footnote/endnote fixture to ensure bodies are matched by note ID instead of discovery order | `audit-corpus-pages`: 1 page |
| `corpus-poi-086-widow-control.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/Bug66988.docx` | Widow/orphan edge-case fixture for paragraph splitting at the bottom of a page | `audit-corpus-pages`: 1 page |

## Notes

1. Phase 12 intentionally combines layout-heavy POI fixtures with smaller docx4j field samples so pagination control and field rendering can be audited in the same phase.
2. `corpus-poi-081` is kept despite its size because it exercises the exact interaction space that differed from WPS: chained `keepNext`, `keepLines`, note reservations, and widow control around repeated page breaks.
3. The TOC and hyperlink samples are included because they verify that field results are visible in final SVG output, not just that the underlying field instructions were parsed.
