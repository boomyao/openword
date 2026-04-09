# Phase 4 Corpus

Public `.docx` samples added after the phase3 pass to push on remaining WPS-alignment gaps: DrawingML textboxes, section/header-footer variants, page-number fields, multilevel numbering, and table border/shading paths.

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-docx4j-009-wps-shape-textbox.docx` | `https://raw.githubusercontent.com/plutext/docx4j/VERSION_11_5_7/docx4j-core-tests/src/test/resources/2010/DrawingML_GraphicData_wps.docx` | `wps:wsp` textbox shape, DrawingML line/style references, textbox body content | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-docx4j-010-islgl-numbering.docx` | `https://raw.githubusercontent.com/plutext/docx4j/VERSION_11_5_7/docx4j-core-tests/src/test/java/org/docx4j/model/listnumbering/article-section-isLgl.docx` | Multilevel numbering with `w:isLgl`, mixed formats (`upperRoman`, `decimalZero`, `lowerLetter`, `lowerRoman`) | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-docx4j-011-odd-even-different-first-page.docx` | `https://raw.githubusercontent.com/plutext/docx4j/VERSION_11_5_7/docx4j-core-tests/src/test/resources/headers_footers/odd_even_different_first_page.docx` | `w:titlePg` plus `evenAndOddHeaders`, distinct first/odd/even header selection across 3 pages | `file`: Word 2007+, `dump-page-layout`: 3 pages |
| `corpus-docx4j-012-same-as-previous-numbering.docx` | `https://raw.githubusercontent.com/plutext/docx4j/VERSION_11_5_7/docx4j-core-tests/src/test/resources/headers_footers/same_as_previous_numbering.docx` | Multi-section header/footer inheritance with footer `PAGE` and `NUMPAGES` fields | `file`: Word 2007+, `dump-page-layout`: 4 pages |
| `corpus-python-docx-013-table-style-borders-shading.docx` | `https://raw.githubusercontent.com/python-openxml/python-docx/master/features/steps/test_files/tbl-having-applied-style.docx` | Table style-driven borders and banded shading (`TableGrid`, `LightShading-Accent1`) | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-python-docx-014-nested-tables.docx` | `https://raw.githubusercontent.com/python-openxml/python-docx/master/features/steps/test_files/tbl-having-tables.docx` | Nested tables inside table cells; useful for stacked border/shading and inner-table layout validation | `file`: Word 2007+, `dump-page-layout`: 1 page |

## Findings From Phase 4

1. Recursive grouped-shape flattening needed explicit coverage. Public fixtures gave us real `wps:wsp` textbox content, and a synthetic regression test now locks in recursive child-anchor emission plus preserved textbox vertical alignment and font auto-color metadata.
2. Header/footer parity handling was already implemented, but it was under-tested. The new unit coverage now pins first-page vs odd/even selection and section-aware `PAGE` / `SECTIONPAGES` substitution, matching the new header/footer corpus fixtures.
3. Field handling needed broader verification beyond TOC and hyperlinks. Regression coverage now includes simple `DATE` and `AUTHOR` fields so common metadata fields remain classified without leaking instruction text into visible output.
