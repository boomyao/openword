# OOXML Fixture Coverage Matrix

This matrix tracks what the checked-in parser corpus currently covers.

## Current Cases

| Fixture | Paragraph / Run | Styles | Numbering | Table | Settings | Theme | Font Table | Sections | Header / Footer | Comments | Footnotes | Endnotes | Custom XML |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fx-001-basic-style-numbering-table` | yes | yes | yes | yes | yes | yes | yes | basic page settings | no | no | no | no | no |
| `fx-002-section-comments-notes-header-footer` | yes | no | no | no | no | no | no | yes | yes | yes | yes | yes | yes |
| `fx-003-style-inheritance-chain` | yes | inheritance chain | no | no | no | no | no | no | no | no | no | no | no |
| `fx-004-numbering-level-overrides` | yes | no | level override merge | no | no | no | no | no | no | no | no | no | no |
| `fx-005-numbering-rich-level-properties` | yes | numbering type | suffix, pStyle, isLgl, pPr, rPr, multiLevelType, styleLink, numStyleLink | no | no | no | no | no | no | no | no | no | no |
| `fx-006-fields-basic` | fields, bookmarks | no | no | no | no | no | no | no | no | no | no | no | no |
| `fx-007-bookmarks-drawings` | bookmarks (multi, cross-para), drawing blip rId | no | no | no | no | no | no | no | no | no | no | no | no |
| `fx-008-revisions-basic` | ins/del tracked changes with author+date | no | no | no | no | no | no | no | no | no | no | no | no |
| `fx-009-run-properties-extended` | strike, dstrike, highlight, smallCaps, allCaps, vanish, vertAlign, spacing, lang, rtl, fontHAnsi, fontCs, szCs | no | no | no | no | no | no | no | no | no | no | no | no |
| `fx-010-table-properties-rich` | no | no | no | tblW, layout, jc, ind, trHeight, header, cantSplit, tcW, vMerge, shd, vAlign, textDir, noWrap | no | no | no | no | no | no | no | no | no |
| `fx-011-hyperlinks-anchors` | hyperlink rId + anchor + tooltip, bookmarks | no | no | no | no | no | no | no | no | no | no | no | no |
| `fx-012-sdt-content-controls` | SDT block (text, dropDownList, locked) | no | no | no | no | no | no | no | no | no | no | no | no |
| `fx-013-math-basic` | OMML math (fraction, radical, superscript) | no | no | no | no | no | no | no | no | no | no | no | no |
| `fx-014-drawing-anchor` | anchor drawing (position, wrap, extent, blip) | no | no | no | no | no | no | no | no | no | no | no | no |
| `fx-015-formatting-revisions` | rPrChange + pPrChange with author/date | no | no | no | no | no | no | no | no | no | no | no | no |

## Covered Semantics

- package read through normalized OPC part names
- main document body import
- paragraph text and run properties
- paragraph styles and basic style metadata
- numbering definitions and paragraph numbering refs
- table rows and cells
- style inheritance resolution through `basedOn`
- document settings
- theme colors and major/minor latin fonts
- font table metadata
- numbering level override merge through `lvlOverride` / `startOverride`
- numbering rich level properties: suffix, pStyle, isLgl, paragraph/run properties
- numbering definition properties: multiLevelType, styleLink, numStyleLink
- section properties with page size, margins, and orientation
- header/footer target resolution
- comment bodies and comment anchors
- footnote and endnote bodies and references
- custom XML part discovery
- complex field begin/separate/end markers with fieldCharType and fieldInstruction
- fldSimple inline fields with instruction attribute propagation
- bookmark start parsing (id + name extraction)
- bookmarks: multiple per paragraph, cross-paragraph ranges
- drawing blip relationship ID extraction from a:blip r:embed
- revision marks: w:ins and w:del with id, author, date propagated to runs

- extended run properties: strike, dstrike, highlight, smallCaps, allCaps, vanish, vertAlign, spacing, lang, rtl, fontHAnsi, fontCs, szCs
- structured table properties: tblW, layout, jc, indent, trHeight, header rows, cantSplit, tcW, vMerge, shading, vAlign, textDirection, noWrap
- hyperlink parsing: r:id, w:anchor, w:tooltip → HyperlinkIR on runs
- structured field collector: aggregates begin/separate/end into FieldIR with instruction + type + result
- SDT/content controls: alias, tag, lock, id, sdtType detection, block-level sdtContent
- OMML math: fraction, radical, superscript, subscript, recursive element tree
- anchor drawings: position (H/V with relativeFrom + offset), wrap type, extent
- formatting revisions: rPrChange on run properties, pPrChange on paragraph properties

## Not Yet Covered

- style inheritance conflict cases
- complex numbering overrides
- table revisions (trPr/tcPr changes)
- inline SDT (run-level content controls)
- text boxes (w:txbxContent)
- `altChunk`
- VBA / macros
- `customXml` semantics beyond part discovery
- compatibility-mode edge cases

## Corpus Rules

- each new fixture should target one feature or one explicit interaction set
- real user `.docx` files belong in a separate smoke bucket, not in this corpus
- every new supported semantic should land with a fixture and a stable snapshot
