# Status

## Current State

- Native parser reverse work now lives in `wps_native_parser/` instead of
  `reverse/doc_viewupdater/`.
- The active target is implementation reconstruction, not generic OOXML parsing.
- The TypeScript parser and fixture corpus remain in support of that target,
  not as an independent design line.
- Analysis now uses both Linux and macOS binary surfaces:
  - Linux: `libwpsio.so` / `libkso.so` (richer symbols, previous sessions)
  - macOS: `wpsio.framework` / `kso.framework` (arm64, RTTI+radare2)

## Latest Technical Position (2026-04-06)

- macOS arm64 binary is now the primary analysis surface (radare2).
- **TypeScript implementation progress:**
  - 15 fixture cases (fx-001 through fx-015)
  - IR types: 21 run properties, bookmarks, hyperlinks, drawings (inline+anchor),
    revisions, SDT, math, structured fields, formatting revisions
  - Field collector: 32-entry type map, aggregates begin/separate/end
  - Table IR: structured properties for table/row/cell
  - SDT: SdtBlockIR as a BlockIR variant with recursive content
- Complete import chain recovered:
  - `WordMainPart::Read(WmlContentCallBack*)` — kso reads OOXML
  - `WmlContentCallBack::*` — 40 document-level + ~60 inline-level methods
  - `KTxDocumentImporter::*` — ~150 exported methods, 36 sub-importer getters
- **Complete 26-phase import orchestrator recovered** (see `native-orchestrator-phase-order.md`):
  - Pre-import → BeginImport → Meta → DocProt → EmbedFonts → RSIDs →
    CustomXmlSchema → FontTable → Styles → DefaultShape → Comments →
    DrawingIds → Settings → CompatFlags → Body → ConnectorRules →
    BackgroundShape → AssocProperties → Macros → CommandBar → EndImport
  - Second orchestrator for paste/insert/part-time import also recovered
  - Glossary sub-import uses nested KTxDocumentImporter cycle
- **Vertical slices closed to implementation-grade pseudocode:**
  - **Style importer:** 13-phase orchestrator at 0x278bf0, IKStyle vtable (23 methods),
    KTxStyleImporter 0x220 bytes with 12 RB-trees and 3 property bag sets,
    dual style type encoding (styleType vs linkageType), two-stage flush
  - **Paragraph/run import:** KTxParagraph layout (vtable+propbag+runvector+style),
    KTxRun layout (type+propbag+subvector), ImportParagraph full pseudocode,
    17-type run element dispatch, 45-case sub-element dispatch,
    50+ property bag constants, DifRunPropFromHistory (8476 bytes),
    DifParaPropFromHistory (3340 bytes)
  - **Section/settings import:** KTxSectionImporter 0x18 bytes, KTxSection 0x28 bytes,
    DoImportSection 992-byte worker, bitmask property reading, 6 mandatory
    section property IDs, KTxSettingsImporter 0x98 bytes, _DoImportSettings
    2560-byte worker with 60+ settings properties, 24+ compatibility flags,
    compat mode cached at [importer+0x1A0]
  - **Numbering:** reader (Numbering/AbstractNum/Num/Lvl/LvlOverride),
    importer (KTxNumbering, two-pass inside ImportStyles)
  - **Fields:** FLT enum (9 values), 95-entry instruction lookup table,
    field marker lifecycle, form field properties
  - **Drawing/Math:** KTxDrawingImporter 0x38 bytes, KTxDgDrawingHelper 0x350 bytes,
    DML/VML dispatch, OMML hierarchy, 13 call sites
  - **Revision/Bookmark/Comment:** manager initialization in BeginImport,
    8 manager offsets on KTxDocumentImporter, exception manager 0x168 bytes
    with 8 slots, run element type codes, IKReadIterator hierarchy
  - **Font import:** TxFontFamilyName 0x82a bytes, 9-stage substitution pipeline,
    KTxFontsImporterBase at +0x120 (two variants: KTxFontsImporter/KTxDocFontsImporter),
    theme font encoding (bits 0-1=script, 16-17=type), charset constants,
    KPropertyBag internal structure (sparse bitmap-indexed array)
  - **Header/footer/footnote/endnote:** TxSubdocType enum (0-6), text stream stack
    (deque-based push/pop), SubdocContext 0x50 bytes, EnterDocument/LeaveDocument
    pseudocode, KTxFootEndnoteImporter 0x50 bytes (3 concrete variants),
    _KDxHeaderFooter callback consumer, section prop IDs 0xDB-0xE2 for hdr/ftr rIds,
    WmlContentCallBack vtable slots +0xC8 through +0x128, complete EndImport
    cleanup sequence (11 steps)
- **Consolidated cross-reference documents:**
  - `property-bag-dictionary.md` — 170+ property bag hex constants mapped to OOXML
  - `document-importer-layout.md` — Complete KTxDocumentImporter field map + hierarchy
- **KTxDocumentImporter field offset map:** ~60 fields from 0x00 to 0x1d0
- **Key RTTI families fully mapped:** KDx*, KTx*, KFld*, filter hierarchy
  - **Table import:** 6 lifecycle methods (EnterTable/LeaveTable/EnterRow/LeaveRow/
    EnterCell/LeaveCell) all delegate through ParagraphContext vtable,
    WmlTable/WmlTableRow/WmlTableCell kso-side layouts, ImportTable dispatcher
    (0x17a718), row processor (0x17aec0, 444 bytes), cell processor (0x17b1f0),
    DifRowPropFromHistory (0x2a01e8, 1280 bytes), floating table (text frame)
    handling, IsNeedImportTable gate (628 bytes), table style resolution
    (0xe000006e), vMerge tracking, recursive nested table support
- **All major sub-importers now have implementation-grade analysis**
- The metadata phase is no longer speculative:
  - `0x48b52b -> 0x4e7760 -> 0x4e8c72 -> KTxDocumentImporter::ImportMeta(...)`
- The neighboring custom-ribbon branch is now materially closed:
  - `0x4ea3b0` matches the raw custom-ribbon importer surface
  - it now lines up with two relationship families:
    - `userCustomization`
    - `extensibility`
- The remaining neighboring helper `0x4ea700` is no longer best read as a
  third raw add-in/UI branch:
  - importer field `[this + 0x80]` now concretely matches
    `KTxDocumentImporter::GetCoreDocument()`
  - resolved-doc slot `+0xf0` now best aligns with
    `OpenXmlPackage::GetIncBackupData(IStream**)`
  - the remaining unknown is no longer the source getter family, but the exact
    core-document consumer name behind `+0x430`
  - the current best semantic read is a void-like
    `Set/Load/ApplyIncBackupData(IStream*)` consumer, likely feeding the
    `KWpsIncBackupDirtyRecorder / KIncBackup*` family
  - recovered sibling core-document wrappers on the same owner are now:
    - `GetThemeAgent() -> +0x1d8`
    - `GetChartHost() -> +0x690`
    - `_GetCoreMathMgr() -> +0x710`
  - strongest current interface-family candidate for that owner:
    - `IKWpsCoreDocument`
  - bridge clue in `libwpsmain.so`:
    - `KTxGetCoreDocumentEvent`
  - nearby concrete classes visible in `libwpsmain.so`:
    - `KWpsThemeAgent`
    - `KWpsChartHost`
    - `KWpsMathMgr`
  - the remaining unknown on that branch is the exact sink name behind
    `GetCoreDocument() +0x430`
  - a direct projection onto the primary `KWpsDocumentLayer` vtable now has a
    concrete negative result, so the host still should not be attributed to
    `KWpsDocumentLayer` without stronger evidence
  - the refined `KWpsDocumentLayer` secondary-interface hypothesis also now has
    a concrete negative result:
    - `KWpsDocumentLayer` direct bases decode as
      `AbstractRootModel(+0x0)` and `drawing::IDrawingUilHostLayer(+0x120)`
    - `AbstractRootModel` direct bases decode as
      `AbstractModel(+0x0)` and `AbstractLayer(+0x50)`
    - those layouts fully explain the visible `KWpsDocumentLayer`
      sub-vtables at `-0x50` and `-0x120`
    - so `IKWpsCoreDocument` should now be pursued as some other implementer or
      aggregation path, not as the visible `KWpsDocumentLayer` C++ MI layout
  - `KTxGetCoreDocumentEvent` has also narrowed:
    - its RTTI currently decodes through `IFilterEventNotify`
    - so it now reads as a bridge/notification clue around core-document
      lookup, not as the `IKWpsCoreDocument` implementer
  - `libwpsmain.so` still exposes `typeinfo for IKWpsCoreDocument`, but the
    current exported relocation surface does not yet show any other exported
    class/typeinfo directly referencing that interface
    - current implication:
      the concrete implementer is more likely hidden/non-exported or reached
      through aggregation
  - the provider side behind nested glossary import is now stronger too:
    - `IKTxImportDocument` constructor virtuals currently line up as:
      - `+0x28`
        core-document provider
      - `+0x30`
        unresolved importer-side helper/context projection
      - `+0x38`
        unresolved importer-side helper/context projection
    - `GetGlossaryImportDocument(...)` preferred path now looks like:
      `coreDoc.Query(opaqueIface) -> iface +0x7a0(importProvider, outGlossaryImportDoc)`
    - fallback path:
      `coreDoc.Query(GCPRange-ish token) -> rangeLike -> provider +0x40(sum)`
    - both query inputs are now cross-library GUID-like blobs:
      - shared projection/factory:
        `b6994455-9365-41ca-9c56-7c9ad1e5b765`
      - range-like fallback:
        `3a32cfb7-c725-4870-82dc-898cf3e57c44`
    - that cross-library reuse now makes the branch look like shared
      IID-style interface lookup, not a local constant
    - the preferred token is now also known to drive:
      - `libwordml12w.so`
        `Query -> +0x798 -> +0x7a0/+0x7a8`
      - `libwpsuofrw.so`
        same family on a UOF-side path
      - `libwpshtmlrw.so`
        `Query -> +0x7d0 -> UTF-16 text`
      - `libwpsmain.so`
        `Query -> +0x798 -> helper +0x7a0(count-like)` and `Query -> +0x7f0()`
    - so that token now looks broader than glossary-only:
      a shared document-extension / projection IID reused across multiple
      pipelines
    - current method-family read:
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
          whose current best names now converge to:
          - `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
            `=> IProjectionFacetBroker`
            - confidence: medium-high
            - because direct base consumers now cover
              `+0x48(indexLike, outObj)` in `libwordml12w.so`,
              `+0x70(outObj)` across `libwordml12w.so / libwpsuofrw.so / libwpsmain.so`,
              and direct `+0xb8()` in `libwpsmain.so`
          - `+0x70(outObj) => IProjectionFacetFamily`
            - confidence: medium-high
            - because the first derived object fans out into sibling second-order
              facet paths through `+0x28(outObj)` and `+0x30(outObj)`
          - `+0x28(outObj) => IProjectionLookupFacet`
            - confidence: medium-high
            - because `libwpsuofrw.so` exposes a lazy getter at `0x138a10` that
              replays `host +0x18 -> stage-2 query -> +0x70 -> +0x28`,
              caches the result into `host +0xb8`,
              and cross-library direct consumers now narrow its method family to:
              - `+0x20(intLike) -> utf16-token-like pointer`
                - confidence: medium-high
                - `libwpsuofrw.so`
                  `0x173503 -> lookupFacet +0x20(inputInt)`
                  returns a pointer consumed by `0x1601f0`,
                  which classifies string tokens through `_Xu2_stricmp`
                - `libwordml12w.so`
                  `0x1a88b7 -> host +0x38 -> +0x20(recordLike +0x40())`
                  returns a pointer immediately consumed by
                  `_Xu2_strlen / u_strcpy_s / u_strlwr_s / _Xu2_strncmp`
                - `libwordml12w.so`
                  `0x0a3bbe -> host +0x38 -> +0x20(recordLike +0x40())`
                  returns a pointer immediately compared through
                  `_Xu2_stricmp` against `EMBED / SHAPE / LINK`
              - `+0x18(nameLike, lenLike) -> intLike`
                - confidence: medium-high
                - `libwordml12w.so`
                  `0x1b6512 -> host +0x38 -> +0x18("HYPERLINK", 9)`
                  returns an int later compared against the stage-2 base
                  `+0x48(indexLike, outObj)` result's `+0x40()`
                - `libwpsmain.so`
                  now extends the direct forward anchors to:
                  `0x266f1a6 -> +0x18("HYPERLINK", 9)`,
                  `0x2732668 -> +0x18("LINK", 4)`,
                  and
                  `0x273d6c3 -> host +0x38 -> +0x18("LINK", 4)`
              - current token-domain clue:
                - confidence: medium-high
                - recovered UTF-16 literals now include
                  `HYPERLINK`, `EMBED`, `SHAPE`, `LINK`,
                  `formtext`, `formcheckbox`, `formdropdown`, and `addin`
                - `libwpsuofrw.so` local classifier
                  `0x160219 .. 0x16029f` now hard-wires:
                  `formtext => 0x46`,
                  `formcheckbox => 0x47`,
                  `addin => 0x51`,
                  `formdropdown => 0x53`
                - `libwpsio.so` local dictionary initializer
                  `0x595eff .. 0x5963ae` now gives:
                  `EMBED => 0x3a`,
                  `HYPERLINK => 0x58`,
                  `SHAPE => 0x5f`
                - systematic caller/xref pass across
                  `libwpsio.so / libwpsmain.so / libwordml12w.so /
                  libwpshtmlrw.so / libwpsxmlrw.so` now suggests:
                  `libwordml12w.so` consumes `EMBED / SHAPE / LINK`
                  only through reverse `+0x20(intLike)` plus
                  `_Xu2_stricmp`;
                  `libwpsxmlrw.so` shows the same shape for
                  `EMBED / SHAPE` at `0x17d0f3` and does not surface a
                  standalone `LINK` literal outside `HYPERLINK`;
                  `libwpsio.so` exposes `EMBED / HYPERLINK / SHAPE`
                  in its local numeric dictionary but does not surface a
                  standalone `LINK` literal beyond the `HYPERLINK`
                  substring;
                  `libwpshtmlrw.so` currently only surfaces `EMBED`
                  through its local dictionary initializer, while the
                  recovered standalone `HYPERLINK / SHAPE` literals have
                  not yet yielded direct `+0x18(...)` xrefs in this pass;
                  and `libwpsmain.so` contributes direct forward `LINK`
                  but also has `_TxCreateTocBookmarkHelper`
                  (`0x2700ee8 -> 0xeef7b4`, `0x2700f5a -> 0xed55b2`)
                  building side-band field-picker items with local codes,
                  so those nearby integers are not yet safe to reuse as
                  `IProjectionLookupFacet` ids
                - current forward `+0x18(...)` coverage is now concretely
                  anchored for `HYPERLINK` and `LINK`;
                  no direct `+0x18("EMBED", ...)` or
                  `+0x18("SHAPE", ...)` anchor has been recovered in
                  this xref pass, and the standalone `LINK` numeric id
                  is still unresolved because the direct anchors live in
                  `libwpsmain.so` while dictionary-style hits outside
                  main still surface `HYPERLINK` rather than standalone
                  `LINK`
                - so this facet now looks more like a field/instruction
                  token dictionary than a broad projection token registry
          - `+0x30(outObj) => IProjectionFormatFacet`
            - confidence: medium
            - because `libwpsmain.so` now shows
              `0x231939e -> +0x70 -> +0x30`,
              then `0x2319b96` consumes the returned object through virtual
              `+0x18(..., outBstr)` before wrapping the UTF-16/BSTR output with
              `QString::fromUtf16`
          - direct `+0xb8()` result:
            - still unnamed
            - current best read is a tree-backed aggregate object
            - because the inspected `libwpsmain.so` path
              `0x2444b3b -> +0xb8()`
              then treats returned-object `+0x60` as a root pointer,
              traverses node child spans at `node +0x38 .. +0x40`,
              and compares/mutates metrics at `+0x70 / +0x74`
          - supporting method-family read:
            - stage-2 query/materialization:
              `+0x20(...)`
            - direct stage-2 base consumers:
              `+0x48(indexLike, outObj)`,
              `+0x70(outObj)`,
              `+0xb8()`
            - on the object returned by `+0x70`:
              `+0x28(outObj)`,
              `+0x30(outObj)`
          - `libwpsmain.so` now contributes 49 raw hits for the same
            second-stage GUID
      - queried-object `+0x7d0`
        UTF-16 text extraction
      - queried-object `+0x7f0`
        document-side routine/feature-state materialization
    - strongest helper-shape clue:
      `libwpsmain.so::_TxCreateApproximateFontCalculator(...)`
      scans helper entries by case-insensitive name, so this helper now looks
      more like a named extension/provider collection than a pure probe object
    - strongest current glossary-side concrete clue from `libwpsmain.so`:
      - `KWpsGlossaryDocument`
      - `IKGlossaryDocument`
      - `KCoreObject<IKGlossaryDocument>`
- Numbering is now one step more concrete than the old symbol-only read:
  - importer-side wrapper `0x4c15d0` now recovers:
    - `0x48b0d0 -> WordMainPart::GetNumberingPart()`
    - `WmlNumberingPart::GetNumbering()`
    - abstract numbering loop:
      - `AbsNumCount()`
      - `GetAbstructNum(i)`
    - concrete numbering loop:
      - `NumCount()`
      - `GetNum(i)`
  - downstream landing symbols already visible:
    - `_GetNumberingImporter()`
    - `KTxNumbering::AddLevel(int)`
    - `KTxNumbering::AddLevelOverride(int)`
    - `KTxPropertyHelper::SetAutoNumToPropertyBag(...)`
- The former settings-owned `ImportUser(...)` reading has been corrected:
  - `0x4ec001 / 0x4ec040` are inside `0x4ebe40`, not inside the settings
    helper
  - `[this + 0xe0]` now aligns with the `SdtRev` manager family instead
  - that owner object is now concrete on the importer side:
    - `KTxDocxSdtRevManager`
    - recovered slot map:
      - `+0x10 NewSdtRevStart`
      - `+0x18 NewSdtRevEnd`
      - `+0x20 DelSdtRevStart`
      - `+0x30 AddSdtRevStart`
      - `+0x38 AddSdtRevEnd`
      - `+0x48 SetSdtRevValid`
  - the flush now looks routed through a main-thread/scheduler-like service
    neighborhood:
    - `IOMainThreadProc`
    - `KMainThreadProc`
    - `KDocMainThreadProc`
    - `KTxMainThreadProc`
    - `ThreadLiteLib::KIOScheduler`
    - `ThreadLiteLib::TaskScheduler`
  - the current best service read is now tighter than that old neighborhood:
    - descriptor `0xf15f4` is reused by `BeginImport()` and
      `EnterDocument(...)`
    - `0xf15f4` itself is now concretely
      `typeinfo name for IOMainThreadProc + 0x15`
    - it now sits in the `typeinfo name for IOMainThreadProc` region rather
      than on the `KIOScheduler` string
    - the safer current reading is now a shared
      `IOMainThreadProc`-family main-thread/edit service
    - the returned interface looks COM-like rather than scheduler-generic
    - the final `+0x48` sink is currently best read as:
      - `ApplyRangePropertyBag(...)`
      - `SubmitDeferredRevisionProps(...)`
    - the same interface now also shows a likely getter half:
      - `+0x40`
      - observed in `KTxPropertyHelper::DifRowPropFromHistory(...)`
      - strengthens the read of `+0x48` as the write/apply half of a
        range-property pair
  - `[this + 0x158]` now separately aligns with the task/progress helper used
    by:
    - `SetTaskPartBeging(...)`
    - `SetTaskCompleted(...)`
  - the stack-side descriptors now align with:
    - `GCPRange`
    - `kso::KPropertyBag`
- The settings helper behind `0x48b437 -> 0x4dbcd0 -> 0x4dbe50` now has
  concrete ownership for:
  - `ImportCustomXmlSchema(...)`
  - `ImportWriteProtectedInfo(...)`
  - `ImportProtectedInfo(...)`
  - docvar landing through the `ImportDocVar(...)` sink

## Current Confidence

- The project now has enough function-body and callpath evidence to justify
  continuing the implementation-reconstruction route.
- It is still too early to claim full implementation recovery is guaranteed.
- The strongest evidence so far is no longer symbol names; it is the recovered
  wrapper behavior and the hidden-driver call graph.

## Immediate Gaps

- `0x4ea700` still lacks a final sink name, but its source side is now
  materially closed:
  - importer owner side also tightened:
    - `GetCoreDocument()` / `_GetCoreDocument()` are direct wrappers over
      `[this + 0x80]`
  - document-level getter `+0xf0` now best aligns with
    `OpenXmlPackage::GetIncBackupData(IStream**)`
  - `+0x100` remains the separately recovered custom-XML collection wrapper
- `EndImport() -> 0x4ebe40` still lacks final service/interface and payload
  names, even though the helper is now concretely a deferred
  `KTxDocxSdtRevManager` flush rather than a settings-owned user batch.
- the internal call order on that side is now materially tighter:
  - `EndImport()` passes
    `this`,
    core-document provider `[this + 0x80]`,
    and deferred manager `[this + 0xe0]`
    into `0x4ebe40`
  - `0x4ebe40` first queries a shared `0xf15f4` main-thread/edit service,
    then asks `KTxDocxSdtRevManager +0x50()` for a span-like deferred-record
    store, then gates each loop iteration through
    task/progress helper `[this + 0x158] -> +0x18()`,
    and finally dispatches
    `service +0x48(&rangeDesc, 1, payloadBag, 3)`
  - the payload assembly is no longer opaque:
    a `0x24`-byte local triple-lane
    `int + double`
    record is defaulted to
    `(-1, 0.0)`
    triplets, partially filled through
    `KValueConvert::Date(...) + ImportUser(...)`,
    then copied into a `0x2c` refcounted wrapper before the final `+0x48`
    call
- the service family gap on that side has narrowed:
  - `0xf15f4` now looks `IOMainThreadProc`-family, not just
    `KIOScheduler`-adjacent
  - `_TxImport` now gives a stronger ownership pattern:
    `0x24e040 / 0x24e09b / 0x24e0f6`
    query the same descriptor into host slots
    `+0x180 / +0xb70 / +0x1560`,
    touch returned slot `+0x10`,
    and then zero adjacent local state,
    which is more consistent with a host-owned shared broker/service than a
    one-shot scheduler callback
  - `BeginImport()` also now shows that queried object acting as a broker:
    GOT slot
    `0x5e5760`
    relocates to
    `_ZTV8GCPRange`,
    and
    `0x5e5758`
    relocates to
    `_ZTVN3kso12KPropertyBagE`,
    so the stack descriptors are now concretely
    `GCPRange`
    and
    `kso::KPropertyBag`
    rather than anonymous blobs;
    the short path is now
    `service +0x20(desc{vptr=*0x5e5760+0x10, key=[this+0x160]+0x4, flags=0}, outObj)`
    followed by
    `outObj +0x38(outObj2, 1, 0)`
  - `_TxImport`
    at
    `0x24ead5 .. 0x24eb55`
    repeats that same
    `Query -> +0x20 -> +0x38`
    sequence and then immediately calls
    `outObj +0x10`
    followed by
    `service +0x10`,
    so the broker/worker ordering and lifetime-management path are now directly
    evidenced
  - current ownership split is now tighter too:
    - queried `service` / final `returned_iface`:
      shared `IOMainThreadProc`-family broker
    - `outObj`:
      `GCPRange`-keyed held lower-level
      `IKReadIterator`-family
      inner reader/core from `service +0x20`
    - `outObj2`:
      raw
      `kso::KPropertyBag*`
      materialized by `outObj +0x38`
  - `outObj` is now trending toward a concrete family instead of a generic
    worker:
    - confirmed
      `KIteratorFilterCreator::CreateReadIterator(..., IKReadIterator**)`
      drives an `IKReadIterator` through
      `+0x30(&GCPRangeDesc, 1, 0)`
      and
      `+0x38(&outObj2, 0, 1)`
      at
      `0x233ab6 .. 0x233b39`
    - the `service +0x20(...)` result in
      `KTxSection::~KTxSection()`
      at
      `0x44ee09 .. 0x44ef5a`
      uses the same
      `+0x30 / +0x38`
      family and then
      `+0x48(...)`
    - `KTxStyles::GetDefChpx()`
      and
      `_TxCreateImportRegister`
      now add short worker-side
      `+0x18(...) -> +0x48(...)`
      chains at
      `0x521322 .. 0x5213c2`
      and
      `0x27d751 .. 0x27d7ae`
    - the `_TxImport` fallback path proves that a bare `IKReadIterator` is
      substitutable for the
      `+0x38(...)`
      contract, but the inspected direct iterator windows still only expose
      `+0x30 / +0x38 / +0x10`
      and not a matching direct
      `+0x48(...)`
    - `CreateReadIterator(...)`
      at
      `0x28ec30 .. 0x28ee7b`
      now shows the same
      `0xf15f4 -> service +0x20(...)`
      result being stored into field
      `+0x20`
      of newly allocated
      `KReadIteratorFilter / XMLNodeFilter / FmtRevFilter / RevFilter`
      wrappers before those wrappers are surfaced as the public
      `IKReadIterator`
    - exported RTTI / vtables now pin that public wrapper layer too:
      `typeinfo for IKReadIterator`
      at
      `0x5bdca8`,
      plus
      `vtable for KReadIteratorFilter / FmtRevFilter / RevFilter / XMLNodeFilter`
      at
      `0x5bdbe0 / 0x5bde58 / 0x5be0f8 / 0x5be328`
    - filter teardown / forwarding now goes further:
      wrapper refcount / release at
      `0x290fd0 / 0x290fe0`
      uses field
      `+0x28`
      and final wrapper virtual
      `+0x90`;
      destructors around
      `0x291020`,
      `0x2976f0`,
      and
      `0x298290`
      release the held
      `+0x20`
      object via virtual
      `+0x10`,
      while forwarding thunks at
      `0x291590 .. 0x2915c0`
      and
      `0x297990 .. 0x297a2b`
      bounce wrapper methods directly to the held object's
      `+0x18 / +0x20 / +0x28 / +0x30 / +0x48 / +0x50 / +0x60 / +0x68 / +0x70 / +0x78`
    - that now nails the owner order:
      wrapper field
      `+0x20`
      is the decorated lower-level reader,
      wrapper field
      `+0x28`
      is wrapper refcount state,
      and wrapper final release reaches held
      `Release(+0x10)`
    - so `outObj` now most strongly looks
      like the held lower-level
      `IKReadIterator`-family
      inner reader/core,
      but no longer looks like the public
      `KReadIterator*`
      filter object itself; it is the object those wrappers hold in field
      `+0x20`
      and decorate
    - exported ABI sweep now tightens that wording further:
      - `nm -D -C libwpsio.so | rg 'ReadIterator'`
        only exposes
        `IKReadIterator`
        and the four public
        `KReadIterator*Filter`
        wrapper families;
        no second exported
        `*ReadIterator*`
        concrete RTTI/vtable family surfaced
      - the nearby exported
        `KTxOpenDataInner`
        family is now a negative control rather than a match:
        its vtable at
        `0x5e5160`
        only reaches the short
        `0x1d03a0 / 0x1d03f0 / 0x5a4f30`
        family and does not expose the iterator-style
        `+0x18 .. +0x78`
        surface forwarded by the wrappers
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
        neither exported proc/base-interface surface matches the queried
        broker or the held iterator's wider
        `+0x18 .. +0x78`
        family
    - so the current narrowest safe naming is:
      hidden/non-exported concrete
      `IKReadIterator`
      implementer returned by
      `service +0x20(...)`
    - `CreateReadIterator(...)`
      now also narrows the method contract itself:
      caller lays out
      `GCPRange`
      with
      `desc +0x8/+0xc = start/len`,
      `service +0x20(...)`
      returns status in
      `%eax`
      plus the hidden concrete
      `IKReadIterator`
      implementer through the out-slot,
      and wrapper construction immediately stores that pointer into field
      `+0x20`
      then
      `AddRef`s it through virtual
      `+0x8`
    - implementation-facing read is now:
      `CreateRangeReadIterator(GCPRange* inoutDesc, IKReadIterator** outInnerReader)`
  - `outObj2` is also tighter now:
    - the confirmed
      `IKReadIterator -> +0x38(...)`
      result is stored and released separately at
      `0x233b1c .. 0x233b56`
    - `BeginImport()` and
      `0x22c347 .. 0x22c424`
      show the same separate-consumer pattern,
      so `outObj2` already looked like a materialized read result
    - `_TxImport`
      at
      `0x24f150 .. 0x24f1d7`
      now strengthens that result identity:
      the holder is repeatedly passed to helper
      `0x1ec8b0`,
      which performs copy-on-write cloning and writes
      `0x5e5758 + 0x10 -> _ZTVN3kso12KPropertyBagE`
      into the cloned payload object
    - `BeginImport()`
      at
      `0x4f01c9 .. 0x4f01ee`
      also exposes the holder release path:
      refcount at
      `-0x8`,
      size at
      `-0x4`,
      final virtual cleanup through
      `(*vtable + 0x18)`,
      then
      `_XFastDeallocate(size + 8)`
    - the same binary now also exposes direct ABI names:
      `vtable for kso::KPropertyBag`,
      `typeinfo for kso::KPropertyBag`,
      and many importer/property-helper consumers typed as
      `kso::KPropertyBag*`
    - representative exported raw-bag consumers now include
      `GetPropSelf`,
      `GetHistPropSelf`,
      `DifRowPropFromHistory`,
      `EnterTable/EnterRow/EnterCell/EnterTextFrameForTable`,
      and
      `AttachDefPapx/AttachDefChpx`,
      while
      `KPropertyBagRef`
      remains confined to drawing callbacks in the current symbol set
    - the shortest chain is now concrete too:
      `_TxImport`
      produces the bag through
      `+0x38(outBag, 0, 0)`,
      `0x24f150 -> 0x1ec8b0`
      is the first direct consumer,
      and
      `BeginImport()`
      exposes the release path
    - implementation-oriented pseudocode is now stable enough to state:
      `CreateRangeReadIterator(&desc, &innerReader) -> innerReader +0x38(&bag, 0, 0) -> MaybeClonePropertyBagTokens(bag) -> ConsumeBag(bag) -> ReleasePropertyBag(bag) -> innerReader->Release() -> service->Release()`
    - additional earliest local/raw direct consumer windows are now visible:
      `BeginImport()`
      `0x4f005e .. 0x4f0119`
      immediately inspects
      `bag->0x10`
      and passes
      `&bag`
      into local helper
      `0x54d480`,
      while
      `KTxSection::~KTxSection()`
      `0x44eeb2 .. 0x44f008`
      immediately feeds the bag into local property lookup helper
      `0x1e54f0(bag, 0xe0000006, 0)`,
      then into
      `outObj +0x48(...)`,
      before holder release
    - worker-side slot
      `+0x48`
      is also less opaque now:
      - `KTxStyles::GetDefChpx()`
        at
        `0x521376 .. 0x52145b`
        does
        `+0x18(lastIndexLike) -> +0x48(outWordLike, 1, &countLike)`,
        checks
        `countLike == 1`,
        compares the returned word against
        `0x000d`,
        and only then materializes a bag through
        `+0x40(outBag, 1)`
      - `_TxCreateImportRegister`
        at
        `0x27d795 .. 0x27d7d6`
        repeats
        `+0x18(lastIndexLike) -> +0x48(outWordLike, 1, 0) -> cmp 0x000d`
      - `KTxSection::~KTxSection()`
        at
        `0x44eeb2 .. 0x44f008`
        gives the direct intersection with the
        `+0x38`
        bag path:
        `+0x38(outBag, 0, 0)` materializes the raw
        `kso::KPropertyBag*`,
        helper
        `0x1e54f0`
        probes token
        `0xe0000006`,
        then
        `+0x48(outWordLike, 1, 0)`
        emits a 16-bit code before the bag is released through
        `(*vtable + 0x18)` +
        `_XFastDeallocate`
    - strongest current read:
      worker-side
      `+0x48`
      is a current range/item
      16-bit kind-code extractor,
      not the property-bag materializer itself
    - current-item classification pseudocode is now also tight enough to use:
      `lastIndex = desc.start + desc.len - 1 -> innerReader +0x18(lastIndex) -> innerReader +0x48(&kind, 1, nullptr)`,
      with
      `kind == 0x000d`
      as the currently confirmed importer-side branch token
    - worker-side
      `+0x50`
      now also has a short importer-side chain:
      `_TxImport`
      `0x251b05 .. 0x251b64`
      lays out
      `GCPRange{start=[rbp+0xc], len=[rbp+0x8]-[rbp+0xc]}`
      and passes the current raw
      `kso::KPropertyBag*`
      from
      `[r14+0x10]`
      before calling
      `innerReader-like +0x50(&desc, 1, currentBag, 0, &tmp)`;
      after that call the importer advances
      `[rbp+0xc] = [rbp+0x8]`,
      then runs
      `tmp->+0x48()`
      and
      `tmp->Release()`
      if the transient result is non-null
    - implementation shorthand can now use:
      `innerReader +0x50(&desc, 1, currentBag, 0, &tmp) -> currentStart = rangeEnd -> tmp->+0x48() -> tmp->Release()`
    - safest current role read is:
      range-scoped transient/accessor factory on the hidden concrete
      `IKReadIterator`
      implementer, paired with a transient
      `+0x48()`
      runner/apply step
    - cross-search now tightens that importer reading further:
      - a whole-binary sweep of
        `libwpsio.so`
        `callq *0x50(%rax)`
        sites only found one caller that simultaneously builds
        `GCPRange`
        from
        `0x5e5760 + 0x10`,
        passes a current raw
        `kso::KPropertyBag*`
        in
        `%rcx`,
        and consumes a returned stack out-slot as
        `tmp`:
        `_TxImport`
        `0x251b05 .. 0x251b64`
      - nearby `+0x50` chains now separate into other families instead:
        `KTxSection::~KTxSection()`
        uses
        `same-object +0x50() -> same-object +0x48(&outInt)`,
        while
        `KTxMathPara::KTxMathPara()`
        keeps a transient object alive across
        `+0x48 / +0x28 / +0x38 / +0x68 / +0x58 / +0x18`
        before releasing it through
        `+0x10`
    - importer-side owner/lifetime can now be stated directly:
      `desc`
      is stack-owned one-shot
      `GCPRange`,
      `currentBag`
      is importer-owned current raw
      `kso::KPropertyBag*`
      at
      `[r14+0x10]`,
      and
      `tmp`
      is a local transient result object created by worker-side
      `+0x50`,
      consumed once through
      `+0x48`,
      then released before the loop continues
    - the worker-side method family is now coherent enough to express as one
      importer loop:
      `CreateRangeReadIterator(&desc, &innerReader) -> optional +0x38 refresh of current raw bag -> optional +0x18/+0x48 kind classification -> +0x50(&desc, 1, currentBag, 0, &tmp) -> tmp->+0x48() -> tmp->Release() -> innerReader->Release()`
    - exact hidden class names are still unresolved,
      but the current role split is now stable enough to guide coding:
      `+0x38`
      refreshes current raw
      `kso::KPropertyBag*`,
      reader-side
      `+0x48`
      classifies current item kind,
      and
      `+0x50`
      derives a one-shot transient whose own
      `+0x48`
      executes the range-scoped apply/access step
    - the current narrowest safe interface names are now:
      `GCPRangeDesc`
      `{vptr,start,len}`,
      `RawPropertyBag`
      for the raw
      `kso::KPropertyBag*`,
      hidden
      `IRangeReadIteratorCore`
      for the held concrete iterator,
      and
      `IRangeTransientOp`
      for the reader-side
      `+0x50`
      result object
    - ownership is also now implementation-grade:
      public
      `KReadIterator*Filter`
      wrappers can be collapsed to the held core,
      `freshBag`
      is a temporary
      `+0x38`
      result,
      `state.currentBag`
      is the adopted/raw current bag,
      and
      `_TxImport`
      treats
      `tmp`
      as a stack-local one-shot transient
    - so `outObj2` now most strongly reads as a
      raw
      `kso::KPropertyBag*`
      returned through an out-slot / holder slot,
      with the observed refcounted header and virtual release path,
      rather than another iterator
  - direct `returned_iface +0x48(...)` now has a shorter anchor:
    - `KTxPropertyHelper::DifRowPropFromHistory(...)`
      at
      `0x54a98b .. 0x54aa50`
      goes straight from cached `IOMainThreadProc`-family service to
      `returned_iface->+0x48(&rangeDescLike, 1, payloadLike, 2)`
      with no intermediate
      `+0x20 / +0x38`
    - that separates returned-service `+0x48(...)` from worker-side
      `outObj +0x48(...)`
  - because `0x4ebe40` does no further manager-side work after `+0x50()`,
    `manager +0x50()` now most strongly reads as a pending/deferred-record span
    getter rather than any apply routine
  - the remaining unknown is the exact concrete class/interface name and the
    exact names for:
    `outObj`,
    `outObj2`,
    manager `+0x50`,
    returned-service `+0x48`,
    worker-side `+0x50` transient result type,
    worker-side `tmp->+0x48()` concrete verb,
    and the deferred-record / payload types
- `numbering` now has a concrete importer-side wrapper, but its full vertical
  slice is still not closed at the same confidence level as `styles`.
- `fields`, `revisions`, `drawings`, and `math` are still not closed at that
  same confidence level.

## Parser-First Support Assets

- Fixture corpus:
  - `wps_native_parser/baseline/ooxml-fixtures/`
- Fixture runner:
  - `node wps_native_parser/scripts/run-ooxml-fixture-suite.mjs`
- Latest technical checkpoint before this repo split:
  - `6fbd427` `Close metadata wrapper to ImportMeta`
