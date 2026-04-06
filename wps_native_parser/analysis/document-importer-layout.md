# KTxDocumentImporter Complete Field Layout

Consolidated from all vertical-slice analysis files. This maps every known field
offset on the central `KTxDocumentImporter` object in wpsio.framework.

## Object Fields

| Offset  | Size | Type                           | Purpose                                | Source           |
|---------|------|--------------------------------|----------------------------------------|------------------|
| `+0x08` | 8    | `IKTxImportDocument*`          | Import document interface              | revision-slice   |
| `+0x48` | 8    | `TextStreamStack`              | Stack struct for push/pop text streams | hdrftr-slice     |
| `+0x50` | 8    | `void**`                       | Deque bucket array pointer             | hdrftr-slice     |
| `+0x68` | 8    | `uint64_t`                     | Deque internal offset                  | hdrftr-slice     |
| `+0x70` | 8    | `uint64_t`                     | Deque element count (0=empty)          | hdrftr-slice     |
| `+0x78` | 8    | `void*`                        | Data exception helper                  | revision-slice   |
| `+0x80` | 8    | `void*`                        | Extra manager (0x48 bytes)             | revision-slice   |
| `+0x88` | 8    | `IKCoreDocumentProvider*`      | Core document provider                 | drawing-slice    |
| `+0x90` | 8    | `void*`                        | Import mode context (table/tracked)    | para-run-slice   |
| `+0xb0` | 8    | `IKOMathMgr*`                  | Core math manager (lazy-init)          | drawing-slice    |
| `+0xc0` | 8    | `void*`                        | SDT manager                            | drawing-slice    |
| `+0xc8` | 8    | `FieldManager*`                | Field manager (0x50 bytes, lazy)       | field-slice      |
| `+0xd0` | 8    | `KTxDocxCommentManager*`       | Comment manager (0x90 bytes)           | revision-slice   |
| `+0xd8` | 8    | `KTxDocxBookmarkManager*`      | Bookmark manager (0x298 bytes)         | revision-slice   |
| `+0xe0` | 8    | `void*`                        | Docfield manager (0x180 bytes)         | revision-slice   |
| `+0xe8` | 8    | `KTxDocxSdtRevManager*`        | SDT revision manager (0x90 bytes)      | revision-slice   |
| `+0xf0` | 8    | `RangeClassManager*`           | Range class manager (0x30 bytes)       | revision-slice   |
| `+0xf8` | 8    | `KTxDocxExceptionManager*`     | Exception manager (0x168 bytes)        | revision-slice   |
| `+0x110`| 8    | `KTxSettingsImporter*`         | Settings importer (0x98 bytes, lazy)   | section-slice    |
| `+0x118`| 8    | `KTxStyleImporter*`            | Style importer (0x220 bytes, lazy)     | style-slice      |
| `+0x120`| 8    | `KTxFontsImporterBase*`        | Font importer (0x30 or 0x48, lazy)     | font-slice       |
| `+0x128`| 8    | `void*`                        | Numbering importer                     | hdrftr-slice     |
| `+0x130`| 8    | `ParagraphContext*`            | Paragraph context (0x58-0x90, lazy)    | para-run-slice   |
| `+0x138`| 8    | `KTxFootEndnoteImporter*`     | Foot/endnote importer (0x50, lazy)     | hdrftr-slice     |
| `+0x148`| 8    | `void*`                        | Style helper (used by style importer)  | style-slice      |
| `+0x150`| 8    | `ImpModeHelper*`               | Import mode helper                     | para-run-slice   |
| `+0x160`| 8    | `KTxDrawingImporter*`          | Drawing importer (0x38 bytes, lazy)    | drawing-slice    |
| `+0x168`| 8    | `void*`                        | Break IO reference                     | drawing-slice    |
| `+0x170`| 8    | `void*`                        | Current text stream doc (subdoc)       | hdrftr-slice     |
| `+0x178`| 8    | `TextStreamNotifyCenter*`     | Text stream notify center (0x18, lazy) | hdrftr-slice     |
| `+0x180`| 8    | `KTxMathMgr*`                  | Math manager (0x278 bytes)             | drawing-slice    |
| `+0x190`| 8    | `KTxSectionImporter*`          | Section importer (0x18 bytes, lazy)    | section-slice    |
| `+0x1a0`| 8    | `long`                         | Cached compatibility mode (-1=uncached)| section-slice    |
| `+0x1a8`| 8    | `long`                         | Source document compatibility mode      | section-slice    |
| `+0x1b0`| 4    | `uint32_t`                     | Initial text stream position           | hdrftr-slice     |
| `+0x1b8`| 8    | `void*`                        | Deferred section-boundary processor    | hdrftr-slice     |
| `+0x1c0`| 8    | `void*`                        | Critical section lock / break IO alt   | hdrftr-slice     |
| `+0x1d0`| 4    | `uint32_t`                     | Part-time import flag (0=normal,1=part)| hdrftr-slice     |

## Lazy-Init Getters

| Method                          | Address      | Creates at Offset | Object Size |
|---------------------------------|--------------|-------------------|-------------|
| `_GetStyleImporter()`           | `0x260970`   | `+0x118`          | 0x220       |
| `_GetSettingsImporter()`        | `0x25f4c0`   | `+0x110`          | 0x98        |
| `_GetSectionImporter()`         | `0x260ae8`   | `+0x190`          | 0x18        |
| `_GetDrawingImporter()`         | `0x260394`   | `+0x160`          | 0x38        |
| `_GetFieldManager(int)`         | `0x263038`   | `+0xc8`           | 0x50        |
| `_GetMathMgr()`                 | `0x2647f8`   | `+0x180`          | 0x278       |
| `_GetParagraphContext()`        | `0x262534`   | `+0x130`          | 0x58-0x90   |
| `_GetFontImporter()`            | `0x26078c`   | `+0x120`          | 0x30/0x48   |
| `_GetPropertyHelperImpl()`      | `0x2645c4`   | (unknown)         | (varies)    |
| `_GetImpModeHelper()`           | `0x2645d8`   | `+0x150`          | (unknown)   |
| `_GetSdtRevManager()`           | `0x25afa8`   | `+0xe8`           | 0x90        |
| `_GetRangeClassManager()`       | `0x25f468`   | `+0xf0`           | 0x30        |
| `_GetNumberingImporter()`       | (from styles)| (unknown)         | (unknown)   |
| `_GetFootEndnoteImporter()`     | `0x261da8`   | `+0x138`          | 0x50        |
| `_GetTextStreamNotifyCenter()`  | `0x2647c0`   | `+0x178`          | (unknown)   |
| `_GetCurTextStream()`           | `0x25f150`   | `+0x170`          | (varies)    |

## Key Methods

| Method                          | Address      | Size    | Notes                         |
|---------------------------------|--------------|---------|-------------------------------|
| `BeginImport()`                 | `0x25ec30`   | ~600    | Creates all managers           |
| `ImportParagraph(KTxParagraph*)`| `0x2609e0`   | ~200    | Delegates to run dispatch      |
| `ImportFonts(KTxFonts*)`        | `0x260760`   | ~20     | Delegates to font importer     |
| `ImportFont(int, TxFontFamilyName*)`| `0x260828`| ~20    | Single font import             |
| `ImportThemeFontLang(...)`      | `0x261314`   | ~100    | Theme font language settings   |
| `EnterTable(KPropertyBag*)`     | `0x2624e8`   | ~76     | Delegates to ParagraphContext  |
| `LeaveTable()`                  | `0x2625e4`   | ~60     | Delegates to ParagraphContext  |
| `EnterRow(KPropertyBag*)`       | `0x262620`   | ~76     | Delegates to ParagraphContext  |
| `LeaveRow(KTxParagraph*)`       | `0x26266c`   | ~76     | Delegates to ParagraphContext  |
| `EnterCell(KPropertyBag*)`      | `0x2626b8`   | ~76     | Delegates to ParagraphContext  |
| `LeaveCell()`                   | `0x262704`   | ~60     | Delegates to ParagraphContext  |
| `EnterTextFrameForTable(KB*)`   | `0x262740`   | ~76     | Floating table text frame      |
| `LeaveTextFrameForTable()`      | `0x2627e0`   | ~60     | Floating table cleanup         |
| `ImportSection(KTxSection*)`    | `0x260a5c`   | ~100    | Delegates to section importer  |
| `ImportStyles(KTxStyles*)`      | `0x2608fc`   | ~50     | Delegates to style importer    |
| `ImportSetting(uint, ulong)`    | `0x260d7c`   | ~20     | Delegates to settings importer |
| `EnterDocument(SubdocType,int)` | `0x261e64`   | ~200    | Push subdoc context onto stack |
| `LeaveDocument(IKRange**)`      | `0x261f28`   | ~200    | Pop subdoc context, restore    |
| `GetCurSubDocType()`            | `0x25f1a4`   | ~20     | Returns current subdoc type    |
| `_EndImport(int)`               | `0x25f564`   | ~20     | Dispatches normal/parttime     |
| `__EndImport(int)`              | `0x264170`   | ~300    | Main cleanup (11 steps)        |
| `EndImport()`                   | (0x4ebe40)   | --      | Deferred flush, cleanup        |
| `IsIOBreak()`                   | `0x25f518`   | ~20     | Cancellation check             |
| `IsOpen()`                      | `0x25f770`   | ~20     | State check                    |
| `GetCompatibilityMode()`        | `0x26393c`   | ~40     | Cached at +0x1a0               |

## Object Hierarchy

```
KTxDocumentImporter (central coordinator)
├── KTxStyleImporter           (+0x118, 0x220 bytes, 13-phase orchestrator)
│   ├── 12 RB-trees (style maps by name/id/type)
│   ├── 3 property bag sets (para/char/table)
│   └── KTxNumbering*          (accessed via _GetNumberingImporter)
├── KTxSettingsImporter        (+0x110, 0x98 bytes)
│   ├── settings.xml reader    (+0x58)
│   ├── webSettings.xml reader (+0x60)
│   ├── section XML stream     (+0x68)
│   └── settings property bag  (+0x80)
├── KTxFontsImporterBase        (+0x120, 0x30/0x48 bytes)
│   ├── KTxFontsImporter        (variant A, 0x30 bytes, uses IKFontTable)
│   └── KTxDocFontsImporter     (variant B, 0x48 bytes, thread-safe)
├── KTxSectionImporter         (+0x190, 0x18 bytes)
├── KTxDrawingImporter         (+0x160, 0x38 bytes)
│   ├── KTxDgDrawingHelper     (+0x18, 0x350 bytes)
│   ├── VML picture handler    (+0x20, 0x48 bytes)
│   ├── Shape callback         (+0x28, 0x10 bytes)
│   └── Media manager          (+0x30, 0x20 bytes)
├── KTxMathMgr                 (+0x180, 0x278 bytes)
├── FieldManager               (+0xc8, 0x50 bytes)
│   └── IProjectionFacetBroker (stage-2 facet system)
├── KTxDocxBookmarkManager     (+0xd8, 0x298 bytes)
├── KTxDocxCommentManager      (+0xd0, 0x90 bytes)
├── KTxDocxExceptionManager    (+0xf8, 0x168 bytes, 8 slots)
├── KTxDocxSdtRevManager       (+0xe8, 0x90 bytes)
├── DocfieldManager            (+0xe0, 0x180 bytes)
├── RangeClassManager          (+0xf0, 0x30 bytes)
├── ParagraphContext            (+0x130, 0x58-0x90 bytes)
│   ├── BodyParagraphContext    (0x90 bytes)
│   ├── HdrFtrParagraphContext  (0x60 bytes)
│   └── DefaultParagraphContext (0x58 bytes)
├── KTxFootEndnoteImporter     (+0x138, 0x50 bytes, lazy-init)
│   ├── KTxDocxFootEndnoteImporter  (vtable +0xD0, DOCX path)
│   ├── KTxUofFootEndnoteImporter   (vtable +0x90, UOF path)
│   ├── footnote vector        (+0x20..+0x30)
│   └── endnote vector         (+0x38..+0x48)
├── TextStreamStack            (+0x48, deque-based push/pop)
│   └── SubdocContext          (0x50 bytes per entry)
├── TextStreamNotifyCenter     (+0x178, 0x18 bytes, circular DLL)
├── ImpModeHelper              (+0x150)
└── KTxPropertyHelper          (via _GetPropertyHelperImpl)
    ├── DifRunPropFromHistory   (8476 bytes, 60+ props)
    ├── DifParaPropFromHistory  (3340 bytes)
    └── DifRowPropFromHistory   (at 0x2a01e8)
```

## Source Files

Consolidated from:
- `native-style-importer-vertical-slice.md`
- `native-paragraph-run-vertical-slice.md`
- `native-section-settings-vertical-slice.md`
- `native-drawing-math-vertical-slice.md`
- `native-field-vertical-slice.md`
- `native-revision-vertical-slice.md`
- `native-numbering-vertical-slice.md`
