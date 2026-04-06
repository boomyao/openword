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
- bookmark start/end silent handling

## Not Yet Covered

- style inheritance conflict cases
- complex numbering overrides
- hyperlink relationship resolution
- field normalization and structured field model
- revisions / tracked changes
- drawings / anchors / text boxes
- math
- `altChunk`
- VBA / macros
- `customXml` semantics beyond part discovery
- compatibility-mode edge cases

## Corpus Rules

- each new fixture should target one feature or one explicit interaction set
- real user `.docx` files belong in a separate smoke bucket, not in this corpus
- every new supported semantic should land with a fixture and a stable snapshot
