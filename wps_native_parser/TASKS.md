# WPS Native Parser Task Board

This board tracks only the native WPS parser reconstruction line.
The old web `doc_viewupdater` reverse line stays under `reverse/doc_viewupdater/`.

## Goal

- Reconstruct the native WPS `.docx -> document object` parser implementation
  deeply enough to support a faithful TypeScript port.

## Active Workstreams

1. Recover the desktop native import chain as pseudocode:
   - `WordMainPart::Read`
   - `Wml*Part::Read`
   - `WmlContentCallBack`
   - `KTxDocumentImporter`
   - `KDx* / KDy*`
2. Keep a parser-first fixture corpus that validates recovered semantics in
   `src/ooxml/`.
3. Move TypeScript implementation work only after a reverse slice is understood
   well enough to explain.

## Done

- Split the native parser work into a dedicated root:
  - `wps_native_parser/analysis/`
  - `wps_native_parser/baseline/ooxml-fixtures/`
  - `wps_native_parser/scripts/`
- Established the desktop parser spine across macOS and Linux:
  - `WordMainPart::Read(...)`
  - `Wml*Part::Read(...)`
  - `WmlContentCallBack::*`
  - `KTxDocumentImporter::*`
- Recovered concrete Linux callback consumers and read wrappers for:
  - body
  - comments
  - footnotes / endnotes
  - header / footer
- Recovered a hidden Linux import driver that now materially orders:
  - `settings -> theme -> metadata -> font -> styles -> body`
- Closed the metadata wrapper to a concrete landing edge:
  - `0x48b52b -> 0x4e7760 -> 0x4e8c72 -> KTxDocumentImporter::ImportMeta(...)`
- Corrected the earlier ownership mistake around `ImportUser(...)`:
  - the old `settings-owned ImportUser(...)` reading was wrong
  - `0x4ec001 / 0x4ec040` actually belong to
    `EndImport() -> 0x4ebe40`, which now looks like a deferred
    `SdtRev`-style flush
- Closed the deferred owner object on that same branch from family-level to a
  concrete importer object:
  - `[this + 0xe0] -> KTxDocxSdtRevManager`
  - recovered slot map:
    - `+0x10 NewSdtRevStart`
    - `+0x18 NewSdtRevEnd`
    - `+0x20 DelSdtRevStart`
    - `+0x30 AddSdtRevStart`
    - `+0x38 AddSdtRevEnd`
    - `+0x48 SetSdtRevValid`
- Closed the neighboring `0x4ea3b0` branch to concrete raw custom-ribbon
  families:
  - `userCustomization`
  - `extensibility`
  - host slot family:
    - `+0x160`
    - `+0x170`
    - `+0x190`
- Recovered a concrete importer-side numbering wrapper:
  - `0x4c15d0`
  - `0x48b0d0 -> WordMainPart::GetNumberingPart()`
  - `WmlNumberingPart::GetNumbering()`
  - abstract numbering loop:
    - `AbsNumCount()`
    - `GetAbstructNum(i)`
  - concrete numbering loop:
    - `NumCount()`
    - `GetNum(i)`
  - visible downstream helpers:
    - `_GetNumberingImporter()`
    - `KTxNumbering::AddLevel(int)`
    - `KTxNumbering::AddLevelOverride(int)`
    - `KTxPropertyHelper::SetAutoNumToPropertyBag(...)`
- Closed the settings landing helper to the concrete branches:
  - `ImportCustomXmlSchema(...)`
  - `ImportWriteProtectedInfo(...)`
  - `ImportProtectedInfo(...)`
  - `ImportDocVar(...)` sink ownership
- Converged the current best names for the second-stage shared projection family:
  - `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
    `=> IProjectionFacetBroker`
  - `+0x70(outObj) => IProjectionFacetFamily`
  - `+0x28(outObj) => IProjectionLookupFacet`
  - `+0x30(outObj) => IProjectionFormatFacet`
  - strengthened `IProjectionLookupFacet` method-family read:
    - `+0x20(intLike) -> utf16-token-like pointer`
    - `+0x18(nameLike, lenLike) -> intLike`
    - recovered literal examples:
      `HYPERLINK / EMBED / SHAPE / LINK / formtext / formcheckbox /
      formdropdown / addin`
    - recovered token-id anchors:
      `formtext => 0x46`
      `formcheckbox => 0x47`
      `addin => 0x51`
      `formdropdown => 0x53`
      `EMBED => 0x3a`
      `HYPERLINK => 0x58`
      `SHAPE => 0x5f`
    - recovered forward `+0x18(...)` anchors:
      `HYPERLINK`
      `LINK`
    - systematic xref pass now suggests:
      `EMBED / SHAPE` stay on the reverse `+0x20(intLike)` side plus
      dictionary / UI-bridge consumers,
      `libwpshtmlrw.so` has not yet yielded any direct
      `+0x18(...)` xref for its recovered standalone
      `HYPERLINK / SHAPE` literals,
      and the standalone `LINK` numeric id is still not pinned because
      direct anchors currently live only in `libwpsmain.so`
    - strongest current semantic read:
      a field/instruction token dictionary, not a broad projection token
      registry
  - strongest direct-consumer anchors:
    - `libwordml12w.so`
      caches the stage-2 base interface at `host +0x168`
      and calls `+0x48(indexLike, outObj)`
    - `libwpsuofrw.so`
      exposes a lazy getter at `0x138a10` that replays
      `host +0x18 -> stage-2 query -> +0x70 -> +0x28`
      before caching the result into `host +0xb8`
    - `libwpsmain.so`
      now shows
      `0x231939e -> +0x70 -> +0x30 -> virtual +0x18(..., outBstr)`
      and
      `0x2444b3b -> +0xb8()` into a still-unnamed tree-backed aggregate object
- Built the parser-first TypeScript scaffold under `src/ooxml/` and the
  text-form OPC fixture corpus under
  `wps_native_parser/baseline/ooxml-fixtures/`.
- Closed the numbering vertical slice to implementation-grade pseudocode:
  - reader side: `WmlNumberingPart::GetNumbering()` → `Numbering` →
    `AbstractNum` / `Num` / `Lvl` / `LvlOverride`
  - importer side: `KTxDocumentImporter::_GetNumberingImporter()` →
    `KTxNumbering` (size 0x40, at `[this + 0x128]`)
  - two-pass import (abstract then concrete → style cross-reference)
    runs inside `ImportStyles` orchestrator, not as a separate phase
  - property constants: `0x50000022 = numId`, `0xe0000023 = ilvl`
  - style-type discriminants for `ImportStyles` dispatch:
    `0x00 = para`, `0x41 ('A') = table`, `0x69 ('i') = char`
  - macOS arm64 surface used as primary (radare2 analysis)
- Recovered the complete macOS kso.framework WmlContentCallBack API surface:
  - 40 document-level callback methods (block content, revisions, SDT, bookmarks,
    comments, permissions, sections, document parts, glossary)
  - ~60 WmlContents paragraph/run-level methods (runs, fields, hyperlinks,
    drawings, full OMML math hierarchy, inline revisions, VML objects)
  - 12 Wml part reader signatures
  - Key WML object classes (WmlParagraph, WmlTable, WmlDrawing, WmlMathPara, etc.)
  - WmlWpsTxbxContent mirrors document-level surface for text boxes
  - see `native-callback-slot-map.md`
- Recovered the complete macOS KTxDocumentImporter API surface:
  - 36 sub-importer lazy getters with cached field offsets
  - Core import methods, table lifecycle, document marker lifecycle
  - Part-time import (progressive loading) API
  - ~150 exported methods total
  - see `native-importer-api-surface.md`
- Recovered the complete import orchestrator phase order:
  - Phase 0: Construction (IKTxImportDocument, core doc queries)
  - Phase 1: BeginImport (drawing/settings init, subdoc enter)
  - Phase 2: Settings import
  - Phase 3: Theme import (via provider +0x6e0 vtable)
  - Phase 4: Metadata import
  - Phase 5: Font table import
  - Phase 6: Styles + Numbering import (13 sub-phases)
  - Phase 7: Body import loop (paragraphs, sections, tables, fields,
    bookmarks, comments, footnotes, drawings)
  - Phase 8: Post-body (people, custom XML, command bars, embedded fonts,
    write protection, glossary with nested full import cycle)
  - Phase 9: EndImport cleanup (SdtRev flush, range class flush, teardown)
  - see `native-import-orchestrator-phases.md`
- Closed the field vertical slice to implementation-grade pseudocode:
  - mso_word::FLT enum: 9 values (EQ=0x31, EMBED=0x3A, formtext=0x46,
    formcheckbox=0x47, addin=0x51, formdropdown=0x53, HYPERLINK=0x58,
    SHAPE=0x5F)
  - Field instruction parser: keyword uppercasing + 95-entry name→FLT table
  - Field marker lifecycle: New → properties → Add → matching end → Del
  - Form field property setters with property bag constants
  - see `native-field-vertical-slice.md`
- Opened drawing/math vertical slice:
  - KTxDrawingImporter: lazy singleton at [importer+0x160], size 0x38
  - DML vs VML dispatch via AlternativeContentDrawing::IsDML()
  - DmlShape type queries: IsPicture(), IsGroupShape(), etc.
  - Math: KTxMathPara, KTxMathImporter with element type dispatch
  - see `native-drawing-math-vertical-slice.md`
- Opened revision/bookmark/comment vertical slice:
  - Run element type codes (0x0b=SDT_REV, 0x0e=COMMENT_REF, etc.)
  - IKReadIterator filter hierarchy: 4 filter types × 3 iterator variants
  - Bookmark manager at [importer+0xd8], comment manager at [importer+0xd0]
  - Footnote/endnote via shared KTxFootEndnote type
  - EndImport flush order: SdtRev → Bookmarks → Comments
  - see `native-revision-bookmark-comment-slice.md`
- Enhanced TypeScript implementation based on closed numbering slice:
  - Added suffix, pStyle, isLegalNumberingStyle, pPr, rPr to NumberingLevelIR
  - Added multiLevelType, styleLink, numStyleLink to NumberingDefinitionIR
  - Fixed isLgl findChild !== null bug (findChild returns undefined not null)
  - Complete mergeLevel to propagate new fields through lvlOverride
  - Added fldSimple and bookmark/proofErr handling in paragraph reader
  - Added fx-005 (rich numbering) and fx-006 (fields/bookmarks) fixtures
- Implemented BookmarkIR parsing in TypeScript:
  - Added BookmarkIR type to document.ts (id + name)
  - Added bookmarks array to ParagraphIR
  - Parser extracts w:bookmarkStart id+name attributes, deduplicates by id
  - Updated snapshot serializer to include bookmarks
  - Updated fx-006 snapshot, created fx-007 (multi-bookmark + cross-paragraph + drawing blip)
- Enhanced drawing import:
  - DrawingPlaceholderIR now extracts relationship ID from a:blip r:embed attribute
  - fx-007 exercises inline drawing with blip reference
- Implemented revision mark (tracked changes) parsing:
  - Added RevisionInfoIR type (type: insert/delete/formatChange, id, author, date)
  - Added revision field to RunIR
  - Parser handles w:ins and w:del paragraph children, tags nested runs with revision info
  - Created fx-008 (basic revisions: insert, delete, mixed ins+del)
- Expanded RunPropertiesIR with 13 additional properties:
  - strike, dstrike, highlight, smallCaps, allCaps, vanish, vertAlign, spacing,
    lang, rtl, fontHAnsi, fontCs, fontSizeCsHalfPoint
- Enhanced BookmarkIR with columnFirst/columnLast (from KTxDocxBookmarkStart layout)
- Added HyperlinkIR: r:id, anchor, tooltip extracted from w:hyperlink and tagged on runs
- Replaced raw table properties with structured IR:
  - TablePropertiesIR: style, width, widthType, layout, look, jc, indent, cellSpacing
  - TableRowPropertiesIR: height, heightRule, isHeader, cantSplit, jc
  - TableCellPropertiesIR: width, widthType, gridSpan, verticalMerge, verticalAlign,
    shading, textDirection, noWrap
- Replaced DrawingPlaceholderIR with full DrawingIR:
  - type (inline/anchor), name, description, relationshipId, extentCx/Cy,
    wrapType, positionH/V (relativeFrom + offset)
- Added formatting revision marks: PropertyChangeIR with author/date
  - rPrChange on RunPropertiesIR, pPrChange on ParagraphPropertiesIR
- Added structured field model:
  - FieldIR with instruction, fieldType, result
  - Field collector aggregates begin/separate/end runs + fldSimple
  - 32-entry field type classification table (from recovered FLT enum)
  - Wired into document importer as document-level fields array
- Added content control (SDT) IR:
  - SdtPropertiesIR: alias, tag, lock, id, placeholder, dataBinding, sdtType
  - SdtBlockIR as a new BlockIR variant with recursive block content
  - SDT type detection from child elements (text, dropDownList, date, etc.)
- Added basic OMML math IR:
  - MathElementIR: recursive type + text + children tree
  - MathIR: element container
  - Parser handles 21 OMML element types (from recovered KTxMathMgr 42-case switch)
  - Inline oMath and display oMathPara both handled
- Fixture corpus expanded to 15 cases (fx-001 through fx-015)
- Recovered complete 26-phase import orchestrator (macOS arm64):
  - Primary orchestrator: 26 phases from PreImport through EndImport
  - Second orchestrator for paste/insert/part-time import
  - Third orchestrator for glossary sub-document import (nested cycle)
  - IsIOBreak cancellation check between every phase
  - See `native-orchestrator-phase-order.md`
- Deep-dived style importer (13-phase orchestrator):
  - KTxStyleImporter 0x220 bytes with 12 RB-trees, 3 property bag sets
  - 5 style phases: PreProcess, main loop, FlushByType (para/table/char),
    ResolveBaseStyleLinks, ImportNumberingStyles, SetupDefaultNormalStyle
  - IKStyle vtable (23 methods), dual type encoding
  - See `native-style-importer-vertical-slice.md`
- Deep-dived paragraph/run import:
  - KTxParagraph layout (vtable+propbag+runvector+style), KTxRun layout
  - Complete ImportParagraph pseudocode with 3-phase dispatch
  - 17-type run element dispatch, 45-case sub-element dispatch
  - DifRunPropFromHistory (8476 bytes, 60+ props), DifParaPropFromHistory (3340 bytes)
  - Full KTxRun Add* method table (28 paragraph-level, 33 run-level)
  - See `native-paragraph-run-vertical-slice.md`
- Deep-dived section/settings import:
  - KTxSectionImporter 0x18 bytes, DoImportSection 992-byte worker
  - KTxSettingsImporter 0x98 bytes, _DoImportSettings 2560-byte worker
  - 60+ settings properties mapped (base = 0xE0020039)
  - 6 mandatory section property IDs, header/footer type enum
  - 24+ compatibility flags with bit-blit import
  - See `native-section-settings-vertical-slice.md`
- Compiled consolidated cross-reference documents:
  - `property-bag-dictionary.md`: 170+ hex constant → OOXML mappings across
    run properties, paragraph properties, section properties, settings, compat flags,
    hdr/ftr references, footnote/endnote types, TxSubdocType enum
  - `document-importer-layout.md`: Complete KTxDocumentImporter field offset map
    (~60 fields), lazy-init getter table, full object hierarchy tree
- Deep-dived font import:
  - TxFontFamilyName struct 0x82a bytes, 9-stage substitution pipeline
  - KTxFontsImporterBase at +0x120 (two variants: 0x30 and 0x48 bytes)
  - Theme font encoding, charset constants, embedded font support
  - KPropertyBag internal structure: sparse bitmap-indexed array
  - See `native-font-vertical-slice.md`
- Deep-dived header/footer/footnote/endnote import:
  - TxSubdocType enum (BODY=0 through GLOSSARY=6)
  - Text stream stack (deque-based push/pop with 512-element buckets)
  - SubdocContext layout (0x50 bytes), EnterDocument/LeaveDocument pseudocode
  - KTxFootEndnoteImporter 0x50 bytes (3 vtable variants: base/UOF/DOCX)
  - _KDxHeaderFooter callback consumer, section prop IDs 0xDB-0xE2
  - WmlContentCallBack vtable slots +0xC8 through +0x128
  - Complete __EndImport cleanup sequence (11 steps)
  - KTxFootEndnote/KTxUofFootEndnote object layouts
  - Run sub-element types 0x10 (footnoteRef) and 0x12 (endnoteRef)
  - See `native-hdrftr-footnote-vertical-slice.md`
- Deep-dived table import:
  - 6 lifecycle methods (Enter/Leave Table/Row/Cell) all delegate through ParagraphContext vtable
  - ParagraphContext vtable slots: +0x10 through +0x38 for table operations
  - Three ParagraphContext variants: Body (0x90), HdrFtr (0x60), Default (0x58)
  - ImportTable dispatcher at 0x17a718, row processor at 0x17aec0 (444 bytes)
  - Cell processor at 0x17b1f0 with recursive nested-table support (type 0=para, type 1=table)
  - WmlTable/WmlTableRow/WmlTableCell kso-side layouts
  - DifRowPropFromHistory at 0x2a01e8 (1280 bytes) with base 0xe0000054
  - Table style resolution: 0xe000006e = table style, fallback to 0x69 (Normal)
  - SetTableStyleToPropertyBag at 0x29836c
  - IsNeedImportTable gate at 0x261fc8 (628 bytes) with text-frame restrictions
  - Floating table (text frame) handling via EnterTextFrameForTable/LeaveTextFrameForTable
  - vMerge tracking in PreprocessTable (0x17a940, 1256 bytes)
  - See `native-table-vertical-slice.md`

## Next

1. Name the `GetCoreDocument() +0x430` sink behind the now-identified `0x4ea700`
   incremental-backup stream handoff
   - importer field `[this + 0x80]` now concretely matches
     `KTxDocumentImporter::GetCoreDocument()`
   - strongest current interface-family candidate for that owner:
     `IKWpsCoreDocument`
   - supporting bridge clue in `libwpsmain.so`:
     `KTxGetCoreDocumentEvent`
   - current negative owner evidence:
     visible `KWpsDocumentLayer` sub-vtables are already explained by
     inherited `AbstractLayer(-0x50)` and `IDrawingUilHostLayer(-0x120)`,
     so this sink should be chased through some other `IKWpsCoreDocument`
     implementer or aggregation path
   - `KTxGetCoreDocumentEvent` now looks notification-side only:
     its RTTI currently decodes through `IFilterEventNotify`
   - current exported `libwpsmain.so` RTTI/relocation surface still does not
     expose an obvious exported class/typeinfo directly inheriting
     `IKWpsCoreDocument`
   - resolved-doc slot `+0xf0` now best aligns with
     `OpenXmlPackage::GetIncBackupData(IStream**)`.
   - current best semantic read is a `Set/Load/ApplyIncBackupData(IStream*)`
     style host consumer, likely in the
     `KWpsIncBackupDirtyRecorder / KIncBackup*` family.
2. Name the provider-side glossary interface behind
   `GetGlossaryImportDocument(...)`
   - current preferred path:
     `coreDoc.Query(opaqueIface) -> iface +0x7a0(importProvider, outGlossaryImportDoc)`
   - fallback path:
     `coreDoc.Query(GCPRange-ish token) -> rangeLike -> provider +0x40(sum)`
   - both query inputs are now known shared GUID-like blobs:
     - shared projection/factory:
       `b6994455-9365-41ca-9c56-7c9ad1e5b765`
     - range-like fallback:
       `3a32cfb7-c725-4870-82dc-898cf3e57c44`
   - the preferred token is now also seen in:
     - `libwordml12w.so`
       `Query -> +0x798 -> +0x7a0/+0x7a8`
     - `libwpsuofrw.so`
       same family
     - `libwpshtmlrw.so`
       `Query -> +0x7d0 -> UTF-16 text`
     - `libwpsmain.so`
       `Query -> +0x798 -> helper +0x7a0(count-like)` and `Query -> +0x7f0()`
   - current method-family read to refine/name:
     - queried-object `+0x798`
       helper/named-extension-collection creation
     - queried-object `+0x7a0`
       glossary/docpart import-provider materialization
     - helper `+0x7a0`
       int-like entry-count/support value
     - queried-object `+0x7a8`
       host-bound writer/part projection materialization
       with:
       - a writer-side `KWriterContextBase / KDocxWriterContext`-adjacent
         consumer in `libwordml12w.so`
       - a comments-side UOF bridge consumer
       - and a second-stage shared GUID-like query
         `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
         with a now broader observed family:
         - stage-2 query/materialization:
           `+0x20(...)`
         - direct stage-2 base consumers:
           `+0x48(indexLike, outObj)` in a second `libwordml12w.so`
           drawing-side path,
           `+0x70(outObj)`,
           and `+0xb8()` in `libwpsmain.so`
         - on the object returned by `+0x70`:
           `+0x28(outObj)` in `libwordml12w.so / libwpsuofrw.so`
           and `+0x30(outObj)` in `libwpsmain.so`
         - `libwpsmain.so` now contributes 49 raw hits for the same
           second-stage GUID
     - queried-object `+0x7d0`
       UTF-16 text extraction
     - queried-object `+0x7f0`
       document-side routine/feature-state materialization
   - strongest current helper-shape clue:
     `libwpsmain.so::_TxCreateApproximateFontCalculator(...)`
     scans helper entries by case-insensitive name, so the helper now looks
     more like a named extension/provider collection than a pure probe object
   - strongest current glossary-side concrete clue:
     `KWpsGlossaryDocument / IKGlossaryDocument / KCoreObject<IKGlossaryDocument>`
2. Tighten the second-stage facet family beyond the current provisional names:
   - current best names:
     - `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
       `=> IProjectionFacetBroker`
     - `+0x70(outObj) => IProjectionFacetFamily`
     - `+0x28(outObj) => IProjectionLookupFacet`
     - `+0x30(outObj) => IProjectionFormatFacet`
   - keep tightening the `IProjectionLookupFacet` token dictionary:
     - current best read:
       - `+0x20(intLike) -> utf16-token-like pointer`
       - `+0x18(nameLike, lenLike) -> intLike`
   - next gap:
      keep testing whether any non-main dictionary or bridge path exposes the
      remaining standalone `LINK` numeric id;
      current systematic xref pass still finds no direct forward
      `+0x18("EMBED", ...)` / `+0x18("SHAPE", ...)` anchors, only
      reverse `+0x20(intLike)` consumers plus dictionary / UI-bridge hits
   - decide whether the direct `+0xb8()` result in `libwpsmain.so`
     is a sibling facet of `IProjectionFacetBroker`
     or a separate tree-backed aggregate family
   - keep the main consumer anchors attached to those names:
     - `libwordml12w.so`
       second inspected stage-2 site at `0x1b64a8`
       caches the base interface at `host +0x168`
       and uses `+0x48(fontId, outObj)`
     - `libwpsuofrw.so`
       lazy getter `0x138a10`
       replays `host +0x18 -> stage-2 query -> +0x70 -> +0x28`
       before caching the result into `host +0xb8`
     - `libwpsmain.so`
       inspected consumers now include
       `+0x70 -> +0x30 -> virtual +0x18(..., outBstr)`
       and direct base `+0xb8()`
3. Name the exact shared service/interface behind descriptor `0xf15f4` and the
   final `+0x48` method/payload types behind `EndImport() -> 0x4ebe40`, now
   that:
   - `[this + 0xe0]` is concretely `KTxDocxSdtRevManager`
   - the stack-side descriptors line up with `GCPRange + kso::KPropertyBag`
   - `[this + 0x158]` separately aligns with the task/progress helper used by
     `SetTaskPartBeging(...)` and `SetTaskCompleted(...)`
   - internal call order is now materially tighter:
     - `0x4ebe40` first queries `0xf15f4` from the `%rsi` host object
     - then uses manager `+0x50()` to obtain a span-like deferred-record store
     - then gates each iteration through `[this + 0x158] -> +0x18()`
     - then calls returned-service `+0x48(&rangeDesc, 1, payloadBag, 3)`
   - payload assembly is now partly closed too:
     - a local `0x24`-byte triple-lane `int + double` buffer is defaulted to
       `(-1, 0.0)` triplets
     - `ImportUser(...)` plus `KValueConvert::Date(...)` currently populate the
       first and third lanes
   - that buffer is copied into a `0x2c` refcounted wrapper before `+0x48`
   - `0xf15f4` now best reads as an `IOMainThreadProc`-family main-thread/edit
     service descriptor
   - `_TxImport` now strengthens that read further:
     `0x24e040 / 0x24e09b / 0x24e0f6`
     park queried objects into host slots
     `+0x180 / +0xb70 / +0x1560`
     before touching returned slot `+0x10`
   - `BeginImport()` now shows the queried object behaving as a broker/factory:
     GOT slot
     `0x5e5760`
     now resolves to
     `_ZTV8GCPRange`
     and
     `0x5e5758`
     resolves to
     `_ZTVN3kso12KPropertyBagE`,
     so the descriptor is concretely `GCPRange`-typed:
     `service +0x20(desc{vptr=*0x5e5760+0x10, key=[this+0x160]+0x4, flags=0}, outObj)`
     then
     `outObj +0x38(outObj2, 1, 0)`
   - `_TxImport`
     `0x24ead5 .. 0x24eb55`
     now also gives a short ordered chain:
     `Query(0xf15f4) -> service +0x20(&GCPRangeDesc, &outObj) -> outObj +0x38(...) -> outObj +0x10 -> service +0x10`
   - manager slot `+0x50()` is now more tightly constrained to a
     deferred-record span getter, because no further manager-side mutation or
     dispatch occurs after that call inside `0x4ebe40`
   - returned-iface slot `+0x48` now best reads like
     `ApplyRangePropertyBag(...)` / `SubmitDeferredRevisionProps(...)`
   - returned-iface slot `+0x40` now looks like a companion range-property
     getter in `KTxPropertyHelper::DifRowPropFromHistory(...)`
   - current object split:
     - queried `service` / final `returned_iface`:
       shared `IOMainThreadProc`-family broker
     - `outObj`:
       `GCPRange`-keyed held lower-level
       `IKReadIterator`-family
       inner reader/core
     - `outObj2`:
       raw
       `kso::KPropertyBag*`
       materialized by `outObj +0x38`
   - `outObj` now most strongly trends toward the held lower-level
     `IKReadIterator`-family
     inner reader/core, because confirmed
     `CreateReadIterator(..., IKReadIterator**)`
     uses the same
     `+0x30 / +0x38`
     method family later seen on the
     `service +0x20(...)`
     result, but the added worker-side
     `+0x18(...) -> +0x48(...)`
     chains plus
     `CreateReadIterator(0x28ec30 .. 0x28ee7b)`
     plus exported wrapper RTTI/vtables and filter destructors / forwarding
     thunks now show that this object sits in wrapper field
     `+0x20`
     underneath the public
     `KReadIterator*`
     filter wrappers and is the object they decorate
   - exported ABI sweep now reinforces that this is the narrowest safe read:
     the binary exposes only
     `IKReadIterator`
     plus the four
     `KReadIterator*Filter`
     wrapper RTTI/vtables,
     while the nearby exported
     `KTxOpenDataInner`
     family does not match the forwarded
     `+0x18 .. +0x78`
     iterator surface
   - exported
     `KDocMainThreadProc / KTxMainThreadProc / IOMainThreadProc`
     ABI is now also a negative control:
     `vtable for KDocMainThreadProc`
     at
     `0x5bec10`
     only resolves
     `0x29cf00 / 0x29db80 / 0x29dc20`,
     while
     `vtable for KTxMainThreadProc`
     at
     `0x5e51b8`
     only resolves
     `0x5a5080 / 0x5abbe0`;
     neither matches the wider queried broker / held iterator surface
   - so the current narrowest implementation-facing read is no longer just
     “inner reader/core” but:
     hidden concrete
     `IKReadIterator`
     implementer returned by
     `CreateRangeReadIterator(GCPRange* inoutDesc, IKReadIterator** outInnerReader)`
   - the call contract is now also clearer:
     `CreateReadIterator(0x28ec30 .. 0x28ee7b)`
     lays out
     `GCPRange`
     with
     `desc +0x8/+0xc = start/len`,
     receives the hidden iterator through the out-slot,
     then stores it into wrapper field
     `+0x20`
     and
     `AddRef`s it through virtual
     `+0x8`
   - `outObj2` now most strongly reads as a raw
     `kso::KPropertyBag*`
     returned through an out-slot / holder slot:
     `_TxImport -> 0x24f150 -> 0x1ec8b0`
     performs copy-on-write cloning onto
     `_ZTVN3kso12KPropertyBagE`,
     and
     `BeginImport()`
     exposes the holder release path through
     `(*vtable + 0x18)` +
     `_XFastDeallocate`
   - exported consumer signatures now back that raw-bag read:
     importer/property-helper consumers are typed as
     `kso::KPropertyBag*`,
     while
     `kso::KPropertyBagRef`
     remains drawing-side in the current symbol set
   - earliest direct consumer windows are still local/raw:
     `BeginImport()`
     immediately inspects
     `bag->0x10`
     and passes
     `&bag`
     into helper
     `0x54d480`,
     while
     `KTxSection::~KTxSection()`
     feeds the bag into
     `0x1e54f0(bag, 0xe0000006, 0)`
     before
     `outObj +0x48(...)`
     and holder release
   - worker-side slot
     `+0x48`
     now has a usable importer-side meaning:
     `KTxStyles::GetDefChpx()`
     and
     `_TxCreateImportRegister`
     both show
     `+0x18(lastIndexLike) -> +0x48(outWordLike, 1, optionalCountLike) -> cmp 0x000d`,
     while
     `KTxSection::~KTxSection()`
     shows the same slot consuming context around a previously materialized
     `+0x38`
     raw
     `kso::KPropertyBag*`;
     current best read is
     current-item / current-range
     16-bit kind-code extraction
   - direct returned-service `+0x48(...)` is now shorter too:
     `0x54a98b .. 0x54aa50`
     shows cached
     `IOMainThreadProc`
     going straight to
     `returned_iface->+0x48(&rangeDescLike, 1, payloadLike, 2)`
     without any intervening
     `+0x20 / +0x38`
   - implementation pseudocode can now use the stable order:
     `service +0x20(&GCPRangeDesc, &innerReader) -> innerReader +0x38(&bag, 0, 0) -> clone/consume/release bag -> innerReader->Release() -> service->Release()`
   - current-item classification is now also stable enough to guide
     implementation:
     `lastIndex = desc.start + desc.len - 1 -> innerReader +0x18(lastIndex) -> innerReader +0x48(&kind, 1, nullptr)`,
     with
     `kind == 0x000d`
     as the currently confirmed importer-side branch token
   - worker-side
     `+0x50`
     now also has implementation-grade importer ordering:
     `_TxImport`
     `0x251b05 .. 0x251b64`
     gives
     `innerReader-like +0x50(&GCPRangeDesc, 1, currentBag, 0, &tmp) -> currentStart = rangeEnd -> tmp->+0x48() -> tmp->Release()`
   - safest current read of that slot is:
     range-scoped transient/accessor factory on the hidden concrete
     `IKReadIterator`
     implementer,
     with the exact transient result interface and
     `tmp->+0x48()`
     semantics still open
   - cross-search now shows that exact importer signature is currently unique:
     a whole-binary sweep of
     `libwpsio.so`
     only found
     `_TxImport`
     `0x251b05 .. 0x251b64`
     matching the full
     `GCPRange + currentBag + returned tmp`
     pattern;
     `KTxSection::~KTxSection()`
     uses a same-object
     `+0x50 -> +0x48`
     pattern instead,
     and
     `KTxMathPara::KTxMathPara()`
     materializes a longer-lived transient object that survives across
     `+0x48 / +0x28 / +0x38 / +0x68 / +0x58 / +0x18`
     before
     `Release(+0x10)`
   - owner/lifetime for the importer path is now stable enough to implement:
     stack-owned
     `GCPRange`
     descriptor,
     importer-owned current raw
     `kso::KPropertyBag*`,
     one-shot local transient
     `tmp`,
     then immediate
     `tmp->+0x48() -> tmp->Release()`
   - the worker-side slot family can now be carried as one coding-oriented
     loop:
     `CreateRangeReadIterator(&desc, &innerReader) -> optional +0x38 bag refresh -> optional +0x18/+0x48 kind classification -> +0x50(&desc, 1, currentBag, 0, &tmp) -> tmp->+0x48() -> tmp->Release()`
   - the minimal safe interface draft is now explicit enough to map into code:
     `GCPRangeDesc { vptr,start,len }`,
     raw
     `kso::KPropertyBag*`
     as
     `RawPropertyBag`,
     hidden concrete iterator as
     `IRangeReadIteratorCore`,
     and reader-side transient as
     `IRangeTransientOp`
4. ~~Close the numbering vertical slice~~ **DONE** — see
   `native-numbering-vertical-slice.md`.
   Closed via macOS arm64 build; reader side (`Numbering` / `AbstractNum` /
   `Num` / `Lvl` / `LvlOverride`) and importer side (`KTxNumbering` /
   `SetAutoNumToPropertyBag` / two-pass import inside `ImportStyles`) are
   now at implementation-grade pseudocode.
   Property constants: `0x50000022 = numId`, `0xe0000023 = ilvl`.
   Style-type discriminants: `0x00 = para`, `0x41 = table`, `0x69 = char`.
5. ~~Recover fields / revisions vertical slices~~ **DONE** — see
   `native-field-vertical-slice.md` and `native-revision-bookmark-comment-slice.md`.
   FLT enum recovered (9 values), instruction parser with 95-entry lookup table,
   field marker lifecycle, form field property setters, run element type codes,
   IKReadIterator 4-filter hierarchy, bookmark/comment/footnote managers.
6. ~~Recover drawings / math / richer side-part import slices~~ **DONE** — see
   `native-drawing-math-vertical-slice.md`.
   KTxDrawingImporter, DML/VML dispatch, DmlShape types, math import chain.
7. Continue turning recovered wrappers into function-level pseudocode notes.
8. Keep tightening the importer broker chain:
   - name the concrete implementer behind the shared `IOMainThreadProc`-family
     service
   - recover a direct RTTI / vtable / ctor hit for the held
     `innerReader`
     object itself; public wrapper RTTI is now pinned, but the held reader has
     no direct class / interface export yet
   - narrow the current hidden concrete
     `IKReadIterator`
     implementer wording to one exact class name if a direct producer / RTTI
     hit surfaces
   - recover a more direct exported or strongly-named first consumer for the
     `+0x38`
     raw
     `kso::KPropertyBag*`
     result; current earliest windows are still local helpers
   - tighten worker-side
     `+0x40 / +0x48 / +0x50`
     the rest of the way into explicit
     current-bag / current-kind / transient-factory
     style names;
     `+0x50`
     now has a stable importer chain,
     but the exact transient interface/class and
     `tmp->+0x48()`
     verb still need a named anchor;
     the best current contrast point is the longer-lived transient in
     `KTxMathPara::KTxMathPara()`
   - recover a direct producer / allocation / hidden vtable hit for either the
     reader-side
     `+0x50`
     transient or the held
     `innerReader`
     itself; the control flow is now implementation-grade, but the concrete
     hidden class names are still missing
   - once a hidden vtable or ctor hit appears, collapse the provisional
     interface names
     `IRangeReadIteratorCore / IRangeTransientOp`
     onto the real native class names
9. Only after a slice is pseudocode-closed, update `src/ooxml/` and extend the
   fixture corpus to match the recovered behavior.

## Key References

- `wps_native_parser/analysis/native-word-parser-chain.md`
- `wps_native_parser/analysis/native-wps-linux-parser-surface.md`
- `wps_native_parser/analysis/native-linux-import-orchestrator-candidate.md`
- `wps_native_parser/analysis/native-importer-pseudocode-tranche-1.md`
- `wps_native_parser/analysis/native-numbering-vertical-slice.md`
- `wps_native_parser/analysis/native-field-vertical-slice.md`
- `wps_native_parser/analysis/native-drawing-math-vertical-slice.md`
- `wps_native_parser/analysis/native-revision-bookmark-comment-slice.md`
- `wps_native_parser/analysis/native-import-orchestrator-phases.md`
- `wps_native_parser/analysis/native-importer-api-surface.md`
- `wps_native_parser/analysis/native-callback-slot-map.md`
- `wps_native_parser/analysis/native-implementation-reconstruction-gate.md`
- `wps_native_parser/baseline/ooxml-fixtures/README.md`
