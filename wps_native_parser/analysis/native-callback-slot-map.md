# Native Callback Slot Map

This note freezes the current understanding of the `WmlContentCallBack` event
surface and the importer-side classes that consume it.

Updated: 2026-04-06 with macOS arm64 `kso.framework` full API surface.

See also:

- `wps_native_parser/analysis/native-importer-pseudocode-tranche-1.md`
- `wps_native_parser/analysis/native-wps-linux-parser-surface.md`
- `wps_native_parser/analysis/native-word-parser-chain.md`

## Summary

Four things are now materially clearer.

1. `libkso.so` handler code exposes a concrete callback slot map for:
   - comments
   - footnotes
   - endnotes
   - header/footer parts
   - the main document root
2. `libwpsio.so` RTTI shows that concrete callback consumers exist on the
   importer/landing side and cluster around:
   - `KDxCommonContent`
   - `KDxComments`
   - `KDxFootEndnote`
   - `_KDxBody`
3. `WordMainPart::Read(WmlContentCallBack*)` currently looks like a main-part
   reader for:
   - the main document root token `0x380264`
   - a glossary/docpart token `0x380265`
4. the importer side is no longer only an RTTI guess:
   - concrete `libwpsio.so` wrapper methods now show:
     - `KDxComments` calling:
       - `GetCommentsExtendedPart()->Read(this)`
       - `GetCommentsPart()->Read(this)`
     - `KDxFootEndnote` calling:
       - `GetFootNotesPart()->Read(this)`
       - `GetEndNotesPart()->Read(this)`
     - `_KDxHeaderFooter` calling:
       - `KTxDocumentImporter::EnterDocument(...)`
       - `GetHeaderFooterPart(relId)->Read(this)`
       - `KTxDocumentImporter::LeaveDocument(...)`
     - `_KDxBody` stack-wrapper code calling:
       - `WordMainPart::Read(&stackCallback)`

That last point matters because it weakens the older working assumption that
`WordMainPart::Read(...)` itself is the whole subpart orchestration loop.

## Handler-Side Slot Map

All offsets below are measured from the callback vtable slot usage observed in
`libkso.so` handler code.

### `CommentHandler`

- root token `0x38024b`
  - `StartElement(...)` calls callback slot `+0xe0`
  - current interpretation: `EnterComments()`
- comment token `0x38024a`
  - `StartElement(...)` calls callback slot `+0xc8`
  - current interpretation: `EnterComment(...)`
- comment token `0x38024a`
  - `EndElement(...)` calls callback slot `+0xd0`
  - current interpretation: `LeaveComment()`
- handler teardown/finalize path
  - calls callback slot `+0xe8`
  - current interpretation: `LeaveComments()`

### `FootnoteHandler`

- footnote token `0x38012c`
  - `StartElement(...)` calls callback slot `+0xf0`
  - current interpretation: `EnterFootnote(...)`
- footnote token `0x38012c`
  - `EndElement(...)` calls callback slot `+0x100`
  - current interpretation: `LeaveFootnote()`

### `EndnoteHandler`

- endnote token `0x38012d`
  - `StartElement(...)` calls callback slot `+0xf8`
  - current interpretation: `EnterEndnote(...)`
- endnote token `0x38012d`
  - `EndElement(...)` calls callback slot `+0x108`
  - current interpretation: `LeaveEndnote()`

### `HdrFtrHandler`

- start path normalizes token `0x38024e / 0x38024f`
  - `StartElement(...)` calls callback slot `+0x110`
  - current interpretation: `EnterHeaderFooter()`
- matching end path for `0x38024e / 0x38024f`
  - `EndElement(...)` calls callback slot `+0x118`
  - current interpretation: `LeaveHeaderFooter()`

### `DocumentHandler`

- document root token `0x380264`
  - start path first inspects attribute token `0x510002`
  - it stores the result into a handler-private flag at `handler + 0x108`
  - then calls callback slot `+0x120`
  - current interpretation: `EnterDocument()`
- document root token `0x380264`
  - `EndElement(...)` calls callback slot `+0x128`
  - current interpretation: `LeaveDocument()`

## Base Symbol-Order Check

The `libkso.so` exported base `WmlContentCallBack::*` order around
`0x4e2e000..0x4e2e260` is consistent with the handler-side interpretation above.

Relevant suffix of the exported order:

- `EnterComment`
- `LeaveComment`
- `AddCommentEx`
- `EnterComments`
- `LeaveComments`
- `EnterFootnote`
- `EnterEndnote`
- `LeaveFootnote`
- `LeaveEndnote`
- `EnterHeaderFooter`
- `LeaveHeaderFooter`
- `EnterDocument`
- `LeaveDocument`
- `AddDocpart`

This gives a stable semantic naming surface for the slot offsets already seen
in handler disassembly.

## Importer-Side Callback Consumers

`libwpsio.so` now gives enough RTTI to pin several callback-side landing classes
to the importer side.

### `KDxCommonContent`

- vtable:
  - `0x5e0028`
- typeinfo:
  - `0x5e0170`
- base RTTI pointer:
  - `0x5e0180 -> typeinfo for WmlContentCallBack`

Interpretation:

- `KDxCommonContent` derives directly from `WmlContentCallBack`
- it is currently the clearest shared callback-consumer base on the importer
  side

### `KDxComments`

- vtable:
  - `0x5dfec8`
- typeinfo:
  - `0x5e0010`
- base RTTI pointer:
  - `0x5e0020 -> typeinfo for KDxCommonContent`

Interpretation:

- `KDxComments` is not a free-floating helper
- it sits directly on the callback/landing inheritance chain:
  - `KDxComments -> KDxCommonContent -> WmlContentCallBack`

### `KDxFootEndnote`

- vtable:
  - `0x5e0368`
- typeinfo:
  - `0x5e04b0`
- base RTTI pointer:
  - `0x5e04c0 -> typeinfo for WmlContentCallBack`

Interpretation:

- note import has its own direct callback consumer instead of only inheriting
  through `KDxCommonContent`

### `_KDxBody`

- vtable:
  - `0x5e1220`
- typeinfo:
  - `0x5e1368`
- base RTTI pointer:
  - `0x5e1378 -> typeinfo for KDxCommonContent`

Interpretation:

- body/document-content import also appears to land through the same callback
  lineage:
  - `_KDxBody -> KDxCommonContent -> WmlContentCallBack`

## Concrete Callback Read Callpaths

The current Linux pass now has more than inheritance evidence. Several local
`libwpsio.so` text bodies directly construct callback consumers and feed them
into the `libkso.so` read-side functions.

### Owner-Side `WordMainPart*` Resolver

An important shared helper exists at:

- `0x48b0d0` in `libwpsio.so`

Observed shape:

- checks `[this + 0x2a8]`
- when non-null:
  - recursively resolves a parent-like owner
  - if that succeeds, calls:
    - `WordMainPart::GetGolossaryMainPart()`
- otherwise falls back to:
  - `[this + 0x268]`
  - then `WordProcessDocument::GetWordProcessPart()`

Interpretation:

- this helper currently looks like the importer-side resolver for the effective
  `WordMainPart*`
- it is shared across:
  - body read
  - comments read
  - footnote/endnote read
  - header/footer read
  - VBA/JDE side-part handling

### `KDxComments`

Concrete evidence:

- constructor-ish write:
  - `0x4b5fb0`
  - stores vtable `0x5e60e0 + 0x10`
  - stores owner at `[this + 0x8]`
- matching reset/dtor-ish write:
  - `0x4b6050`
- read wrapper:
  - `0x4b6290`

Observed shape at `0x4b6290`:

- gets owner from `[this + 0x8]`
- resolves effective main part through helper `0x48b0d0`
- calls:
  - `WordMainPart::GetCommentsExtendedPart()`
  - then, when present, `WmlCommentsExtendedPart::Read(this)`
- then calls:
  - `WordMainPart::GetCommentsPart()`
  - then, when present, `WmlCommentsPart::Read(this)`

Interpretation:

- `KDxComments` is a concrete importer-side callback consumer, not only an RTTI
  artifact
- comments-extended and comments traversal are orchestrated by a `KDxComments`
  method in `libwpsio.so`, not by `WordMainPart::Read(...)`

### `KDxFootEndnote`

Concrete evidence:

- constructor-ish write:
  - `0x4cf990`
  - stores vtable `0x5e60d0 + 0x10`
  - stores owner at `[this + 0x8]`
- matching reset/dtor-ish write:
  - `0x4cf9e0`
- lazy allocation/cache wrapper:
  - `0x48b130`
  - reuses slot `[owner + 0x220]`
- note read bodies:
  - `0x4cfb90`
  - `0x4d05c0`

Observed shape:

- one path resolves the effective main part through helper `0x48b0d0`, then:
  - `WordMainPart::GetFootNotesPart()`
  - `WmlFootnotesPart::Read(this)`
  - sets `[this + 0x18] = 1`
- the other path resolves the same main part, then:
  - `WordMainPart::GetEndNotesPart()`
  - `WmlEndnotesPart::Read(this)`
  - sets `[this + 0x1c] = 1`

Interpretation:

- note import now has a concrete read wrapper in `libwpsio.so`
- the callback consumer is cached and reused instead of being reconstructed for
  every note-part traversal

### `_KDxHeaderFooter`

Concrete evidence:

- stack-wrapper construction:
  - `0x4d6b60`
  - stores vtable `0x5e62b0 + 0x10`
- main body:
  - `0x4d69e0`

Observed shape at `0x4d69e0`:

- calls:
  - `KTxDocumentImporter::EnterDocument(TxSubdocType = 2, -1)`
- gets owner from `[this + 0x8]`
- resolves effective main part through helper `0x48b0d0`
- calls:
  - `WordMainPart::GetHeaderFooterPart(WStr const&)`
  - then, when present, `WmlHdrFtrPart::Read(this)`
- releases the acquired part object
- calls:
  - `KTxDocumentImporter::LeaveDocument(...)`

Interpretation:

- header/footer traversal is wrapped as a true importer-side subdocument enter /
  leave cycle
- the header/footer callback consumer is no longer speculative; it is the
  stack-built `_KDxHeaderFooter`

### `_KDxBody`

Concrete evidence:

- stack-wrapper construction:
  - `0x4da8b0`
  - stores vtable `0x5e62b8 + 0x10`
- stack layout:
  - `[rsp + 0x0] = vtable`
  - `[rsp + 0x8] = owner`
  - `[rsp + 0x10] = 0`

Observed shape:

- resolves effective main part through helper `0x48b0d0`
- performs owner-managed push/pop bookkeeping using fields around:
  - `+0x1b0`
  - `+0x1b8`
  - `+0x1c8`
  - `+0x1d0`
- calls a `WordMainPart` virtual at vtable offset:
  - `+0xc0`
- optionally notifies object `[owner + 0x158]`
- calls:
  - `WordMainPart::Read(&stackCallback)`
- if the stack callback flag remains unset, calls helper:
  - `0x4d9af0`
- destroys the stack callback through `WmlContentCallBack` dtor

Interpretation:

- main body import now has a concrete `libwpsio.so` wrapper that constructs the
  callback object and feeds it into the read-side definition in `libkso.so`
- this is the first direct body-read caller recovered above
  `WordMainPart::Read(...)`

## Importer Helper Construction

The importer-side helper constructors are now clearer than before even though
they are not themselves the callback subclasses.

### `_GetSectionImporter()`

At `0x4f2840` in `libwpsio.so`:

- lazily allocates a `0x20`-byte helper
- writes a primary vtable from GOT slot:
  - `0x5e6350 -> vtable for KTxSectionImporter`
- caches it in:
  - `[this + 0x180]`

Interpretation:

- normal section import is delegated to a concrete section-import helper rather
  than handled inline

### `_GetFootEndnoteImporter()`

At `0x4f3d90` in `libwpsio.so`:

- allocates a `0x50`-byte helper when `[this + 0x128]` is empty
- initially writes a base vtable from:
  - `0x5e6360 -> vtable for KTxFootEndnoteImporter`
- then overwrites the primary vtable according to `[this + 0x8]`:
  - `0x5e6368 -> vtable for KTxUofFootEndnoteImporter` when mode
    `== 0x3010002b`
  - `0x5e6370 -> vtable for KTxDocxFootEndnoteImporter` otherwise
- reuses or creates shared note state at:
  - `[this + 0xe8]`

Interpretation:

- foot/endnote handling is a true helper hierarchy, not a single flat helper
- mode switching between UOF and Docx note import is explicit in constructor
  shape

## Role Correction For `WordMainPart::Read(...)`

`WordMainPart::Read(WmlContentCallBack*)` in `libkso.so` currently looks like a
single main-part reader, not yet the full part-orchestration loop.

Current evidence:

- main document path goes through token:
  - `0x380264`
- glossary/docpart path goes through token:
  - `0x380265`
- the glossary branch first calls:
  - `WordProcessDocument::GetGlossaryPartUrlWithIndex(WStr const&)`
- the normal branch builds a `DocumentHandler`-style object and then calls
  `OpenXmlPart::Read(...)`

Current interpretation:

- `WordMainPart::Read(...)` is probably responsible for reading one main part:
  - document body
  - or glossary/docpart body
- the orchestration layer that decides when to traverse:
  - styles
  - comments
  - notes
  - header/footer parts
  - people/customizations/settings/font table
  likely lives above this function

## Immediate Reverse Implication

The next implementation-reconstruction target should no longer be phrased as
"make `WordMainPart::Read(...)` produce a whole subpart-read order."

The tighter target is:

1. keep following the already recovered concrete callback wrappers:
   - `KDxComments`
   - `KDxFootEndnote`
   - `_KDxHeaderFooter`
   - `_KDxBody`
2. find the caller above those wrappers that decides when to traverse:
   - styles
   - comments
   - notes
   - header/footer parts
   - people/customizations/settings/font table
3. connect that orchestration layer to the importer-side landing classes:
   - `KDxCommonContent`
   - `KDxComments`
   - `KDxFootEndnote`
   - `_KDxBody`

## macOS kso.framework Complete API Surface

Source: `kso.framework/kso` exported symbols (macOS arm64, 2026-04-06)

### WmlContentCallBack Methods (Document-Level)

Complete exported method list:

#### Block Content
- `AddParagraph(OwnerPtr2<WmlParagraph>)`
- `AddTable(OwnerPtr2<WmlTable>)`
- `AddSdtBlock(OwnerPtr2<WmlSdtBlock>)`
- `AddAltChunk(OwnerPtr2<AltChunk>)`
- `AddAlterContent(OwnerPtr2<AlternativeContent>)`
- `AddBackGround(OwnerPtr2<WmlBackground>)`

#### Revision Marks
- `AddIns(OwnerPtr2<WmlInsDel>)`
- `AddDel(OwnerPtr2<WmlInsDel>)`
- `AddMoveFrom(OwnerPtr2<WmlInsDel>)`
- `AddMoveTo(OwnerPtr2<WmlInsDel>)`

#### SDT Revision Marks
- `AddSdtInsRevStart(OwnerPtr2<WmlSdtRevStart>)`
- `AddSdtInsRevEnd(OwnerPtr2<WmlSdtRevEnd>)`
- `AddSdtDelRevStart(OwnerPtr2<WmlSdtRevStart>)`
- `AddSdtDelRevEnd(OwnerPtr2<WmlSdtRevEnd>)`

#### Bookmarks and Comments
- `AddBookmarkStart(OwnerPtr2<WmlBookmarkStart>)`
- `AddBookmarkEnd(OwnerPtr2<WmlBookmarkEnd>)`
- `AddCommentRangeStart(OwnerPtr2<WmlCommentRangeStart>)`
- `AddCommentRangeEnd(OwnerPtr2<WmlCommentRangeEnd>)`
- `AddCommentEx(OwnerPtr2<WmlCommentEx>)`

#### Permissions
- `AddPermStart(OwnerPtr2<WmlPermStart>)`
- `AddPermEnd(OwnerPtr2<WmlPermEnd>)`

#### Sections
- `AddLastSectionPr(OwnerPtr2<SectPr>)`
- `GetLastSectionPr()`

#### Document Part Enter/Leave
- `EnterDocument()` / `LeaveDocument()`
- `EnterComment(OwnerPtr2<WmlComment>)` / `LeaveComment()`
- `EnterComments()` / `LeaveComments()`
- `EnterFootnote(OwnerPtr2<WmlFootnote>)` / `LeaveFootnote()`
- `EnterEndnote(OwnerPtr2<WmlEndnote>)` / `LeaveEndnote()`
- `EnterHeaderFooter()` / `LeaveHeaderFooter()`

#### Glossary
- `AddDocpart(WmlDocpart*)`

#### Iteration
- `GetNextParagraph()`

### WmlContents Methods (Paragraph/Run-Level)

`WmlContents` is the builder surface used inside `WmlParagraph::MakeContents()`,
`WmlTable::MakeContents()`, etc. Complete exported method list:

#### Structure
- `AddParagraph()` / `AttachParagraph(WmlParagraph*)`
- `AddParagraphPr()`
- `AddRun()` / `AddRunPr()`
- `AddTable()` / `AttachTable(WmlTable*)`
- `AddTableRow()` / `AttachTableRow(WmlTableRow*)`
- `AddTableCell()`

#### Fields and Links
- `AddFldSimple()`
- `AddHyperlink()`
- `AddSmartTag()`

#### Drawings
- `AddDrawing()`
- `AddVmlObject(WmlContentType)`

#### Math (OMML)
- `AddMath()` / `AddMathPara()`
- `AddMathRun()`
- `AddMathArg()` / `AddMathDegree()` / `AddMathLim()`
- `AddMathNum()` / `AddMathDen()` / `AddMathSub()` / `AddMathSup()`
- `AddMathFName()`
- `AddMathAcc()` / `AddMathBar()` / `AddMathBox()`
- `AddMathBorderBox()` / `AddMathPhant()`
- `AddMathDelimiter()` / `AddMathEqArr()`
- `AddMathFraction()` / `AddMathFunc()`
- `AddMathGroupChr()` / `AddMathNary()` / `AddMathRad()`
- `AddMathLimLow()` / `AddMathLimUpp()`
- `AddMathMatrix()` / `AddMathMatrixRow()`
- `AddMathSPre()` / `AddMathSSub()` / `AddMathSSup()` / `AddMathSSubSup()`

#### Revision Marks (inline)
- `AddIns()` / `AttachIns(WmlInsDel*)`
- `AddDel()` / `AttachDel(WmlInsDel*)`
- `AddMoveFrom()` / `AttachMoveFrom(WmlInsDel*)`
- `AddMoveTo()` / `AttachMoveTo(WmlInsDel*)`

#### Bookmarks and Comments (inline)
- `AddBookmarkStart()` / `AttachBookmarkStart(WmlBookmarkStart*)`
- `AddBookmarkEnd()` / `AttachBookmarkEnd(WmlBookmarkEnd*)`
- `AddCommentRangeStart()` / `AttachCommentRangeStart(WmlCommentRangeStart*)`
- `AddCommentRangeEnd()` / `AttachCommentRangeEnd(WmlCommentRangeEnd*)`

#### SDT and Permissions (inline)
- `AddSdtBlock(SdtCustomXmlType)`
- `AddSdtInsRevStart()` / `AttachSdtInsRevStart(WmlSdtRevStart*)`
- `AddSdtInsRevEnd()` / `AttachSdtInsRevEnd(WmlSdtRevEnd*)`
- `AddSdtDelRevStart()` / `AttachSdtDelRevStart(WmlSdtRevStart*)`
- `AddSdtDelRevEnd()` / `AttachSdtDelRevEnd(WmlSdtRevEnd*)`
- `AddPermStart()` / `AttachPermStart(WmlPermStart*)`
- `AddPermEnd()` / `AttachPermEnd(WmlPermEnd*)`

#### Alternate Content
- `AddAltChunk()` / `AttachAltChunk(AltChunk*)`
- `AddAlterContent()` / `AttachAlterContent(AlternativeContent*)`

### Wml Part Readers (kso.framework)

| Part Reader Class | Read Signature | Notes |
|---|---|---|
| `WmlCommentsPart` | `Read(WmlContentCallBack*)` | |
| `WmlCommentsExtendedPart` | `Read(WmlContentCallBack*)` | |
| `WmlFootnotesPart` | `Read(WmlContentCallBack*)` | |
| `WmlEndnotesPart` | `Read(WmlContentCallBack*)` | |
| `WmlHdrFtrPart` | `Read(WmlContentCallBack*)` | |
| `WmlStylesPart` | `Read(WmlStyles*)` | separate callback |
| `WmlSettingsPart` | `Read(Settings*)` | separate callback |
| `WmlFontTablePart` | `Read(FontTable*)` | separate callback |
| `WmlNumberingPart` | `GetNumbering()` → `Numbering*` | accessor, not callback |
| `WmlPeoplePart` | `Read(WmlPeople*)` | author metadata |
| `WmlCustomizationsPart` | `Read(WmlCustomizations*)` | toolbar/keymap |
| `CustomXmlPart` | `Read(WmlCustomData*)` | custom XML |

### Key WML Object Classes

| Class | Key Methods | Notes |
|---|---|---|
| `WmlParagraph` | `MakeContents()`, `MakeParagraphPr()` | builds content tree |
| `WmlTable` | `MakeContents()`, `MakeTablePr()`, `MakeTableGrid()` | |
| `WmlTableRow` | `MakeContents()`, `MakeTblRowPr(TblRowPrType)` | |
| `WmlTableCell` | `MakeContents()`, `MakeTblCellPr()` | |
| `WmlHyperlink` | `MakeContents()`, `MakeHyperlinkPr()` | |
| `WmlDrawing` | `MakeAnchor()`, `MakeInline()` | DML drawings |
| `WmlMathPara` | `MakeContents()`, `MakeMathParaPr()` | OMML paragraph |
| `WmlMathRun` | `MakeMathRunPr()` | OMML run |
| `WmlInsDel` | `MakeContents()`, `MakeChangeAttr()` | revision marks |
| `WmlSdtBlock` | `MakeSdtPr()`, `MakeSdtContentPr()`, `MakeSdtEndPr()`, `MakeCustomXml()` | content controls |
| `WmlStyle` | `MakeParagraphPr()`, `MakeRunPr()`, `MakeTablePr()`, `MakeTblCellPr()`, `MakeTblRowPr()`, `AddTblStylePr()` | |
| `WmlFont` | `MakeSig()`, `MakeEmbedRegular/Bold/Italic/BoldItalic()` | |
| `WmlDocfieldStart` | (ctor only) | field start marker |
| `WmlRuby` | `MakeRT()`, `MakeRubyBase()`, `MakeRubyPr()` | ruby annotations |
| `WmlBackground` | `MakeShape()`, `DetachShape()` | document background |
| `WmlShapeDefaults` | `MakeShapeDefaults()`, `MakeShapeLayout()` | VML defaults |

### WmlWpsTxbxContent (Text Box Content)

`WmlWpsTxbxContent` mirrors the document-level `WmlContentCallBack` surface
for text box content:
- `AddParagraph`, `AddTable`, `AddSdtBlock`
- `AddBookmarkStart/End`, `AddIns/Del`, `AddMoveFrom/MoveTo`
- `AddPermStart/End`, `AddSdtInsRevStart/End`, `AddSdtDelRevStart/End`
- `AddAltChunk`
- `ContentCount()`, `DetachTextRange()`

This confirms that text boxes contain mini-documents with the same
element types as the main body.
