# Native Linux Import Orchestrator Candidate

This note freezes the first Linux-side evidence for a hidden importer control
path that sits above the already recovered callback wrappers.

See also:

- `reverse/doc_viewupdater/analysis/native-callback-slot-map.md`
- `reverse/doc_viewupdater/analysis/native-importer-pseudocode-tranche-1.md`
- `reverse/doc_viewupdater/analysis/native-wps-linux-parser-surface.md`
- `reverse/doc_viewupdater/analysis/native-word-parser-chain.md`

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
- extracting `WmlShapeDefaults` / layout data and forwarding them into a host
  object reachable from `[this + 0x150]`

Interpretation:

- settings import is a real semantic phase, not just a parse-only side effect
- the settings path already exposes several concrete downstream importer hooks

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
- builds a fast in-memory stream
- copies a payload into that stream through one resolved part object's virtual
  methods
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
- the remaining styles-side gap is phase meaning:
  - two `0x495210` calls on the main import path
  - one `0x495210` call on the nested glossary-like path

## Gate Impact

This pass materially changes the implementation-reconstruction outlook.

What is now concrete:

- a hidden top-level driver candidate exists above the recovered callback
  wrappers
- multiple side-part wrappers now have function-body evidence:
  - people
  - font table
  - settings
  - custom XML
  - customizations
- styles
- raw custom-ribbon part/image import

What is still missing:

- exact symbol/name for the hidden driver
- cleaner phase ordering inside the top-level driver
- final attribution for the opaque `0x4ea700` stream helper

So the next gate should be phrased as:

1. keep treating the `0x48b2d0` region as the main orchestration candidate
2. explain the semantic difference between the three recovered styles callsites
3. attribute `0x4ea700` to a named importer-side host sink
