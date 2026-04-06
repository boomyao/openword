# WPS Property Bag Constant Dictionary

Consolidated from all vertical-slice analysis files. This maps WPS's internal
`kso::KPropertyBag` hex constant IDs to their OOXML semantic meanings.

Property keys use a structured format: `0xTTSSSIII` where:
- `TT` = type tag (e0=value, f0=string, 50=integer, b0=pointer)
- `SSS` = scope (000=run/para, 002=settings, 020=section)
- `III` = property index within scope

---

## Run Properties (`0xE00000xx`)

| Constant       | OOXML Element / Attribute       | Notes                                |
|----------------|---------------------------------|--------------------------------------|
| `0xe0000001`   | `w:rStyle` (run style)          | Font family / run style reference    |
| `0xe0000002`   | `w:b` / `w:i` bitfield          | Bold/italic flags combined           |
| `0xe0000005`   | `w:sz` (font size half-pts)     | Font size in half-points             |
| `0xe0000006`   | run ilvl / section type          | Overloaded: used in section dispatch |
| `0xe0000008`   | `w:suppressLineNumbers` (run)   | Base run property                    |
| `0xe0000009`   | font name / numRef               | Font or numbering reference          |
| `0xe000000a`   | `w:bCs` / `w:iCs` (complex)     | Bold/italic for complex script       |
| `0xe000000b`   | `w:szCs` (CS font size)          | Complex script font size (half-pts) |
| `0xe000000d`   | `w:color`                        | Text color                           |
| `0xe000000e`   | `w:strike` / `w:dstrike`         | Strikethrough                        |
| `0xe0000010`   | `w:caps` / `w:smallCaps`         | Capitalization flags                 |
| `0xe0000011`   | `w:vanish`                       | Hidden text                          |
| `0xe0000012`   | `w:outline` / `w:shadow`         | Outline/shadow effects               |
| `0xe0000013`   | `w:emboss` / `w:imprint`         | Emboss/imprint effects               |
| `0xe0000023`   | ilvl (indentation level)         | First prop in DifRunProp             |
| `0xe0000026`   | `w:kern`                         | Kerning                              |
| `0xe0000027`   | `w:effect` (text animation)      | Text effect/animation                |
| `0xe000002c`   | `w:spacing` (char spacing)       | Character spacing in twips           |
| `0xe000002d`   | `w:position` (vertical)          | Vertical position in half-points     |
| `0xe000002e`   | `w:lang/@w:val`                  | Language tag                         |
| `0xe000002f`   | `w:lang/@w:bidi`                 | Bidi language tag                    |
| `0xe0000030`   | `w:u` (underline style)          | Underline type                       |
| `0xe0000032`   | `w:highlight`                    | Highlight color                      |
| `0xe0000033`   | `w:shd` (run shading)            | Shading                              |
| `0xe0000036`   | `w14:ligatures`                  | Ligatures (Word 2010+)              |
| `0xe0000039`   | font name (paste recovery)       | Used in paste-recovery path          |
| `0xe0000045`   | Thai default font size (0xc8)    | 200 half-pts = 100pt Thai default    |
| `0xe0000059`   | recovery default font             | Paste recovery                       |
| `0xe000005a`   | recovery default font name        | Paste recovery                       |

## Paragraph Properties (`0xE00000xx`, shared range with run)

| Constant       | OOXML Element / Attribute       | Notes                                |
|----------------|---------------------------------|--------------------------------------|
| `0xe0000008`   | `w:suppressLineNumbers` (para)  | Shared ID with run context           |
| `0xe0000009`   | numbering reference              | Para numbering ref                   |
| `0xe000000a`   | `w:outlineLvl`                   | Outline level                        |
| `0xe000000e`   | `w:bidi`                         | RTL paragraph                        |
| `0xe0000010`   | `w:widowControl`                 | Widow/orphan control                 |
| `0xe0000011`   | `w:suppressAutoHyphens`          | Suppress auto hyphens                |
| `0xe0000014`   | `w:spacing/@w:before` value      | Space before (twips)                 |
| `0xe0000015`   | `w:spacing/@w:before`            | Space before                         |
| `0xe0000016`   | `w:spacing/@w:after` / lineRule  | Space after / line rule              |
| `0xe0000017`   | `w:jc` (alignment)               | Justification: base paragraph prop   |
| `0xe0000018`   | `w:spacing/@w:line` value        | Line spacing value                   |
| `0xe0000019`   | run property override in para    | Para-level run prop override         |
| `0xe000001a`   | `w:ind/@w:left`                  | Left indent (twips)                  |
| `0xe000001b`   | `w:ind/@w:firstLine`             | First line indent (twips)            |
| `0xe000001c`   | `w:ind/@w:right`                 | Right indent (twips)                 |
| `0xe000001d`   | `w:keepLines`                    | Keep lines together                  |
| `0xe000001e`   | `w:keepNext`                     | Keep with next paragraph             |
| `0xe000001f`   | `w:pageBreakBefore`              | Page break before paragraph          |
| `0xe0000025`   | `w:tabs`                         | Tab stops definition                 |
| `0xe0000026`   | `w:ind/@w:hanging`               | Hanging indent                       |
| `0xe000002b`   | `w:contextualSpacing`            | Context spacing                      |
| `0xe000002c`   | auto spacing                     | Automatic spacing                    |
| `0xe000002d`   | `w:mirrorIndents`                | Mirror indent                        |
| `0xe000002e`   | `w:textAlignment`                | Vertical text alignment              |
| `0xe0000036`   | numFmt override (string)         | Numbering format override            |
| `0xe0000037`   | ilvl (string form)               | Indentation level as string          |
| `0xe0000038`   | numId (string form)              | Numbering ID as string               |
| `0xe0000039`   | `w:pStyle`                       | Paragraph style ID                   |
| `0xe000003a`   | contextual spacing override      | String form                          |
| `0xe000003b`   | spacing after auto (str)         | String form                          |
| `0xe000003c`   | spacing before auto (str)        | String form                          |
| `0xe000003d`   | spacing line (str)               | String form                          |
| `0xe000003e`   | spacing rule (str)               | String form                          |

## Paragraph Border/Shading Properties (small-int IDs)

| Constant  | OOXML Element / Attribute       | Notes                                |
|-----------|---------------------------------|--------------------------------------|
| `0x2e`    | `w:pBdr/w:top` (8 sub-fields)   | Border top (8-field struct)          |
| `0x30`    | `w:pBdr/w:bottom` (5 sub-fields)| Border bottom (5-field struct)       |
| `0x31`    | `w:shd/@w:fill`                  | Shading fill color                   |
| `0x32`    | `w:shd/@w:color` (background)    | Shading background                   |
| `0x33`    | `w:shd` pattern                  | Shading pattern type                 |
| `0x34`    | `w:shd` foreground               | Shading foreground                   |
| `0x35`    | `w:shd` value                    | Shading value                        |

## Numbering Properties

| Constant       | OOXML Element / Attribute       | Notes                                |
|----------------|---------------------------------|--------------------------------------|
| `0x50000022`   | `w:numId` (integer form)         | Known from prior analysis            |
| `0xe0000023`   | `w:ilvl`                         | Indentation level                    |
| `0x04`         | (plain int property)             | Numbering helper                     |

## Table/Row/Cell Properties (`0xE0000054` - `0xE000006F`)

Base value: `0xe0000054` (from DifRowPropFromHistory at `0x2a01e8`)

### Table Properties

| Constant       | Computation          | OOXML Element / Attribute              |
|----------------|----------------------|----------------------------------------|
| `0xe000006e`   | —                    | `w:tblStyle` (table style reference)   |
| `0xe0000054`   | base                 | `w:tblW` type / table base property    |
| `0x69`         | (small int)          | Normal style fallback for table        |

### Row Properties

| Constant       | Computation          | OOXML Element / Attribute              |
|----------------|----------------------|----------------------------------------|
| `0xe0000055`   | literal 'U'          | Row type / `w:cantSplit` alternate     |
| `0xe000005d`   | base \| 0x09         | `w:jc` (row justification)             |
| `0xe000005e`   | base \| 0x0a         | `w:wBefore` (grid-before width)        |
| `0xe000005f`   | base \| 0x0b         | `w:wAfter` (grid-after width)          |
| `0xe0000060`   | base + 0x0c          | Row border left                        |
| `0xe0000061`   | base + 0x0d          | Row border right                       |
| `0xe0000062`   | base + 0x0e          | `w:tblHeader` (repeat as header row)   |
| `0xe0000063`   | base + 0x0f          | `w:cantSplit` (no row split across pages)|
| `0xe0000068`   | base + 0x14          | `w:trHeight` (row height composite)    |
| `0xe000006a`   | base + 0x16          | Default cell margin top                |
| `0xe000006b`   | base + 0x17          | Default cell margin bottom             |
| `0x56`         | 'V' (small int)      | Conditional formatting / shading (8-slot struct) |

### Cell Properties (serialized by TxSerialCellProp at `0xadec4`)

These are serialized as named elements via ISerialAcceptor, not as
hex-keyed property bag constants. The string keys and their addresses:

| String Key      | String Addr  | OOXML Element / Attribute              | Encoding          |
|-----------------|-------------|----------------------------------------|--------------------|
| `width`         | `0x33b709`  | `w:tcW` (cell width)                   | TableWidth: 2-bit type + 30-bit value |
| `vertMerge`     | `0x33b70f`  | `w:vMerge` (vertical merge)            | uint8: 0=none, 1=restart, 2=continue |
| `border`        | `0x33b719`  | `w:tcBorders` (cell borders)           | 8-direction struct (top/left/bottom/right/insideH/insideV/tl2br/tr2bl) |
| `innerMargin`   | `0x33b720`  | `w:tcMar` (cell margins)               | 4 ints: top/left/bottom/right |
| `textDirection`  | `0x33b72c`  | `w:textDirection`                      | int                |
| `vertAlign`     | `0x33b73a`  | `w:vAlign` (vertical alignment)        | int                |
| `autoWrap`      | `0x33b744`  | `w:noWrap` (inverse: auto wrap)        | bool               |
| `diagonals`     | `0x33b54b`  | `w:tl2br` / `w:tr2bl` (diagonal borders)| struct: FirstPoint, SecondPoint, Border |

### Cell Property Masker Bits (cellPrMainObj at cellPr+0x10)

| Bit | Has Property             | Value Offset |
|-----|--------------------------|-------------|
| 0   | width (TableWidth)       | via +0x18 obj |
| 2   | first int prop           | +0x14       |
| 3   | style reference          | +0x1c       |
| 4   | vertMerge                | +0x24 (byte)|
| 5   | secondary width value    | +0x2c       |
| 6   | shading                  | +0x34 (int) |

## Section Properties (small-int IDs)

| Constant  | OOXML Element / Attribute       | Notes                                |
|-----------|---------------------------------|--------------------------------------|
| `0x15`    | section page layout (0xC8 bytes) | Full section page layout structure   |
| `0x16`    | `w:pgMar/@w:top`                 | Page top margin (twips)              |
| `0x17`    | `w:pgMar/@w:right`               | Page right margin                    |
| `0x18`    | `w:pgSz/@w:w`                    | Page width                           |
| `0x19`    | `w:pgMar/@w:bottom`              | Page bottom margin                   |
| `0x1a`    | `w:pgSz/@w:h`                    | Page height                          |
| `0x1b`    | `w:pgMar/@w:left`                | Page left margin                     |
| `0x0f`    | tab stops blob                   | Tab stops for section                |

## Section Pointer Properties

| Constant       | OOXML Element / Attribute       | Notes                                |
|----------------|---------------------------------|--------------------------------------|
| `0xb0000001`   | section property bag pointer     | Used in run dispatch section code    |

## Header/Footer Reference Properties (section prop bag)

From `DoImportSection` at `0x292c04` and hdr/ftr deep-dive:

| Constant  | OOXML Element / Attribute              | Notes                                |
|-----------|----------------------------------------|--------------------------------------|
| `0xDB`    | `w:headerReference` (default, rId)     | Default header reference             |
| `0xDC`    | `w:footerReference` (default, rId)     | Default footer reference             |
| `0xDD`    | `w:headerReference` (first, rId)       | First-page header reference          |
| `0xDE`    | `w:footerReference` (first, rId)       | First-page footer reference          |
| `0xDF`    | `w:headerReference` (even, rId)        | Even-page header reference           |
| `0xE0`    | `w:footerReference` (even, rId)        | Even-page footer reference           |
| `0xE1`    | (reserved extra header ref)            |                                      |
| `0xE2`    | (reserved extra footer ref)            |                                      |

## Section Margin Properties (hdr/ftr related)

| Constant  | OOXML Element / Attribute              | Notes                                |
|-----------|----------------------------------------|--------------------------------------|
| `0x1A`    | `w:pgMar/@w:header`                    | Header margin distance (twips)       |
| `0x1B`    | `w:pgMar/@w:footer`                    | Footer margin distance (twips)       |

## Footnote/Endnote Properties

| Constant       | OOXML Element / Attribute              | Notes                                |
|----------------|----------------------------------------|--------------------------------------|
| `0x80000007`   | PropertyBag creation flag              | Used by RangeClassManager for fn/en  |
| sub-elem `0x10`| `w:footnoteReference`                  | Run sub-element type for fn ref      |
| sub-elem `0x12`| `w:endnoteReference`                   | Run sub-element type for en ref      |

## Settings Properties (base = `0xE0020039`)

### Core Document Settings

| Computed ID    | OOXML Element / Attribute              | Expression           |
|----------------|----------------------------------------|----------------------|
| `0xE0020001`   | `w:characterSpacingControl`            | base - 0x38          |
| `0xE002000C`   | `w:drawingGridHorizontalSpacing`       | base - 0x2D          |
| `0xE002000D`   | `w:drawingGridVerticalSpacing`         | base - 0x2C          |
| `0xE002000E`   | `w:drawingGridHorizontalOrigin`        | base - 0x2B          |
| `0xE002000F`   | `w:drawingGridVerticalOrigin`          | base - 0x2A          |
| `0xE0020010`   | `w:characterSpacing` (7-bit)           | base - 0x29          |
| `0xE0020011`   | `w:lineSpacing` (7-bit)               | base - 0x28          |
| `0xE0020012`   | drawing grid bit 15                    | base - 0x27          |
| `0xE0020015`   | `w:autoHyphenation`                    | base - 0x24          |
| `0xE0020016`   | `w:evenAndOddHeaders` (bit 0)         | base - 0x23          |
| `0xE0020017`   | `w:evenAndOddHeaders` (bits 1-2)      | base - 0x22          |
| `0xE0020019`   | `w:bookView` (bits 3-4)               | base - 0x20          |
| `0xE0020020`   | `w:zoom/@w:val` (zoom type)           | base - 0x19          |
| `0xE0020021`   | `w:zoom/@w:percent`                    | base - 0x18          |
| `0xE002002C`   | (bit 11 of +0x19A word)               | base - 0x0D          |
| `0xE002002D`   | (bit 12 of +0x19A word)               | base - 0x0C          |
| `0xE002002E`   | (bit 13 of +0x19A word)               | base - 0x0B          |
| `0xE0020032`   | `w:doNotHyphenateCaps`                 | base - 7             |
| `0xE0020039`   | `w:compat/w:compatSetting` mode        | base                 |
| `0xE002003B`   | `w:noPunctuationKerning`               | base + 2             |
| `0xE002003C`   | `w:updateFields`                       | base + 3             |
| `0xE002003D`   | `w:bookFoldPrinting`                   | base + 4             |
| `0xE002003E`   | `w:doNotShadeFormData`                 | base + 5             |
| `0xE002003F`   | `w:mirrorMargins`                      | base \| 6            |
| `0xE0020040`   | `w:doNotTrackMoves`                    | base + 7             |
| `0xE0020042`   | `w:trackRevisions`                     | base + 9             |
| `0xE0020043`   | `w:characterWidthControl` (=0x0B)      | base + 0xA           |
| `0xE0020047`   | `w:defaultTabStop`                      | base + 0xE           |
| `0xE0020048`   | `w:doNotUseMarginsForDrawingGridOrigin`| base + 0xF           |
| `0xE0020049`   | `w:showXMLTags`                         | base + 0x10          |

### View / Display Settings

| Computed ID    | OOXML Element / Attribute              | Expression           |
|----------------|----------------------------------------|----------------------|
| `0xE002009A`   | `w:bookFoldRevPrinting`                | base + 0x61          |
| `0xE002009B`   | `w:displayHorizontalDrawingGridEvery`  | base + 0x62          |
| `0xE002009C`   | `w:displayVerticalDrawingGridEvery`    | base + 0x63          |
| `0xE002009D`   | `w:gutterAtTop`                        | base + 0x64          |
| `0xE002009E`   | `w:saveXmlDataOnly`                    | base + 0x65          |
| `0xE002009F`   | `w:saveSubsetFonts`                    | base + 0x66          |
| `0xE00200A2`   | display flag (bit 14)                  | base + 0x69          |
| `0xE00200A5`   | `w:autoFormatOverride` (bit 3)         | base + 0x6C          |
| `0xE00200CD`   | `w:doNotDisplayPageBoundaries`         | base + 0x94          |

### Document Protection / Misc

| Computed ID    | OOXML Element / Attribute              | Expression           |
|----------------|----------------------------------------|----------------------|
| `0xE0020097`   | `w:documentProtection` enabled          | base + 0x5E          |

### String Properties

| Computed ID    | OOXML Element / Attribute              | Notes                |
|----------------|----------------------------------------|----------------------|
| `0xF002001A`   | ANSI font family name                   | Font name string     |
| `0xF002001B`   | East Asian font family name             | EA font name string  |

## Compatibility Flags (24+ bits)

Stored as a 64-bit bitfield in `ImportCompatFlags()` at 0x182908:

| Bit | OOXML Compat Setting                    |
|-----|-----------------------------------------|
| 0   | `useSingleBorderforContiguousCells`     |
| 1   | `wpJustification`                       |
| 2   | `noTabHangInd`                          |
| 3   | `noLeading`                             |
| 4   | `spaceForUL`                            |
| 5   | `noColumnBalance`                       |
| 6   | `balanceSingleByteDoubleByteWidth`      |
| 7   | `noExtraLineSpacing`                    |
| 8   | `doNotLeaveBackslashAlone`              |
| 9   | `ulTrailSpace`                          |
| 10  | `doNotExpandShiftReturn`                |
| 11  | `spacingInWholePoints`                  |
| 12  | `lineWrapLikeWord6`                     |
| 13  | `printBodyTextBeforeHeader`             |
| 14  | `noLineBreaksAfterPunctuation`          |
| 15  | `noSpaceRaiseLower`                     |
| 16-22 | `drawingGridPixels` (7-bit field)     |
| 23  | `footnoteLayoutLikeWW8`                |
| 24-31 | `adjustLineHeightInTable` (8-bit)     |
| 32-63 | additional 32 compat flags (field+4)  |

## Compat / Misc Direct IDs

| ID     | OOXML / Purpose                         |
|--------|-----------------------------------------|
| `0xDB` | compat bit 0 base flag                  |
| `0xDC` | `adjustLineHeightInTable`               |
| `0xDD` | `balanceSingleByteDoubleByteWidth`      |
| `0xDE` | `doNotTrackMoves`                       |
| `0xDF` | `doNotTrackFormatting`                  |
| `0xE0` | proofState flag                         |
| `0xE1` | formsDesign flag                        |

---

## KPropertyBag Internal Structure

Revealed by `GetPropSelf` at `0x298728` (font-vertical-slice):

```
KPropertyBag is a sparse bitmap-indexed array:
  - High 25 bits of property ID select a bucket (ptr at bag + bucket*8 + 0x10)
  - Low 3 bits select a slot within that bucket
  - Each bucket: uint32 presence bitmap at +0, then 8 value slots at +4..+0x3c
  - Total: bag+0x10 is array of bucket pointers, each bucket = 4 + 8*8 = 68 bytes
```

To look up property 0xe000000d (text color):
1. bucket = (0xe000000d >> 3) & 0x1ffffff = 0x1c000001
2. slot = 0xe000000d & 7 = 5
3. Load ptr at bag + 0x1c000001 * 8 + 0x10
4. Check bit 5 of uint32 at *ptr
5. If set, value = ptr[5 * 8 + 4]

---

## TxSubdocType Enum

From `EnterDocument` at `0x261e64` (hdr/ftr deep-dive):

| Value | Name            | Usage                                            |
|-------|-----------------|--------------------------------------------------|
| 0     | BODY            | Main document body                               |
| 1     | HEADER_FOOTER   | Header or footer content                         |
| 2     | FOOTNOTE        | Footnote content                                 |
| 3     | TEXTBOX         | Textbox / txbxContent (special: no alloc)        |
| 4     | ENDNOTE         | Endnote content                                  |
| 5     | COMMENT         | Comment content                                  |
| 6     | GLOSSARY        | Glossary document                                |

## WmlContentCallBack VTable Slots (kso callback interface)

From hdr/ftr/footnote analysis:

| VTable Offset | Method                          | Token       |
|---------------|---------------------------------|-------------|
| `+0xC8`       | `EnterComment()`                | `0x38024a`  |
| `+0xD0`       | `LeaveComment()`                | `0x38024a`  |
| `+0xE0`       | `EnterComments()`               | `0x38024b`  |
| `+0xE8`       | `LeaveComments()`               |             |
| `+0xF0`       | `EnterFootnote()`               | `0x38012c`  |
| `+0xF8`       | `EnterEndnote()`                | `0x38012d`  |
| `+0x100`      | `LeaveFootnote()`               | `0x38012c`  |
| `+0x108`      | `LeaveEndnote()`                | `0x38012d`  |
| `+0x110`      | `EnterHeaderFooter()`           | `0x38024e/f`|
| `+0x118`      | `LeaveHeaderFooter()`           | `0x38024e/f`|
| `+0x120`      | `EnterDocument()`               | `0x380264`  |
| `+0x128`      | `LeaveDocument()`               | `0x380264`  |

---

## Source Files

- `native-paragraph-run-vertical-slice.md` — Run and paragraph property constants (50+)
- `native-section-settings-vertical-slice.md` — Settings and section property constants (60+)
- `native-style-importer-vertical-slice.md` — Style type encoding, Thai defaults
- `native-numbering-vertical-slice.md` — Numbering property constants
- `native-field-vertical-slice.md` — Field manager projection facet
- `native-drawing-math-vertical-slice.md` — Drawing/math importer offsets
- `native-revision-vertical-slice.md` — Exception/bookmark/comment manager offsets
- `native-font-vertical-slice.md` — Font import pipeline, KPropertyBag internals
- `native-hdrftr-footnote-vertical-slice.md` — Text stream stack, subdoc context, hdr/ftr/fn/en
- `native-table-vertical-slice.md` — Table import lifecycle, row/cell property constants, cell serialization keys, TableWidth encoding, vMerge encoding, grid calculation, border/margin serialization
