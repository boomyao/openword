# Native Linux Import Orchestrator Candidate

This note freezes the first Linux-side evidence for a hidden importer control
path that sits above the already recovered callback wrappers.

See also:

- `wps_native_parser/analysis/native-callback-slot-map.md`
- `wps_native_parser/analysis/native-importer-pseudocode-tranche-1.md`
- `wps_native_parser/analysis/native-wps-linux-parser-surface.md`
- `wps_native_parser/analysis/native-word-parser-chain.md`

## Summary

The current Linux pass now has a credible candidate for the missing
orchestration layer above:

- `_KDxBody`
- `KDxComments`
- `KDxFootEndnote`
- `_KDxHeaderFooter`

The strongest current candidate is a hidden `libwpsio.so` control path in the
`0x48b2d0..0x48b95e` region.

Reasons this region matters:

- it directly calls:
  - `KTxDocumentImporter::BeginImport()`
  - `KTxDocumentImporter::EndImport()`
- it directly calls recovered wrapper/helper bodies for:
  - settings
  - font table
  - people
  - custom XML props traversal
  - body read
  - customizations
- it also contains a nested `BeginImport -> settings -> font table -> body ->
  EndImport` sequence that currently looks like a glossary/subdocument import
  branch

So the project is no longer missing proof that an orchestrator exists. The
current gap is now:

- exact symbol/name recovery for that hidden control path
- tighter phase-order recovery inside that control path
- final naming of the host sink behind the now-identified
  `0x4ea700` incremental-backup stream handoff
- final naming of the `EndImport() -> 0x4ebe40` main-thread/scheduler flush
  path that now appears to consume a deferred `SdtRev` manager rather than any
  settings-owned user batch

## Hidden Driver Candidate

The control path beginning at:

- `0x48b2d0`

currently looks like a real importer driver rather than a small helper.

Observed shape:

- dispatches on `tagFILTERMEDIUM`-style mode values from the second argument
- stores a resolved document/context object at:
  - `[this + 0x268]`
- calls:
  - `KTxDocumentImporter::BeginImport()`
- later calls:
  - `KTxDocumentImporter::EndImport()`

Important negative evidence:

- exported `KTxDocumentImporter::ImportDocumentDatas(tagFILTERMEDIUM const*)`
  at `0x4f1ae0` is only:
  - `mov eax, 0x80000001`
  - `ret`
- so the desktop docx import entry currently does not look like the exported
  `ImportDocumentDatas(...)` symbol
- the real import driver is therefore likely:
  - hidden/non-exported
  - or reached indirectly through a plugin/adapter table

## Recovered Orchestration Calls

Current directly observed calls from the `0x48b2d0` region include:

- `0x48b3db -> 0x4d91a0`
  - font-table wrapper
- `0x48b3e3 -> 0x495210`
  - styles wrapper entry
- `0x48b3eb -> 0x4da8b0`
  - `_KDxBody` wrapper
- `0x48b437 -> 0x4dbcd0`
  - settings wrapper
- `0x48b4ff -> 0x4e6340`
  - theme wrapper
- `0x48b52b -> 0x4e7760`
  - metadata / app-core-custom-props wrapper
- `0x48b550 -> 0x4d91a0`
  - font-table wrapper
- `0x48b558 -> 0x495210`
  - styles wrapper entry
- `0x48b61b -> 0x4d8d90`
  - people wrapper
- `0x48b62a -> 0x4e9560`
  - custom XML / props traversal wrapper
- `0x48b632 -> 0x4da8b0`
  - `_KDxBody` wrapper
- `0x48b68e -> 0x4e9820`
  - parsed customizations / command-bar wrapper
- `0x48b69d -> 0x4ea3b0`
  - custom-ribbon part/image helper for two sibling ribbon UI families
- `0x48b6a5 -> 0x4ea700`
  - opaque stream-to-host helper, now known to be distinct from both JDE import
    and the raw custom-ribbon helper

Interpretation:

- the recovered callback wrappers are now clearly children of a higher
  orchestration layer
- that orchestration layer already covers more than:
  - body
  - comments
  - notes
  - header/footer
- it also touches:
  - settings
  - font table
  - people
  - custom XML
  - customizations
- the ribbon side branch is now materially closed to:
  - `userCustomization`
  - `extensibility`
- so the remaining question on that flank is no longer "is `0x4ea3b0`
  ribbon-related?" but:
  - "what exact host sink consumes the `0x4ea700` stream handoff now that its
    document-side getter aligns with incremental-backup data?"

## Nested Glossary-Like Import Branch

The same driver region also contains a second, nested import-looking sequence:

- `0x48b6d8`
  - resolves:
    - `WordProcessDocument::GetWordProcessPart()`
    - then `WordMainPart::GetGolossaryMainPart()`
- `0x48b706`
  - calls `KTxDocumentImporter::GetGlossaryImportDocument(...)`
- `0x48b71b`
  - builds a stack importer-like object
- `0x48b7bf`
  - `BeginImport()`
- `0x48b7f9`
  - settings wrapper
- `0x48b81f`
  - font-table wrapper
- `0x48b829`
  - styles wrapper entry
- `0x48b833`
  - `_KDxBody` wrapper
- `0x48b83d`
  - `EndImport()`

Interpretation:

- this is the strongest current evidence that the hidden driver also owns a
  glossary/docpart sub-import phase
- it matches the earlier finding that:
  - `WordMainPart::Read(...)` itself only reads one main-part body
  - the orchestration for multiple bodies/subdocuments lives above it

Current phase reading:

- `0x48b3e3 -> 0x495210`
  - reduced alt-mode branch after the `0x02000000`-style mode check
  - runs a short sequence:
    - font table
    - styles
    - body
- `0x48b558 -> 0x495210`
  - full main-document branch
  - now sits after:
    - settings
    - theme
    - metadata / app-core/custom-props
    - font table
- `0x48b829 -> 0x495210`
  - nested glossary/docpart branch
  - sits between:
    - font table
    - body

### `IKTxImportDocument` Provider Shape Behind The Glossary Branch

The nested glossary branch is no longer just "driver builds a second
importer." `IKTxImportDocument` now has a partially recovered provider role
behind it.

Observed shape:

- constructor:
  - `KTxDocumentImporter::KTxDocumentImporter(IKTxImportDocument*, long,
    IKFilterEventNotify*)`
  - stores incoming provider at:
    - `[this + 0x88]`
  - then immediately consumes provider virtuals:
    - `provider +0x28`
      - fills importer field `[this + 0x80]`
      - already recovered as `GetCoreDocument()` / `_GetCoreDocument()`
    - `provider +0x30`
      - fills importer field `[this + 0x30]`
    - `provider +0x38`
      - fills importer field `[this + 0x38]`
- glossary helper:
  - `KTxDocumentImporter::GetGlossaryImportDocument(IKTxImportDocument**)`
  - preferred branch:
    - queries the recovered core-document object through virtual slot `+0x0`
      using an opaque type-token near `0x112d7c`
    - if that returns an interface, calls:
      - `iface +0x7a0(importProvider, outGlossaryImportDoc)`
  - fallback branch:
    - queries the same core-document object through virtual slot `+0xa8`
      using a `GCPRange`-side token near `0x0f2260`
    - then:
      - calls returned object `+0x68`
      - asks the resulting range-like object to materialize a two-int
        descriptor
      - sums those ints
      - passes the sum to:
        - `provider +0x40(sum)`
      - returns the original provider with an extra ref

Token-level tightening:

- the two "opaque token" inputs are no longer local one-off constants
- preferred-branch token at `0x112d7c` is a 16-byte GUID-like blob:
  - `b6994455-9365-41ca-9c56-7c9ad1e5b765`
  - current cross-library hits:
    - `libwordml12w.so`
    - `libwpshtmlrw.so`
    - `libwpsio.so`
    - `libwpsmain.so`
    - `libwpsuofrw.so`
- fallback token at `0x0f2260` is also a 16-byte GUID-like blob:
  - `3a32cfb7-c725-4870-82dc-898cf3e57c44`
  - current cross-library hits:
    - `libdocwriter.so`
    - `libwordml12w.so`
    - `libwpshtmlrw.so`
    - `libwpsio.so`
    - `libwpsmain.so`
    - `libwpsuofrw.so`
    - `libwpsxmlrw.so`
- so both branches now look more like shared IID-style interface queries than
  like ad-hoc local constants or string keys
- the preferred token now also has concrete non-glossary behavior elsewhere:
  - in `libwordml12w.so` it participates in the same recovered
    `Query -> +0x798 -> +0x7a0/+0x7a8` family
  - in `libwpsuofrw.so` it does the same inside a UOF-side import path
  - in `libwpshtmlrw.so` it is queried off another host object and then used
    through:
    - `+0x7d0`
      returning UTF-16 text that is wrapped into `WStr`
  - in `libwpsmain.so` it now appears in at least two additional document-side
    paths:
    - `KTriggerRoutinesInfoSender::sendRoutinesInfo(...)`
      - document/core-app object `Query(token) -> +0x7f0()`
      - the returned object is then queried for a boolean-like state through
        `+0x60`, which is used to gate an existing `KCommand`
      - strongest current read:
        a routine/feature-state provider surface, not a concrete command
        instance
    - `_TxCreateApproximateFontCalculator(...)`
      - `Query(token) -> +0x798(outHelper) -> helper +0x7a0()`
      - the returned integer is used as a count while iterating helper-owned
        entries at `helper +0xd0`
      - each entry is matched by case-insensitive name lookup through either:
        - inline UTF-16-ish storage near `entry +0x12`
        - or pointer-backed storage at `entry +0x20`
      - because this happens inside `_TxCreateApproximateFontCalculator(...)`,
        the strongest current read is:
        a named extension/provider collection, with at least one font-side
        consumer
- so the preferred token should no longer be treated as glossary-only; it now
  looks more like a shared document-extension / projection IID reused across
  multiple document pipelines

Recovered method-family shape:

- queried object behind the preferred token now has a cross-library method
  family, even though the exact interface name is still unresolved:
  - `+0x798(outHelper)`
    - seen in:
      - `libwordml12w.so`
      - `libwpsuofrw.so`
      - `libwpsmain.so`
    - returns a secondary named collection/projection helper object
  - `+0x7a0(...)`
    - on the queried object:
      - `libwpsio.so`
        - `+0x7a0(importProvider, outGlossaryImportDoc)`
        - best current read:
          materialize glossary/docpart import-provider
    - on the secondary helper returned by `+0x798`:
      - `libwordml12w.so`
      - `libwpsuofrw.so`
      - `libwpsmain.so`
      - zero-arg int-like cardinality/support value
      - in `libwpsmain.so` the value is consumed as a count while scanning
        helper-owned named entries
      - strongest current read:
        entry count or supported-provider count on that helper
  - `+0x7a8(hostArg, outProjection)`
    - seen in:
      - `libwordml12w.so`
      - `libwpsuofrw.so`
    - best current read:
      materialize a host-bound projection object from caller-supplied context
    - `libwordml12w.so` now gives the strongest downstream clue:
      - after `+0x7a8`, the projection is handed into a wrapper path
        (`0xa0160 -> 0x9a6a0`) that initializes:
          - `WmlCustomData`
          - a `KWriterContextBase`-adjacent query path
          - type-name neighbors including `KDocxWriterContext` and
            `KBreakIOHelper`
      - inside that wrapper, the projection-owned object is queried again
        through a second shared GUID-like token:
          - `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
        - current cross-library hits:
          - `libwordml12w.so`
          - `libwpshtmlrw.so`
          - `libwpsio.so`
          - `libwpsmain.so`
          - `libwpsuofrw.so`
          - `libwpsxmlrw.so`
      - the second-stage surface is now broader than the first recovered
        `+0x20 -> +0x70 -> +0x28` chain, and its best current names now
        converge to:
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
      - current evidence behind those names:
        - current raw byte-pattern hits for the same GUID now include:
          - `libwpsmain.so`
            - 49 hits
          - `libwordml12w.so`
            - 2 hits
        - current observed stage-2 family:
          - entry query/materialization step:
            - `+0x20(guid, outIface)` / `+0x20(hostLike, outIface)`
          - direct stage-2 base consumers:
            - `+0x48(indexLike, outObj)`
              - `libwordml12w.so`
              - a second inspected drawing-side path caches the stage-2 base
                interface at `host +0x168` and then calls `+0x48`
            - `+0x70(outObj)`
              - `libwordml12w.so`
              - `libwpsuofrw.so`
              - `libwpsmain.so`
              - returns a first derived object off the stage-2 base interface
            - `+0xb8()`
              - `libwpsmain.so`
              - seen in an official-document dialog path
              - returned object currently best reads as tree-backed:
                root at returned-object `+0x60`,
                recursive node spans at `node +0x38 .. +0x40`,
                compared/mutated metrics at `+0x70 / +0x74`
          - on the object returned by `+0x70`, downstream consumers now use:
            - `+0x28(outObj)`
              - `libwordml12w.so`
              - `libwpsuofrw.so`
              - returns a second derived object that gets cached into the
                wrapper host
              - in `libwpsuofrw.so`, lazy getter `0x138a10` replays
                `host +0x18 -> stage-2 query -> +0x70 -> +0x28`
                and caches the result into `host +0xb8`;
                later caller `0x173503` drives the cached object through
                virtual `+0x20(inputInt)`
              - current best method-family read now also includes:
                - `+0x20(intLike) -> utf16-token-like pointer`
                  - `libwpsuofrw.so`
                    the returned pointer is fed into `0x1601f0`,
                    which classifies tokens through `_Xu2_stricmp`
                  - `libwordml12w.so`
                    `0x1a88b7 -> host +0x38 -> +0x20(recordLike +0x40())`
                    and the returned pointer is immediately consumed by
                    `_Xu2_strlen / u_strcpy_s / u_strlwr_s / _Xu2_strncmp`
                  - `libwordml12w.so`
                    `0x0a3bbe -> host +0x38 -> +0x20(recordLike +0x40())`
                    and the returned pointer is immediately classified through
                    `_Xu2_stricmp` against `EMBED / SHAPE / LINK`
                - `+0x18(nameLike, lenLike) -> intLike`
                  - `libwordml12w.so`
                    `0x1b6512 -> host +0x38 -> +0x18("HYPERLINK", 9)`
                    and the returned int is compared against the stage-2 base
                    `+0x48(indexLike, outObj)` result's `+0x40()`
                  - `libwpsmain.so`
                    now also gives direct forward anchors for
                    `HYPERLINK` and `LINK` via
                    `0x266f1a6 -> +0x18("HYPERLINK", 9)`,
                    `0x2732668 -> +0x18("LINK", 4)`,
                    and
                    `0x273d6c3 -> host +0x38 -> +0x18("LINK", 4)`
                - current recovered literal examples:
                  `HYPERLINK / EMBED / SHAPE / LINK / formtext /
                  formcheckbox / formdropdown / addin`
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
                  `EMBED / SHAPE` stay on reverse `_Xu2_stricmp`
                  consumers plus dictionary / UI-bridge surfaces;
                  `libwpsxmlrw.so` does not surface a standalone `LINK`
                  literal outside `HYPERLINK`,
                  and `libwpshtmlrw.so` has not yet yielded direct
                  `+0x18(...)` xrefs for its recovered standalone
                  `HYPERLINK / SHAPE` literals;
                  with `_TxCreateTocBookmarkHelper`
                  (`0x2700ee8 -> 0xeef7b4`, `0x2700f5a -> 0xed55b2`)
                  looking like a field-picker bridge rather than a
                  direct lookup-facet name-to-id path
                - current forward `+0x18(...)` coverage is concretely anchored
                  for `HYPERLINK / LINK`;
                  no direct `+0x18("EMBED", ...)` or
                  `+0x18("SHAPE", ...)` anchor has been recovered in
                  this pass, and the standalone `LINK` numeric id is
                  still unresolved because the dictionary-style hits
                  outside main still surface `HYPERLINK`
                - strongest current semantic read:
                  a field/instruction token dictionary,
                  not a broad projection token registry
            - `+0x30(outObj)`
              - `libwpsmain.so`
              - returns another derived object used by document-side UI/data
                paths
              - in `KxEmbedPrivateFontsDlg`,
                `0x231939e -> +0x70 -> +0x30`
                and later `0x2319b96` consumes the returned object through
                virtual `+0x18(..., outBstr)` before wrapping the UTF-16/BSTR
                output with `QString::fromUtf16`
      - the wrapper then caches several projection-derived fields and a
        projection-owned object before continuing the write-side flow
      - strongest current read:
        a writer-side projection/provider, not just a generic part handle
    - `libwpsuofrw.so` now gives one stronger downstream clue:
      - the materialized projection is fed through a small bridge sequence
        ending at `UofTextDocument::AddCommentsPart(bool)`
      - `libwpsuofrw.so` also now exposes a lazy getter at `0x138a10`:
        - if `host +0xb8` is empty, it replays:
          `host +0x18 -> stage-2 query -> +0x70 -> +0x28`
        - the returned object is then cached back into `host +0xb8`
      - strongest current read:
        a host-bound part/provider projection, with at least one comments-side
        UOF bridge consumer
    - so the first IID now looks increasingly like a projection-provider
      creator, while the second GUID above now best reads as an
      `IProjectionFacetBroker` queried off the first projection result
  - `+0x7d0(outUtf16)`
    - seen in:
      - `libwpshtmlrw.so`
    - concretely feeds UTF-16 text into `WStr`
  - `+0x7f0()`
    - seen in:
      - `libwpsmain.so`
    - current best read:
      materialize a document-side routine/feature-state provider out of the
      same IID
  - the preferred IID looks like a shared document-extension / projection
    interface with:
      - helper/named-extension-collection creation
      - host-bound writer/part projection materialization
      - glossary-import materialization on at least one implementation
      - text extraction on another implementation
      - document-side routine/feature-state materialization on another
        implementation

Current interpretation:

- `IKTxImportDocument` is no longer just an opaque constructor arg
- it now looks like a provider object that owns at least:
  - core-document lookup
  - importer-side helper/context projection
  - glossary/docpart import-provider materialization
  - fallback range retargeting for glossary import
- `libwpsmain.so` now contributes the strongest glossary-side concrete clue:
  - `KWpsGlossaryDocument`
  - `IKGlossaryDocument`
  - `KCoreObject<IKGlossaryDocument>`
- but that glossary clue is currently glossary-side only:
  - `KWpsGlossaryDocument` typeinfo decodes through
    `KCoreObject<IKGlossaryDocument>` rather than through
    `IKWpsCoreDocument`
- the preferred-branch token is now best read as some shared projection/factory
  IID reused across multiple import stacks and adjacent document pipelines
- the fallback token is now best read as some shared range/range-like IID,
  which matches the already recovered `GCPRange`-flavored control flow
- the remaining unknowns on this slice are now:
  - the exact core-document-side interface queried by
    `GetGlossaryImportDocument(...)` before the `+0x7a0` call
  - the exact meanings of provider slots:
    - `+0x30`
    - `+0x38`
    - `+0x40`

## Side-Part Wrapper Results

### People Wrapper

Address:

- `0x4d8d90`

Observed shape:

- resolves effective main part through helper `0x48b0d0`
- calls:
  - `WordMainPart::GetPeoplePart()`
  - `WmlPeoplePart::Read(WmlPeople*)`
- iterates:
  - `WmlPeople::Count()`
  - `WmlPeople::GetByIndex(...)`
- lands entries through:
  - `KTxDocumentImporter::CachePerson(...)`

Interpretation:

- the people-part path is now a concrete importer-side read wrapper with an
  explicit landing hook

### Font-Table Wrapper

Address:

- `0x4d91a0`

Observed shape:

- resolves effective main part through helper `0x48b0d0`
- calls:
  - `WordMainPart::GetFontTablePart()`
  - `WmlFontTablePart::Read(FontTable*)`
- iterates:
  - `FontTable::Count()`
  - `FontTable::GetFontByIdex(...)`
- builds font landing entries through:
  - `KTxFonts::Add()`
  - multiple `KTxPropertyHelper::SetFont*` helpers
- imports embedded OOXML fonts through:
  - `KTxDocumentImporter::ImportEmbedFontForOOXML(...)`
- final landing goes through:
  - `KTxDocumentImporter::_GetFontImporter()`
  - then a helper virtual call on the accumulated `KTxFonts` object

Interpretation:

- font-table import is no longer only a symbol-level guess
- it is now a concrete read-and-land phase with both:
  - logical font metadata
  - embedded font stream import

### Settings Wrapper

Addresses:

- wrapper entry:
  - `0x4dbcd0`
- downstream settings landing helper:
  - `0x4dbe50`

Observed shape:

- resolves effective main part through helper `0x48b0d0`
- calls:
  - `WordMainPart::GetSettingsPart()`
  - `WmlSettingsPart::Read(Settings*)`
- then hands the parsed `Settings` object into helper `0x4dbe50`

Visible landing work inside `0x4dbe50` includes:

- iterating custom XML schema ids and calling:
  - `KTxDocumentImporter::ImportCustomXmlSchema(...)`
- reading write-protection info and calling:
  - `KTxDocumentImporter::ImportWriteProtectedInfo(...)`
- building document-variable pairs through:
  - `Settings::MakeDocVariables()`
  - `DocVariables::Count()`
  - `DocVariables::GetDocVarByIndex(...)`
  - `WStr -> BSTR` conversion via `_XSysAllocStringLen(...)`
  - then landing them through the same sink used by
    `KTxDocumentImporter::ImportDocVar(...)`
    - thin wrapper:
      - `0x4f36d0`
    - shared sink/helper:
      - `0x5341f0`
- reading document-protection info and calling:
  - `Settings::GetDocProtInfo()`
  - `KTxDocumentImporter::ImportProtectedInfo(...)`
- extracting `WmlShapeDefaults` / layout data and forwarding them into a host
  object reachable from `[this + 0x150]`

Interpretation:

- settings import is a real semantic phase, not just a parse-only side effect
- the settings path already exposes several concrete downstream importer hooks
- the settings landing helper now materially owns:
  - `ImportCustomXmlSchema(...)`
  - `ImportWriteProtectedInfo(...)`
  - `ImportProtectedInfo(...)`
  - settings-owned docvar landing through the `ImportDocVar(...)` sink
- there is currently no direct evidence left that settings owns the previously
  reported `ImportUser(...)` callsites; those callsites were later recovered
  inside `0x4ebe40`, not inside `0x4dbe50`

### Custom XML / Props Traversal Wrapper

Address:

- `0x4e9560`

Observed shape:

- resolves an effective document-owned custom-XML collection via the same
  owner/main-part chain
- iterates candidate custom XML parts
- calls:
  - `CustomXmlPart::GetCustomXmlPropsPart()`
  - `CustomXmlPropsPart::Read()`
- branches on:
  - `CustomXmlPropsPart::IsWpsCustomPart()`
- non-WPS branches continue through custom id / manager logic

Interpretation:

- this path currently looks like importer-side traversal for custom XML props
  rather than a generic utility
- the exact landing hook is not yet fully named, but the wrapper clearly exists

### Theme Wrapper

Address:

- `0x4e6340`

Observed shape:

- resolves effective main part through the same helper family used by the
  other side-part wrappers
- calls:
  - `WordMainPart::GetThemePart()`
- pushes the observed theme side part into owner bookkeeping
- then forwards the resolved theme payload into host/service logic reachable
  from:
  - `[this + 0x80]`

Interpretation:

- this is the strongest current theme-phase wrapper inside the hidden driver
- it belongs on the main-document path before:
  - font table
  - styles
  - body

### Metadata / App-Core-Custom-Props Wrapper

Address:

- `0x4e7760`

Observed shape:

- resolves the same effective document/main-part chain used by the other
  hidden-driver helpers
- calls:
  - `AppPart::GetAppPr()`
  - `CorePart::GetCorePr()`
  - `CustomPart::GetCustomPrs()`
- then builds a long sequence of typed variant/property records from the
  returned app/core/custom property payloads
- finally calls:
  - `KTxDocumentImporter::ImportMeta(KAttributes*, KAttributes*)`
  - directly visible at:
    - `0x4e8c72 -> ImportMeta@plt`

Direct downstream evidence from `ImportMeta(...)`:

- loads builtin document properties through:
  - `_kso_LoadBuildinDocumentproperties(...)`
- then loads custom document properties through:
  - `_kso_LoadCustomDocumentproperties(...)`

Interpretation:

- `0x4e7760` is no longer just an unnamed neighbor between settings and font
  table
- it is now best understood as the hidden-driver metadata pack-and-import
  phase that harvests:
  - app properties
  - core properties
  - custom properties
- and then lands them through:
  - `KTxDocumentImporter::ImportMeta(...)`

### Customizations Wrapper

Address:

- `0x4e9820`

Observed shape:

- resolves effective main part through helper `0x48b0d0`
- calls:
  - `WordMainPart::GetCustomizationsPart()`
  - `WmlCustomizationsPart::Read(WmlCustomizations*)`
- then iterates parsed customization payloads through:
  - `WmlCustomizations::GetAcds()`
  - `WmlAcds::GetAcdByIndex(...)`
- later branches build/import command-bar payloads through:
  - `KTxCommandBar::AddKeyBinding(...)`
  - importer-side command-bar landing helpers

Interpretation:

- customizations are now on the concrete orchestration map, not only on the
  symbol map
- this wrapper is now better understood as the parsed
  `WmlCustomizations -> KTxCommandBar` path
- the `WmlAcds` side of that payload now looks especially relevant because the
  surrounding Linux surface also exposes:
  - `IID_COMAddIn`
  - `IID_COMAddIns`
  - `IID_VBEAddIn`
  - `IID_VBEAddIns`
- it is adjacent to, but distinct from, the raw custom-ribbon XML/image path

### Custom-Ribbon Helper

Address:

- `0x4ea3b0`

Observed shape:

- starts from the same hidden-driver-owned resolved document chain used by the
  other side-part helpers
- probes two sibling ribbon-like payload getters through virtual slots at
  `+0x58` and `+0x60`
- if a part is found, forwards a stream-like payload into the host sink through
  virtual slots that line up with:
  - `KTxDocumentImporter::ImportCustomRibbonPart(IStream*, int)`
  - host slot `+0x160`
    - first family
  - host slot `+0x170`
    - second family
- later resolves image subparts through:
  - `CustomRibbonUiPart::GetImgPart(WStr const&)`
- and forwards those image streams into the same host sink through the slot
  shape used by:
  - `KTxDocumentImporter::ImportCustomRibbonImage(WStr const&, IStream*)`
  - host slot `+0x190`

Cross-library confirmation from `libkso.so`:

- `OpenXmlPackage::GetCustomUiPart()`
- `OpenXmlPackage::AddCustomUiPart()`
- `OpenXmlPackage::GetCustomUiExtendPart()`
- `OpenXmlPackage::AddCustomUiExtendPart()`
- `WordProcessDocument::AddCustomRibbonUiPart()`
- `WordProcessDocument::AddCustomExtendRibbonUiPart()`

Recovered relationship-type payloads from the builder-side rodata:

- `http://schemas.microsoft.com/office/2006/relationships/ui/userCustomization`
- `http://schemas.microsoft.com/office/2007/relationships/ui/extensibility`

Interpretation:

- `0x4ea3b0` is no longer just "command-bar-adjacent"
- it now looks like the hidden-driver inline orchestration for:
  - raw custom-ribbon XML
  - custom-ribbon image payloads
  - two sibling custom-ribbon relationship families:
    - `userCustomization`
    - `extensibility`

### Opaque Stream Helper

Address:

- `0x4ea700`

Observed shape:

- runs immediately after `0x4ea3b0` in the hidden driver
- current direct callsite is still unique:
  - `0x48b6a5 -> 0x4ea700`
- builds a fast in-memory stream
- asks the hidden-driver-owned resolved document object for an additional side
  source through virtual slot:
  - `+0xf0`
- then copies a payload from that side source into the fast stream through the
  source object's virtual methods:
  - `+0x60`
  - `+0x38`
- then forwards the resulting stream into the host sink through virtual slot
  `+0x430`

Cross-check that materially tightened the source side:

- the hidden driver stores a `WordProcessDocument`-family resolved document at
  `[this + 0x268]`
- the same resolved-document vtable family already lines up with:
  - `+0x58`
    - `OpenXmlPackage::GetCustomUiPart()`
  - `+0x60`
    - `OpenXmlPackage::GetCustomUiExtendPart()`
- with that address-point alignment in place, the sibling getter consumed by
  `0x4ea700` now best matches:
  - `+0xf0`
    - `OpenXmlPackage::GetIncBackupData(IStream**)`

Additional negative result:

- named importer wrappers for custom-ribbon XML/image only reach host slots:
  - `+0x160`
  - `+0x170`
  - `+0x190`
- so host slot `+0x430` is not another spelling of the already recovered raw
  custom-ribbon XML/image importer

Add-in-adjacent evidence:

- `KTxDocumentImporter::SetAddInData(unsigned short const*, unsigned int)`
  remains live and lazily populates importer field `[this + 0xc0]`
- the surrounding symbol surface still exposes:
  - `IID_COMAddIn`
  - `IID_COMAddIns`
  - `IID_VBEAddIn`
  - `IID_VBEAddIns`
- the neighboring parsed customizations wrapper already owns:
  - `GetAcds()`
  - `GetKeyMaps()`
  - `GetKeyMapsBad()`
  - `GetToolBars()`
  - `GetCommandBarPart(...)`
  so `0x4ea700` now looks even less like "just another path into parsed
  command bars" and more like a separate raw add-in/UI payload handoff

Important negative result:

- this path is distinct from the separately recovered JDE wrapper:
  - `0x4e94fa -> WordMainPart::GetJdeProjectPart()`
  - `0x4e9526 -> KTxDocumentImporter::ImportJdeData(IStream*)`

Interpretation:

- `0x4ea700` is still a hidden driver side channel
- but it should no longer be conflated with:
  - JDE import
  - the parsed `WmlCustomizations` wrapper
  - the raw custom-ribbon XML/image helper
- and the source getter shape now tightened one step further:
  - `resolved-doc +0x100`
    - already aligns with the separately recovered custom-XML collection path
  - `resolved-doc +0xf0`
    - now best aligns with `OpenXmlPackage::GetIncBackupData(IStream**)`
- the surrounding symbol surface still makes this branch
  customizations/add-in adjacent:
  - `WmlCustomizations::GetAcds()`
  - `SetAddInData(...)`
  - `IID_COMAddIn`
  - `IID_COMAddIns`
  - `IID_VBEAddIn`
  - `IID_VBEAddIns`
- but that is no longer the strongest primary identity for the source payload
- the remaining unknown on this branch is now:
  - the exact host sink name behind `host +0x430`
- the best current semantic read of that sink is no longer "another add-in
  branch", but a void-like inc-backup consumer on the core-document
  object:
  - `SetIncBackupData(IStream*)`
  - `LoadIncBackupData(IStream*)`
  - `ApplyIncBackupData(IStream*)`
- the owner side is now narrower than the old `host +0x430` phrasing:
  - `0x4ea700` loads importer field `[this + 0x80]`
  - `KTxDocumentImporter::GetCoreDocument()` / `_GetCoreDocument()` are direct
    wrappers over that same field
  - constructor-side setup fills `[this + 0x80]` from the incoming
    `IKTxImportDocument*` through virtual slot `+0x28`
  - recovered sibling wrappers on the same core-document object are:
    - `GetThemeAgent() -> slot +0x1d8`
    - `GetChartHost() -> slot +0x690`
    - `_GetCoreMathMgr() -> slot +0x710`
  - the current strongest interface-family candidate for that owner is now:
    - `IKWpsCoreDocument`
  - current evidence for that read:
    - `libwpsmain.so` exports RTTI for `IKWpsCoreDocument`
    - the same binary also exports RTTI/vtable for:
      - `KTxGetCoreDocumentEvent`
    - the same binary also exports:
      - `KWpsThemeAgent`
      - `KWpsChartHost`
      - `KWpsMathMgr`
    - those concrete classes match the neighboring importer wrappers already
      recovered on the same owner object
- the current family-level evidence also fits better with
  `KWpsIncBackupDirtyRecorder / KIncBackup*` than with ribbon/customization
  landing code
- one tempting host-owner shortcut still does not hold:
  - projecting the recovered host slot offsets directly onto the primary
    `KWpsDocumentLayer` vtable does not preserve the previously recovered
    neighboring semantics
  - for example, the simple `+0x430` projection lands on unrelated
    `AbstractLayer`-side view-data teardown, not on any inc-backup sink
  - so the host object behind `0x4ea700` should still be treated as unresolved
    rather than prematurely attributed to `KWpsDocumentLayer`
- the stronger secondary-interface variant of that shortcut now also has a
  concrete negative result:
  - `libwpsmain.so` `typeinfo for KWpsDocumentLayer` at `0x56d0a10` now decodes
    to two direct public bases:
    - `AbstractRootModel @ +0x0`
    - `drawing::IDrawingUilHostLayer @ +0x120`
  - `libkso.so` `typeinfo for AbstractRootModel` at `0x54c2f80` decodes to:
    - `AbstractModel @ +0x0`
    - `AbstractLayer @ +0x50`
  - that layout exactly explains the currently visible
    `KWpsDocumentLayer` vtable-group address points:
    - primary address point at `0x56d0480`
    - inherited `AbstractLayer` secondary address point at `0x56d06d8`
      with offset-to-top `-0x50`
    - inherited `IDrawingUilHostLayer` secondary address point at
      `0x56d08e0` with offset-to-top `-0x120`
  - so the visible `KWpsDocumentLayer` C++ multiple-inheritance layout is now
    already accounted for without introducing `IKWpsCoreDocument`
  - `GetCoreDocument()` may still land on some other concrete implementer or
    aggregation path, but it should no longer be explained as a visible
    `KWpsDocumentLayer` secondary interface without new evidence
- one more nearby bridge clue also now looks narrower than before:
  - `KTxGetCoreDocumentEvent` is still useful as a naming breadcrumb, but its
    own RTTI no longer points at `IKWpsCoreDocument`
  - `libwpsmain.so` relocation surface around `0x574cc10` shows
    `typeinfo for KTxGetCoreDocumentEvent` using
    `__si_class_type_info -> IFilterEventNotify`
  - so that event object now reads as a notification-side bridge around
    core-document lookup, not as the core-document implementer itself
- the exported RTTI surface in `libwpsmain.so` is also now more constrained:
  - the binary still exports `typeinfo name for IKWpsCoreDocument` and
    `typeinfo for IKWpsCoreDocument`
  - but the current exported relocation scan does not yet show any other
    exported class/typeinfo directly referencing `_ZTI16IKWpsCoreDocument`
  - so the current best read is:
    - `IKWpsCoreDocument` remains a real interface-family clue
    - but its concrete implementer is likely hidden, non-exported, or reached
      through aggregation rather than through an obvious exported RTTI chain

## EndImport Deferred Flush Correction

One ownership assumption from the previous pass needs to be corrected.

Current concrete evidence:

- `KTxDocumentImporter::EndImport()` calls:
  - `0x4f089b: movq 0xe0(%r15), %rdx`
  - `0x4f08a5: callq 0x4ebe40`
- importer field `[this + 0xe0]` is also the cache used by:
  - `KTxDocumentImporter::_GetSdtRevManager()`
  - `KTxDocumentImporter::AddSdtRevStart(...)`
  - `KTxDocumentImporter::AddSdtRevEnd(...)`
  - `KTxDocumentImporter::SetSdtRevValid(...)`
  - `KTxDocumentImporter::NewSdtRevStart()`
  - `KTxDocumentImporter::NewSdtRevEnd()`
  - `KTxDocumentImporter::DelSdtRevStart(...)`
  - `KTxDocumentImporter::DelSdtRevEnd(...)`
- `libwpsio.so` additionally exposes:
  - `IKSdtRevManager`
  - `KTxDocxSdtRevManager`
- `_GetSdtRevManager()` / `AddSdtRev*()` / `SetSdtRevValid()` now show the
  cache object being concretely allocated from vtable `0x5e6230 + 0x10`
  as a `0x90`-byte manager with owner back-pointers at:
  - `+0x80 -> importer`
  - `+0x88 -> core document`
- that manager's importer-side slot usage is now concrete:
  - `vtable +0x10 -> NewSdtRevStart()`
  - `vtable +0x18 -> NewSdtRevEnd()`
  - `vtable +0x20 -> DelSdtRevStart(...)`
  - `vtable +0x30 -> AddSdtRevStart(...)`
  - `vtable +0x38 -> AddSdtRevEnd(...)`
  - `vtable +0x48 -> SetSdtRevValid(...)`

Observed `0x4ebe40` shape:

- call order is now materially tighter than the previous read:
  - `EndImport()` passes:
    - `this`
    - core-document provider `[this + 0x80]`
    - deferred manager `[this + 0xe0]`
  - `0x4ebe40` first queries `%rsi` through slot `+0xa8` with descriptor
    `0xf15f4`
  - then calls manager slot `+0x50()` on `%rdx`
    and treats the result as a span-like deferred-record store with:
    - `begin = [ret + 0x0]`
    - `end = [ret + 0x8]`
  - only inside the loop does it consult importer field `[this + 0x158]`
  - that same field now lines up with the task/progress interface used by:
    - `KTxDocumentImporter::SetTaskPartBeging(unsigned int)`
      - vtable slot `+0x60`
    - `KTxDocumentImporter::SetTaskCompleted(unsigned int)`
      - vtable slot `+0x68`
  - so the guard is no longer opaque, but it is also no longer a
    leading probe:
    - it is a per-iteration task/progress gate through slot `+0x18`
- then queries a host-side main-thread/import-context service from the object
  passed in `%rsi`
  - the initial query is a host virtual call at slot `+0xa8`
  - the descriptor blob at `0xf15f4` is the same one reused by:
    - `KTxDocumentImporter::BeginImport()`
    - `KTxDocumentImporter::EnterDocument(...)`
    - several other import-side helpers
  - the RTTI neighborhood now lines up with:
    - `IOMainThreadProc`
    - `KMainThreadProc`
    - `KDocMainThreadProc`
    - `KTxMainThreadProc`
    - `ThreadLiteLib::KIOScheduler`
    - `ThreadLiteLib::TaskScheduler`
- the descriptor blob itself is now narrower than the old
  `KIOScheduler`-neighborhood read:
  - `0xf15f4` is literally
    `typeinfo name for IOMainThreadProc + 0x15`
  - that keeps it in the `IOMainThreadProc` region rather than on the
    `KIOScheduler` string itself
  - it still contains binary-id data rather than only a plain RTTI string
  - but because the same descriptor is reused outside `EndImport()`, the
    safer current reading is now:
    - "query host for a shared `IOMainThreadProc`-family main-thread/edit
      service"
  - that shared-service read is now also supported by `_TxImport`:
    - three adjacent query sites at
      `0x24e040`,
      `0x24e09b`,
      and
      `0x24e0f6`
      store the queried object into host slots
      `+0x180`,
      `+0xb70`,
      and
      `+0x1560`
    - each is followed by returned slot `+0x10`
      and companion local-state zeroing,
      which is a much stronger host-owned shared-service pattern than a
      one-shot scheduler token
  - `BeginImport()` further narrows the role:
    - GOT slot `0x5e5760` relocates to `_ZTV8GCPRange`,
      so the descriptor passed into `+0x20(...)` now has a concrete
      `GCPRange` vptr rather than an anonymous blob
    - GOT slot `0x5e5758` likewise relocates to
      `_ZTVN3kso12KPropertyBagE`
    - queried service `+0x20(...)` first materializes a subordinate worker from
      a `GCPRange`-typed descriptor record keyed by `[this + 0x160] + 0x4`
    - that subordinate worker then receives `+0x38(outObj, 1, 0)`
    - the short `_TxImport` path at
      `0x24ead5 .. 0x24eb55`
      repeats the same
      `Query(0xf15f4) -> service +0x20(&GCPRangeDesc, &outObj) -> outObj +0x38(...)`
      sequence and then calls
      `outObj +0x10`
      followed by
      `service +0x10`
    - downstream code immediately consumes `outObj2 +0x10`
    - so the shared `0xf15f4` object now looks more like a broker/factory over
      edit/main-thread helpers than a direct sink itself
    - current ownership split is now:
      - queried `service` / final `returned_iface`:
        shared `IOMainThreadProc`-family broker
      - `outObj`:
        `GCPRange`-keyed inner
        `IKReadIterator`
        implementer returned by `service +0x20`
      - `outObj2`:
        raw
        `kso::KPropertyBag*`
        returned by `outObj +0x38`
      - the remaining open question is the exact concrete class name behind that
        inner reader
    - the best current narrowing for `outObj` is now:
      - `KIteratorFilterCreator::CreateReadIterator(..., IKReadIterator**)`
        returns a confirmed `IKReadIterator`
      - that confirmed iterator is immediately driven by
        `+0x30(&GCPRangeDesc, 1, 0)`
        and
        `+0x38(&outObj2, 0, 1)`
        at
        `0x233ab6 .. 0x233b39`
      - the same `+0x30 / +0x38` pair appears on the
        `service +0x20(...)` result in
        `KTxSection::~KTxSection()`
        at
        `0x44ee09 .. 0x44ef5a`,
        where the object then also serves
        `+0x48(...)`
      - shorter worker-side consumers now make that split clearer:
        - `KTxStyles::GetDefChpx()`
          at
          `0x521322 .. 0x5213c2`
          shows
          `service +0x20(...) -> outObj +0x18(lastIndexLike) -> outObj +0x48(outScalar, 1)`
        - `_TxCreateImportRegister`
          at
          `0x27d751 .. 0x27d7ae`
          shows the same
          `+0x18(...) -> +0x48(outWord, 1, 0)`
          pair before testing against `0x000d`
      - `_TxImport`
        at
        `0x24e96f .. 0x24e993`
        also proves that a bare `IKReadIterator` is substitutable for the
        `+0x38(...)`
        path, but the inspected direct iterator windows still only expose
        `+0x30 / +0x38 / +0x10`
        and do not show a matching direct
        `+0x48(...)`
      - `CreateReadIterator(...)`
        at
        `0x28ec30 .. 0x28ee7b`
        now sharpens the layering:
        - it first runs the same
          `0xf15f4 -> service +0x20(&GCPRangeDesc, &innerReader)`
        - it then allocates one of
          `KReadIteratorFilter`,
          `KReadIteratorXMLNodeFilter`,
          `KReadIteratorFmtRevFilter`,
          or
          `KReadIteratorRevFilter`
          from GOT slots
          `0x5e5928 / 0x5e5930 / 0x5e5938 / 0x5e5940`
        - that `service +0x20(...)` result is stored into wrapper field `+0x20`
          and retained before the wrapper is surfaced as the public
          `IKReadIterator`
        - the public wrapper side is now pinned by exported RTTI / vtables:
          `typeinfo for IKReadIterator`
          at
          `0x5bdca8`,
          plus
          `vtable for KReadIteratorFilter / FmtRevFilter / RevFilter / XMLNodeFilter`
          at
          `0x5bdbe0 / 0x5bde58 / 0x5be0f8 / 0x5be328`
      - filter teardown / forwarding now strengthens that conclusion:
        - wrapper refcount / release is explicit at
          `0x290fd0`
          and
          `0x290fe0`,
          where wrapper field
          `+0x28`
          is
          `AddRef/Release`
          state and final release dispatches to wrapper virtual
          `+0x90`
        - destructors around
          `0x291020`,
          `0x2976f0`,
          and
          `0x298290`
          release the held
          `+0x20`
          object via virtual
          `+0x10`
        - forwarding thunks at
          `0x291590 .. 0x2915c0`
          and
          `0x297990 .. 0x297a2b`
          pass wrapper calls straight through to the held object's
          `+0x18 / +0x20 / +0x28 / +0x30 / +0x48 / +0x50 / +0x60 / +0x68 / +0x70 / +0x78`
        - wrapper logic at
          `0x2915d0 .. 0x2916c5`
          also drives the held object through
          `+0x30`
          and
          `+0x38`
      - so `outObj` is now best read as the held lower-level
        `IKReadIterator`-family
        inner reader/core,
        not the public
        `KReadIterator*`
        filter object returned by
        `CreateReadIterator(...)`,
        and specifically the object stored in wrapper field
        `+0x20`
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
          ABI is also now a negative control rather than a match:
          - `vtable for KDocMainThreadProc`
            at
            `0x5bec10`
            only resolves the short
            `0x29cf00 / 0x29db80 / 0x29dc20`
            family
          - `vtable for KTxMainThreadProc`
            at
            `0x5e51b8`
            only resolves the short
            `0x5a5080 / 0x5abbe0`
            family
          - so the queried broker and the
            `service +0x20(...)`
            result are both narrower than those exported proc/base-interface
            surfaces and remain hidden concrete implementations
      - current narrowest safe naming is therefore:
        hidden/non-exported concrete
        `IKReadIterator`
        implementer returned by
        `service +0x20(...)`
      - `CreateReadIterator(...)`
        now also makes the method contract narrower:
        - caller lays out
          `GCPRange`
          at
          `rsp+0x38`
          with
          `desc +0x8/+0xc = start/len`
        - `service +0x20(...)`
          returns status in
          `%eax`
          and the hidden concrete
          `IKReadIterator`
          implementer through the out-slot at
          `rsp+0x8`
        - wrapper construction immediately stores that returned pointer into
          field
          `+0x20`
          and
          `AddRef`s it through virtual
          `+0x8`
        - so the current narrowest implementation-facing read is:
          `CreateRangeReadIterator(GCPRange* inoutDesc, IKReadIterator** outInnerReader)`
    - `outObj2` is also less opaque now:
      - the confirmed
        `IKReadIterator -> +0x38(...)`
        result is stored outward and released separately from the iterator at
        `0x233b1c .. 0x233b56`
      - `BeginImport()` and
        `0x22c347 .. 0x22c424`
        show the same separate-consumer pattern
      - `_TxImport`
        at
        `0x24f150 .. 0x24f1d7`
        then feeds that result into helper
        `0x1ec8b0`
        under property-like tokens
        `0x7`,
        `0xe0000006`,
        `0xe000004d`,
        `0xe000004e`,
        `0xe000002a`,
        and
        `0xe0000029`
      - inside
        `0x1ec8b0`,
        copy-on-write cloning writes
        GOT slot
        `0x5e5758 + 0x10`,
        i.e.
        `_ZTVN3kso12KPropertyBagE`,
        into the cloned payload object
      - `BeginImport()`
        at
        `0x4f01c9 .. 0x4f01ee`
        also shows the result-holder release path:
        refcount at
        `-0x8`,
        size at
        `-0x4`,
        final cleanup via
        `(*vtable + 0x18)`,
        then
        `_XFastDeallocate(size + 8)`
      - `libwpsio.so`
        now also exposes direct ABI names for that result family:
        `vtable for kso::KPropertyBag`,
        `typeinfo for kso::KPropertyBag`,
        and a broad importer/helper consumer surface typed as
        `kso::KPropertyBag*`,
        while
        `kso::KPropertyBagRef`
        remains confined to drawing-side callbacks in the current symbol set
      - representative exported raw-bag consumers now include
        `KTxPropertyHelper::GetPropSelf(...)`,
        `GetHistPropSelf(...)`,
        `DifRowPropFromHistory(...)`,
        `KTxDocumentImporter::EnterTable/EnterRow/EnterCell/EnterTextFrameForTable(...)`,
        and
        `KTxStyles::AttachDefPapx/AttachDefChpx(...)`
      - the shortest current producer/consumer/release chain is now:
        - producer:
          `_TxImport`
          `0x24e92c .. 0x24e93a`
          or fallback
          `0x24e96f .. 0x24e983`
          materializes the bag via
          `+0x38(outBag, 0, 0)`
        - direct consumer:
          `0x24e9d6 -> 0x24f150 -> 0x1ec8b0`
          immediately reads/clones bag tokens
        - additional earliest local/raw consumer windows are:
          - `BeginImport()`
            `0x4f005e .. 0x4f0119`,
            where
            `outObj +0x38(&bag, 0, 1)`
            is followed immediately by
            `bag->0x10`
            flag inspection and a pass of
            `&bag`
            into local helper
            `0x54d480`
          - `KTxSection::~KTxSection()`
            `0x44eeb2 .. 0x44f008`,
            where
            `outObj +0x38(&bag, 0, 0)`
            is followed immediately by local property lookup helper
            `0x1e54f0(bag, 0xe0000006, 0)`,
            then by
            `outObj +0x48(...)`,
            and only after that by holder release
        - release:
          `BeginImport()`
          `0x4f01c9 .. 0x4f01ee`
          performs
          `(*vtable + 0x18)` +
          `_XFastDeallocate(size + 8)`
      - so `outObj2` now looks like a
        raw
        `kso::KPropertyBag*`
        object returned through a local out-slot / holder slot,
        with the observed refcounted header / virtual cleanup path,
        rather than another iterator
      - implementation-facing pseudocode for the observed order is now:

        ```cpp
        auto service = host->Query(desc_0xf15f4);
        IKReadIterator* innerReader = nullptr;
        service->CreateRangeWorker(&gcpRangeDesc, &innerReader);   // +0x20

        kso::KPropertyBag* bag = nullptr;
        innerReader->MaterializePropertyBag(&bag, 0, 0);           // +0x38
        if (bag) {
          MaybeClonePropertyBagTokens(bag);                        // 0x1ec8b0
          ConsumeBag(bag);
          ReleasePropertyBag(bag);                                 // vtbl[+0x18] -> _XFastDeallocate
        }

        innerReader->Release();
        service->Release();
        ```
      - worker-side
        `+0x50`
        now has an equally short importer anchor in
        `_TxImport`
        `0x251b05 .. 0x251b64`:
        - the importer lays out another stack
          `GCPRange`
          with
          `start = [rbp+0xc]`
          and
          `len = [rbp+0x8] - [rbp+0xc]`
        - the same local owner passes the current raw
          `kso::KPropertyBag*`
          from
          `[r14+0x10]`
          in
          `%rcx`
        - slot
          `+0x50`
          is then called as
          `(&desc, 1, currentBag, 0, &tmp)`
          with the transient result written through the stack out-slot
          `(%rsp)`
        - immediately after the call,
          `[rbp+0xc]`
          is advanced to
          `[rbp+0x8]`,
          then
          `tmp->+0x48()`
          is run if non-null,
          and the transient object is finally released through
          `+0x10`
      - strongest current read:
        worker-side
        `+0x50`
        is a range-scoped transient/accessor factory parameterized by the
        current raw bag context,
        not a scalar getter
      - cross-search now narrows that importer signature further:
        - a whole-binary sweep of
          `libwpsio.so`
          `callq *0x50(%rax)`
          sites only found one caller that simultaneously:
          - lays out
            `GCPRange`
            from
            `0x5e5760 + 0x10`
          - passes a current raw
            `kso::KPropertyBag*`
            in
            `%rcx`
          - and consumes the returned stack out-slot as
            `tmp`
          - that caller is exactly
            `_TxImport`
            `0x251b05 .. 0x251b64`
        - nearby
          `+0x50`
          consumers fall into different families instead:
          - `KTxSection::~KTxSection()`
            `0x4637ae .. 0x46381f`
            uses
            `same-object +0x50() -> same-object +0x48(&outInt)`
            with no transient object
          - `KTxMathPara::KTxMathPara()`
            `0x501e16 .. 0x501f5d`
            does materialize a transient result,
            but drives it through a longer accessor batch
            `+0x48 / +0x28 / +0x38 / +0x68 / +0x58 / +0x18`
            before a final
            `Release(+0x10)`
      - that gives a cleaner owner/lifetime split for the importer path:
        - `desc`
          is stack-owned one-shot
          `GCPRange`
        - `currentBag`
          is importer-owned current raw
          `kso::KPropertyBag*`
          at
          `[r14+0x10]`
        - `tmp`
          is a local transient result object returned by worker-side
          `+0x50`,
          consumed once via
          `+0x48`,
          then released before the loop proceeds
      - implementation-facing pseudocode for that short chain is now:

        ```cpp
        GCPRange desc{
          .vptr = &GCPRange_vtbl,
          .start = currentStart,
          .len = rangeEnd - currentStart,
        };
        IUnknown* tmp = nullptr;
        HRESULT hr = innerReader->CreateRangeScopedTransient(
          &desc,
          1,
          currentBag,
          0,
          &tmp
        );                                                                  // +0x50
        currentStart = rangeEnd;
        if (SUCCEEDED(hr) && tmp) {
          tmp->RunOrApply();                                                 // tmp +0x48
          tmp->Release();                                                    // tmp +0x10
        }
        ```
      - importer-main-loop shorthand can now be stated directly as:

        ```cpp
        auto* currentBag = state.currentBag;                                  // [r14+0x10]
        GCPRange desc{
          .vptr = &GCPRange_vtbl,
          .start = currentStart,
          .len = rangeEnd - currentStart,
        };
        IUnknown* tmp = nullptr;
        HRESULT hr = innerReader->CreateRangeScopedTransient(
          &desc,
          1,
          currentBag,
          0,
          &tmp
        );                                                                  // +0x50
        currentStart = rangeEnd;
        if (SUCCEEDED(hr) && tmp) {
          tmp->RunOrApply();                                                 // tmp +0x48
          tmp->Release();                                                    // tmp +0x10
        }
        ```
      - taking worker-side
        `+0x38 / +0x48 / +0x50`
        together now yields one implementation-facing importer loop:

        ```cpp
        GCPRange desc{
          .vptr = &GCPRange_vtbl,
          .start = currentStart,
          .len = rangeEnd - currentStart,
        };
        IKReadIterator* innerReader = nullptr;
        HRESULT hr = service->CreateRangeReadIterator(&desc, &innerReader);  // +0x20
        if (SUCCEEDED(hr) && innerReader) {
          // Optional raw-bag refresh used by importer/property paths.
          kso::KPropertyBag* freshBag = nullptr;
          hr = innerReader->MaterializePropertyBag(&freshBag, 0, 0);         // +0x38
          if (SUCCEEDED(hr) && freshBag) {
            MaybeClonePropertyBagTokens(freshBag);                            // 0x1ec8b0
            ReplaceOwnedCurrentBag(&state.currentBag, freshBag);
            freshBag = nullptr;
          }

          // Optional kind-classification branch used by styles/register logic.
          if (desc.len > 0) {
            int lastIndex = desc.start + desc.len - 1;
            hr = innerReader->MoveToIndex(lastIndex);                         // +0x18
            if (SUCCEEDED(hr)) {
              uint16_t kind = 0;
              hr = innerReader->GetKindCode(&kind, 1, nullptr);              // +0x48 on innerReader
              state.currentKind = kind;
            }
          }

          // Range-scoped transient apply path used by the importer main loop.
          IUnknown* tmp = nullptr;
          hr = innerReader->CreateRangeScopedTransient(
            &desc,
            1,
            state.currentBag,
            0,
            &tmp
          );                                                                 // +0x50
          currentStart = rangeEnd;
          if (SUCCEEDED(hr) && tmp) {
            tmp->RunOrApply();                                               // tmp +0x48
            tmp->Release();                                                  // tmp +0x10
          }

          ReleasePropertyBagIfOwned(freshBag);                               // if ownership did not transfer
          innerReader->Release();
        }
        ```
      - the exact hidden class names are still open,
        but the current method-family split is now stable enough to code
        against:
        - `+0x38`
          refresh/materialize current raw
          `kso::KPropertyBag*`
        - `+0x48`
          classify current item kind on the reader,
          or
          run/apply on the transient
          `tmp`
        - `+0x50`
          derive a one-shot range-scoped transient from the current bag
      - the current narrowest safe implementation draft is therefore:

        ```ts
        interface GCPRangeDesc {
          vptr: GCPRangeVTableTag;   // &_ZTV8GCPRange + 0x10
          start: number;             // int32
          len: number;               // int32
        }

        interface RawPropertyBag {
          vptr: KPropertyBagVTableTag;
          // native refcount header lives at [-0x8, -0x4]
        }

        interface IRangeReadIteratorCore {
          addRef(): void;                                                   // +0x8
          release(): void;                                                  // +0x10
          moveToIndex(index: number): number;                               // +0x18
          materializePropertyBag(
            outBag: Out<RawPropertyBag | null>,
            mode0: number,
            mode1: number
          ): number;                                                        // +0x38
          getKindCode(
            outKind: Out<number>,
            count: number,
            outCount: Out<number> | null
          ): number;                                                        // +0x48
          createRangeScopedTransient(
            desc: GCPRangeDesc,
            mode: number,
            currentBag: RawPropertyBag | null,
            flags: number,
            outTmp: Out<IRangeTransientOp | null>
          ): number;                                                        // +0x50
        }

        interface IRangeTransientOp {
          release(): void;                                                  // +0x10
          getSnapshotOrCursor(): unknown;                                   // +0x18
          setFlag28(value: boolean): void;                                  // +0x28
          setFlag38(value: boolean): void;                                  // +0x38
          runOrApply(): void;                                               // +0x48
          setValue58(value: number): void;                                  // +0x58
          setValue68(value: number): void;                                  // +0x68
        }
        ```
      - owner / lifetime is also now narrow enough to state:
        - public
          `KReadIterator*Filter`
          wrappers can be collapsed away in a parser-first reimplementation,
          because wrapper field
          `+0x20`
          just holds and forwards to the hidden
          `IRangeReadIteratorCore`
        - `freshBag`
          is a temporary
          `innerReader +0x38(...)`
          result
        - ownership either transfers into
          `state.currentBag`
          or the bag is torn down through
          `(*vtable + 0x18)` +
          `_XFastDeallocate`
        - `tmp`
          is stack-local and one-shot in `_TxImport`,
          but longer-lived transient consumers exist in other callsites such as
          `KTxMathPara::KTxMathPara()`
- iterates manager-owned entries from the `%rdx` object
- the `%rdx` object is no longer just "SdtRev-family-like":
  - at the current evidence level it is the deferred-record store owned by
    `KTxDocxSdtRevManager`
- the manager `+0x50()` result is now less opaque too:
  - loop body dereferences `entry = *current`
  - current stable record fields are:
    - `entry +0x10 -> flags`
    - `entry +0x18 -> range-anchor-like pointer`
    - optional user/date source pointers at
      `entry +0x0`
      and
      `entry +0x8`
  - no additional side effects happen on the manager object inside `0x4ebe40`
    after that call,
    so slot `+0x50()` now most strongly reads as
    `Get/BorrowPendingDeferredRecordSpan()`
    rather than any apply/flush routine
- for each entry, conditionally converts up to two date/user slots
- calls:
  - `KTxDocumentImporter::ImportUser(...)`
    - `0x4ec001`
    - `0x4ec040`
- packages the resulting ids/dates into a small refcounted payload
  - stack staging buffer
    `0x18 .. 0x3b`
    is now best read as a `0x24`-byte triple-lane
    `int + double`
    record defaulted to
    `(-1, 0.0)` triplets
  - current flags `0x1 / 0x2` populate the first and third lanes through:
    - `KValueConvert::Date(...)`
    - `KTxDocumentImporter::ImportUser(...)`
  - helper then allocates a `0x2c` refcounted wrapper and copies the
    `0x24` bytes into payload body `+0x8`
- the stack-side descriptor objects now line up with:
  - `GCPRange`
    via GOT slot `0x5e5760 -> _ZTV8GCPRange`
  - `kso::KPropertyBag`
    via GOT slot `0x5e5758 -> _ZTVN3kso12KPropertyBagE`
- posts that payload through the recovered scheduler/service sink
  - the returned interface is now also less scheduler-like:
    - sibling callsites on the same queried interface use:
      - `+0x20`
      - `+0x40`
      - `+0x48`
      - `+0x78`
      - `+0x80`
    - `EnterDocument(...)` immediately uses returned slot `+0x10` in a
      `Release`-shaped pattern
    - so the current best read is a COM-like main-thread document/edit proc
  - final dispatch currently looks like:
    - `returned_iface->vtable[+0x48](returned_iface, &desc, 1, payloadBag, 3)`
  - the current narrowest safe method-role read is:
    - `ApplyRangePropertyBag(...)`
    - `SubmitDeferredRevisionProps(...)`
    - more specifically:
      apply a deferred revision/property payload to a resolved range
  - the same interface now also has a plausible getter half:
    - `KTxPropertyHelper::DifRowPropFromHistory(...)`
      - same `0xf15f4` query
      - returned slot `+0x40`
      - `GCPRange`-typed descriptor plus mode `1`
    - so `+0x40 / +0x48` now look like paired range-property accessors
  - a short direct `returned_iface +0x48(...)` chain now separates the returned
    service from the subordinate worker chain:
    - `KTxPropertyHelper::DifRowPropFromHistory(...)`
      at
      `0x54a98b .. 0x54aa50`
      queries/caches the shared `IOMainThreadProc`-family service and then
      directly calls
      `returned_iface->+0x48(&rangeDescLike, 1, payloadLike, 2)`
      with no `+0x20 / +0x38` on that same returned service
    - by contrast,
      `KTxSection::~KTxSection()`
      at
      `0x44ee09 .. 0x44ef5a`
      goes through
      `service +0x20(...) -> outObj +0x30(...) -> outObj +0x38(...) -> outObj +0x48(...)`
    - current method-family split is therefore:
      - returned-service `+0x48(...)`:
        direct range-bound apply/get routine on the shared broker
      - worker-side `+0x48(...)`:
        scalar/type-code fetch on the
        `IKReadIterator`-compatible subordinate reader
  - taking the whole chain together now gives the tightest safe split so far:
    - queried `0xf15f4` interface:
      shared host-owned main-thread/edit-proc broker
      in the `IOMainThreadProc / KMainThreadProc / KDocMainThreadProc /
      KTxMainThreadProc` neighborhood
    - manager `+0x50()`:
      deferred-record span getter
    - returned slot `+0x48(...)`:
      write/apply side for deferred range-bound revision/property payloads

Interpretation:

- the two recovered `ImportUser(...)` callsites are not settings-owned
- they are currently best explained as part of an
  `EndImport()`-time deferred flush over `KTxDocxSdtRevManager` records
- the remaining gap on this side is now:
  - the exact concrete class/interface identity behind descriptor `0xf15f4`
  - the exact method name behind manager slot `+0x50`
  - the exact method name behind the returned interface slot `+0x48`
  - the exact per-entry record/payload name, not the ownership of
    `ImportUser(...)`

## Styles Status

The styles branch is now materially stronger than in the previous pass.

Current evidence:

- wrapper cache entry `0x495235`
  - lazily caches a small owner-bound wrapper at `[this + 0x1f0]`
  - resolves:
    - `WordMainPart::GetStylesPart()`
  - then jumps into:
    - `0x4938b0`
- wrapper body `0x4938b0`
  - owner-push bookkeeping for the styles part
  - lazy `WmlStyles` allocation
  - `WmlStylesPart::Read(WmlStyles*)`
  - default-style import through:
    - `WmlStyles::GetDefRunPr()`
    - `WmlStyles::GetDefParagraphPr()`
    - `WmlStyles::GetLatenStyles()`
  - style loop through:
    - `WmlStyles::Count()`
    - `WmlStyles::GetByIndex(...)`
  - kind dispatch:
    - `0 -> KTxStyles::AddParaStyle()`
    - `1 -> KTxStyles::AddRunStyle()`
    - `2 -> KTxStyles::AddTableStyle()`
  - per-style field copy helper:
    - `0x4952d0`
- importer landing method:
  - `KTxDocumentImporter::ImportStyles(KTxStyles*)`
  - locally defined at `0x4f2550`
- hidden-driver callsites:
  - `0x48b3e3 -> 0x495210`
  - `0x48b558 -> 0x495210`
  - `0x48b829 -> 0x495210`
  - with `0x495210` acting as the observer-gated entry into the cached
    wrapper family rooted at `0x495235`

Current interpretation:

- the styles path is no longer only "better bounded"
- there is now a concrete wrapper family joining:
  - `GetStylesPart()`
  - `WmlStylesPart::Read(...)`
  - `WmlStyles::Count / GetByIndex`
  - `KTxStyles::Add*Style`
  - the downstream importer-owned styles landing object
- the hidden-driver callsite gap is now materially closed
- the remaining styles-side gap is no longer raw caller existence
- it is now finer-grained phase naming:
  - `0x48b3e3`
    - reduced alt-mode sequence:
      - font table
      - styles
      - body
  - `0x48b558`
    - full main-document sequence after:
      - settings
      - theme
      - metadata / app-core/custom-props
      - font table
  - `0x48b829`
    - nested glossary/docpart sequence between:
      - font table
      - body

## Gate Impact

This pass materially changes the implementation-reconstruction outlook.

What is now concrete:

- a hidden top-level driver candidate exists above the recovered callback
  wrappers
- multiple side-part wrappers now have function-body evidence:
  - people
  - font table
  - settings
  - theme
  - metadata / app-core/custom-props
  - custom XML
  - customizations
- styles
- raw custom-ribbon part/image import

What is still missing:

- exact symbol/name for the hidden driver
- final naming of the host sink behind the now-identified `0x4ea700`
  incremental-backup stream handoff
- exact scheduler/service and payload naming for the recovered
  `EndImport() -> 0x4ebe40` `SdtRev`-like flush

So the next gate should be phrased as:

1. keep treating the `0x48b2d0` region as the main orchestration candidate
2. keep refining the now-concrete settings landing helper beyond:
   - `ImportCustomXmlSchema(...)`
   - `ImportWriteProtectedInfo(...)`
   - `ImportProtectedInfo(...)`
   - settings-owned docvar landing through the `ImportDocVar(...)` sink
3. attribute the `GetCoreDocument() +0x430` sink behind `0x4ea700` to a named
   core-document method inside the now narrowed inc-backup family
4. finish naming the `EndImport() -> 0x4ebe40` deferred `SdtRev` flush path
5. close the numbering vertical slice beyond its newly recovered concrete
   wrapper at `0x4c15d0`
