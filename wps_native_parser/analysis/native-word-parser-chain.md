# Native WPS Word Parser Chain

This note records the current evidence for where WPS' Word file parsing lives.

See also:

- `wps_native_parser/analysis/native-linux-import-orchestrator-candidate.md`
- `wps_native_parser/analysis/native-callback-slot-map.md`
- `wps_native_parser/analysis/native-wpsio-import-surface.md`
- `wps_native_parser/analysis/native-parser-module-ownership.md`
- `wps_native_parser/analysis/native-wps-linux-parser-surface.md`
- `wps_native_parser/analysis/typescript-docx-parser-plan.md`

## Summary

The web frontend bundle we reversed under `doc_viewupdater` does not show a raw
`docx` package parser. It consumes a structured `naked_doc + textStream +
docInfo` payload and builds a frontend `Document` object from that.

The installed macOS WPS client, however, clearly contains a native OOXML/Word
import stack. The official Linux desktop build confirms the same stack and
preserves a denser parser/import symbol surface than macOS.

The strongest parser-side candidates on macOS are:

- `/Applications/wpsoffice.app/Contents/Frameworks/office6/ziparchive.framework/Versions/A/ziparchive`
- `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsxmlrw.framework/Versions/A/wpsxmlrw`
- `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/Versions/A/wpsio`
- `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpscore.framework/Versions/A/wpscore`

The strongest write-side candidates are:

- `/Applications/wpsoffice.app/Contents/Frameworks/office6/wordml12w.framework/Versions/A/wordml12w`
- `/Applications/wpsoffice.app/Contents/Frameworks/office6/docwriter.framework/Versions/A/docwriter`

The strongest Linux-side equivalents under `/opt/kingsoft/wps-office/office6/`
are:

- `libkso.so`
- `libwpsxmlrw.so`
- `libwpsio.so`
- `libwpsmain.so`
- `libwordml12w.so`
- `libdocwriter.so`

The current desktop-first reverse picture is therefore:

- macOS: good for local runtime validation and framework dependency shape
- Linux: better for static parser/import reconstruction because the combined
  `libkso.so + libwpsio.so` surface exposes:
  - `WordMainPart::Read(WmlContentCallBack*)`
  - `Wml*Part::Read(...)`
  - `WmlContentCallBack::*`
  - `KTxDocumentImporter::*`
  - concrete callback-consumer RTTI for:
    - `KDxCommonContent`
    - `KDxComments`
    - `KDxFootEndnote`
    - `_KDxBody`
  - many `KDy*` types

The current Linux role split is now:

- `libkso.so`
  - `WordMainPart::Read(WmlContentCallBack*)`
  - `Wml*Part::Read(...)`
  - `WmlContentCallBack::*`
- `libwpsio.so`
  - `KTxDocumentImporter::*`
  - concrete callback read wrappers:
    - `KDxComments`
    - `KDxFootEndnote`
    - `_KDxHeaderFooter`
    - `_KDxBody`
  - `KTx*Importer` helper construction
  - `KDx* / KDy*` landing and transform types

## Layering

### 1. Package / unzip layer

`ziparchive.framework` exposes unzip primitives:

- `UnzipOpenFile`
- `UnzipOpenFile:Password`
- `UnzipFileTo`
- `UnzipCloseFile`

The same app bundle also ships:

- `/Applications/wpsoffice.app/Contents/Frameworks/office6/lib7zip.dylib`

This is the lowest-level package access evidence in the native client.

### 2. XML reader / handler layer

`wpsxmlrw.framework` exposes WordprocessingML-style handler names:

- `KXmlDocumentHandler`
- `KXmlDocPropsHandler`
- `KXmlCustomDocPropsHandler`
- `KXmlBodyHandler`
- `KXmlSectionHandler`
- `KXmlSubSectHandler`
- `KXmlHdrFtrHandler`
- `KXmlStylesHandler`
- `KXmlStyleHandler`
- `KXmlListsHandler`
- `KXmlFootEndNoteHandler`
- `KXmlRevisionsHandler`
- `KXmlFieldHandler`
- `KXmlSimpleFieldHandler`
- `KXmlFontsHandler`

This looks like a dedicated XML SAX/handler layer for Word document parts.

### 3. OOXML / Docx import layer

`wpsio.framework` contains the clearest parser/import evidence:

- `KOoxmlDocumentBase`
- `KOoxmlThemeAgent`
- `KTxDocumentImporter`
- `KTxDocxFootEndnoteImporter`
- `KTxDocxCommentManager`
- `KTxDocxBookmarkManager`
- `KTxAltChunkImporter_Import`
- `KTxDrawingImporter_ImportVbaProject`
- `KTxDocumentImporter_ImportMeta`
- `KTxDocumentImporter_ImportStyles`
- `KTxDocumentImporter_ImportVBAObject`
- `KTxDocumentImporter_ImportWriteProtectedInfo`
- `KTxFontsImporter_ImportFont`
- `KTxMathMgr_Import`
- `KDxComments_Import`
- `KDxFootEndnote_ImportFootnoteBody`
- `KDxFootEndnote_ImportEndnoteBody`
- `_KDxHeaderFooter_DxImportHeaderFooter`
- `_KDxTheme_Import`
- `_KDxCustomXmlParts_Import`

This is strong evidence that the native client contains a real OOXML importer,
not just a consumer of already-built document objects.

### 4. Document-model landing layer

`wpscore.framework` looks like the layer where imported content lands in core
document objects:

- `KWpsDocumentFactory`
- `KTxImportDocumet`
- `KTxFilterImport`
- `KTxPartTimeImporter`
- `KTxRangeImport`
- `KWpsTextStreamLayerImpl`
- `KSections`
- `KWpsHeaderFooterEx`
- `KWpsThemeColorScheme`

This is the strongest native analogue to the web frontend's `Document` object
graph.

### 5. Writer / export layer

Two native frameworks look primarily write/export-oriented:

`wordml12w.framework`

- `KDocxWriterContext`
- `KDocxSaveDataInner`
- `KDocxMetaHandler`

`docwriter.framework`

- `KDocWriter`
- `KXmlWriter`
- `KRtfWriter`
- `KMhtWriter`

These are useful, but they do not look like the primary import/parser entry.

## Relation To The Web Frontend

In the live web runtime:

- `doc_application_base` applies server init data via `applyServerInitData(...)`
- then initializes the app with `naked_doc`, `textStream`, `concernRanges`,
  `docInfo`, and related structured fields
- `doc_application_pc` constructs the frontend `Document` from that structured
  payload
- `doc_viewupdater` consumes the resulting document model

So the current evidence suggests:

- web frontend: structured document assembler + consumer
- native client: raw package/XML/OOXML importer + document-model landing

## Implication

If the translation target shifts from layout-first to parser-first, the next
high-value reverse path is no longer `doc_viewupdater` itself.

At the framework capability level, the important native modules are still:

1. `wpscore.framework`
2. `wpsio.framework`
3. `wpsxmlrw.framework`
4. `ziparchive.framework`

At the concrete reverse-entry level, the best current path is:

1. Linux `libkso.so`
   - `WordMainPart::Read(...)`
   - `Wml*Part::Read(...)`
   - `WmlContentCallBack::*`
2. Linux `libwpsio.so`
   - `KTxDocumentImporter`
   - `KTxSectionImporter`
   - `KTxFootEndnoteImporter` / `KTxDocxFootEndnoteImporter`
   - owner-side `WordMainPart*` resolver helper
   - `KDxCommonContent`
   - `KDxComments`
   - `KDxFootEndnote`
   - `_KDxHeaderFooter`
   - `_KDxBody`
3. `wpscore`
   - `KDx*` / `KDy*` helpers
   - `KTxImportDocumet`
   - `KWpsDocumentFactory`
   - `KWpsTextStreamLayerImpl`
4. `wpsxmlrw`
   - `KXml*` handlers
5. `ziparchive`
   - unzip/package access

At the desktop-cross-target level, the most informative static reverse targets
are now:

1. Linux `libkso.so`
2. Linux `libwpsio.so`
3. macOS `wpsio.framework`
4. Linux `libwpsxmlrw.so`
5. Linux `libwordml12w.so`

One important role correction from the current Linux pass:

- `WordMainPart::Read(...)` currently looks like a main document / glossary
  part reader keyed by tokens `0x380264` and `0x380265`
- it is not yet proven to be the whole side-part orchestration loop for
  styles/comments/notes/header-footer traversal

One equally important positive result from the same pass:

- `libwpsio.so` now shows concrete wrapper code above the `libkso.so` readers
- current recovered callpaths include:
  - `KDxComments`
    - `GetCommentsExtendedPart()->Read(this)`
    - `GetCommentsPart()->Read(this)`
  - `KDxFootEndnote`
    - `GetFootNotesPart()->Read(this)`
    - `GetEndNotesPart()->Read(this)`
  - `_KDxHeaderFooter`
    - `EnterDocument(subdoc=2)`
    - `GetHeaderFooterPart(relId)->Read(this)`
    - `LeaveDocument(...)`
  - `_KDxBody`
    - `WordMainPart::Read(&stackCallback)`

So the immediate missing layer is no longer:

- "who calls `WordMainPart::Read(...)` at all?"

It is now:

- "who decides when to run the already recovered body/comments/notes/header-
  footer wrappers, and how does that orchestration connect to importer state?"

The current Linux answer to that question is now:

- a hidden `libwpsio.so` control path in the `0x48b2d0..0x48b95e` region is the
  strongest orchestration candidate so far
- that region directly wraps:
  - `BeginImport()`
  - side-part wrapper calls for:
    - settings
    - font table
    - people
    - custom XML
    - parsed customizations / command bars
    - raw custom-ribbon part/image import
    - body
  - `EndImport()`
- it also contains a nested glossary-like branch with its own:
  - `BeginImport()`
  - settings
  - font table
  - styles
  - body
  - `EndImport()`

So the missing layer is no longer abstract. It is now a concrete hidden
orchestration candidate whose exact symbol identity still needs to be recovered.

One more important correction from the same pass:

- the styles path is no longer only a symbol-level guess
- Linux `libwpsio.so` now exposes a concrete wrapper family:
  - `0x495235`
  - `0x4938b0`
  - `0x4952d0`
- that family already shows:
  - `WordMainPart::GetStylesPart()`
  - `WmlStylesPart::Read(WmlStyles*)`
  - `WmlStyles::Count() / GetByIndex(...)`
  - `KTxStyles::AddParaStyle / AddRunStyle / AddTableStyle`
- and the hidden driver now calls into that family directly:
  - `0x48b3e3 -> 0x495210`
  - `0x48b558 -> 0x495210`
  - `0x48b829 -> 0x495210`
- current phase reading is now:
  - `0x48b3e3`
    - reduced alt-mode import path
  - `0x48b558`
    - full main-document path after:
      - settings
      - theme
      - metadata / app-core/custom-props
      - font table
  - `0x48b829`
    - nested glossary/docpart path

One more refinement from the same pass:

- the hidden driver now also has concrete adjacent wrappers for:
  - theme:
    - `0x48b4ff -> 0x4e6340`
    - `GetThemePart()`
  - metadata / app-core/custom-props:
    - `0x48b52b -> 0x4e7760`
    - `AppPart::GetAppPr()`
    - `CorePart::GetCorePr()`
    - `CustomPart::GetCustomPrs()`
    - `0x4e8c72 -> KTxDocumentImporter::ImportMeta(...)`
- the large settings landing helper behind:
  - `0x48b437 -> 0x4dbcd0 -> 0x4dbe50`
  now also materially owns:
  - `ImportProtectedInfo(...)`
  - docvar landing through the same sink used by
    `KTxDocumentImporter::ImportDocVar(...)`
    - `Settings::MakeDocVariables()`
    - `DocVariables::Count()`
    - `DocVariables::GetDocVarByIndex(...)`
    - sink/helper:
      - `0x5341f0`
- the previously reported `settings-owned ImportUser(...)` calls were later
  corrected:
  - `0x4ec001`
  - `0x4ec040`
  sit inside `0x4ebe40`, not inside `0x4dbe50`
- importer field `[this + 0xe0]` now lines up with the `SdtRev` manager family
  instead:
  - `_GetSdtRevManager()`
  - `AddSdtRevStart(...)`
  - `AddSdtRevEnd(...)`
  - `SetSdtRevValid(...)`
  - `NewSdtRevStart()`
  - `NewSdtRevEnd()`
  - `DelSdtRevStart(...)`
  - `DelSdtRevEnd(...)`
- that field is no longer only family-level:
  - importer-side allocation now concretely matches `KTxDocxSdtRevManager`
  - recovered slot usage:
    - `+0x10 -> NewSdtRevStart()`
    - `+0x18 -> NewSdtRevEnd()`
    - `+0x20 -> DelSdtRevStart(...)`
    - `+0x30 -> AddSdtRevStart(...)`
    - `+0x38 -> AddSdtRevEnd(...)`
    - `+0x48 -> SetSdtRevValid(...)`
- and `EndImport()` now appears to flush that deferred manager through:
  - `0x4f089b -> [this + 0xe0]`
  - `0x4f08a5 -> 0x4ebe40`
- that helper is now materially more ordered than before:
  - first queries `%rsi` with descriptor `0xf15f4`
  - then calls manager slot `+0x50()` to obtain a span-like deferred-record
    store
  - then gates each loop iteration through `[this + 0x158] -> +0x18()`
  - and finally dispatches
    `returned_iface->+0x48(&rangeDesc, 1, payloadBag, 3)`
- payload assembly on that same branch is also less opaque now:
  - local stack staging buffer is a `0x24`-byte triple-lane
    `int + double`
    record defaulted to
    `(-1, 0.0)` triplets
  - current flags only populate the first and third lanes through
    `KValueConvert::Date(...) + ImportUser(...)`
  - helper then wraps that buffer in a `0x2c` refcounted payload before the
    final service call
- that pushes the main-document import order closer to:
  - settings
  - theme
  - metadata pack/import
  - font table
  - styles
  - body

One more important negative result from the same pass:

- the remaining opaque helper `0x4ea700` is still single-callsite:
  - `0x48b6a5 -> 0x4ea700`
- but its internal shape is now concrete:
  - resolved-doc virtual getter:
    - `+0xf0`
  - stream extraction virtuals on the returned source:
    - `+0x60`
    - `+0x38`
  - final host sink:
    - `host80->virt430(stream)`
- it still does not line up with a named importer method
- meanwhile the neighboring `0x4ea3b0` branch is no longer ambiguous:
  - it now lines up with:
    - `KTxDocumentImporter::ImportCustomRibbonPart(IStream*, int)`
    - `KTxDocumentImporter::ImportCustomRibbonImage(WStr const&, IStream*)`
  - the two part families correspond to `libkso.so` builder-side relationship
    types:
    - `http://schemas.microsoft.com/office/2006/relationships/ui/userCustomization`
    - `http://schemas.microsoft.com/office/2007/relationships/ui/extensibility`
  - so `0x4ea700` is no longer best read as a third raw ribbon/add-in branch
    beside `0x4ea3b0`
- and `0x4ea700` now also sits more clearly beside the resolved-doc
  document-level getter family:
  - `+0x100`
    - separately recovered custom-XML collection path
  - `+0xf0`
    - now best aligns with `OpenXmlPackage::GetIncBackupData(IStream**)`
- the remaining unknown on that branch is now:
  - the host sink name behind `host80->virt430(stream)`
- the best current semantic read of that sink is now:
  - a void-like inc-backup stream consumer on the core-document object
  - closer to `Set/Load/ApplyIncBackupData(IStream*)`
  - likely feeding the `KWpsIncBackupDirtyRecorder / KIncBackup*` family
- the owner side is now narrower too:
  - `0x4ea700` loads importer field `[this + 0x80]`
- `KTxDocumentImporter::GetCoreDocument()` / `_GetCoreDocument()` are direct
  wrappers over that field
- sibling core-document virtual wrappers already recovered:
  - `GetThemeAgent() -> +0x1d8`
  - `GetChartHost() -> +0x690`
  - `_GetCoreMathMgr() -> +0x710`
- `IKTxImportDocument` also now has a partially recovered glossary-provider
  role:
  - constructor virtuals:
    - `+0x28`
      core-document provider
    - `+0x30`
      unresolved helper/context provider
    - `+0x38`
      unresolved helper/context provider
  - `GetGlossaryImportDocument(...)` preferred path:
    - `coreDoc.Query(opaqueIface) -> iface +0x7a0(importProvider, outGlossaryImportDoc)`
  - fallback path:
    - `coreDoc.Query(GCPRange-ish token) -> rangeLike -> provider +0x40(sum)`
  - both query tokens are now cross-library GUID-like blobs, not local
    constants:
    - shared projection/factory token:
      `b6994455-9365-41ca-9c56-7c9ad1e5b765`
    - range-like fallback token:
      `3a32cfb7-c725-4870-82dc-898cf3e57c44`
  - the preferred token is now known to participate in:
    - `libwpsio.so`
      `Query -> +0x7a0(importProvider, outGlossaryImportDoc)`
    - `libwordml12w.so`
      `Query -> +0x798 -> +0x7a0/+0x7a8`
    - `libwpsuofrw.so`
      `Query -> +0x798 -> +0x7a0/+0x7a8`
    - `libwpshtmlrw.so`
      `Query -> +0x7d0 -> UTF-16 text`
    - `libwpsmain.so`
      `Query -> +0x798 -> helper +0x7a0(count-like)` and
      `Query -> +0x7f0()`
  - current method-family read:
    - queried object `+0x798`
      helper/named-extension-collection creation
    - queried object `+0x7a0`
      glossary/docpart import-provider materialization in `libwpsio.so`
    - helper `+0x7a0`
      int-like entry-count/support value in
      `libwordml12w.so` / `libwpsuofrw.so` / `libwpsmain.so`
    - queried object `+0x7a8`
      host-bound writer/part projection materialization
      with:
      - a writer-side `KWriterContextBase / KDocxWriterContext`-adjacent
        consumer in `libwordml12w.so`
      - a comments-side UOF bridge consumer in `libwpsuofrw.so`
      - and a second-stage shared GUID-like query
        `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
        visible across
        `libwordml12w.so / libwpshtmlrw.so / libwpsio.so / libwpsmain.so / libwpsuofrw.so / libwpsxmlrw.so`
        with a current observed family whose best names now converge to:
        - `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
          `=> IProjectionFacetBroker`
          - confidence: medium-high
        - `+0x70(outObj) => IProjectionFacetFamily`
          - confidence: medium-high
        - `+0x28(outObj) => IProjectionLookupFacet`
          - confidence: medium-high
        - `+0x30(outObj) => IProjectionFormatFacet`
          - confidence: medium
        - direct `+0xb8()` result:
          - still unnamed
          - best read: tree-backed aggregate object
        - supporting family:
        - stage-2 query/materialization:
          `+0x20(...)`
        - direct stage-2 base consumers:
          - `+0x48(indexLike, outObj)`
            in a second `libwordml12w.so` drawing-side path
          - `+0x70(outObj)`
          - `+0xb8()`
            in `libwpsmain.so`,
            with root at returned-object `+0x60`,
            recursive node spans at `node +0x38 .. +0x40`,
            and compared/mutated metrics at `+0x70 / +0x74`
        - on the object returned by `+0x70`:
          - `+0x28(outObj)`
            in `libwordml12w.so / libwpsuofrw.so`,
            with `libwpsuofrw.so` lazy getter `0x138a10`
            replaying `host +0x18 -> stage-2 query -> +0x70 -> +0x28`
            before caching the result into `host +0xb8`;
            current strongest downstream method-family read:
            - `+0x20(intLike) -> utf16-token-like pointer`
              - `libwpsuofrw.so`
                returned pointer classified by `0x1601f0`
                through `_Xu2_stricmp`
              - `libwordml12w.so`
                `0x1a88b7 -> host +0x38 -> +0x20(recordLike +0x40())`
                then `_Xu2_strlen / u_strcpy_s / u_strlwr_s / _Xu2_strncmp`
              - `libwordml12w.so`
                `0x0a3bbe -> host +0x38 -> +0x20(recordLike +0x40())`
                then `_Xu2_stricmp` against
                `EMBED / SHAPE / LINK`
            - `+0x18(nameLike, lenLike) -> intLike`
              - `libwordml12w.so`
                `0x1b6512 -> host +0x38 -> +0x18("HYPERLINK", 9)`
                then compare against stage-2 base `+0x48(...)->+0x40()`
              - `libwpsmain.so`
                now also gives direct forward anchors for
                `HYPERLINK` and `LINK` via
                `0x266f1a6 -> +0x18("HYPERLINK", 9)`,
                `0x2732668 -> +0x18("LINK", 4)`,
                and
                `0x273d6c3 -> host +0x38 -> +0x18("LINK", 4)`
            - recovered literal examples:
              `HYPERLINK / EMBED / SHAPE / LINK / formtext / formcheckbox /
              formdropdown / addin`
            - recovered token-id anchors in `libwpsuofrw.so`
              local classifier `0x160219 .. 0x16029f`:
              `formtext => 0x46`,
              `formcheckbox => 0x47`,
              `addin => 0x51`,
              `formdropdown => 0x53`
            - recovered token-id anchors in `libwpsio.so`
              local dictionary initializer `0x595eff .. 0x5963ae`:
              `EMBED => 0x3a`,
              `HYPERLINK => 0x58`,
              `SHAPE => 0x5f`
            - systematic caller/xref pass across
              `libwpsio.so / libwpsmain.so / libwordml12w.so /
              libwpshtmlrw.so / libwpsxmlrw.so` now points the same way:
              direct `+0x18(...)` is still only anchored for
              `HYPERLINK / LINK`;
              `libwordml12w.so` keeps `EMBED / SHAPE / LINK` on the
              reverse `_Xu2_stricmp` side,
              `libwpsxmlrw.so` does the same for `EMBED / SHAPE` and
              does not surface a standalone `LINK` literal outside
              `HYPERLINK`,
              `libwpshtmlrw.so` currently only surfaces `EMBED`
              through a local dictionary initializer while its recovered
              standalone `HYPERLINK / SHAPE` literals have not yet
              yielded direct `+0x18(...)` xrefs,
              and `libwpsmain.so`'s `_TxCreateTocBookmarkHelper`
              (`0x2700ee8 -> 0xeef7b4`, `0x2700f5a -> 0xed55b2`)
              is best read as a field-picker bridge with local item
              codes rather than as a direct `IProjectionLookupFacet`
              name-to-id proof
            - current forward `+0x18(...)` coverage is concretely anchored for
              `HYPERLINK / LINK`;
              no direct `+0x18("EMBED", ...)` or
              `+0x18("SHAPE", ...)` anchor has been recovered so far,
              and the standalone `LINK` numeric id remains unresolved
              because non-main dictionary hits still collapse back to
              `HYPERLINK`
            - strongest current semantic read:
              a field/instruction token dictionary,
              not a broad projection token registry
          - `+0x30(outObj)`
            in `libwpsmain.so`,
            where `KxEmbedPrivateFontsDlg` now shows
            `0x231939e -> +0x70 -> +0x30`
            and later `0x2319b96 -> virtual +0x18(..., outBstr)`
        - `libwpsmain.so` now contributes 49 raw hits for this second-stage
          GUID
    - queried object `+0x7d0`
      UTF-16 text extraction in `libwpshtmlrw.so`
    - queried object `+0x7f0`
      document-side routine/feature-state materialization in `libwpsmain.so`
  - strongest current helper-shape read:
    - a named extension/provider collection
    - `libwpsmain.so::_TxCreateApproximateFontCalculator(...)` scans helper
      entries by case-insensitive name before dispatching a matched entry
  - strongest current glossary-side concrete clue from `libwpsmain.so`:
    - `KWpsGlossaryDocument`
    - `IKGlossaryDocument`
    - `KCoreObject<IKGlossaryDocument>`
- strongest current interface-family candidate:
  - `IKWpsCoreDocument`
  - concrete neighbor classes visible in `libwpsmain.so`:
    - `KWpsThemeAgent`
    - `KWpsChartHost`
    - `KWpsMathMgr`
- but one direct host-owner shortcut now has a concrete negative result:
  - a naive projection onto the primary `KWpsDocumentLayer` vtable does not
    preserve the previously recovered neighboring slot semantics
  - so `host +0x430` still should not be named as a `KWpsDocumentLayer`
    method without stronger evidence
- the more refined secondary-interface variant now also has a concrete
  negative result:
  - `KWpsDocumentLayer` direct bases decode as:
    - `AbstractRootModel @ +0x0`
    - `drawing::IDrawingUilHostLayer @ +0x120`
  - `AbstractRootModel` direct bases decode as:
    - `AbstractModel @ +0x0`
    - `AbstractLayer @ +0x50`
  - those layouts exactly explain the visible `KWpsDocumentLayer`
    sub-vtables:
    - `-0x50`
      inherited `AbstractLayer`
    - `-0x120`
      inherited `IDrawingUilHostLayer`
  - so the visible `KWpsDocumentLayer` C++ multiple-inheritance layout still
    does not provide a clean `IKWpsCoreDocument` landing point
- `KTxGetCoreDocumentEvent` also no longer widens that path:
  - its RTTI currently decodes through `IFilterEventNotify`, not through
    `IKWpsCoreDocument`
  - so it should be treated as a bridge/notification clue around
    `GetCoreDocument()`, not as the implementer
- meanwhile the current exported relocation surface in `libwpsmain.so` still
  does not show an exported class/typeinfo directly referencing
  `_ZTI16IKWpsCoreDocument`
  - so the concrete `IKWpsCoreDocument` implementer currently looks more like a
    hidden/non-exported object or an aggregation path than a visible exported
    RTTI chain

So the ownership picture is now:

- settings branch:
  - `ImportCustomXmlSchema(...)`
  - `ImportWriteProtectedInfo(...)`
  - `ImportProtectedInfo(...)`
  - settings-owned docvar landing via the `ImportDocVar(...)` sink
- metadata branch:
  - `ImportMeta(...)`
- deferred end-of-import side channel:
  - `EndImport() -> 0x4ebe40`
  - consumes `[this + 0xe0]`
  - currently best read as a deferred `KTxDocxSdtRevManager` flush that uses
    `ImportUser(...)` for author ids
  - `EndImport()` passes:
    - `rdi = this`
    - `rsi = [this + 0x80]`
    - `rdx = [this + 0xe0]`
  - inside `0x4ebe40`, it first queries a host-side service through slot
    `+0xa8`
  - the descriptor blob now best lines up with a shared
    `IOMainThreadProc`-family main-thread/edit service reused by:
    - `BeginImport()`
    - `EnterDocument(...)`
  - `0xf15f4` itself is now concretely
    `typeinfo name for IOMainThreadProc + 0x15`
  - `BeginImport()` / `_TxImport` now also close the subordinate chain one step
    further:
    - GOT slot `0x5e5760` relocates to `_ZTV8GCPRange`,
      so the stack descriptor passed into `+0x20` is concretely `GCPRange`-typed
    - GOT slot `0x5e5758` relocates to `_ZTVN3kso12KPropertyBagE`
    - short `_TxImport` path
      `0x24ead5 .. 0x24eb55`
      gives:
      `Query(0xf15f4) -> service +0x20(&GCPRangeDesc, &outObj) -> outObj +0x38(...) -> outObj +0x10 -> service +0x10`
    - current ownership split is therefore:
      - queried `service` / final `returned_iface`:
        shared `IOMainThreadProc`-family broker
      - `outObj`:
        `GCPRange`-keyed subordinate worker/provider
      - `outObj2`:
        second-stage materialized result returned by `outObj +0x38`
    - a new cross-anchor now narrows `outObj`:
      - confirmed
        `KIteratorFilterCreator::CreateReadIterator(..., IKReadIterator**)`
        drives an `IKReadIterator` through
        `+0x30(&GCPRangeDesc, 1, 0)`
        and
        `+0x38(&outObj2, 0, 1)`
        at
        `0x233ab6 .. 0x233b39`
      - the same
        `+0x30 / +0x38`
        pair reappears on the
        `service +0x20(...)`
        result in
        `KTxSection::~KTxSection()`
        before a worker-side
        `+0x48(...)`
      - shorter worker-side consumers
        `0x521322 .. 0x5213c2`
        and
        `0x27d751 .. 0x27d7ae`
        now add
        `+0x18(...) -> +0x48(...)`
      - `CreateReadIterator(0x28ec30 .. 0x28ee7b)` now also shows the same
        `service +0x20(...)`
        result being wrapped inside newly allocated
        `KReadIteratorFilter / XMLNodeFilter / FmtRevFilter / RevFilter`
        objects before those wrappers are surfaced as the public
        `IKReadIterator`
      - wrapper release
        `0x290fe0`
        now also shows wrapper refcount slot
        `+0x28`
        falling into wrapper virtual
        `+0x90`,
        after which the common teardown releases held field
        `+0x20`
      - filter destructors / forwarding thunks then release and forward through
        the held
        `+0x20`
        object, which now makes that held object look like the concrete inner
        `IKReadIterator`
        implementer rather than a separate sibling surface
      - exported ABI sweep also now only surfaces
        `IKReadIterator`
        plus the four public
        `KReadIterator*Filter`
        wrapper families;
        no second exported
        `*ReadIterator*`
        concrete RTTI/vtable family surfaced,
        and the nearby exported
        `KTxOpenDataInner`
        family does not match the forwarded
        `+0x18 .. +0x78`
        iterator surface
      - so `outObj` now most strongly looks
        like the hidden concrete inner
        `IKReadIterator`
        object that the public
        `KReadIterator*`
        filters own than the filter object itself
    - `outObj2` is tighter too:
      - `_TxImport -> 0x24f150 -> 0x1ec8b0`
        now shows the `+0x38(...)` result flowing through copy-on-write cloning
        onto
        `_ZTVN3kso12KPropertyBagE`
      - the shortest current chain is:
        producer via
        `+0x38(outBag, 0, 0)`,
        direct consumer
        `0x24f150 -> 0x1ec8b0`,
        release in
        `BeginImport()`
      - worker-side
        `+0x48`
        now reads more like current-item/current-range
        16-bit kind-code extraction:
        `KTxStyles::GetDefChpx()`
        gates bag materialization with
        `+0x18(...) -> +0x48(...) -> cmp 0x000d -> +0x40(outBag, 1)`,
        while
        `KTxSection::~KTxSection()`
        intersects the same slot with a prior
        `+0x38(outBag, 0, 0)`
        raw
        `kso::KPropertyBag*`
        path
      - so the `+0x38(...)` result now looks
        like a raw
        `kso::KPropertyBag*`
        returned through a holder slot rather than iterator-like
      - current implementation pseudocode is:
        `service +0x20(&GCPRangeDesc, &innerReader) -> innerReader +0x38(&bag, 0, 0) -> clone/consume/release bag -> innerReader->Release() -> service->Release()`
  - then asks the deferred manager for a span-like record store through
    `manager +0x50()`
  - only inside that record loop does it probe importer field `[this + 0x158]`
    - that field now lines up with the task/progress helper used by:
      - `SetTaskPartBeging(...)`
      - `SetTaskCompleted(...)`
  - then posts a compact payload through the returned interface slot `+0x48`
  - the stack-side descriptor objects now align with:
    - `GCPRange`
      via GOT slot `0x5e5760 -> _ZTV8GCPRange`
    - `kso::KPropertyBag`
      via GOT slot `0x5e5758 -> _ZTVN3kso12KPropertyBagE`
  - the payload is no longer opaque either:
    - helper default-initializes a `0x24`-byte triple-lane
      `int + qword/double` staging buffer
    - first and third lanes are populated by `ImportUser(...)` /
      `KValueConvert::Date(...)`
    - the helper then copies those `0x24` bytes into a `0x2c` refcounted
      payload wrapper before the final dispatch
  - the returned interface now looks COM-like rather than scheduler-generic:
    - sibling slots observed:
      - `+0x20`
      - `+0x40`
      - `+0x48`
      - `+0x78`
      - `+0x80`
  - the `+0x48` dispatch is now best read as:
    - `ApplyRangePropertyBag(...)`
    - `SubmitDeferredRevisionProps(...)`
  - a likely companion getter is now visible too:
    - `KTxPropertyHelper::DifRowPropFromHistory(...)`
      - same `0xf15f4` query
      - returned slot `+0x40`
      - same `GCPRange` family
  - a short direct
    `returned_iface +0x48(...)`
    chain now exists too:
    - `KTxPropertyHelper::DifRowPropFromHistory(...)`
      at
      `0x54a98b .. 0x54aa50`
      goes straight from cached `IOMainThreadProc` service to
      `returned_iface->+0x48(&rangeDescLike, 1, payloadLike, 2)`
      without
      `+0x20 / +0x38`
    - so worker-side
      `+0x20 / +0x38 / +0x48`
      and returned-service-side
      `+0x48`
      are now clearly separate method families
  - the remaining unknown here is the exact concrete service/method name, not
    the owner object anymore
  - surrounding RTTI/service neighborhood now includes:
    - `IOMainThreadProc`
    - `KMainThreadProc`
    - `KDocMainThreadProc`
    - `KTxMainThreadProc`
    - `ThreadLiteLib::KIOScheduler`
    - `ThreadLiteLib::TaskScheduler`
- separate side-channel:
  - `0x4ea700`
  - single callsite:
    - `0x48b6a5 -> 0x4ea700`
  - resolved-doc `+0xf0`
    - now best aligns with `OpenXmlPackage::GetIncBackupData(IStream**)`
  - source `+0x60/+0x38` fast-stream materialization
  - final sink:
    - `GetCoreDocument()` slot `+0x430`
  - current remaining gap:
    - exact `IKWpsCoreDocument`-side sink name
  - current strongest semantic family:
    - inc-backup stream handoff
    - not another ribbon/customization importer
- separate partially recovered landing slice:
  - numbering
  - concrete importer-side wrapper:
    - `0x4c15d0`
  - read shape:
    - `0x48b0d0 -> WordMainPart::GetNumberingPart()`
    - `WmlNumberingPart::GetNumbering()`
    - abstract numbering loop:
      - `AbsNumCount()`
      - `GetAbstructNum(i)`
    - concrete numbering loop:
      - `NumCount()`
      - `GetNum(i)`
  - visible downstream landing helpers:
    - `_GetNumberingImporter()`
    - `KTxNumbering::AddLevel(int)`
    - `KTxNumbering::AddLevelOverride(int)`
    - `KTxPropertyHelper::SetAutoNumToPropertyBag(...)`

That path should recover:

- package part discovery
- XML part readers
- style/numbering/theme/header-footer/comment/footnote import
- final document object construction
