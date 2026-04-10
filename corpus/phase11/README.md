# Phase 11 Corpus

Phase 11 adds targeted coverage for table, header/footer, and floating-object paths that were not yet deeply audited:

- page-specific headers and footers
- multi-tab / multi-column header layouts
- floating drawings and anchored header artwork
- absolute-positioned VML textboxes
- table column-width resolution
- true `w:vMerge` + `w:gridSpan` table merges

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-poi-069-page-specific-head-foot.docx` | `https://raw.githubusercontent.com/apache/poi/trunk/test-data/document/headerFooter.docx` | Apache POI header/footer sample with section-specific odd/even header-footer references, PAGE fields, and footer content laid out in a table | `audit-corpus-pages`: 2 pages |
| `corpus-poi-070-three-col-head-foot.docx` | `https://raw.githubusercontent.com/apache/poi/trunk/test-data/document/Headers.docx` | Three-column header/footer content using tab stops to stress margin-band positioning and header/footer line placement | `audit-corpus-pages`: 2 pages |
| `corpus-poi-072-drawing.docx` | `https://raw.githubusercontent.com/apache/poi/trunk/test-data/document/drawing.docx` | Floating drawing sample with anchored artwork, many DrawingML objects, and mixed table content nearby | `audit-corpus-pages`: 25 pages |
| `corpus-poi-074-table-columns.docx` | `https://raw.githubusercontent.com/apache/poi/trunk/test-data/document/TestTableColumns.docx` | Table column-width fixture for preferred-width and grid-column resolution in a compact single-page layout | `audit-corpus-pages`: 1 page |
| `corpus-docx4j-075-mc-altcontent-header.docx` | `https://raw.githubusercontent.com/plutext/docx4j/VERSION_11_5_7/docx4j-core-tests/src/test/resources/2010/2010-mcAlternateContent-in-header.docx` | Header/footer sample with `mc:AlternateContent`, anchored header artwork, and PAGE/NUMPAGES fields | `audit-corpus-pages`: 1 page |
| `corpus-openxmlsdk-076-complex0.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/complexDocx/complex0.docx` | Multi-page Open XML SDK fixture with section headers, many drawings, and mixed body content | `audit-corpus-pages`: 7 pages |
| `corpus-openxmlsdk-077-table-complex-vmerge.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/table/table-complex.docx` | Complex table sample with real `w:vMerge` and `w:gridSpan` combinations for merged-cell layout auditing | `audit-corpus-pages`: 1 page |
| `corpus-docx4j-078-vml-textbox.docx` | `https://raw.githubusercontent.com/plutext/docx4j/VERSION_11_5_7/docx4j-core-tests/src/test/resources/vml/textbox.docx` | Absolute-positioned VML textbox sample for floating textbox anchoring and margin-relative positioning | `audit-corpus-pages`: 1 page |

## Notes

1. Phase 11 intentionally mixes upstream POI, docx4j, and Open XML SDK fixtures so the corpus covers multiple producer styles instead of only Word-generated documents.
2. The merged-table sample was chosen specifically because it contains both `w:vMerge` and `w:gridSpan`; several other public table fixtures only exercised nested tables or width grids.
3. The VML textbox fixture is kept because it gives a real absolute-positioned textbox path instead of another ordinary floating image sample.
