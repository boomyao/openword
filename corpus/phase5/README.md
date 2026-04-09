# Phase 5 Corpus

Public `.docx` samples added for the next WPS-parity push: watermark VML in headers, picture watermarks, footnote separator/restart behavior, TOC-style dot leaders, explicit expanded/compressed text, and run-level shading.

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-openxmlsdk-021-watermark-text-confidential-upper.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/watermark/confidential%20-%20upper.docx` | Text watermark in `word/header2.xml` using VML `v:shape` + `v:textpath`, rotated `CONFIDENTIAL`, centered relative to page margins | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-openxmlsdk-022-watermark-picture-auto-washout.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/watermark/picture%20watermark%20with%20auto%20scale%20and%20washout.docx` | Picture watermark in header VML with `v:imagedata`, auto scaling, and washout-style gain/blacklevel settings | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-openxmlsdk-023-footnote-bottom-each-page.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/footnote%20%26%20endnote/footnote%20at%20bottom%20of%20paget%20and%20resart%20for%20each%20page.docx` | Footnote separator in `word/footnotes.xml` plus `w:footnotePr/w:numRestart w:val="eachPage"`; useful for separator line and per-page note numbering behavior | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-docx4j-024-toc-dot-leaders.docx` | `https://raw.githubusercontent.com/plutext/docx4j/VERSION_11_5_12/docx4j-samples-docx4j/sample-docs/toc.docx` | TOC paragraphs with right-aligned tab stops using `w:leader="dot"`; good for tab leader fill width and first-glyph placement | `file`: Word 2007+, `dump-page-layout`: 4 pages |
| `corpus-openxmlsdk-025-expanded-compressed-text.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/O14ISOStrict/Word/w-Expanded%26Compressed%20Text-val-33.docx` | Strict-format run with explicit expanded/compressed text via `<w:w w:val="33"/>`; useful for verifying horizontal scaling / advance behavior without double-applying spacing | `file`: Word 2007+, `dump-page-layout`: 1 page |
| `corpus-openxmlsdk-026-run-shading-pct15.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/O14ISOStrict/Word/shd-Run%20Shading-val-pct15.docx` | Strict-format run shading sample with `<w:shd w:val="pct15" w:fill="FF0000"/>`; useful for run background rect sizing and pattern/color preservation | `file`: Word 2007+, `dump-page-layout`: 1 page |

## Notes

1. This batch deliberately avoids re-adding the phase3 combined footnote/endnote sample. The new footnote fixture isolates separator and restart behavior so SVG note-line regressions are easier to reason about.
2. The two watermark fixtures are both public Open XML SDK assets, but they exercise different importer paths: text watermark through `v:textpath`, image watermark through `v:imagedata`.
3. I did not find a clean public `.docx` drop-cap sample in the Open XML SDK, docx4j, or python-docx public fixture trees during this pass. Drop-cap coverage still needs either a newly located public sample or a separately documented synthetic fixture.
