# Phase 14 Corpus

Phase 14 adds targeted public fixtures for the rendering areas audited in this round:

- cropped, rotated, and behind-text images
- compound paragraph and page borders
- tab leaders in header/footer layouts
- paragraph shading
- strict-format border-style coverage

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-openxmlsdk-095-bookmark-behind-crop.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/bookmark/bookmark.docx` | Large Open XML SDK fixture mixing cropped pictures (`a:srcRect`), `wp:anchor behindDoc="1"`, tab leaders, paragraph borders, and paragraph shading in one document | `audit-corpus-pages`: 26 pages |
| `corpus-openxmlsdk-096-pageborder-3d.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/page%20layout/pagelayout%20simple/PageBorder-3D.docx` | Page-border sample for `w:pgBorders` rendering and page-edge spacing | `audit-corpus-pages`: 1 page |
| `corpus-openxmlsdk-097-parashading.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/ParaPr/parashading.docx` | Paragraph shading fixture for paragraph-level `w:shd` import and rendering | `audit-corpus-pages`: 1 page |
| `corpus-openxmlsdk-098-picture-crop-4.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/picture/pic-4.docx` | Focused picture fixture with `a:srcRect` crop data | `audit-corpus-pages`: 1 page |
| `corpus-openxmlsdk-099-right-border-threeDEmboss.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/O14ISOStrict/Word/right-Right%20Paragraph%20Border-val-threeDEmboss.docx` | Strict-format paragraph border sample using `threeDEmboss` to lock compound-style mapping | `audit-corpus-pages`: 1 page |
| `corpus-poi-100-behinddoc-rotated-image.docx` | `https://raw.githubusercontent.com/apache/poi/trunk/test-data/document/60316.docx` | Apache POI fixture containing `behindDoc` anchored artwork with rotation metadata | `audit-corpus-pages`: 1 page |
| `corpus-poi-101-three-col-headfoot-leaders.docx` | `https://raw.githubusercontent.com/apache/poi/trunk/test-data/document/ThreeColHeadFoot.docx` | Header/footer sample with dotted tab leaders and three-column alignment | `audit-corpus-pages`: 2 pages |
| `corpus-openxmlsdk-102-bottom-border-holly.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/O14ISOStrict/Word/bottom-Bottom%20Border-val-holly.docx` | Strict-format artistic paragraph-border sample using the `holly` art border style | `audit-corpus-pages`: 1 page |

## Notes

1. `corpus-openxmlsdk-095` is the primary mixed regression anchor for this phase because it combines image crop, behind-text placement, tabs, borders, and shading in one public sample.
2. `corpus-openxmlsdk-099` and `corpus-openxmlsdk-096` split border coverage into paragraph-border and page-border paths so visual regressions are easier to localize.
3. `corpus-poi-101` complements the existing TOC fixtures with a smaller header/footer tab-leader sample, which exercises the same tab alignment logic without the field-result complexity of TOCs.
4. `corpus-openxmlsdk-102` is intentionally page-count-light but visually rich: it keeps an artistic paragraph-border style in the checked-in corpus even though page counts alone cannot validate the rendered ornament.
