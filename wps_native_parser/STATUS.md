# Status

## Current State

- Native parser reverse work now lives in `wps_native_parser/` instead of
  `reverse/doc_viewupdater/`.
- The active target is implementation reconstruction, not generic OOXML parsing.
- The TypeScript parser and fixture corpus remain in support of that target,
  not as an independent design line.

## Latest Technical Position

- Linux desktop WPS is currently the strongest static reverse surface.
- The main recovered chain is:
  - `WordMainPart::Read(...)`
  - `Wml*Part::Read(...)`
  - `WmlContentCallBack::*`
  - `KTxDocumentImporter::*`
- Concrete callback consumer wrappers are already recovered for:
  - body
  - comments
  - footnotes / endnotes
  - header / footer
- The hidden Linux import driver now has a materially reconstructed phase order:
  - `settings -> theme -> metadata -> font -> styles -> body`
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
              - `+0x18(nameLike, lenLike) -> intLike`
                - confidence: medium-high
                - `libwordml12w.so`
                  `0x1b6512 -> host +0x38 -> +0x18("HYPERLINK", 9)`
                  returns an int later compared against the stage-2 base
                  `+0x48(indexLike, outObj)` result's `+0x40()`
              - current token-domain clue:
                - confidence: medium
                - recovered UTF-16 literals now include
                  `HYPERLINK`, `formtext`, `formcheckbox`,
                  `formdropdown`, and `addin`
                - so this facet now looks more like a field/form instruction
                  token dictionary than a generic string table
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
- the service family gap on that side has narrowed:
  - `0xf15f4` now looks `IOMainThreadProc`-family, not just
    `KIOScheduler`-adjacent
  - the remaining unknown is the exact concrete class/interface name and the
    exact `+0x48` method name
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
