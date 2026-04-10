# Phase 13 Corpus

Phase 13 extends the corpus around the layout edge cases audited in this round:

- multi-level numbering with overrides, legal numbering, and restart behavior
- custom list-number formats and tab-aligned list text
- `beforeAutospacing`, `afterAutospacing`, and `contextualSpacing`
- drop-cap placement in the page margin
- compact Chinese/CJK numbering coverage

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-poi-087-numbering-overrides.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/NumberingWOverrides.docx` | Apache POI numbering fixture with `w:lvlRestart`, `w:isLgl`, `decimalZero`, and multiple numbering overrides | `audit-corpus-pages`: 1 page |
| `corpus-poi-088-complex-numbered-lists.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/ComplexNumberedLists.docx` | Multi-level numbering sample for hanging indents, tab stops, and continuation across nested levels | `audit-corpus-pages`: 1 page |
| `corpus-poi-089-contextual-spacing.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/61787.docx` | Paragraph-spacing fixture containing `w:contextualSpacing` | `audit-corpus-pages`: 2 pages |
| `corpus-poi-090-auto-spacing.docx` | `https://github.com/apache/poi/blob/trunk/test-data/document/bug57031.docx` | Large auto-spacing fixture with both `w:beforeAutospacing` and `w:afterAutospacing` across many paragraphs | `audit-corpus-pages`: 14 pages |
| `corpus-openxmlsdk-091-paraspace-contextual.docx` | `https://github.com/dotnet/Open-XML-SDK/blob/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/ParaPr/paraspace.docx` | Open XML SDK paragraph-property sample mixing contextual spacing, auto spacing, and line-unit spacing | `audit-corpus-pages`: 1 page |
| `corpus-openxmlsdk-092-decimal-enclosed-fullstop.docx` | `https://github.com/dotnet/Open-XML-SDK/blob/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/O14ISOStrict/Word/numFmt-Numbering%20Format-val-decimalEnclosedFullstop.docx` | Custom numbering-format sample to keep non-decimal list styles visible in SVG output | `audit-corpus-pages`: 1 page |
| `corpus-python-docx-093-dropcap-margin-paragraph.docx` | Derived from `corpus/phase9/corpus-python-docx-063-dropcap-paragraph.docx` | Synthetic margin-drop-cap sample (`w:framePr w:dropCap="margin"`) because the public fixture corpora scanned for phase 13 contained no drop-cap documents | `audit-corpus-pages`: 1 page |
| `corpus-python-docx-094-chinese-cjk-numbering.docx` | Derived from `https://github.com/python-openxml/python-docx/blob/master/tests/test_files/test.docx` | Synthetic compact Chinese numbering sample covering `chineseCountingThousand` and `decimalEnclosedCircleChinese` with Chinese body text | `audit-corpus-pages`: 1 page |

## Notes

1. Phase 13 intentionally mixes public fixture downloads with two small synthetic gap-fillers. The synthetic files cover the exact OOXML features that were missing from the public POI, docx4j, and Open XML SDK fixture sets we scanned: drop caps and a compact CJK-numbering paragraph set.
2. `corpus-poi-087` is the main regression anchor for the numbering resolver because it combines the same features that diverged from WPS in this round: legal numbering, `decimalZero`, and level restart overrides.
3. `corpus-poi-089`, `corpus-poi-090`, and `corpus-openxmlsdk-091` were added together so paragraph-spacing changes are exercised across both short and long documents, not just synthetic one-page cases.
