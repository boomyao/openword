# Phase 10 Corpus

Phase 10 adds targeted edge-case coverage for the deeper fidelity pass:

- true double underline
- double strikethrough
- CJK-heavy legal punctuation
- paragraph-border placement around court/legal forms

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-court-003-shenzhen-creditor-claim-guidelines.docx` | `https://pccz.court.gov.cn/pcajxxw/pcgg/ggxq?id=DD320CE5AC361508228CC58D97D83098` | Shenzhen court creditor-claim guidelines; dense Chinese legal prose with repeated `（ ） “ ” ， 。 ： ；` punctuation, paragraph borders, and many underlined blanks | `dump-page-layout`: 6 pages |
| `corpus-court-004-shenzhen-creditor-claim-form.docx` | `https://pccz.court.gov.cn/pcajxxw/pcgg/ggxq?id=DD320CE5AC361508228CC58D97D83098` | Claim form with paragraph borders anchored around form blocks, multiple underlined fill-in fields, and mixed CJK punctuation | `dump-page-layout`: 1 page |
| `corpus-court-005-shenzhen-legal-representative-certificate.docx` | `https://pccz.court.gov.cn/pcajxxw/pcgg/ggxq?id=DD320CE5AC361508228CC58D97D83098` | Legal-representative certificate with repeated boxed/bordered paragraphs and short legal-style punctuation runs | `dump-page-layout`: 1 page |
| `corpus-court-006-shenzhen-power-of-attorney.docx` | `https://pccz.court.gov.cn/pcajxxw/pcgg/ggxq?id=DD320CE5AC361508228CC58D97D83098` | Power-of-attorney form stressing paragraph borders, underline fill fields, and court-form punctuation density | `dump-page-layout`: 1 page |
| `corpus-court-007-shenzhen-service-confirmation.docx` | `https://pccz.court.gov.cn/pcajxxw/pcgg/ggxq?id=DD320CE5AC361508228CC58D97D83098` | Service-confirmation form with bordered paragraphs, checkbox-like line items, and CJK punctuation near line ends | `dump-page-layout`: 1 page |
| `corpus-court-008-shenzhen-bankruptcy-claim-notice-20260318.docx` | `https://pccz.court.gov.cn/pcgg/ggxq?id=ffb0beccd0fc460a97dc486e676f8e3f` | Large bankruptcy notice with very dense Chinese punctuation, many paragraph borders, shading, and existing `w:dstrike` formatting in the source OOXML | `dump-page-layout`: 19 pages |
| `corpus-openxmlsdk-067-format-font2-double-strike.docx` | `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/format/format-font2.docx` | Official Open XML SDK formatting sample with explicit `w:dstrike`, plus nearby hidden-text and punctuation cases | `dump-page-layout`: 1 page |
| `corpus-openxmlsdk-068-format-font1-double-underline-derived.docx` | Derived from `https://raw.githubusercontent.com/dotnet/Open-XML-SDK/main/test/DocumentFormat.OpenXml.Tests.Assets/assets/TestDataStorage/v2FxTestFiles/wordprocessing/format/format-font1.docx` by changing one public single-underline run to `w:u w:val="double"` | Minimal focused double-underline fixture to lock the WPS second-line spacing and scanline placement | `dump-page-layout`: 1 page |

## Notes

1. I did not find a clean public DOCX that already used true `w:u w:val="double"`, so phase10 includes one tiny derived fixture from a public Open XML SDK sample to cover that exact rendering path.
2. The Shenzhen court forms are useful for the paragraph-border audit because they rely on paragraph-level borders around content blocks instead of table cell borders.
3. The long bankruptcy notice is intentionally kept because it exercises the CJK punctuation compressor on dense legal prose across many pages, not just in one-page forms.
