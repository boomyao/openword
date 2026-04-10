# Phase 15 Corpus

Phase 15 adds public fixtures for the layout areas audited in this round:

- multi-column sections, including a real manual column-break sample
- section geometry transitions across section breaks
- RTL paragraph/run content in Arabic, Hebrew, Farsi, and Urdu

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-docxpresso-103-two-columns.docx` | `https://docxpresso.com/wp-content/uploads/2020/02/two_columns.docx` | Equal-width two-column section with separator line (`w:cols w:num="2" w:sep="true"`) | `audit-corpus-pages`: 1 page |
| `corpus-docxpresso-104-simple-section.docx` | `https://docxpresso.com/wp-content/uploads/2020/02/simple_section.docx` | Two `nextPage` sections with a portrait → landscape geometry transition | `audit-corpus-pages`: 2 pages |
| `corpus-aop-105-column-break-template.docx` | `https://www.apexofficeprint.com/docs/assets/files/column_break-9407ba202e5ba24486604c0b3df847a6.docx` | Landscape three-column section shell with header reference, page borders, and column geometry | `audit-corpus-pages`: 1 page |
| `corpus-aop-106-column-break-output.docx` | `https://www.apexofficeprint.com/docs/assets/files/column_break_output-fc80fc221be20e659e573fdd5c57657b.docx` | Real manual column breaks (`w:br w:type="column"`) inside a three-column landscape section | `audit-corpus-pages`: 2 pages |
| `corpus-duxbury-107-arabic-rtl.docx` | `https://www.duxburysystems.com/documentation/dbt12.5/samples/word/arabic-ar.docx` | Arabic RTL run content | `audit-corpus-pages`: 1 page |
| `corpus-duxbury-108-hebrew-rtl.docx` | `https://www.duxburysystems.com/documentation/dbt12.5/samples/word/hebrew-he.docx` | Hebrew RTL paragraph + run content with explicit bidi markers | `audit-corpus-pages`: 1 page |
| `corpus-duxbury-109-farsi-rtl.docx` | `https://www.duxburysystems.com/documentation/dbt12.5/samples/word/farsi-fa.docx` | Farsi RTL paragraph + run content with explicit bidi markers | `audit-corpus-pages`: 1 page |
| `corpus-duxbury-110-urdu-rtl.docx` | `https://www.duxburysystems.com/documentation/dbt12.5/samples/word/urdu-ur.docx` | Urdu RTL run content with longer pagination than the Arabic/Hebrew samples | `audit-corpus-pages`: 2 pages |

## Notes

1. `corpus-aop-106` is the strongest new public regression anchor for manual column breaks because the generated output keeps the authored `w:br w:type="column"` markers.
2. `corpus-docxpresso-104` complements the existing orientation-break coverage with a smaller public fixture that isolates the section geometry transition itself.
3. The Duxbury language samples provide real-world RTL text without inventing synthetic bidi fixtures, which keeps phase15 grounded in public input files.
4. Existing earlier phases already cover some continuous-section and line-numbering paths, so phase15 is intentionally biased toward fresh public column/RTL assets rather than duplicating older fixtures.
