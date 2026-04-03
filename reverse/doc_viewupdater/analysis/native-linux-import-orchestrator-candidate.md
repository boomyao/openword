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
- a clearer styles branch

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
- `0x48b3eb -> 0x4da8b0`
  - `_KDxBody` wrapper
- `0x48b437 -> 0x4dbcd0`
  - settings wrapper
- `0x48b550 -> 0x4d91a0`
  - font-table wrapper
- `0x48b61b -> 0x4d8d90`
  - people wrapper
- `0x48b62a -> 0x4e9560`
  - custom XML / props traversal wrapper
- `0x48b632 -> 0x4da8b0`
  - `_KDxBody` wrapper
- `0x48b68e -> 0x4e9820`
  - customizations wrapper
- `0x48b69d -> 0x4ea3b0`
  - custom-ribbon / command-bar-adjacent helper
- `0x48b6a5 -> 0x4ea700`
  - stream-to-host side-part helper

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
- then iterates customization payloads through:
  - `WmlCustomizations::GetAcds()`
  - `WmlAcds::GetAcdByIndex(...)`
- later branches resolve image parts through:
  - `CustomRibbonUiPart::GetImgPart(...)`
- and forward payloads into the host/import side

Interpretation:

- customizations are now on the concrete orchestration map, not only on the
  symbol map
- this is the clearest current hint that ribbon/command-bar style payloads are
  already inside the same importer driver

## Styles Status

The styles branch is now better bounded, but still weaker than the side-part
wrappers above.

Current evidence:

- helper `0x48baa0`
  - lazily caches a small owner-bound object at `[this + 0x1f0]`
  - resolves:
    - `WordMainPart::GetStylesPart()`
- top-level control path at `0x48b8d2`
  - lazily allocates/caches a `KTxStyles`-shaped landing object at
    `[this + 0x108]`
  - calls helper:
    - `0x50de20`
- exported importer method:
  - `KTxDocumentImporter::ImportStyles(KTxStyles*)`
  - remains locally defined at `0x4f2550`

Current interpretation:

- the styles landing object and styles-part locator are both now visible
- but the exact wrapper that joins:
  - `GetStylesPart()`
  - `WmlStylesPart::Read(...)`
  - `KTxDocumentImporter::ImportStyles(...)`
  is still not fully isolated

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

What is still missing:

- exact symbol/name for the hidden driver
- exact styles wrapper
- cleaner phase ordering inside the top-level driver

So the next gate should be phrased as:

1. keep treating the `0x48b2d0` region as the main orchestration candidate
2. isolate the styles wrapper that connects part-read to `ImportStyles(...)`
3. decide whether `4ea3b0 / 4ea700` are command-bar/custom-ribbon helpers or a
   different side channel
