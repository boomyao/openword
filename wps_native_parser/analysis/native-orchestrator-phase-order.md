# Native Orchestrator Phase Order (macOS arm64)

Recovery of the complete import phase sequence from the WPS Office `.docx`
importer binary (`wpsio` framework, macOS arm64).

See also:

- `native-linux-import-orchestrator-candidate.md` (prior Linux evidence)
- `native-importer-pseudocode-tranche-1.md`
- `native-callback-slot-map.md`

---

## 1. Primary Orchestrator (Switch-Case Driver)

The main orchestrator lives inside a giant switch-case function rooted at
`0x14a600`. The import sequence occupies case arms spanning `0x159354` through
`0x159854`. The `this` pointer (x19) is a `KTxDocumentImporter*`.

### Complete Phase Order

```
Phase  Address   Call Target                         Diagnostic String / Purpose
-----  --------  ----------------------------------  ------------------------------------------
 0     0x159354  sym.func.001598cc                   Pre-import setup (resolves filter medium,
                                                     dispatches on mode 2/4/8)
 1     0x159360  KTxDocumentImporter::BeginImport()  Opens the core document for writing
 2     0x159368  sym.func.001813cc                   "DyImportMeta" -- post-BeginImport metadata
                                                     query; calls GetCoreDocument(), checks
                                                     IsAppendIgnoreStyle, initialises the
                                                     sub-document iterator list
 3     0x15937c  sym.func.001789a8                   "DyImportDocProt" -- document protection
                                                     import; queries CoreDocument for protection
                                                     settings
 4     0x159394  sym.func.001585b0                   Accessor: loads this->field_0x150 (the
                                                     OPC package / part reader object)
       0x1593a4  Loop: iterate embed-font entries     Calls sym.func.001407e4 to enumerate fonts
       0x15940c  ImportEmbedFontForDoc()              Per-font embed import via
                                                     KTxDocumentImporter::ImportEmbedFontForDoc
 5     0x159560  sym.func.00159c44                   Lazy-init helper object at this->0x1e8
                                                     (creates 0x28-byte object); embed-font
                                                     results collector
 6     0x1595a4  rsid-import preamble                 Loads this->field_0x48, calls
                                                     sym.func.001583dc -> sym.func.00139f0c
                                                     to retrieve the rsid list
       0x1595c0  ImportRsids(rsid, 1)                First rsid pass (from document settings)
 7     0x1595c8  rsid-tree iteration                  Loads this->field_0x158 via
                                                     sym.func.001585b8, iterates red-black tree
       0x1595ec  ImportRsids(rsid, 0)                Second rsid pass (from rsid root entries)
 8     0x15965c  sym.func.00182494                   "DyImportCustomXmlSchema" -- custom XML
                                                     schema import; calls
                                                     ImportCustomXmlSchema(char16_t const*)
                                                     for each schema in the part reader
 9     0x159670  sym.func.00159c44                   Re-invoked (same lazy-init helper)
       0x159674  sym.func.0015aca4                   "KDyFontTable_ImportResvertFont" -- font
                                                     table reserved-font import; reads the
                                                     binary font table container, calls
                                                     KTxFonts::AddReservedFont for each
10     0x159688  sym.func.0015c0a0                   "DyImportStyles" -- style definitions
                                                     import; reads style part XML via
                                                     sym.func.0015b43c which constructs
                                                     KTxStyles and iterates LSD entries
11     0x15969c  sym.func.0016a718                   "DyImportDefaultShapeProp" -- default shape
                                                     properties; reads the drawing group
                                                     container via KDgIOSourceImpl::Translate
12     0x1596b0  sym.func.00159c98                   Lazy-init helper object at this->0x228
                                                     (creates 0x50-byte object for comments
                                                     reader)
       0x1596b4  sym.func.0017fee0                   "KDyComments_ImportComments" -- reads
                                                     comments part; calls IsNeedImportSubDoc(4),
                                                     iterates comment entries
13     0x1596c8  sym.func.0016a968                   "DyImportDrawingIds" -- drawing/shape IDs
                                                     (FIDCL mapping); reads
                                                     KDrawingGrpContainer::GetFidcls, maps IDs
                                                     to the core document's shape manager
14     0x1596e0  SetTaskPartBeging(0)                Progress: mark "settings phase beginning"
15     0x1596e8  sym.func.0016438c                   "DyImportSetting" -- settings.xml import;
                                                     reads the settings part via the inner
                                                     reader at sym.func.00161f18
16     0x1596fc  sym.func.00182908                   Post-settings compat-flags import; reads
                                                     this->0x178 (via sym.func.001585d8), copies
                                                     ~30 individual document compatibility bits
                                                     from the settings object to the core doc
17     0x159710  progress-sum loop                    Loads this->field_0x48, iterates parts 3..10
                                                     summing their byte sizes to compute a
                                                     combined progress weight
       0x159750  SetTaskPartBeging(sum)              Progress: accumulated task part weight
18     0x159758  sym.func.0015dae4                   **Body import** -- the largest phase;
                                                     checks IsIOBreak, calls sym.func.0015a000
                                                     to get the body reader, delegates to
                                                     sym.func.0015d7ac which iterates the SAX
                                                     content callback loop over document.xml
19     0x159770  SetTaskPartBeging(0)                Progress: reset for post-body phases
20     0x159778  sym.func.0016a1a0                   "DyImportConnectRules" -- drawing connector
                                                     rules; reads KDrawingContainer::GetSolver,
                                                     calls KDgIOSourceImpl::InfuseSolver, then
                                                     GetDrawingImporter()->virtual_0x10(solver)
21     0x15978c  sym.func.0016a3f8                   "DyImportBackgroundShape" -- page background
                                                     shape; reads KDrawingContainer::GetBkShape,
                                                     calls KShape::QueryProp(0x33f),
                                                     KDgIOSourceImpl::Translate for background
22     0x1597a0  AssocProperty loop preamble          Loads this->field_0x70 via
                                                     sym.func.00158414, iterates 0..0x11
                                                     (18 entries) calling sym.func.001368f4
       0x1597d8  ImportAssocProperty(index, str)     Per-entry: KTxDocumentImporter::
                                                     ImportAssocProperty(unsigned int,
                                                     char16_t const*)
23     0x15980c  sym.func.00182b94                   "DyImportMacros" -- VBA macros import;
                                                     reads this->0x180 (via sym.func.001585e0),
                                                     enumerates macro streams, calls
                                                     ImportMacros
24     0x159820  sym.func.00182f18                   "DyImportCommandbar" -- command bar /
                                                     toolbar customizations; reads this->0x180,
                                                     checks IsIgnoreCommandBar, constructs
                                                     KTxCommandBar and imports toolbar wrappers
25     0x159830  KTxDocumentImporter::EndImport()    Closes the core document, finalises
```

### Pseudocode

```
int Orchestrator::ImportSequence(KTxDocumentImporter* importer) {
    int err = PreImportSetup(importer, filterMedium);       // 0x159354
    if (err < 0) return err;

    importer->BeginImport();                                // 0x159360

    err = ImportMetaAndCoreDocQuery(importer);               // 0x159368  "DyImportMeta"
    if (IsIOBreak()) goto end;

    err = ImportDocumentProtection(importer);                // 0x15937c  "DyImportDocProt"
    if (IsIOBreak()) goto end;

    // --- Embed font enumeration ---
    IPartReader* partReader = importer->GetPartReader_0x150();
    int fontCount = partReader->GetEmbedFontCount();
    for (int i = 0; i < fontCount; i++) {
        FontEntry entry;
        if (partReader->GetEmbedFontEntry(i, &entry) >= 0) {
            importer->ImportEmbedFontForDoc(entry.name);    // 0x15940c
        }
    }
    CollectEmbedFontResults(importer);                      // 0x159560

    // --- RSIDs ---
    IRsidSource* rsidSrc = importer->GetField_0x48();
    uint32_t settingsRsid = rsidSrc->GetSettingsRsid();
    if (settingsRsid)
        importer->ImportRsids(settingsRsid, 1);            // 0x1595c0

    RBTree* rsidTree = importer->GetField_0x158();
    for (auto node : rsidTree) {
        importer->ImportRsids(node.value, 0);               // 0x1595ec
    }

    // --- Custom XML Schema ---
    ImportCustomXmlSchemas(importer);                        // 0x15965c  "DyImportCustomXmlSchema"
    if (IsIOBreak()) goto end;

    // --- Font table (reserved fonts) ---
    ImportReservedFonts(importer);                           // 0x159674  "KDyFontTable_ImportResvertFont"
    if (IsIOBreak()) goto end;

    // --- Styles ---
    ImportStyles(importer);                                  // 0x159688  "DyImportStyles"
    if (IsIOBreak()) goto end;

    // --- Default shape properties ---
    ImportDefaultShapeProperties(importer);                  // 0x15969c  "DyImportDefaultShapeProp"
    if (IsIOBreak()) goto end;

    // --- Comments ---
    InitCommentsReader(importer);                            // 0x1596b0
    ImportComments(importer);                                // 0x1596b4  "KDyComments_ImportComments"
    if (IsIOBreak()) goto end;

    // --- Drawing IDs ---
    ImportDrawingIds(importer);                              // 0x1596c8  "DyImportDrawingIds"
    if (IsIOBreak()) goto end;

    // --- Settings ---
    importer->SetTaskPartBeging(0);                         // 0x1596e0
    ImportSettings(importer);                                // 0x1596e8  "DyImportSetting"
    if (IsIOBreak()) goto end;

    // --- Post-settings compat flags ---
    ImportCompatFlags(importer);                             // 0x1596fc
    if (IsIOBreak()) goto end;

    // --- Progress sum for body phase ---
    uint32_t progressSum = 0;
    for (int part = 3; part < 11; part++) {
        progressSum += partReader->GetPartSize(part);
    }
    importer->SetTaskPartBeging(progressSum);               // 0x159750

    // --- Body import ---
    err = ImportBody(importer);                              // 0x159758
    if (IsIOBreak()) goto end;

    // --- Post-body phases ---
    importer->SetTaskPartBeging(0);                         // 0x159770
    ImportConnectorRules(importer);                          // 0x159778  "DyImportConnectRules"
    if (IsIOBreak()) goto end;

    ImportBackgroundShape(importer);                         // 0x15978c  "DyImportBackgroundShape"
    if (IsIOBreak()) goto end;

    // --- Associated properties (18 entries) ---
    IAssocReader* assocReader = importer->GetField_0x70();
    for (uint32_t i = 0; i < 0x12; i++) {
        wstring val = assocReader->GetEntry(i);
        importer->ImportAssocProperty(i, val.c_str());      // 0x1597d8
    }
    if (IsIOBreak()) goto end;

    // --- Macros ---
    ImportMacros(importer);                                  // 0x15980c  "DyImportMacros"
    if (IsIOBreak()) goto end;

    // --- Command bar ---
    ImportCommandBar(importer);                              // 0x159820  "DyImportCommandbar"

end:
    importer->EndImport();                                   // 0x159830
    return err;
}
```

---

## 2. Body Import Detail

The body import at phase 18 delegates through:

```
sym.func.0015dae4  -- checks IsIOBreak, gets body reader via sym.func.0015a000
  -> sym.func.0015d7ac  -- main body SAX loop
       calls sym.func.00139b98 (init callback from importer)
       calls sym.func.0015e070 (set import mode = 1 / body)
       iterates the binary content table entries via sym.func.00139d0c/00139d14
       for each content block: calls body reader methods
```

Within the second orchestrator path, the body import is wrapped as:

```
sym.func.00211a30  -- constructs WmlContentCallBack on the stack
  -> sym.func.002111dc  -- core body reader
       calls sym.func.00205dd4 (resolve WordMainPart from doc)
       calls sym.func.00201118 (bind part to importer)
       calls SetTaskPartBeging(estimatedSize)
       sets up krt::kcc config "EnableWpsOoxmlMismatch"
       calls WordMainPart::Read(WmlContentCallBack*, IProgressCallback*,
                                IXmlSaxParserStackHelper*)   @ 0x2113dc / 0x211410
       calls sym.func.0021159c (post-body cleanup)
       calls sym.func.00201140 (unbind part)
```

The `WordMainPart::Read` call is the pivotal hand-off from the importer
framework to the kso XML SAX reader. It drives the entire `document.xml`
parse and fires callbacks into the `WmlContentCallBack` vtable, which in
turn invokes `KTxDocumentImporter` methods for paragraphs, runs, tables, etc.

---

## 3. Second Orchestrator (Multi-Thread / Part-Time Import)

Located at `sym.func.00206018`. This is the path taken when the
`EnablePartTimeImportFeature` flag is set (used for paste, insert-file,
and incremental background import).

### Phase Order

```
Phase  Address   Call Target                           Purpose
-----  --------  -----------------------------------   --------------------------
 0     0x206034  EnablePartTimeImportFeature()          Check feature flag
       0x206048  sym.func.00222de0                      Create WordProcessDocument
 1     0x206054  BeginImport()                          Open core doc
 2     0x20605c  EnablePartTimeImportFeature() check    Branch: part-time vs full
```

**Part-time path** (if EnablePartTimeImportFeature returns true):

```
       0x206068  IsPasteStylesOnly() check
       If paste-styles-only:
         0x206074  sym.func.0020829c                    Import font table + styles
         0x20607c  sym.func.0020cbe0                    Import numbering
       Else if format-brush:
         0x2060d4  sym.func.00206104                    Format brush import
       Else:
         0x2060e0  sym.func.00206138                    Full paste/insert import
```

**Full paste/insert path** (`sym.func.00206138`):

```
Phase  Address   Call Target                           Diagnostic / Purpose
-----  --------  -----------------------------------   ----------------------------------
 A     0x206150  sym.func.00210834                     Settings import:
                   -> sym.func.0020cf70                 "_KDxSettings_Import"; reads
                      WordMainPart::GetSettingsPart(),
                      WmlSettingsPart::Read(Settings*),
                      then applies settings to importer
 B     0x206160  sym.func.002069e8                     Comments part-time check;
                                                       checks WordMainPart::GetCommentsPart,
                                                       may DisablePartTimeImport
 C     0x2061a8  SetTaskPartBeging(0)                  Progress reset
 D     0x2061c8  sym.func.0021cadc                     Theme/format-scheme import for paste
                                                       (if IsUseOriginFormatPaste)
 E     0x2061d4  sym.func.0020b77c                     "DxImportMeta" -- metadata import
 F     0x2061dc  sym.func.0020829c                     Font table + styles + numbering
                   -> sym.func.00207d2c                 "_KDxFontTable_Import"; reads
                      WordMainPart::GetFontTablePart(),
                      FontTable, then
                      ImportFonts(KTxFonts)
 G     0x2061e4  sym.func.0020cbe0                     Numbering definitions import
                   -> sym.func.002063bc                 Lazy-init numbering reader at
                      this->0x230 (0x20 byte object)
                   -> sym.func.0020bd20                 Core numbering import
 H     0x2061ec  sym.func.00213cb8                     Incremental numbering fixup
 I     0x2061f4  sym.func.0023d64c                     JDE/VBA project data import;
                                                       reads WordMainPart::GetJdeProjectPart,
                                                       calls ImportJdeData(IStream*)
 J     0x2061fc  sym.func.0021252c                     Post-settings cleanup; calls
                                                       sym.func.0020650c + sym.func.00212328
 K     0x206204  sym.func.0021bf18                     Tree-walk helper (reclaims deferred
                                                       import state from settings)
 L     0x206218  sym.func.0021c2d4                     Second tree-walk (conditional on
                                                       EnablePartTimeImportFeature)
       0x206220  _BeforeImportBody()                   KTxDocumentImporter callback
 M     0x206228  sym.func.00211a30                     **Body import** (same as primary orch)
                                                       WmlContentCallBack + WordMainPart::Read
       0x20623c  _AfterImportBody()                    KTxDocumentImporter callback
 N     0x206260  SetTaskPartBeging(0)                  Progress reset for post-body
 O     0x206268  sym.func.00222048                     Command bar import (checks
                                                       IsIgnoreCommandBar)
 P     0x20627c  sym.func.0021c2d4                     Deferred tree-walk (conditional)
 Q     0x206284  sym.func.002288c4                     "DxImportIncBackupData" -- incremental
                                                       backup data import
 R     0x20628c  sym.func.00206b94                     Glossary / sub-document import
                                                       (see section 4 below)
       0x2060ec  EndImport()                           Close core doc
```

---

## 4. Third Orchestrator: Glossary / Sub-Document Import

Located at `sym.func.00206b94`. Called from the second orchestrator at
`0x20628c`. This handles the `glossaryDocument.xml` part (building blocks,
AutoText entries).

### Flow

```
1. Guard: IsOpen() || IsPasteOrDrop() || IsInsertFile()
2. 0x206bd0  GetWordProcessPart()->GetGolossaryMainPart()
             If null -> skip entirely
3. 0x206be4  Create a new sub-importer scope (sym.func.0025f42c)
4. 0x206bf4  GetGlossaryImportDocument(&subDoc)        @ method 0x26404c
5. 0x206c0c  Construct a local KTxDocumentImporter on the stack (0x200fb8)
             using the glossary document and the same OPC package
6. 0x206cac  subImporter.BeginImport()
7. 0x206cb4  sym.func.00210834                          Settings import
8. 0x206cbc  sym.func.0020829c                          Font table + styles
9. 0x206cc4  sym.func.0020cbe0                          Numbering
10. 0x206ccc sym.func.00211a30                          Body import (glossary XML)
11. 0x206cd4 subImporter.EndImport()
12. 0x206cdc Cleanup sub-importer (sym.func.00205818)
13. Release glossary document reference
```

The glossary sub-import reuses the same phase functions as the main second
orchestrator but with a reduced set: settings, fonts/styles, numbering, body.
No drawing import, no macros, no command bar.

---

## 5. OOXML Part Mapping

| Phase | OOXML Part / Data                | Function                 | Address  |
|-------|----------------------------------|--------------------------|----------|
| 1     | (document lifecycle)             | BeginImport              | 0x159360 |
| 2     | core.xml / metadata              | DyImportMeta             | 0x159368 |
| 3     | settings.xml (protection only)   | DyImportDocProt          | 0x15937c |
| 4     | fontTable.xml (embedded fonts)   | ImportEmbedFontForDoc    | 0x15940c |
| 6-7   | settings.xml (rsids)             | ImportRsids              | 0x1595c0 |
| 8     | customXml/_rels                  | DyImportCustomXmlSchema  | 0x15965c |
| 9     | fontTable.xml (reserved)         | KDyFontTable_ImportResvt | 0x159674 |
| 10    | styles.xml                       | DyImportStyles           | 0x159688 |
| 11    | drawing1.xml (defaults)          | DyImportDefaultShapeProp | 0x15969c |
| 12    | comments.xml                     | KDyComments_ImportComm   | 0x1596b4 |
| 13    | drawing1.xml (FIDCLs)            | DyImportDrawingIds       | 0x1596c8 |
| 14-15 | settings.xml (full)              | DyImportSetting          | 0x1596e8 |
| 16    | settings.xml (compat flags)      | (post-settings compat)   | 0x1596fc |
| 18    | document.xml (body)              | Body import via SAX      | 0x159758 |
| 20    | drawing1.xml (connectors)        | DyImportConnectRules     | 0x159778 |
| 21    | drawing1.xml (background)        | DyImportBackgroundShape  | 0x15978c |
| 22    | document.xml (assoc properties)  | ImportAssocProperty x18  | 0x1597d8 |
| 23    | vbaProject.bin                   | DyImportMacros           | 0x15980c |
| 24    | customizations.xml               | DyImportCommandbar       | 0x159820 |
| 25    | (document lifecycle)             | EndImport                | 0x159830 |

---

## 6. Key Subroutine Cross-Reference

| Subroutine            | Offset within this | Purpose                        |
|-----------------------|--------------------|--------------------------------|
| sym.func.001585b0     | this + 0x150       | OPC package / part reader      |
| sym.func.001585b8     | this + 0x158       | Rsid tree root                 |
| sym.func.001585c0     | this + 0x160       | Custom XML schema reader       |
| sym.func.001585c8     | this + 0x168       | (used by settings helpers)     |
| sym.func.001585d0     | this + 0x170       | (used by drawing helpers)      |
| sym.func.001585d8     | this + 0x178       | Post-settings compat object    |
| sym.func.001585e0     | this + 0x180       | Macros/commandbar stream       |
| sym.func.001585e8     | this + 0x188       | (used by settings inner)       |
| sym.func.001585f0     | this + 0x190       | (used by drawing helpers)      |
| sym.func.00158414     | this + 0x70        | AssocProperty reader           |
| sym.func.001583dc     | this + 0x48        | Rsid source / settings proxy   |
| sym.func.001583e4     | this + 0x58        | Style/font part reader         |
| sym.func.00159c44     | this + 0x1e8       | Embed-font results (0x28 obj)  |
| sym.func.00159c98     | this + 0x228       | Comments reader (0x50 obj)     |

---

## 7. IsIOBreak Pattern

Between almost every phase, the orchestrator calls `sym.func.00185120` (a
thin wrapper that checks `IsIOBreak()` on the importer). If the break flag
is set (e.g. user cancelled, timeout, error), execution jumps to `0x15982c`
which immediately calls `EndImport()` and returns. This provides graceful
early termination at every inter-phase boundary.

---

## 8. SetTaskPartBeging Progress Tracking

Three progress checkpoints exist in the primary orchestrator:

1. `SetTaskPartBeging(0)` at `0x1596e0` -- before settings import
2. `SetTaskPartBeging(sum)` at `0x159750` -- accumulated size of parts 3-10,
   just before body import (the heaviest phase)
3. `SetTaskPartBeging(0)` at `0x159770` -- after body, before post-body phases

The second orchestrator has equivalent checkpoints at `0x2061a8` and `0x206260`.
