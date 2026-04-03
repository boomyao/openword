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
- final attribution for the remaining opaque stream helper at `0x4ea700`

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
  - custom-ribbon part/image helper
- `0x48b6a5 -> 0x4ea700`
  - opaque stream-to-host helper, now known to be distinct from JDE import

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
- later in the same helper, directly calling:
  - `KTxDocumentImporter::ImportUser(...)`
    - visible at:
      - `0x4ec001`
      - `0x4ec040`
  - both current callsites pass:
    - one `WStr`-derived string
    - null secondary string
    - mode/value `1`
  - and are fed from an as-yet unnamed settings-owned record that also carries
    optional date-like fields
- extracting `WmlShapeDefaults` / layout data and forwarding them into a host
  object reachable from `[this + 0x150]`

Interpretation:

- settings import is a real semantic phase, not just a parse-only side effect
- the settings path already exposes several concrete downstream importer hooks
- the hidden-driver ownership question for:
  - `ImportUser(...)`
  - `ImportDocVar(...)`
  is now materially closed to the settings landing helper, not the metadata
  wrapper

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
- later resolves image subparts through:
  - `CustomRibbonUiPart::GetImgPart(WStr const&)`
- and forwards those image streams into the same host sink through the slot
  shape used by:
  - `KTxDocumentImporter::ImportCustomRibbonImage(WStr const&, IStream*)`

Interpretation:

- `0x4ea3b0` is no longer just "command-bar-adjacent"
- it now looks like the hidden-driver inline orchestration for:
  - raw custom-ribbon XML
  - custom-ribbon image payloads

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
- and it still does not line up with a named importer method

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
- final attribution for the opaque `0x4ea700` stream helper
- exact sub-record semantics for the settings-owned `ImportUser(...)` inputs

So the next gate should be phrased as:

1. keep treating the `0x48b2d0` region as the main orchestration candidate
2. keep refining the now-concrete settings landing helper beyond:
   - `ImportCustomXmlSchema(...)`
   - `ImportWriteProtectedInfo(...)`
   - settings-owned `ImportUser(...)`
   - settings-owned docvar landing through the `ImportDocVar(...)` sink
3. attribute `0x4ea700` to a named importer-side host sink or source part
