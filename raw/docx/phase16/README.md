# Phase 16 Corpus

Phase 16 adds table-heavy public fixtures for the layout areas audited in this round:

- fixed-grid and auto-width tables
- horizontally and vertically merged cells
- nested tables
- positioned tables via `w:tblpPr`

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-docx4j-111-tables.docx` | docx4j sample `docx4j-tables.docx` | Dense table fixture with many `gridSpan` and `vMerge` combinations | `audit-corpus-pages`: 2 pages |
| `corpus-openxmlsdk-112-complex-table-nested.docx` | Open XML SDK sample `openxmlsdk-complex0.docx` | Large multi-page complex table coverage with nested structures | `audit-corpus-pages`: 7 pages |
| `corpus-poi-113-nested-table-60329.docx` | Apache POI bug fixture `60329.docx` | Nested tables inside table cells | `audit-corpus-pages`: 2 pages |
| `corpus-poi-115-floating-table-b.docx` | Apache POI bug fixture `Bug54771b.docx` | Positioned table via `w:tblpPr` plus percentage/auto width metadata | `audit-corpus-pages`: 1 page |
| `corpus-poi-116-auto-width-table-65099.docx` | Apache POI bug fixture `65099.docx` | Auto-width table with explicit cell widths | `audit-corpus-pages`: 1 page |
| `corpus-poi-117-auto-width-table-59030.docx` | Apache POI bug fixture `59030.docx` | Small auto-width table fixture | `audit-corpus-pages`: 1 page |
| `corpus-poi-118-auto-width-table-60337.docx` | Apache POI bug fixture `Bug60337.docx` | Wider auto-width table with more cells than the phase16 minimal cases | `audit-corpus-pages`: 1 page |

## Notes

1. `corpus-poi-115` is the only phase16 sample that currently exercises parsed `tblpPr` markup without collapsing to an empty document in our audit.
2. `corpus-docx4j-111` and `corpus-openxmlsdk-112` are the strongest regression anchors for merge handling because they combine real `gridSpan` usage with deeper table structures.
3. The three POI auto-width fixtures are intentionally overlapping: they give us smaller public checks for width distribution regressions without requiring another large multi-page document.
