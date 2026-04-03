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
      `HYPERLINK / formtext / formcheckbox / formdropdown / addin`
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
       prove whether the concrete token domain is specifically a
       field/form instruction dictionary or a broader projection token registry
       across `libwordml12w.so / libwpsuofrw.so`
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
   - `0xf15f4` now best reads as an `IOMainThreadProc`-family main-thread/edit
     service descriptor
   - returned-iface slot `+0x48` now best reads like
     `ApplyRangePropertyBag(...)` / `SubmitDeferredRevisionProps(...)`
   - returned-iface slot `+0x40` now looks like a companion range-property
     getter in `KTxPropertyHelper::DifRowPropFromHistory(...)`
4. Close the numbering vertical slice beyond the now-concrete wrapper at
   `0x4c15d0`, reaching the same level of confidence now reached for `styles`.
5. Recover fields / revisions vertical slices.
6. Recover drawings / math / richer side-part import slices.
7. Continue turning recovered wrappers into function-level pseudocode notes.
8. Only after a slice is pseudocode-closed, update `src/ooxml/` and extend the
   fixture corpus to match the recovered behavior.

## Key References

- `wps_native_parser/analysis/native-word-parser-chain.md`
- `wps_native_parser/analysis/native-wps-linux-parser-surface.md`
- `wps_native_parser/analysis/native-linux-import-orchestrator-candidate.md`
- `wps_native_parser/analysis/native-importer-pseudocode-tranche-1.md`
- `wps_native_parser/analysis/native-callback-slot-map.md`
- `wps_native_parser/analysis/native-implementation-reconstruction-gate.md`
- `wps_native_parser/baseline/ooxml-fixtures/README.md`
