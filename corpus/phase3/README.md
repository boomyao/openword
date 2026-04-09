# Phase 3 Corpus

Public `.docx` samples added to extend layout coverage beyond the phase1/phase2 set.

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-openxmlsdk-001-toc2.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/Toc/TOC2.docx` | TOC field, tab leaders, nested `PAGEREF`, TOC hyperlinks | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-openxmlsdk-002-footnote-endnote.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/footnote%20%26%20endnote/ftEdNote.docx` | Footnotes + endnotes in one sample | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-openxmlsdk-003-columns-right.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/page%20layout/pagelayout%20simple/Columns-Right.docx` | Non-equal two-column layout | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-openxmlsdk-004-columns1.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/columns/columns1.docx` | Long multi-column flow, page-to-page column continuation | `file`: Word 2007+, `dump-page-layout`: 19 pages |
| `corpus-openxmlsdk-005-unit1-translation.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/mixed%20languages/Unit1Translation.docx` | Mixed English/Chinese text | `file`: Word 2007+, `dump-page-layout`: 2 pages |
| `corpus-docx4j-006-images.docx` | `https://raw.githubusercontent.com/plutext/docx4j/master/docx4j-samples-docx4j/sample-docs/Images.docx` | Inline images | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-openxmlsdk-007-floating-square-picture.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/hyperlink/632399205748969391%20Moon%20Tregillus.docx` | Floating images with square wrap | `file`: Word 2007+, `dump-page-layout`: 6 pages |
| `corpus-docx4j-008-floating-tight-picture.docx` | `https://raw.githubusercontent.com/plutext/docx4j/master/docx4j-core-tests/src/test/resources/jaxb-binder-issue.docx` | Floating image with tight wrap polygon | `file`: Word 2007+, `dump-page-layout`: 1 page |

## Findings From Phase 3

1. `TOC2.docx` exposed two field-model gaps:
   - outer `TOC` fields can span multiple paragraphs;
   - complex field instructions and synthetic hyperlink instructions must not enter the visible text stream.
2. `Columns-Right.docx` exposed non-equal column loss:
   - `<w:cols w:equalWidth="0">` child `<w:col>` widths/spaces must be preserved into WPS/layout geometry;
   - overflowing lines must be re-broken against the next column's actual width.
3. `corpus-docx4j-008-floating-tight-picture.docx` exposed parser tolerance:
   - XML parts may contain a BOM / whitespace-only junk prefix before the XML declaration.
