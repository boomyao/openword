# Native KTxDocumentImporter API Surface

Source: `wpsio.framework/wpsio` exported symbols (macOS arm64, 2026-04-06)

This note captures the complete exported method surface of
`KTxDocumentImporter`, the central class in the WPS docx import chain.

See also:
- `native-callback-slot-map.md` — kso reader-side surface
- `native-numbering-vertical-slice.md` — numbering import detail
- `native-field-vertical-slice.md` — field import detail

## Sub-Importer Getters (Lazy Singletons)

Each getter lazily allocates its helper and caches it in a fixed
importer field offset.

| Getter | Cached At | Notes |
|---|---|---|
| `_GetFieldManager(int)` | `[this + 0xc8]` | size 0x50, queries IProjectionFacetBroker |
| `_GetNumberingImporter()` | `[this + 0x128]` | KTxNumbering, size 0x40 |
| `_GetStyleImporter()` | | |
| `_GetSectionImporter()` | `[this + 0x180]` | KTxSectionImporter, size 0x20 |
| `_GetSettingsImporter()` | | |
| `_GetFontImporter()` | | |
| `_GetDrawingImporter()` | | |
| `_GetDrawingCallBack()` | | |
| `_GetFootEndnoteImporter()` | `[this + 0x128]` | mode-switched: Docx vs UOF |
| `_GetCommandBarImporter()` | | |
| `_GetEmbedFontImporter()` | | |
| `_GetSdtManager()` | | content controls |
| `_GetSdtRevManager()` | `[this + 0xe0]` | KTxDocxSdtRevManager |
| `_GetSmartTagManager()` | | |
| `_GetRangeClassManager()` | | |
| `_GetCustomXmlManager()` | | |
| `_GetPeople()` | | author metadata |
| `_GetPropertyHelperImpl()` | | KTxPropertyHelper |
| `_GetParagraphContext()` | | |
| `_GetMathMgr()` | | math equation manager |
| `_GetCoreMathMgr()` | | |
| `_GetInsertPointPeriLayer()` | | |
| `_GetTextStreamNotifyCenter()` | | |
| `_GetDataLayer()` | | |
| `_GetDataException()` | | |
| `_GetControlNodes()` | | |
| `_GetBreakIO()` | | |
| `_GetCoreDocument()` | `[this + 0x80]` | IKWpsCoreDocument |
| `_GetCoreImpDocument()` | | |
| `_GetCoreFontTable()` | | |
| `_GetCoreEventNotify()` | | |
| `_GetCurTextStream()` | | |
| `_GetDelegateImporter()` | | |
| `_GetImpMode()` | | |
| `_GetImpModeHelper()` | | |
| `_GetFileFormat()` | | |

## Core Import Methods

### Lifecycle
- `BeginImport()` — public entry, delegates to `_BeginImport()`
- `EndImport()` — public entry, delegates to `_EndImport(int)`
- `__EndImport(int)` — inner implementation
- `_BeforeImportBody()` — hook before body import
- `_AfterImportBody()` — hook after body import
- `Close()` — final cleanup

### Content Import
- `ImportParagraph(KTxParagraph*)` — single paragraph
- `ImportSection(KTxSection*)` — section break
- `ImportStyles(KTxStyles*)` — styles + numbering (13 phases)
- `ImportFonts(KTxFonts*)` — font table
- `ImportCommandBar(KTxCommandBar*)` — toolbar/keymap
- `ImportDocpart(KWpsDocpartData*)` — glossary/building blocks
- `ImportFootnoteBody(KTxFootEndnote*)` / `ImportEndnoteBody(KTxFootEndnote*)`
- `ImportFootnoteBodyForUof(KTxUofFootEndnote*)` / `ImportEndnoteBodyForUof(...)`
- `ImportTxbxContent(IWpsTxbxContent*)` — text box content
- `ImportAltChunkStream(IStream*)` — altChunk embedded content
- `ImportWriteProtectedInfo(KTxWriteProtectedInfo*)` — write protection
- `ImportSelectionInfo(KTxSelectionInfo*)` — selection state
- `ImportVBAObject(IStorage*)` — VBA project
- `ImportJdeData(IStream*)` — JDE data

### Table Lifecycle
```
EnterTable(kso::KPropertyBag*)
  EnterRow(kso::KPropertyBag*)
    EnterCell(kso::KPropertyBag*)
      [paragraphs...]
    LeaveCell()
  LeaveRow(KTxParagraph*)
LeaveTable()
```
Also: `EnterTextFrameForTable(kso::KPropertyBag*)` / `LeaveTextFrameForTable()`

### Subdocument Lifecycle
- `EnterDocument(TxSubdocType, int)` — enter subdoc (header/footer)
- `LeaveDocument(IKRange**)` — leave subdoc
- `GetCurSubDocType()` — query current subdoc type
- `IsNeedImportSubDoc(TxSubdocType)` — check if subdoc should be imported

### Document Marker Lifecycle (New → Add → Del)

All markers follow the same three-phase pattern:
1. **New** — allocate a fresh marker object
2. **Add** — insert the marker into the document at the current position
3. **Del** — release the marker object

| Marker Type | New | Add | Del |
|---|---|---|---|
| Bookmark Start | `NewBookmarkStart()` | `AddBookmarkStart(KTxBookmarkStart*)` | `DelBookmarkStart(KTxBookmarkStart**)` |
| Bookmark End | `NewBookmarkEnd()` | `AddBookmarkEnd(KTxBookmarkEnd*)` | `DelBookmarkEnd(KTxBookmarkEnd**)` |
| Comment Range Start | `NewCommentRangeStart()` | `AddCommentRangeStart(KTxCommentRangeStart*)` | `DelCommentRangeStart(KTxCommentRangeStart**)` |
| Comment Range End | `NewCommentRangeEnd()` | `AddCommentRangeEnd(KTxCommentRangeEnd*)` | `DelCommentRangeEnd(KTxCommentRangeEnd**)` |
| Field Start | `NewDocfieldStart()` | `AddDocfieldStart(KTxDocfieldStart*)` | `DelDocfieldStart(KTxDocfieldStart**)` |
| Field End | `NewDocfieldEnd()` | `AddDocfieldEnd(KTxDocfieldEnd*)` | `DelDocfieldEnd(KTxDocfieldEnd**)` |
| Exception Start | `NewExceptionStart()` | `AddExceptionStart(KTxExceptionStart*)` | `DelExceptionStart(KTxExceptionStart**)` |
| Exception End | `NewExceptionEnd()` | `AddExceptionEnd(KTxExceptionEnd*)` | `DelExceptionEnd(KTxExceptionEnd**)` |
| SDT Rev Start | `NewSdtRevStart()` | `AddSdtRevStart(KTxSdtRevStart*)` | `DelSdtRevStart(KTxSdtRevStart**)` |
| SDT Rev End | `NewSdtRevEnd()` | `AddSdtRevEnd(KTxSdtRevEnd*)` | `DelSdtRevEnd(KTxSdtRevEnd**)` |
| Doc Lock Start | `NewDocLockStart()` | `AddDocLockStart(KTxDocLockStart*)` | `DelDocLockStart(KTxDocLockStart**)` |
| Doc Lock End | `NewDocLockEnd()` | `AddDocLockEnd(KTxDocLockEnd*)` | `DelDocLockEnd(KTxDocLockEnd**)` |
| Smart Tag Start | — | `AddSmartTagStart(KTxSmartTagStart*)` | — |
| Smart Tag End | — | `AddSmartTagEnd(KTxSmartTagEnd*)` | — |

### Part-Time Import (Progressive/Background Loading)
- `EnablePartTimeImportFeature()` / `EnablePartTimeImportOldFeature()`
- `DisablePartTimeImport()`
- `IsEnablePartTimeImport()` / `IsInPartTimeImport()`
- `PartTimeImport()` — do one time slice
- `BreakPartTimeImport()` — abort progressive import
- `SetTimeSliceForPartTimeImport(int)`
- `_GetPartTimeImportDefaultTimeSlice(bool)`
- `GetPartTimeImportContext()` / `GetPartTimeImportHelper()`
- `_CheckPartTimeImportEnv()` / `__EndImportPartTimeImport(int)`

### Metro Import (Modern Package)
- `BeginMetroImport()` / `EndMetroImport()`
- `BeginChartTemplateImport()` / `EndChartTemplateImport()`
- `BeginGvmlPaste()` / `EndGvmlPaste()`
- `PasteGvml(DmlGroupShape*)`
- `BeginContentAtom()`

### Query Methods
- `GetCompatibilityMode()` / `SetSourceDocCompatibilityMode(long)`
- `GetTheme()` / `GetThemeAgent()` / `GetSourceDocTheme()` / `GetSourceDocThemeAgent()`
- `GetDrawingHelper()` / `GetDrawingImporter()`
- `GetCoreDocument()` / `GetCoreFontTable()`
- `GetGlossaryImportDocument(IKTxImportDocument**)`
- `GetLimitAreaDataHelper()` / `GetSdtExtensionHelper()`
- `GetChartHost()` / `GetFitTextCollector(bool)`
- `GetRenderUppderBound()` / `GetIOProgressPercent()`
- `HasDmlLinkTextBx()`
- `IsOpen()` / `IsIOBreak()`

### Paste/Insert Mode Flags
- `IsPaste()` / `IsPasteOrDrop()`
- `IsInsertFile()`
- `IsFormatBrush()`
- `IsCoverStylesOnly()` / `IsPasteStylesOnly()`
- `IsUseOriginFormatPaste()` / `IsPasteShapeUseOriginFormat()`
- `IsOriginPasteInParagaph()` / `IsPastePureTextWithProp()`
- `IsUsePasteRecoveryDefault()`
- `IsNewDocByNormalTemplate()` / `IsWithoutExistStyle()`
- `IsAppendIgnoreStyle()`
- `IsIgnoreCommandBar()` / `IsIgnoreDefFrameBrd()` / `IsIgnoreFrameProp()`
- `IsNotUseFontTable()` / `IsNeedImportTable()`
- `IsEqualSourceTheme()`

### Thread Synchronization
- `TheadSyncBegin()` / `TheadSyncEnd()`
- `BlockView(int)` — block UI refresh during import
- `_EnsureLeaveCriticalSection()` / `_BeforeLeaveCriticalSection(int)`
- `_EnsureUnLockRederUpperBound()`

## Semantic Summary

The import chain follows this high-level order:

```
BeginImport()
  _BeginImport()
  _EnsureImportModeHelper()
  ImportStyles(KTxStyles*)         ← includes numbering (13 phases)
  ImportFonts(KTxFonts*)
  _BeforeImportBody()
  [body import loop]:
    for each paragraph:
      ImportParagraph(KTxParagraph*)
    for each section:
      ImportSection(KTxSection*)
    for each table:
      EnterTable → rows → cells → paragraphs → LeaveTable
  _AfterImportBody()
  [subdocument import]:
    EnterDocument(TxSubdocType, ...)
    [headers/footers/footnotes/endnotes/comments]
    LeaveDocument(IKRange**)
  ImportCommandBar(KTxCommandBar*)
  ImportWriteProtectedInfo(KTxWriteProtectedInfo*)
EndImport()
  _EndImport(int)
  __EndImport(int)              ← flushes deferred SdtRev records
  Close()
```

The exact phase order between `_BeginImport()` and body import is
still being recovered by the orchestrator phase agent.
