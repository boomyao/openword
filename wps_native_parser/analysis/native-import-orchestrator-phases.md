# Native Import Orchestrator Phases (macOS arm64)

Binary: `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`

This document records the complete phase order of the main import orchestrator
in the WPS Office .docx importer, recovered from the macOS arm64 binary using
radare2. It covers the full lifecycle from `BeginImport` through `EndImport`,
including the `__EndImport` cleanup sequence.

## Architecture Overview

The import orchestrator is split across two layers:

1. **KTxDocumentImporter** (in `wpsio.framework`) -- the receiver/coordinator.
   It owns all sub-importer objects and provides the public API
   (`ImportFonts`, `ImportStyles`, `ImportParagraph`, `ImportSection`, etc.)
   that the format-specific reader calls.

2. **Format-specific driver** (in e.g. `libwordml12w.so` / equivalent macOS
   plugin) -- the caller/driver. It reads the OOXML package parts and invokes
   `KTxDocumentImporter` methods in the correct phase order. On Linux this
   driver was identified at `0x48b2d0` (hidden, non-exported).

`KTxDocumentImporter::ImportDocumentDatas()` is a stub that returns
`0x80000001` -- the real driver is in the format plugin, not in `wpsio`.

## KTxDocumentImporter Field Offset Map

These offsets are relative to the `this` pointer of `KTxDocumentImporter`:

| Offset   | Type / Purpose                         | Getter Method                     | Address    |
|----------|----------------------------------------|-----------------------------------|------------|
| `0x00`   | vtable pointer                         | --                                | --         |
| `0x08`   | File format descriptor                 | `_GetFileFormat()`                | `0x2638bc` |
| `0x10`   | IKFilterEventNotify*                   | --                                | --         |
| `0x18`   | Source doc theme (old ref)             | `GetSourceDocTheme()`             | `0x2645e0` |
| `0x20`   | Source doc theme agent                 | `GetSourceDocThemeAgent()`        | `0x2645e8` |
| `0x28`   | Core document text metrics             | --                                | --         |
| `0x30`   | Import mode (int)                      | `_GetImpMode()`                   | `0x264404` |
| `0x34`   | Insert point peri layer (int)          | `_GetInsertPointPeriLayer()`      | `0x26440c` |
| `0x38`   | Subdoc type state                      | --                                | --         |
| `0x40`   | Theme object ptr                       | `GetTheme()`                      | `0x2638f4` |
| `0x48`   | Text stream stack base                 | --                                | --         |
| `0x78`   | Deferred data ptr (People/User map)    | --                                | --         |
| `0x80`   | KTxTableImportHelper*                  | --                                | --         |
| `0x88`   | IKTxImportDocument* (core document)    | `GetCoreDocument()`               | `0x2645c4` |
| `0x90`   | Core imp document                      | `_GetCoreImpDocument()`           | `0x26468c` |
| `0x98`   | Data layer                             | `_GetDataLayer()`                 | `0x264414` |
| `0xb0`   | Core math manager                      | `_GetCoreMathMgr()`              | `0x25f118` |
| `0xb8`   | Core font table                        | `_GetCoreFontTable()`            | `0x2644a8` |
| `0xc0`   | SDT manager                            | `_GetSdtManager()`               | `0x264710` |
| `0xc8`   | Field manager                          | `_GetFieldManager(int)`          | `0x263038` |
| `0xd0`   | Helper obj (alloc'd in BeginImport)    | --                                | --         |
| `0xd8`   | Helper obj (alloc'd in BeginImport)    | --                                | --         |
| `0xe0`   | Helper obj (alloc'd in BeginImport)    | --                                | --         |
| `0xe8`   | SdtRev manager                         | `_GetSdtRevManager()`            | `0x262c50` |
| `0xf0`   | Range class manager                    | `_GetRangeClassManager()`        | `0x25f468` |
| `0xf8`   | Helper obj (alloc'd in BeginImport)    | --                                | --         |
| `0x100`  | Custom XML manager                     | `_GetCustomXmlManager()`         | `0x264694` |
| `0x108`  | Smart tag manager                      | `_GetSmartTagManager()`          | `0x262b38` |
| `0x110`  | **Settings importer**                  | `_GetSettingsImporter()`         | `0x25f4c0` |
| `0x118`  | **Style importer**                     | `_GetStyleImporter()`            | `0x260970` |
| `0x120`  | **Font importer**                      | `_GetFontImporter()`             | `0x26078c` |
| `0x128`  | **Numbering importer**                 | `_GetNumberingImporter()`        | `0x26456c` |
| `0x130`  | (unused/reserved)                      | --                                | --         |
| `0x138`  | **Foot/endnote importer**              | `_GetFootEndnoteImporter()`      | `0x261da8` |
| `0x140`  | Embed font importer                    | `_GetEmbedFontImporter()`        | `0x2616d8` |
| `0x148`  | Property helper impl                   | `_GetPropertyHelperImpl()`       | `0x26453c` |
| `0x150`  | Imp mode helper                        | `_GetImpModeHelper()`            | `0x2645d8` |
| `0x158`  | Command bar importer                   | `_GetCommandBarImporter()`       | `0x261824` |
| `0x160`  | **Drawing importer**                   | `_GetDrawingImporter()`          | `0x260394` |
| `0x168`  | Progress callback                      | --                                | --         |
| `0x170`  | Current text stream                    | `_GetCurTextStream()`            | `0x25f150` |
| `0x178`  | (unused/reserved)                      | --                                | --         |
| `0x180`  | Deferred drawing/math flush obj        | --                                | --         |
| `0x188`  | People importer                        | `_GetPeople()`                   | `0x2612c0` |
| `0x190`  | **Section importer**                   | `_GetSectionImporter()`          | `0x260ae8` |
| `0x198`  | Deferred revision/annotation flush obj | --                                | --         |
| `0x1a0`  | Stored constants (initialized to -1)   | --                                | --         |
| `0x1a8`  | Source doc compatibility mode           | `SetSourceDocCompatibilityMode()`| `0x264684` |
| `0x1b0`  | Stored begin-import state (int)        | --                                | --         |
| `0x1b8`  | Part-time import helper                | --                                | --         |
| `0x1c0`  | Part-time import thread obj            | --                                | --         |
| `0x1c8`  | Body import lifecycle obj              | `_BeforeImportBody()`            | `0x2635c8` |
| `0x1d0`  | Part-time import flag (int)            | --                                | --         |

## Complete Phase Order

### Phase 0: Construction

**`KTxDocumentImporter::KTxDocumentImporter(IKTxImportDocument*, long, IKFilterEventNotify*)`**
- Address: `0x25e4e0`
- Zeroes all sub-importer pointers
- Stores the `IKTxImportDocument*` provider at `+0x88`
- Queries the provider for core document (`+0x28` vtable slot), text metrics,
  and subdoc state
- Checks whether part-time import is enabled via provider `+0x770` vtable slot

### Phase 1: BeginImport

**`KTxDocumentImporter::BeginImport()`**
- Address: `0x25ec30`

```
void BeginImport() {
    _EnsureImportModeHelper();          // 0x25eb20
    _BeginImport();                     // 0x25f054

    // Check for paste/drop mode
    if (!ImpModeHelper->IsPasteOrDrop()) {
        // Get CoreMathMgr, query for initial compatibility mode
        CoreMathMgr = _GetCoreMathMgr();
        CoreMathMgr->QueryCompatMode(1);
        this->storedState_1b0 = result;

        // Allocate helper objects
        helper_d8 = new HelperA(this);   // 0x2a239c, size 0x180
        helper_d0 = new HelperB(this);   // 0x2a43bc, size 0x48
        helper_f8 = new HelperC();       // 0x2d4320
        helper_e0 = new HelperD(this);   // 0x2a2474, size 0x180
        helper_80 = new HelperE(this);   // 0x2a3668, size 0x48

        // Get current text stream, set up initial cursor
        curStream = _GetCurTextStream();
        impModeHelper = _GetImpModeHelper();

        // Query IKTxImportDocument for content-type reader
        // Set up initial section / insert point layers
        // Handle paste-in-progress scenarios
    }

    // Store insert point peri layer at +0x34
    _GetCurTextStream();
    ImpModeHelper->InitStream(curStream);
}
```

### Phase 1a: _BeginImport (setup)

**`KTxDocumentImporter::_BeginImport()`**
- Address: `0x25f054`

```
void _BeginImport() {
    _GetDrawingImporter();               // 0x260394 - lazy-init
    DrawingImporter->Init();             // 0x2b2f1c

    if (ImpModeHelper->IsPasteOrDrop())
        return;

    // Initialize settings importer
    _GetSettingsImporter();              // 0x25f4c0 - lazy-init
    SettingsImporter->Init();            // 0x2937a4

    // Query core imp document for subdoc type
    CoreImpDocument->GetSubdocType(&subdocType);

    if (subdocType != -1) {
        // Resolve content stream from core document
        CoreDocument->QueryInterface("content-stream", &stream);
        stream->SetContentMode();
        subdocIndex = stream->Resolve(subdocType);
    }

    EnterDocument(subdocIndex, subdocType);  // 0x261e64
}
```

### Phase 2: Settings Import

Called by the format driver:
**`KTxDocumentImporter::ImportSetting(unsigned int, unsigned long)`**
- Address: `0x260d7c`
- Delegates to `_GetSettingsImporter()` at `+0x110`
- Settings include: compat mode, default tab stops, margin defaults, etc.
- Linux evidence: settings wrapper at `0x4dbcd0` called early in orchestration

### Phase 3: Theme Import

Called by the format driver:
- No dedicated `ImportTheme()` export on KTxDocumentImporter
- The theme object is stored at `+0x40` and accessed via `GetTheme()` at `0x2638f4`
- Theme is imported via the `IKTxImportDocument` provider's `+0x6e0` vtable slot
- Linux evidence: theme wrapper at `0x4e6340`

### Phase 4: Metadata Import

**`KTxDocumentImporter::ImportMeta(KAttributes*, KAttributes*)`**
- Address: `0x2605bc`
- Calls `_kso_LoadBuildinDocumentproperties` on core document
- Iterates through the custom properties attribute list
- Linux evidence: metadata wrapper at `0x4e7760`

### Phase 5: Font Table Import

**`KTxDocumentImporter::ImportFonts(KTxFonts*)`**
- Address: `0x260760`
- Delegates to `_GetFontImporter()` at `+0x120`
- Font importer constructor checks file format:
  - DOC format: allocates 0x30-byte importer, calls `0x267210`
  - OOXML format: allocates 0x48-byte importer, calls `0x266ba4`
- Each font entry: `ImportFont(int index, TxFontFamilyName*)`
- Linux evidence: font-table wrapper at `0x4d91a0`

### Phase 6: Styles + Numbering Import

**`KTxDocumentImporter::ImportStyles(KTxStyles*)`**
- Address: `0x26085c`
- Delegates to `_GetStyleImporter()` at `+0x118`
- Style importer main function at `0x278bf0`:

```
void StyleImporter::Import(KTxStyles* styles) {
    if (importer->IsIOBreak()) return;

    // Phase 6a: Pre-process style list
    PreProcessStyles(styles);             // 0x278f80

    if (importer->IsPastePureTextWithProp()) {
        ImportPasteStyles(styles);        // 0x2779cc
        return;
    }

    // Phase 6b: Style iteration loop
    for (int i = 0; i < styles->count(); i++) {
        if (importer->IsIOBreak()) break;

        KTxStyle* style = styles->at(i);

        // Assign style IDs if missing
        if (style->id.empty()) {
            GenerateStyleId(style);
        }

        // Phase 6c: Import individual style
        if (ShouldImportStyle(style)) {
            ImportSingleStyle(style);     // 0x27900c
        }

        // Track style index mapping
        AddToStyleIndexTree(style);
    }

    // Phase 6d: Post-process (includes numbering)
    // The numbering import runs as sub-phase inside styles:
    // _GetNumberingImporter() at +0x128
    // This is the 13-phase styles orchestrator from the
    // numbering vertical slice
}
```

The style importer internally drives numbering import as a nested phase.
`_GetNumberingImporter()` at `0x26456c` creates the `KTxNumbering` object
(ctor at `0x275c9c`) and the numbering import function at `0x27c2d8` runs
inside the styles orchestrator.

Linux evidence: styles wrapper at `0x495210`

### Phase 7: Body Import

This is the main content phase. The format driver calls `_BeforeImportBody()`,
then iterates through the document body XML, calling `ImportParagraph`,
`ImportSection`, `EnterTable`/`LeaveTable`, etc.

#### 7a: _BeforeImportBody

**`KTxDocumentImporter::_BeforeImportBody()`**
- Address: `0x2635c8`
- Delegates to body lifecycle object at `+0x1c8`
- Calls `0x2e2760` to set up the body import state

#### 7b: Body Element Dispatch Loop

The body loop is driven by the format reader. For each element:

**Paragraphs:**
- `ImportParagraph(KTxParagraph*)` at `0x2609e0`
- Two paths:
  - Paste/drop mode: uses `0x2d86d0` then `0x2d870c`
  - Normal mode: creates paragraph context via `0x28a354`, then imports via `0x28a39c`
- Each paragraph can contain inline elements:
  - `AddBookmarkStart/End` -- bookmark range markers
  - `AddDocfieldStart/End` -- field instruction markers
  - `AddCommentRangeStart/End` -- comment anchor markers
  - `AddSdtRevStart/End` -- structured document tag revision markers
  - `AddDocLockStart/End` -- document protection markers
  - `AddExceptionStart/End` -- exception range markers

**Sections:**
- `ImportSection(KTxSection*)` at `0x260a5c`
- Two paths:
  - Paste/drop mode: uses `0x2d89b4`
  - Normal mode: delegates to `_GetSectionImporter()` at `+0x190`, then calls `0x292c04`

**Tables:**
- `EnterTable(KPropertyBag*)` at `0x2624e8`
- `EnterRow(KPropertyBag*)` at `0x262620`
- `EnterCell(KPropertyBag*)` at `0x2626b8`
- `LeaveCell()` at `0x262704`
- `LeaveRow(KTxParagraph*)` at `0x26266c`
- `LeaveTable()` at `0x2625e4`
- `EnterTextFrameForTable(KPropertyBag*)` at `0x262740` / `LeaveTextFrameForTable()` at `0x2627e0`

**Drawings:**
- `ImportMetroBlob(IKShape*, WmlDrawing*, tagRECT*)` at `0x2604cc`
- `ImportVBAObject(IStorage*)` at `0x260b3c`
  - Uses `_GetDrawingImporter()` at `+0x160`
- `PasteGvml(DmlGroupShape*)` at `0x26034c`

**Footnotes / Endnotes:**
- `ImportFootnoteBody(KTxFootEndnote*)` at `0x261d74`
- `ImportEndnoteBody(KTxFootEndnote*)` at `0x261d78`
- Both delegate to `_GetFootEndnoteImporter()` at `+0x138`
- UOF variants: `ImportFootnoteBodyForUof()`, `ImportEndnoteBodyForUof()`

**Comments:**
- `AddCommentRangeStart(KTxCommentRangeStart*)` at `0x262eb8`
- `AddCommentRangeEnd(KTxCommentRangeEnd*)` at `0x262ef0`
- `AddCommentReference(KTxCommentInfo*, KPropertyBag*)` at `0x262f28`

**Fields:**
- `AddField(int, mso_word::FLT, int)` at `0x262fd0`
- Uses `_GetFieldManager(int)` at `+0xc8`

**RSIDs (revision save IDs):**
- `ImportRsids(unsigned int, int)` at `0x26187c`

**DocVars:**
- `ImportDocVar(char16_t*, char16_t*)` at `0x261798`

**Users:**
- `ImportUser(char16_t const*, char16_t const*, unsigned int)` at `0x260ffc`
- `CachePerson(char16_t const*, char16_t const*, char16_t const*)` at `0x264870`

#### 7c: _AfterImportBody

**`KTxDocumentImporter::_AfterImportBody()`**
- Address: `0x2635d8`
- Delegates to body lifecycle object at `+0x1c8`
- Calls `0x2e276c`

### Phase 8: Post-Body Imports

After the main body, the format driver may import additional parts:

**People (comment authors):**
- Linux evidence: people wrapper at `0x4d8d90`
- `_GetPeople()` at `+0x188`, address `0x2612c0`

**Custom XML parts:**
- `ImportCustomXmlPart(IStream*, WStr const&)` at `0x2613d0`
- `ImportCustomXmlSchema(char16_t const*)` at `0x261940`
- `_GetCustomXmlManager()` at `+0x100`, address `0x264694`
- Linux evidence: custom XML wrapper at `0x4e9560`

**Command bars / customizations:**
- `_GetCommandBarImporter()` at `+0x158`, address `0x261824`
- `ImportCustomRibbonPart(IStream*, int)` at `0x261414`
- `ImportCustomRibbonImage(WStr const&, IStream*)` at `0x261434`
- Linux evidence: command-bar wrapper at `0x4e9820`, ribbon at `0x4ea3b0`

**Embedded fonts:**
- `ImportEmbedFontForOOXML(IStream*, WStr const&, WStr const&)` at `0x26175c`
- `ImportEmbedTTFFont(IStream*, WStr const&)` at `0x261730`
- `_GetEmbedFontImporter()` at `+0x140`, address `0x2616d8`

**Write protection:**
- `ImportWriteProtectedInfo(KTxWriteProtectedInfo*)` at `0x260dcc`

**Glossary (document parts/building blocks):**
- `GetGlossaryImportDocument(IKTxImportDocument**)` at `0x26404c`
- `ImportDocpart(KWpsDocpartData*)` at `0x2639ec`
- The glossary branch runs a nested `BeginImport -> settings -> fonts -> styles -> body -> EndImport`

### Phase 9: EndImport

**`KTxDocumentImporter::EndImport()`**
- Address: `0x25f1b8`

```
void EndImport() {
    if (ImpModeHelper->IsPasteOrDrop()) goto cleanup;
    if (ImpModeHelper->IsSpecialMode()) goto cleanup;

    // Check part-time import state
    if (partTimeFlag && partTimeThread) {
        partTimeThread->Sync();   // 0x2e3e28
    }

    // Phase 9a: Restore math compatibility mode
    CoreMathMgr = _GetCoreMathMgr();
    CoreMathMgr->RestoreCompatMode(storedState_1b0);

    // Phase 9b: Flush SdtRev manager
    SdtRevManager = _GetSdtRevManager();  // +0xe8
    FlushSdtRevs(CoreDocument, helper_d8, SdtRevManager);  // 0x25a910

    // Phase 9c: Flush range class manager with helper_d8
    RangeClassMgr = _GetRangeClassManager();
    RangeClassMgr->Flush(CoreDocument, helper_d8);          // 0x29463c

    // Phase 9d: Flush range class manager with helper_e0
    RangeClassMgr = _GetRangeClassManager();
    FlushExtended(this, CoreDocument, helper_e0, RangeClassMgr, CoreImpDocument);  // 0x294ce0

    // Phase 9e: Flush settings with helper_f8
    SettingsImporter = _GetSettingsImporter();
    FlushSettings(this, CoreDocument, helper_f8, SettingsImporter);  // 0x2d3534

    // Phase 9f: Flush table helpers
    FlushTableHelpers(this, helper_80, helper_e0);           // 0x295cfc

    // Phase 9g: Handle stored insert point layers
    curStream = _GetCurTextStream();
    if (storedInsertLayer != 0) {
        // Undo initial section breaks
        UndoSectionBreaks(curStream);
    }

    // Phase 9h: Finalize text stream with ImpModeHelper
    ImpModeHelper->FinalizeStream(curStream);                // 0x2d7b40

    // Phase 9i: Flush style importer
    if (StyleImporter != null) {    // +0x118
        StyleImporter->Flush();     // 0x27eb1c
    }

    // Phase 9j: Flush part-time import helper
    if (PartTimeHelper != null) {   // +0x1b8
        // Get text stream position info
        subdocType = _GetCurTextStream()->GetSubdocType();
        pos = _GetCurTextStream()->GetPosition();
        PartTimeHelper->Finalize(subdocType, pos, true);
        delete PartTimeHelper;
        PartTimeHelper = null;
    }

    // Phase 9k: Flush helper_d0
    if (helper_d0 != null) {        // +0xd0
        curStream = _GetCurTextStream();
        helper_d0->Flush(curStream);
    }

    // Phase 9l: Flush deferred data (people/user map)
    if (deferredData != null) {     // +0x78
        if (partTimeFlag && !IsIOBreak()) {
            deferredData = this->deferredData;
        }
        FlushDeferredData(deferredData);  // 0x2d8e48
    }

    // Phase 9m: _EndImport(0)
    _EndImport(0);
    // ... thread cleanup ...
    _ReleaseImportModeHelper();
}
```

### Phase 10: __EndImport (Final Cleanup)

**`KTxDocumentImporter::__EndImport(int)`**
- Address: `0x264170`

This is the final cleanup that flushes all remaining sub-importers:

```
void __EndImport(int mode) {
    // Phase 10a: Flush drawing importer
    if (DrawingImporter != null) {          // +0x160
        DrawingImporter->Flush(mode);       // 0x2b320c
    }

    if (ImpModeHelper->IsPasteOrDrop()) return;

    // Phase 10b: Flush deferred drawing/math items
    if (DeferredDrawingFlush != null) {     // +0x180
        DeferredDrawingFlush->Flush();      // 0x270e8c
        // Iterates 8 deferred-item arrays at
        // offsets +0x1a0..+0x248 of the flush object
        // Calls CoreDocument vtable +0x190 for each batch
        // References "EnableShowTipToPasteMathAsPic" config
    }

    // Phase 10c: Flush numbering importer
    if (NumberingImporter != null) {        // +0x128
        NumberingImporter->Flush();         // 0x275d9c
    }

    // Phase 10d: Flush foot/endnote importer
    if (FootEndnoteImporter != null) {      // +0x138
        FootEndnoteImporter->Flush();       // 0x296358
    }

    // Phase 10e: Flush settings importer
    if (SettingsImporter != null) {         // +0x110
        SettingsImporter->Flush();          // 0x293804
        // Internally calls two sub-flushes:
        //   0x293830 and 0x293a68
    }

    // Phase 10f: Flush part-time import helper (if still present)
    if (PartTimeHelper != null) {           // +0x1b8
        subdocType = _GetCurTextStream()->GetSubdocType();
        pos = _GetCurTextStream()->GetPosition();
        PartTimeHelper->Finalize(subdocType, pos, true);
        delete PartTimeHelper;
        PartTimeHelper = null;
    }

    // Phase 10g: LeaveDocument
    LeaveDocument(null);                    // 0x261f28
    // Pops the text stream stack at +0x48
    // Restores previous text stream to +0x170

    // Phase 10h: Flush custom XML manager
    if (CustomXmlManager != null) {         // +0x100
        CustomXmlManager->Flush();          // 0x2dc110
    }

    // Phase 10i: Flush SDT manager
    if (SdtManager != null) {               // +0xc0
        SdtManager->Flush();               // 0x25d854
    }

    // Phase 10j: Flush deferred revision/annotation object
    if (DeferredRevisionFlush != null) {    // +0x198
        DeferredRevisionFlush->Flush();     // 0x2e17dc
        // Iterates through stored items
        // For each: calls CoreDocument vtable +0xf0
    }
}
```

The `__EndImportPartTimeImport` variant at `0x264264` follows the same
sequence but checks `IsIOBreak()` before each flush step, allowing
partial cleanup during interrupted imports.

## Complete Phase Summary

| #  | Phase                           | KTxDocumentImporter Method          | Address    | Driven By    |
|----|----------------------------------|-------------------------------------|------------|--------------|
| 0  | Construction                     | `KTxDocumentImporter()`             | `0x25e4e0` | App layer    |
| 1  | BeginImport                      | `BeginImport()`                     | `0x25ec30` | Format driver|
| 1a | _BeginImport (draw/settings init)| `_BeginImport()`                    | `0x25f054` | internal     |
| 1b | EnterDocument                    | `EnterDocument()`                   | `0x261e64` | internal     |
| 2  | Settings                         | `ImportSetting(uint, ulong)`        | `0x260d7c` | Format driver|
| 3  | Theme                            | via `GetTheme()` / provider vtable  | `0x2638f4` | Format driver|
| 4  | Metadata                         | `ImportMeta(KAttributes*, KAttributes*)`| `0x2605bc` | Format driver|
| 5  | Font table                       | `ImportFonts(KTxFonts*)`            | `0x260760` | Format driver|
| 6  | Styles + Numbering               | `ImportStyles(KTxStyles*)`          | `0x26085c` | Format driver|
| 7a | _BeforeImportBody                | `_BeforeImportBody()`               | `0x2635c8` | Format driver|
| 7b | Body elements (para/table/sect)  | `ImportParagraph()` etc.            | `0x2609e0` | Format driver|
| 7c | _AfterImportBody                 | `_AfterImportBody()`                | `0x2635d8` | Format driver|
| 8a | People/authors                   | `CachePerson()` / `_GetPeople()`    | `0x264870` | Format driver|
| 8b | Custom XML                       | `ImportCustomXmlPart()`             | `0x2613d0` | Format driver|
| 8c | Command bars / ribbon            | `ImportCustomRibbonPart()`          | `0x261414` | Format driver|
| 8d | Embedded fonts                   | `ImportEmbedFontForOOXML()`         | `0x26175c` | Format driver|
| 8e | Write protection                 | `ImportWriteProtectedInfo()`        | `0x260dcc` | Format driver|
| 8f | Glossary (nested import)         | `GetGlossaryImportDocument()`       | `0x26404c` | Format driver|
| 9  | EndImport begin                  | `EndImport()`                       | `0x25f1b8` | Format driver|
| 9a | Restore math compat              | CoreMathMgr restore                 | --         | internal     |
| 9b | Flush SdtRev manager             | via `_GetSdtRevManager()`           | `0x262c50` | internal     |
| 9c | Flush range class manager (d8)   | via `_GetRangeClassManager()`       | `0x25f468` | internal     |
| 9d | Flush range class manager (e0)   | via `_GetRangeClassManager()`       | `0x25f468` | internal     |
| 9e | Flush settings + helper_f8       | via `_GetSettingsImporter()`        | `0x25f4c0` | internal     |
| 9f | Flush table helpers              | helper_80 + helper_e0               | --         | internal     |
| 9g | Undo section breaks              | _GetCurTextStream                   | `0x25f150` | internal     |
| 9h | Finalize text stream             | ImpModeHelper                       | --         | internal     |
| 9i | Flush style importer             | StyleImporter at +0x118             | `0x27eb1c` | internal     |
| 9j | Flush part-time helper           | PartTimeHelper at +0x1b8            | --         | internal     |
| 9k | Flush helper_d0                  | helper at +0xd0                     | --         | internal     |
| 9l | Flush deferred data              | deferredData at +0x78               | `0x2d8e48` | internal     |
| 10 | __EndImport                      | `__EndImport(int)`                  | `0x264170` | internal     |
| 10a| Flush drawing importer           | DrawingImporter at +0x160           | `0x2b320c` | internal     |
| 10b| Flush deferred drawing/math      | DeferredDrawingFlush at +0x180      | `0x270e8c` | internal     |
| 10c| Flush numbering importer         | NumberingImporter at +0x128         | `0x275d9c` | internal     |
| 10d| Flush foot/endnote importer      | FootEndnoteImporter at +0x138       | `0x296358` | internal     |
| 10e| Flush settings importer          | SettingsImporter at +0x110          | `0x293804` | internal     |
| 10f| Flush part-time helper (retry)   | PartTimeHelper at +0x1b8            | --         | internal     |
| 10g| LeaveDocument                    | `LeaveDocument(null)`               | `0x261f28` | internal     |
| 10h| Flush custom XML manager         | CustomXmlManager at +0x100          | `0x2dc110` | internal     |
| 10i| Flush SDT manager                | SdtManager at +0xc0                 | `0x25d854` | internal     |
| 10j| Flush deferred revisions         | DeferredRevisionFlush at +0x198     | `0x2e17dc` | internal     |

## Cross-Reference with Linux Evidence

The Linux orchestrator at `0x48b2d0` was observed calling in this order:

1. `BeginImport()`
2. Settings wrapper (`0x4dbcd0`)
3. Theme wrapper (`0x4e6340`)
4. Metadata wrapper (`0x4e7760`)
5. Font table wrapper (`0x4d91a0`)
6. Styles wrapper (`0x495210`) -- includes numbering as sub-phase
7. Body wrapper (`0x4da8b0`) -- includes `_KDxBody`, paragraphs, tables, sections
8. People wrapper (`0x4d8d90`)
9. Custom XML wrapper (`0x4e9560`)
10. Command bar wrapper (`0x4e9820`)
11. Custom ribbon wrapper (`0x4ea3b0`)
12. Incremental backup stream (`0x4ea700`)
13. `EndImport()`

**Glossary branch** (nested):
- `BeginImport()` -> settings -> font table -> styles -> body -> `EndImport()`

The macOS binary confirms this exact phase order. The `_BeginImport`
initializes DrawingImporter and SettingsImporter, then `EnterDocument`. The
format driver then calls phases 2-8 in order. `EndImport` handles the
multi-step flush of all deferred data.

## Notes on the Body Import Loop

The body is not iterated by `KTxDocumentImporter` itself. The format driver
(OOXML reader) walks the `w:body` XML and dispatches:

- `<w:p>` -> `ImportParagraph()`
- `<w:tbl>` -> `EnterTable()` / rows / cells / `LeaveTable()`
- `<w:sectPr>` -> `ImportSection()`

Within each paragraph, inline elements are added via dedicated methods:
- Bookmarks: `AddBookmarkStart/End`
- Fields: `AddDocfieldStart/End`, `AddField()`
- Comments: `AddCommentRangeStart/End`, `AddCommentReference()`
- SDT revisions: `AddSdtRevStart/End`
- Doc locks: `AddDocLockStart/End`
- Exceptions: `AddExceptionStart/End`

Section breaks within the body are handled by `ImportSection()` which
delegates to `_GetSectionImporter()` and then calls `0x292c04`.

## Notes on EndImport Cleanup Order

The `__EndImport` cleanup is carefully ordered:

1. **Drawing first** -- flush any deferred shapes/images
2. **Deferred drawing/math** -- process accumulated math-as-picture items
3. **Numbering** -- finalize list numbering assignments
4. **Foot/endnotes** -- flush footnote/endnote bodies
5. **Settings** -- finalize document settings
6. **LeaveDocument** -- pop the text stream stack
7. **Custom XML** -- flush custom XML parts (only for paste/drop)
8. **SDT manager** -- flush structured document tags
9. **Deferred revisions** -- process accumulated revision records

This order ensures that:
- Drawings are resolved before their numbering references
- Numbering is resolved before footnotes that may reference lists
- Settings are finalized after all content is in place
- Custom XML and SDT are last because they may reference any content
