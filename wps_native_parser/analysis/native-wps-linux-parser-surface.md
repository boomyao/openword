# Native Linux WPS Parser Surface

This note records the current parser-first evidence from the official Linux
desktop build of WPS Office.

See also:

- `wps_native_parser/analysis/native-linux-import-orchestrator-candidate.md`
- `wps_native_parser/analysis/native-callback-slot-map.md`
- `wps_native_parser/analysis/native-word-parser-chain.md`
- `wps_native_parser/analysis/native-wpsio-import-surface.md`
- `wps_native_parser/analysis/native-parser-module-ownership.md`
- `wps_native_parser/analysis/native-implementation-reconstruction-gate.md`

## Summary

The Linux desktop package is a better parser reverse target than the installed
macOS build.

- it is still a stripped native release build, not source code
- but the combined `libkso.so + libwpsio.so` surface preserves a denser
  parser/import picture than the macOS `wpsio.framework` alone
- the desktop module split remains stable across platforms:
  - XML handlers in `libwpsxmlrw.so`
  - read-side OOXML traversal in `libkso.so`
  - importer surface in `libwpsio.so`
  - write-side part construction in `libwordml12w.so`

The strongest Linux-side parser/import spine visible so far is:

1. `libwpsxmlrw.so`
   - `KXml*` SAX/handler infrastructure
2. `libkso.so`
   - `WordMainPart::Read(...)`
   - `Wml*Part::Read(...)`
   - `WmlContentCallBack::*`
3. `libwpsio.so`
   - `KTxDocumentImporter::*`
   - concrete callback-consumer RTTI:
     - `KDxCommonContent`
     - `KDxComments`
     - `KDxFootEndnote`
     - `_KDxBody`
   - `KDy*` landing and transform objects
4. `libwordml12w.so`
   - `WordMainPart::Add*Part(...)`
   - write/persist helpers

That makes Linux the best current second desktop target for reconstructing the
WPS `.docx -> document object` import chain.

Update after the first implementation-reconstruction pass:

- the real definition owner for `WordMainPart::Read(...)` and the `Wml*Part`
  readers is now confirmed to be `libkso.so`
- `libwpsio.so` still owns the importer-side `KTxDocumentImporter::*` bodies
- so the current Linux vertical slice is:
  - `libkso.so`: read-side definitions
  - `libwpsio.so`: importer/landing definitions

Update after the callback-slot / RTTI pass:

- handler-side callback dispatch is now concretely mapped for:
  - comments
  - footnotes
  - endnotes
  - header/footer
  - document root entry/leave
- `libwpsio.so` RTTI now shows concrete callback consumers on the landing side:
  - `KDxCommonContent -> WmlContentCallBack`
  - `KDxComments -> KDxCommonContent`
  - `KDxFootEndnote -> WmlContentCallBack`
  - `_KDxBody -> KDxCommonContent`
- `WordMainPart::Read(...)` should currently be read as:
  - a main document reader for token `0x380264`
  - or a glossary/docpart reader for token `0x380265`
  rather than the whole subpart orchestration loop

Update after the concrete wrapper-callpath pass:

- `libwpsio.so` now shows actual local wrapper methods above the read side:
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
- a shared helper at `0x48b0d0` currently looks like the importer-side
  `WordMainPart*` resolver used by those wrappers

Update after the first orchestration pass:

- `libwpsio.so` now also exposes a hidden control path in the `0x48b2d0`
  region that is stronger than any previous "caller above wrappers" candidate
- that region directly calls:
  - `BeginImport()`
  - settings wrapper
  - font-table wrapper
  - people wrapper
  - custom XML wrapper
  - `_KDxBody`
  - customizations wrapper
  - `EndImport()`
- it also contains a nested glossary-like branch with its own
  `BeginImport -> settings -> font-table -> body -> EndImport` sequence
- provider-side recovery for that branch is now stronger too:
  - `IKTxImportDocument +0x28`
    - core-document provider
  - `IKTxImportDocument +0x30/+0x38`
    - unresolved importer-side helper/context projections
  - `GetGlossaryImportDocument(...)`
    - preferred:
      `coreDoc.Query(opaqueIface) -> iface +0x7a0(importProvider, outGlossaryImportDoc)`
    - fallback:
      `coreDoc.Query(GCPRange-ish token) -> rangeLike -> provider +0x40(sum)`
    - both query inputs are now cross-library GUID-like blobs:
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
    - current safest method-family read:
      - `+0x798`
        helper/named-extension-collection creation
      - queried-object `+0x7a0`
        glossary/docpart import-provider materialization
      - helper `+0x7a0`
        int-like entry-count/support value
      - `+0x7a8`
        host-bound writer/part projection materialization
        with:
        - a writer-side `KWriterContextBase / KDocxWriterContext`-adjacent
          consumer in `libwordml12w.so`
        - a comments-side UOF bridge consumer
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
            `+0x48(indexLike, outObj)` in `libwordml12w.so`,
            `+0x70(outObj)`,
            and `+0xb8()` in `libwpsmain.so`
          - on the object returned by `+0x70`:
            `+0x28(outObj)` in `libwordml12w.so / libwpsuofrw.so`,
            with `libwpsuofrw.so` lazy getter `0x138a10`
            replaying `host +0x18 -> stage-2 query -> +0x70 -> +0x28`
            before caching the result into `host +0xb8`
            and later driving the cached object through virtual
            `+0x20(inputInt)`;
            current strongest method-family read:
            - `+0x20(intLike) -> utf16-token-like pointer`
              - in `libwpsuofrw.so`
                the returned pointer is classified by `0x1601f0`
                through `_Xu2_stricmp`
              - in `libwordml12w.so`
                `0x1a88b7 -> host +0x38 -> +0x20(recordLike +0x40())`
                then `_Xu2_strlen / u_strcpy_s / u_strlwr_s / _Xu2_strncmp`
              - in `libwordml12w.so`
                `0x0a3bbe -> host +0x38 -> +0x20(recordLike +0x40())`
                then `_Xu2_stricmp` against
                `EMBED / SHAPE / LINK`
            - `+0x18(nameLike, lenLike) -> intLike`
              - in `libwordml12w.so`
                `0x1b6512 -> host +0x38 -> +0x18("HYPERLINK", 9)`
                then compare against stage-2 base `+0x48(...)->+0x40()`
              - in `libwpsmain.so`
                direct forward anchors now cover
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
              libwpshtmlrw.so / libwpsxmlrw.so` now suggests that
              direct `+0x18(...)` still only lands on
              `HYPERLINK / LINK`;
              `EMBED / SHAPE` remain on reverse `_Xu2_stricmp`
              consumers plus dictionary / UI-bridge surfaces;
              `libwpsxmlrw.so` does not surface a standalone `LINK`
              literal outside `HYPERLINK`,
              `libwpshtmlrw.so` has not yet yielded direct
              `+0x18(...)` xrefs for its recovered standalone
              `HYPERLINK / SHAPE` literals,
              and
              `_TxCreateTocBookmarkHelper`
              (`0x2700ee8 -> 0xeef7b4`, `0x2700f5a -> 0xed55b2`)
              reads as a field-picker bridge rather than a direct
              lookup-facet name-to-id proof
            - current forward `+0x18(...)` coverage is concretely anchored for
              `HYPERLINK / LINK`;
              no direct `+0x18("EMBED", ...)` or
              `+0x18("SHAPE", ...)` anchor has been recovered so far,
              and the standalone `LINK` numeric id remains unresolved
              because dictionary-style hits outside main still collapse
              back to `HYPERLINK`
            - strongest current semantic read:
              a field/instruction token dictionary,
              not a broad projection token registry
            and `+0x30(outObj)` in `libwpsmain.so`,
            where `KxEmbedPrivateFontsDlg` now shows
            `0x231939e -> +0x70 -> +0x30 -> virtual +0x18(..., outBstr)`
          - `libwpsmain.so` alone now contributes 49 raw hits for this
            second-stage GUID
      - `+0x7d0`
        UTF-16 text extraction
      - `+0x7f0`
        document-side routine/feature-state materialization
    - strongest helper-shape clue:
      `libwpsmain.so::_TxCreateApproximateFontCalculator(...)`
      scans helper entries by case-insensitive name, so the helper now looks
      more like a named extension/provider collection than a pure probe object
- `libwpsmain.so` now exposes the strongest glossary-side concrete class family:
  - `KWpsGlossaryDocument`
  - `IKGlossaryDocument`
  - `KCoreObject<IKGlossaryDocument>`
- the neighboring ribbon helper is now materially closed to two sibling
  relationship families:
  - `userCustomization`
  - `extensibility`
- the remaining opaque stream helper is now narrowed to:
  - `0x4ea700 -> host +0x430`
- that helper also now sits immediately beside the resolved-doc getter family:
  - `+0x100`
    - already aligned with the custom-XML collection wrapper
  - `+0xf0`
    - now best aligned with `OpenXmlPackage::GetIncBackupData(IStream**)`
- the `EndImport() -> 0x4ebe40` helper is now best read as a main-thread /
  scheduler-mediated deferred `SdtRev` flush, not as a settings-owned user
  import batch
- the deferred owner object on that branch is now concrete:
  - importer field `[this + 0xe0]` materializes as `KTxDocxSdtRevManager`
  - recovered importer-side slot usage:
    - `+0x10 NewSdtRevStart`
    - `+0x18 NewSdtRevEnd`
    - `+0x20 DelSdtRevStart`
    - `+0x30 AddSdtRevStart`
    - `+0x38 AddSdtRevEnd`
    - `+0x48 SetSdtRevValid`
- the shared service query behind that flush has also tightened:
  - descriptor `0xf15f4` is reused by `BeginImport()` and `EnterDocument(...)`
  - the best current reading is a shared
    `IOMainThreadProc / ThreadLiteLib::KIOScheduler`-neighborhood service
  - internal call order is now materially tighter:
    - `EndImport()` passes `rdi = this`, `rsi = [this + 0x80]`,
      `rdx = [this + 0xe0]`
    - `0x4ebe40` first queries `%rsi` through slot `+0xa8` with descriptor
      `0xf15f4`
    - then calls manager `+0x50()` to obtain a span-like deferred-record
      store
    - only inside that record loop does it probe `[this + 0x158] -> +0x18()`
  - importer field `[this + 0x158]` now separately aligns with the
    task/progress interface used by `SetTaskPartBeging(...)` and
    `SetTaskCompleted(...)`
  - payload staging is also partly closed:
    - local stack staging buffer is a `0x24`-byte triple-lane
      `int + qword/double` record
    - first and third lanes are populated by `ImportUser(...)` and
      `KValueConvert::Date(...)`
    - helper copies those `0x24` bytes into a `0x2c` refcounted wrapper
      before the final `+0x48` dispatch

## Package Acquisition

The public Linux download page does not expose direct package URLs in HTML, but
its JS bundle resolves Linux packages through the same parameter service used by
the website.

- API pattern:
  - `https://params.wps.com/api/map/web/newwpsapk?pttoken=newlinuxpackages`
- current package metadata recovered from that API:
  - version: `11.1.0.11723.XA`
  - date: `Jul. 29 2024`
  - packages:
    - `wps-office_11.1.0.11723.XA_amd64.deb`
    - `wps-office-11.1.0.11723.XA-1.x86_64.rpm`

The inspected `.deb` installs the office libraries under:

- `/opt/kingsoft/wps-office/office6/`

## Key Linux Libraries

The Linux desktop build ships a broad office library set under
`/opt/kingsoft/wps-office/office6/`.

The most relevant parser-first libraries found so far are:

- `libwpsio.so`
- `libwpsxmlrw.so`
- `libwpsmain.so`
- `libwordml12w.so`
- `libdocwriter.so`
- `libwpswordtool.so`
- `librtfreader.so`
- `libwordconvert.so`

All sampled libraries inspected so far are stripped `ELF 64-bit` shared
objects, but several still retain demangleable type and method names in string
tables.

## `libwpsxmlrw.so`

`libwpsxmlrw.so` confirms the XML-handler layer already inferred from macOS.

Core SAX/parser entrypoints:

- `_XSAXCreateParser`
- `_XSAXParseURL`
- `_XSAXDeleteParser`
- `_XSAXParse`

WordprocessingML-style handlers:

- `KXmlDocumentHandler`
- `KXmlDocPropsHandler`
- `KXmlCustomDocPropsHandler`
- `KXmlFontsHandler`
- `KXmlBodyHandler`
- `KXmlSubSectHandler`
- `KXmlSectionHandler`
- `KXmlHdrFtrHandler`
- `KXmlStylesHandler`
- `KXmlStyleHandler`
- `KXmlFootEndNoteHandler`
- `KXmlRevisionsHandler`
- `KXmlListsHandler`
- `KXmlFieldHandler`
- `KXmlSimpleFieldHandler`

Math handlers are also visible:

- `KXmlMathHandler`
- `KXmlMathArgHandler`
- `KXmlMathRunHandler`
- `KXmlMathCtrlRevisionsHandler`
- many `KXmlMath*` object types

Interpretation:

- Linux confirms `wpsxmlrw` is still infrastructure, not the owner of the
  higher-level `WordMainPart` read chain
- the visible handler set is broad enough to justify using Linux as the main
  evidence source for future `fields / revisions / math` parser coverage

## `libwpsio.so`

`libwpsio.so` is the strongest Linux parser/import target.

### Main-part and subpart traversal

- `WordMainPart::Read(WmlContentCallBack*)`
- `WordMainPart::GetStylesPart()`
- `WordMainPart::GetSettingsPart()`
- `WordMainPart::GetFontTablePart()`
- `WordMainPart::GetNumberingPart()`
- `WordMainPart::GetCommentsPart()`
- `WordMainPart::GetCommentsExtendedPart()`
- `WordMainPart::GetFootNotesPart()`
- `WordMainPart::GetEndNotesPart()`
- `WordMainPart::GetHeaderFooterPart(WStr const&)`
- `WordMainPart::GetThemePart()`
- `WordMainPart::GetCustomizationsPart()`
- `WordMainPart::GetPeoplePart()`
- `WordMainPart::GetGolossaryMainPart()`
- `WordMainPart::GetVbaProjectPart()`
- `WordMainPart::GetJdeProjectPart()`

Part readers:

- `WmlHdrFtrPart::Read(WmlContentCallBack*)`
- `WmlCommentsPart::Read(WmlContentCallBack*)`
- `WmlCommentsExtendedPart::Read(WmlContentCallBack*)`
- `WmlFootnotesPart::Read(WmlContentCallBack*)`
- `WmlEndnotesPart::Read(WmlContentCallBack*)`
- `WmlStylesPart::Read(WmlStyles*)`
- `WmlSettingsPart::Read(Settings*)`
- `WmlFontTablePart::Read(FontTable*)`
- `WmlPeoplePart::Read(WmlPeople*)`
- `WmlCustomizationsPart::Read(WmlCustomizations*)`

### Callback surface

- `WmlContentCallBack::EnterDocument()`
- `WmlContentCallBack::LeaveDocument()`
- `WmlContentCallBack::EnterComments()`
- `WmlContentCallBack::LeaveComments()`
- `WmlContentCallBack::EnterComment(...)`
- `WmlContentCallBack::LeaveComment()`
- `WmlContentCallBack::EnterFootnote(...)`
- `WmlContentCallBack::LeaveFootnote()`
- `WmlContentCallBack::EnterEndnote(...)`
- `WmlContentCallBack::LeaveEndnote()`
- `WmlContentCallBack::EnterHeaderFooter()`
- `WmlContentCallBack::LeaveHeaderFooter()`
- `WmlContentCallBack::AddCommentRangeStart(...)`
- `WmlContentCallBack::AddCommentRangeEnd(...)`
- `WmlContentCallBack::AddMoveFrom(...)`
- `WmlContentCallBack::AddMoveTo(...)`
- `WmlContentCallBack::AddLastSectionPr(...)`
- `WmlContentCallBack::GetLastSectionPr()`
- `WmlContentCallBack::GetNextParagraph()`

Handler-side dispatch is now concrete enough to map the following slots:

- `CommentHandler`
  - `0x38024b -> +0xe0 -> EnterComments()`
  - `0x38024a -> +0xc8 -> EnterComment(...)`
  - `0x38024a -> +0xd0 -> LeaveComment()`
  - finalize -> `+0xe8 -> LeaveComments()`
- `FootnoteHandler`
  - `0x38012c -> +0xf0 -> EnterFootnote(...)`
  - `0x38012c -> +0x100 -> LeaveFootnote()`
- `EndnoteHandler`
  - `0x38012d -> +0xf8 -> EnterEndnote(...)`
  - `0x38012d -> +0x108 -> LeaveEndnote()`
- `HdrFtrHandler`
  - `0x38024e / 0x38024f -> +0x110 -> EnterHeaderFooter()`
  - `0x38024e / 0x38024f -> +0x118 -> LeaveHeaderFooter()`
- `DocumentHandler`
  - `0x380264 -> +0x120 -> EnterDocument()`
  - `0x380264 -> +0x128 -> LeaveDocument()`

### Concrete callback consumers

`libwpsio.so` now shows importer-side callback/landing classes rather than only
names in strings:

- `KDxCommonContent`
  - direct base: `WmlContentCallBack`
- `KDxComments`
  - direct base: `KDxCommonContent`
- `KDxFootEndnote`
  - direct base: `WmlContentCallBack`
- `_KDxBody`
  - direct base: `KDxCommonContent`

Interpretation:

- the base callback in `libkso.so` is not where the real import behavior lives
- the concrete event sinks are now narrowed to `KDx*` landing classes in
  `libwpsio.so`

### Concrete read wrappers

The current Linux pass now has direct callpath evidence for several callback
consumers.

Shared helper:

- `0x48b0d0`
  - currently looks like the owner-side resolver for the effective
    `WordMainPart*`
  - recursive branch follows `[this + 0x2a8]` and then uses:
    - `WordMainPart::GetGolossaryMainPart()`
  - fallback branch uses:
    - `[this + 0x268]`
    - `WordProcessDocument::GetWordProcessPart()`

Concrete wrappers:

- `KDxComments`
  - ctor-ish vtable write:
    - `0x4b5fb0`
  - read wrapper:
    - `0x4b6290`
  - observed read order:
    - `GetCommentsExtendedPart()->Read(this)`
    - `GetCommentsPart()->Read(this)`
- `KDxFootEndnote`
  - ctor-ish vtable write:
    - `0x4cf990`
  - cached callback wrapper:
    - `0x48b130`
    - reuses `[owner + 0x220]`
  - concrete read bodies:
    - `0x4cfb90`
    - `0x4d05c0`
  - observed read order:
    - `GetFootNotesPart()->Read(this)`
    - `GetEndNotesPart()->Read(this)`
- `_KDxHeaderFooter`
  - stack-wrapper constructor site:
    - `0x4d6b60`
  - read body:
    - `0x4d69e0`
  - observed flow:
    - `KTxDocumentImporter::EnterDocument(subdoc=2, -1)`
    - `GetHeaderFooterPart(relId)->Read(this)`
    - `KTxDocumentImporter::LeaveDocument(...)`
- `_KDxBody`
  - stack-wrapper constructor site:
    - `0x4da8b0`
  - observed flow:
    - owner push/pop bookkeeping
    - `WordMainPart` virtual call at `+0xc0`
    - optional observer notify via `[owner + 0x158]`
    - `WordMainPart::Read(&stackCallback)`
    - post-read finalize helper at `0x4d9af0` when callback flag is still
      unset

Interpretation:

- Linux is now yielding true caller-level evidence above the `libkso.so`
  reader layer
- the remaining missing layer is the orchestrator above these wrappers, not the
  existence of the wrappers themselves

### Importer surface

Unlike the current macOS note, Linux exposes `KTxDocumentImporter` as actual
class methods rather than only scattered helper names.

- `KTxDocumentImporter::BeginImport()`
- `KTxDocumentImporter::EndImport()`
- `KTxDocumentImporter::ImportStyles(KTxStyles*)`
- `KTxDocumentImporter::ImportFonts(KTxFonts*)`
- `KTxDocumentImporter::ImportFont(int, TxFontFamilyName*)`
- `KTxDocumentImporter::ImportParagraph(KTxParagraph*)`
- `KTxDocumentImporter::ImportSection(KTxSection*)`
- `KTxDocumentImporter::ImportDocumentDatas(tagFILTERMEDIUM const*)`
- `KTxDocumentImporter::ImportFootnoteBody(KTxFootEndnote*)`
- `KTxDocumentImporter::ImportEndnoteBody(KTxFootEndnote*)`
- `KTxDocumentImporter::ImportProtectedInfo(KTxProtectedInfo const*)`
- `KTxDocumentImporter::ImportCustomXmlSchema(unsigned short const*)`
- `KTxDocumentImporter::ImportAssocProperty(...)`
- `KTxDocumentImporter::ImportSelectionInfo(KTxSelectionInfo*)`
- `KTxDocumentImporter::ImportCommandBar(KTxCommandBar*)`
- `KTxDocumentImporter::ImportMacroName(...)`
- `KTxDocumentImporter::ImportTxbxContent(IWpsTxbxContent*)`

The same library also retains additional importer/helper names that matter for
future parity work:

- `KTxMathMgr_Import`
- `KTxAltChunkImporter_Import`
- `KTxCustomXmlPartImporter_Import`

Helper-construction evidence now also confirms:

- `_GetSectionImporter()` lazily allocates a `KTxSectionImporter`
- `_GetFootEndnoteImporter()` lazily allocates a mode-dependent helper:
  - `KTxFootEndnoteImporter`
  - then `KTxUofFootEndnoteImporter` or `KTxDocxFootEndnoteImporter`

### Landing / transform layer overlap

`libwpsio.so` also exposes a large `KDy*` surface:

- `KDyDocument`
- `KDySection`
- `KDyComments`
- `KDyHeaderFooter`
- `KDyFootEndnote`
- `KDyBookmarks`
- `KDyDocField`
- `KDyDrawingCallback`
- `KDyTxDrawingCallback`
- `KDyPictureCallback`
- `KDyParagraphScanner`
- `KDySentenceScanner`
- multiple `KDy*SprmsTranslator`

`KDx` names are less dense in the current Linux pass, but visible evidence still
includes:

- `KDxComments`
- `_KDxThemeHandler`

Interpretation:

- Linux suggests that the `wpsio` boundary is wider than the first macOS pass
  implied
- `wpsio` is not only a thin part-reader layer; it also carries a meaningful
  share of import and landing logic
- the clearest next parser-first reverse path is now:
  - hidden orchestration candidate in the `0x48b2d0` region
  - then the recovered wrapper set:
    - `_KDxBody`
    - `KDxComments`
    - `KDxFootEndnote`
    - `_KDxHeaderFooter`
  - `WordMainPart::Read`
  - `Wml*Part::Read`
  - `WmlContentCallBack`
  - `KDxCommonContent / KDxComments / KDxFootEndnote / _KDxBody`
  - `KTxDocumentImporter`
  - then the surviving `KDy*` integration layer

## `libwordml12w.so`

`libwordml12w.so` confirms the write-side part construction layer.

- `WordMainPart::AddSettingsPart()`
- `WordMainPart::AddCommentsPart()`
- `WordMainPart::AddCommentsExtendedPart()`
- `WordMainPart::AddFootNotesPart()`
- `WordMainPart::AddEndNotesPart()`
- `WordMainPart::AddNumberingPart()`
- `WordMainPart::AddVbaProjectPart()`
- `WordMainPart::AddThemePart()`
- `WordMainPart::AddStylesPart()`
- `WordMainPart::AddFontTablePart()`
- `WordMainPart::AddCustomizationsPart()`
- `WordMainPart::AddPeoplePart()`
- `WordMainPart::AddGolossaryMainPart()`
- `WordMainPart::AddJdeProjectPart()`
- `WordMainPart::AddHeaderPart(WStr*)`
- `WordMainPart::AddFooterPart(WStr*)`
- `WordMainPart::PersistBackgroundDrawing(KXmlWriter&, vml::KVmlShape*)`
- `WmlSettingsPart::PersistShapeLayout(...)`
- `WmlSettingsPart::PersistShapeDefaults(...)`

Interpretation:

- Linux preserves the same import/write split already suspected on macOS
- `libwordml12w.so` is useful for object/part shape recovery, but it is not the
  first parser-first entrypoint

## Implication

For the goal of reproducing as much of the WPS parser implementation as is
practical, Linux should become a permanent second desktop reverse target.

The current desktop-first reverse stack should now be:

1. macOS WPS
   - stable local execution target
   - good for dynamic behavior checks and framework dependency shape
2. Linux WPS
   - better symbol/string surface for static parser/import reconstruction

That combination is materially stronger than continuing on macOS alone.

## Next Targets

- keep using `libkso.so` as the primary Linux read-side target
- keep using `libwpsio.so` as the primary Linux importer/landing target
- keep refining the hidden orchestration candidate in the `0x48b2d0` region
- treat the styles branch as partially recovered rather than missing:
  - `0x495235 -> 0x4938b0 -> 0x4952d0`
  - `GetStylesPart -> WmlStylesPart::Read -> Count/GetByIndex -> Add*Style`
  - hidden-driver callsites:
    - `0x48b3e3`
    - `0x48b558`
    - `0x48b829`
- treat numbering as one step more concrete than before:
  - importer-side wrapper:
    - `0x4c15d0`
  - recovered read shape:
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
    - `KTxNumbering::AddLevel`
    - `KTxNumbering::AddLevelOverride`
    - `SetAutoNumToPropertyBag(...)`
- treat the hidden driver as having a partially recovered full-document phase
  order, not only isolated wrappers:
  - `0x48b437 -> 0x4dbcd0`
    - settings
    - now known to own:
      - `ImportCustomXmlSchema(...)`
      - `ImportWriteProtectedInfo(...)`
      - `ImportProtectedInfo(...)`
      - settings-owned docvar landing through the `ImportDocVar(...)` sink
  - `0x48b4ff -> 0x4e6340`
    - theme
  - `0x48b52b -> 0x4e7760`
    - metadata / app-core/custom-props
    - now known to end at `ImportMeta(...)`
  - `0x48b550 -> 0x4d91a0`
    - font table
  - `0x48b558 -> 0x495210`
    - styles
  - `0x48b632 -> 0x4da8b0`
    - body
- keep naming the remaining hidden-driver helpers:
  - `0x4ea3b0`
    - now strongest current custom-ribbon part/image helper
    - now closed to two sibling relationship families:
      - `http://schemas.microsoft.com/office/2006/relationships/ui/userCustomization`
      - `http://schemas.microsoft.com/office/2007/relationships/ui/extensibility`
    - host slot family now aligns with:
      - `+0x160`
      - `+0x170`
      - `+0x190`
  - `0x4ea700`
    - still missing its host sink name, but now known as a single-callsite
      stream handoff:
      - `0x48b6a5 -> 0x4ea700`
      - importer field `[this + 0x80]`
        - now concretely matches `KTxDocumentImporter::GetCoreDocument()`
        - strongest current interface-family candidate:
          - `IKWpsCoreDocument`
        - stronger negative owner evidence:
          - the visible `KWpsDocumentLayer` vtable group is now fully
            explained by inherited `AbstractLayer(-0x50)` and
            `IDrawingUilHostLayer(-0x120)` sub-vtables
          - so the current `IKWpsCoreDocument` read should not be collapsed
            into a visible `KWpsDocumentLayer` secondary interface yet
        - nearby bridge clue refined:
          - `KTxGetCoreDocumentEvent` currently decodes through
            `IFilterEventNotify`, not `IKWpsCoreDocument`
          - exported RTTI/relocation surface in `libwpsmain.so` still does not
            show an obvious exported class directly inheriting
            `IKWpsCoreDocument`
      - resolved-doc `+0xf0`
        - now best aligned with
          `OpenXmlPackage::GetIncBackupData(IStream**)`
      - source `+0x60/+0x38` stream extraction
      - core-document `+0x430` sink
      - best current semantic read:
        - `Set/Load/ApplyIncBackupData(IStream*)`-like host consumer
        - more compatible with the `KWpsIncBackupDirtyRecorder / KIncBackup*`
          family than with any remaining ribbon/customization path
  - `0x4ebe40`
    - no longer read as a settings/user batch helper
    - now best explained as `EndImport()`-time deferred
      `KTxDocxSdtRevManager` flush consuming `[this + 0xe0]`
    - descriptor `0xf15f4` is now best read as a shared
      `IOMainThreadProc`-family main-thread/edit service descriptor rather
      than a generic scheduler class
    - internal order is now materially tighter:
      - first host query `%rsi` through slot `+0xa8` with descriptor
        `0xf15f4`
      - `BeginImport()` / `_TxImport` now also show the queried object acting as
        a broker:
        `service +0x20(&GCPRangeDesc, &outObj) -> outObj +0x38(outObj2, 1, 0)`
      - short `_TxImport` path
        `0x24ead5 .. 0x24eb55`
        then immediately lifetime-manages
        `outObj +0x10`
        followed by
        `service +0x10`
      - then manager `+0x50()` to obtain a span-like deferred-record store
      - then per-entry gate through `[this + 0x158] -> +0x18()`
      - then final `returned_iface->+0x48(&rangeDesc, 1, payloadBag, 3)`
    - importer field `[this + 0x158]` separately aligns with the
      task/progress helper used by:
      - `SetTaskPartBeging(...)`
      - `SetTaskCompleted(...)`
    - stack-side descriptors align with:
      - `GCPRange`
        via GOT slot `0x5e5760 -> _ZTV8GCPRange`
      - `kso::KPropertyBag`
        via GOT slot `0x5e5758 -> _ZTVN3kso12KPropertyBagE`
    - current object split is now:
      - queried `service` / final `returned_iface`:
        shared `IOMainThreadProc`-family broker
      - `outObj`:
        `GCPRange`-keyed subordinate worker/provider
      - `outObj2`:
        materialized second-stage result
    - `outObj` now has a stronger family read:
      - confirmed
        `CreateReadIterator(..., IKReadIterator**)`
        drives an `IKReadIterator` through the same
        `+0x30 / +0x38`
        pair later seen on the
        `service +0x20(...)`
        result
      - `KTxSection::~KTxSection()`
        then adds a worker-side
        `+0x48(...)`
      - shorter chains in
        `KTxStyles::GetDefChpx()`
        and
        `_TxCreateImportRegister`
        now add
        `+0x18(...) -> +0x48(...)`
      - `CreateReadIterator(...)`
        now also shows the same
        `service +0x20(...)`
        result being owned inside
        `KReadIterator*`
        filter wrappers before the wrapper is returned as the public
        `IKReadIterator`
      - wrapper release
        `0x290fe0`
        also confirms owner order:
        wrapper refcount slot
        `+0x28`
        drains into virtual
        `+0x90`,
        then common teardown releases held field
        `+0x20`
      - filter destructors / forwarding thunks now point the same way:
        the wrappers release and forward through the held
        `+0x20`
        object,
        so that held object now looks like the concrete inner
        `IKReadIterator`
        implementer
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
        object wrapped by the
        `KReadIterator*`
        family than the filter object itself
    - the `+0x38(...)` result is also less opaque now:
      - `_TxImport -> 0x24f150 -> 0x1ec8b0`
        shows copy-on-write cloning onto
        `_ZTVN3kso12KPropertyBagE`
      - the shortest current chain is:
        producer via
        `+0x38(outBag, 0, 0)`,
        first direct consumer
        `0x24f150 -> 0x1ec8b0`,
        release in
        `BeginImport()`
      - `BeginImport()`
        exposes the holder release path through
        `(*vtable + 0x18)` +
        `_XFastDeallocate`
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
      - so the result now looks
        like a raw
        `kso::KPropertyBag*`
        carried through a holder slot
      - current implementation pseudocode is:
        `service +0x20(&GCPRangeDesc, &innerReader) -> innerReader +0x38(&bag, 0, 0) -> clone/consume bag -> release bag -> innerReader->Release() -> service->Release()`
    - payload staging is also partly closed:
      - local `0x24`-byte triple-lane `int + qword/double` buffer
      - copied into a `0x2c` refcounted wrapper before the `+0x48` dispatch
    - direct returned-service
      `+0x48(...)`
      is also shorter now:
      - `KTxPropertyHelper::DifRowPropFromHistory(...)`
        at
        `0x54a98b .. 0x54aa50`
        goes straight from cached
        `IOMainThreadProc`
        service to
        `returned_iface->+0x48(&rangeDescLike, 1, payloadLike, 2)`
      - that separates returned-service
        `+0x48`
        from worker-side
        `+0x20 / +0x38 / +0x48`
    - the main remaining unknown on this side is now the exact
      service/method name behind the final `+0x48` dispatch
    - current narrowest safe `+0x48` role:
      - `ApplyRangePropertyBag(...)`
      - `SubmitDeferredRevisionProps(...)`
    - likely companion getter:
      - same queried interface slot `+0x40`
      - observed in `KTxPropertyHelper::DifRowPropFromHistory(...)`
    - current service neighborhood now includes:
      - `IOMainThreadProc`
      - `KMainThreadProc`
      - `KDocMainThreadProc`
      - `KTxMainThreadProc`
      - `ThreadLiteLib::KIOScheduler`
      - `ThreadLiteLib::TaskScheduler`
- keep chasing `KDxStyles`, `KDyNumbering`, `KDyFieldMgr`, and more drawing
  helpers across the Linux library set
