# Native Section & Settings Importer Vertical Slice (macOS arm64)

Binary: `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`

This document records the complete reverse-engineered structure and pseudocode
for the **Section Importer** and **Settings Importer** subsystems of WPS
Office's .docx importer, recovered from the macOS arm64 binary using radare2.

---

## 1. KTxSectionImporter Object Layout

**Size:** 0x18 bytes (24 bytes, allocated via `operator new(0x18)`)
**Constructor:** `0x292bec`
**VTable address:** `0x3d8be8` (label: `vtable.KTxSectionImporter.0`)
**Stored at:** `[KTxDocumentImporter + 0x190]`

| Offset | Size | Type                  | Purpose                                      |
|--------|------|-----------------------|----------------------------------------------|
| `0x00` | 8    | `void*`               | vtable pointer (-> `0x3d8be8`)               |
| `0x08` | 8    | `KTxDocumentImporter*`| back-pointer to owning document importer     |
| `0x10` | 4    | `int32_t`             | current section index (init: `0xFFFFFFFF`)   |
| `0x14` | 4    | `int32_t`             | flags / state (init: `0xFFFFFFFF`)           |

### Constructor Pseudocode

```
// Address: 0x292bec
void KTxSectionImporter::KTxSectionImporter(KTxDocumentImporter* docImporter) {
    this->vtable = &vtable_KTxSectionImporter;   // +0x00
    this->docImporter = docImporter;              // +0x08
    *(uint64_t*)(this + 0x10) = 0x00000000FFFFFFFF; // section index = -1, flags = -1
}
```

### _GetSectionImporter (Lazy Init)

```
// Address: 0x260ae8
KTxSectionImporter* KTxDocumentImporter::_GetSectionImporter() {
    KTxSectionImporter* imp = this->sectionImporter;  // [this + 0x190]
    if (imp == nullptr) {
        imp = new KTxSectionImporter();               // operator new(0x18)
        imp->KTxSectionImporter(this);                // 0x292bec
        this->sectionImporter = imp;                  // [this + 0x190] = imp
    }
    return imp;
}
```

---

## 2. KTxSection Object Layout

**Size:** 0x28 bytes (40 bytes)
**Constructors:** `0x292bcc` (copy), `0x292bdc` (default)

The constructor zeroes 32 bytes at `+0x00` (two `q0` zero vectors = 2x16 bytes)
and stores `wzr` at `+0x20`.

| Offset | Size | Type       | Purpose                                        |
|--------|------|------------|------------------------------------------------|
| `0x00` | 8    | `uint64_t` | pointer to property bag / section property ptr |
| `0x08` | 8    | `uint64_t` | header/footer reference list pointer           |
| `0x10` | 8    | `uint64_t` | text stream / body content pointer             |
| `0x18` | 4    | `uint32_t` | section break type / flags                     |
| `0x1C` | 4    | `uint32_t` | has-header-footer flag                         |
| `0x20` | 4    | `uint32_t` | has-math flag (controls math import path)      |
| `0x24` | 4    | (padding)  | --                                             |

### Constructor Pseudocode

```
// Address: 0x292bdc
void KTxSection::KTxSection() {
    memset(this, 0, 32);     // stp q0, q0 at [this]
    this->hasMath = 0;       // [this + 0x20] = 0
}
```

---

## 3. ImportSection(KTxSection*) -- Complete Pseudocode

**Address:** `0x260a5c` (entry), tail-calls `0x292c04` (worker)

```
// Address: 0x260a5c
void KTxDocumentImporter::ImportSection(KTxSection* section) {
    // Check if import mode is "IO mode 2" (binary/rtf path)
    uint8_t modeFlag = *(uint8_t*)((char*)this->impModeHelper + 7);  // [+0x150]
    bool isIOMode2 = (modeFlag == 2);  // 0x2d6d70

    if (isIOMode2) {
        // Alternative path for non-OOXML formats
        // Build a temp section-import-context on stack
        SectionImportContext ctx;
        ctx.init(this, this->coreImpDocument);   // 0x2d86d0
        ctx.transferSection(section);             // 0x2d89b4 -- moves [section+0x10] to context
        return;
    }

    // Normal OOXML path
    KTxSectionImporter* secImp = _GetSectionImporter();   // 0x260ae8
    void* textStream = _GetCurTextStream();               // 0x25f150
    secImp->DoImportSection(textStream, section);         // tail-call to 0x292c04
}
```

### DoImportSection (the 992-byte worker at 0x292c04)

```
// Address: 0x292c04
// this = KTxSectionImporter, x1 = textStream, x2 = KTxSection*
void KTxSectionImporter::DoImportSection(void* textStream, KTxSection* section) {
    if (section == nullptr) return;

    // Check for IO break (cancellation)
    if (this->docImporter->IsIOBreak())  // 0x25f518
        return;

    // ---- Phase A: Get settings importer and resolve section property bag ----
    KTxSettingsImporter* settingsImp = this->docImporter->_GetSettingsImporter();
    void* sectionXml = settingsImp->GetSectionXml();  // [settingsImp + 0x68]

    // section+0x10 points to a "section properties record"
    void** propBagSlot = (void**)(section + 0x10);

    if (sectionXml != nullptr) {
        // If property bag not yet created at *propBagSlot, create one
        if (*propBagSlot == nullptr) {
            KPropertyBag* bag = _CreatePropertyBag();  // KPropertyBag with vtable 0x3ade80
            *propBagSlot = bag;
        }
        _EnsurePropertyBagReady(propBagSlot);  // 0x1f178

        // Read count of XML properties from sectionXml
        uint32_t propCount = *(uint32_t*)(sectionXml + 8);   // [x24 + 8].w
        if (propCount == 0) goto createDefaultSectionProps;

        // Iterate through property groups (each group has 8 bits)
        // sectionXml+0x10 = array of pointers to bitmask-based property chunks
        // Each chunk: word at [chunk+0] = bitmask, then 8 value slots at +4
        uint32_t idx = 0;
        void** chunkPtrs = (void**)(sectionXml + 0x10);
        void* propBag = *propBagSlot;

        while (idx < propCount) {
            void* chunk = *chunkPtrs++;
            if (chunk != nullptr) {
                uint32_t bitmask = *(uint32_t*)chunk;
                for (int bit = 0; bit < 8; bit++) {
                    if ((bitmask & (1 << bit)) == 0) continue;
                    uint32_t propId = idx + bit;
                    if (propId == 0) continue;  // skip property 0 (sentinel)

                    // Calculate property value slot index
                    uint32_t slotIdx = propId & 7;
                    void* valuePtr = *(void**)((char*)chunk + 4 + slotIdx * 8);

                    // Compute property bag key: upper nibble from metadata table + propId
                    uint32_t metaIdx = propId * 12;  // w27 = 0xc
                    uint32_t metaWord = *(uint32_t*)(metadataBase + metaIdx);
                    uint32_t key = (metaWord & 0xF0000000) | propId;

                    // Store in property bag
                    propBag->SetProperty(key, valuePtr);  // 0x1f234
                }
            }
            idx += 8;
        }
    }

createDefaultSectionProps:
    // ---- Phase B: Create default section properties structure ----
    // This is a 0xC8-byte structure representing section formatting

    // Property ID table at 0x31089c (6 entries, 4 bytes each):
    //   [0] = 0x18, [1] = 0x1a, [2] = 0x16, [3] = 0x19, [4] = 0x1b, [5] = 0x17
    // These are the "mandatory" section property IDs to check/set defaults

    static const uint32_t mandatoryPropIds[] = {0x18, 0x1a, 0x16, 0x19, 0x1b, 0x17};

    KPropertyBagRef defaultProps;  // refcounted, starts at refcount=1
    defaultProps.init();

    for (int i = 0; i < 6; i++) {
        uint32_t propId = mandatoryPropIds[i];
        void* propBag = *propBagSlot;
        // Check if propBag already has this property set
        uint32_t byteIdx = propId >> 3;
        uint8_t* flagPtr = *(uint8_t**)(propBag + byteIdx * 8 + 0x10);
        if (flagPtr != nullptr) {
            uint32_t bitIdx = propId & 7;
            uint8_t flags = *flagPtr;
            if ((flags >> bitIdx) & 1) continue;  // already set, skip
        }
        // Not set -- create and apply default
        _EnsurePropertyBagReady(propBagSlot);
        propBag = *propBagSlot;
        propBag->SetProperty(propId, &defaultProps);  // 0x1f234
    }
    defaultProps.release();

    // ---- Phase C: Check for sectPr "textDirection" flag ----
    void* propBag = *propBagSlot;
    void* textDirSlot = *(void**)(propBag + 0x20);
    bool hasTextDirection = false;
    if (textDirSlot != nullptr) {
        uint8_t textDirByte = *(uint8_t*)textDirSlot;
        hasTextDirection = (textDirByte >> 5) & 1;
    }

    if (!hasTextDirection) {
        // Create section page layout structure (0xC8 bytes)
        SectionPageLayout* layout = XFastAllocate(0xC8);
        memset(layout, 0, sizeof(*layout));   // extensive zero init
        layout->refcount = 1;
        *(uint16_t*)(layout + 8) = 0x0101;   // orientation flags (portrait default)
        *(uint16_t*)(layout + 0x64) = 0x02D0; // default page height (720 twips = 0.5")
        *(uint32_t*)(layout + 0xC0) = 1;      // enabled flag

        // Store as property 0x15 (section page properties)
        _EnsurePropertyBagReady(propBagSlot);
        propBag = *propBagSlot;
        propBag->SetProperty(0x15, layout);  // property bag key 0x15
        layout->release();
    }

    // ---- Phase D: Handle section content (headers/footers, breaks) ----

    // Load section metadata fields
    uint32_t hasHdrFtr = *(uint32_t*)(section + 0x1C);
    if (hasHdrFtr != 0) {
        uint32_t sectionBreakType = *(uint32_t*)(section + 0x18);
        if (sectionBreakType == 0) {
            // Continuous section break path
            void* bodyContent = *(void**)(section + 0x00);
            textStream->InsertSectionBreak(bodyContent, /*continuous=*/true);
            // tail-call to 0x287140
            return;
        }

        // Normal section break
        void* mathMgr = docImporter->_GetMathMgr();
        // Check if section has math content
        uint32_t hasMath = *(uint32_t*)(section + 0x20);
        if (hasMath) {
            mathMgr->BeginSectionMath(textStream, *(void**)section);  // 0x26fb60
            mathMgr->ImportMathContent(textStream, section + 8);       // 0x271240
        }

        // Transfer section properties to text stream
        // section+0x08 = header/footer ref list
        // section+0x00 = body content
        // section+0x10 = property bag
        void* bodyContent = *(void**)(section + 0x00);
        void* hdrFtrList = *(void**)((char*)section + 0x08);
        void* sectionPropBag = *(void**)((char*)section + 0x10);
        textStream->ApplySection(bodyContent, hdrFtrList, sectionPropBag);  // 0x286f64

        if (hasMath) {
            mathMgr->EndSectionMath(textStream);    // 0x271360
            mathMgr->FinalizeMath(textStream);      // 0x27001c (header/footer math)
        }
        return;
    }

    // No headers/footers, no section break -- just apply section properties
    void* bodyContent = *(void**)(section + 0x00);
    void* hdrFtrList = *(void**)((char*)section + 0x08);
    void* sectionPropBag = *(void**)((char*)section + 0x10);
    textStream->ApplySection(bodyContent, hdrFtrList, sectionPropBag);  // 0x286f64

    uint32_t hasMath = *(uint32_t*)(section + 0x20);
    if (hasMath == 0) return;

    // Post-section math finalization
    mathMgr->EndSectionMath(textStream);
    mathMgr->FinalizeMath(textStream);  // processes header/footer math content
}
```

### ApplySection (0x286f64) -- Section Property Transfer

```
// Address: 0x286f64
// x0 = section context, x1 = textStream, x2 = propBag, x3 = hdrFtrRefs
void ApplySection(void* ctx, void* textStream, void* propBag, void* hdrFtrRefs) {
    if (!ctx->ValidateState())  // 0x2870cc
        return;

    // Get the core document part for this section
    void* coreDoc = ctx->coreDocument;                       // [ctx + 0x20]
    GUID partGuid = GUID_SectionPart;                        // 0x2f3128 (16-byte GUID)
    void* sectionPart = coreDoc->GetPartByGuid(partGuid);    // vtable +0xc8
    void* bodyStream = sectionPart->GetBodyStream();         // vtable +0x80
    if (bodyStream == nullptr) return;

    // Prepare section insertion context
    void* sectionRef = ctx->GetSectionRef();                 // [ctx + 0x18]
    TextStreamContext tsCtx;
    tsCtx.init(sectionRef);                                  // 0x25f42c

    ctx->PrepareInsertion(propBag);                          // 0x299180
    // Build section boundary with header/footer metadata
    ctx->BuildSectionBoundary(textStream, ctx, &tsCtx);      // 0x299378

    // Insert section into body stream
    uint32_t sectionIdx = *(uint32_t*)((char*)ctx + 4);
    bool isFirstSection = (textStream == nullptr);
    int result = bodyStream->InsertSection(
        textStream, hdrFtrRefs, &tsCtx,
        nullptr, /*forceInsert=*/true, isFirstSection
    );  // vtable +0x40

    if (result >= 0 && textStream != nullptr) {
        ctx->FinalizeSection(textStream, /*mode=*/0);         // 0x287140
        sectionIdx++;
        *(uint32_t*)((char*)ctx + 4) = sectionIdx;
        // Notify text stream center
        void* notifyCenter = docImporter->_GetTextStreamNotifyCenter(); // 0x2647c0
        notifyCenter->OnSectionInserted(ctx, textStream, propBag, hdrFtrRefs); // 0x2e2968
    }
    // Cleanup tsCtx
}
```

---

## 4. Settings Importer Object Layout

**Size:** 0x98 bytes (152 bytes, allocated via `operator new(0x98)`)
**Constructor:** `0x2937a0` -> `0x2935ac`
**Stored at:** `[KTxDocumentImporter + 0x110]`

| Offset | Size | Type                   | Purpose                                        |
|--------|------|------------------------|------------------------------------------------|
| `0x00` | 4    | `uint32_t`             | flags (init: 0)                                |
| `0x04` | 4    | (padding)              | --                                             |
| `0x08` | 0x20 | `KTxWriteProtectedInfo`| write protection info (constructor at 0x29322c)|
| `0x28` | 8    | `void*`                | zeroed pair slot 1                             |
| `0x30` | 8    | `void*`                | zeroed pair slot 2                             |
| `0x38` | 4    | `uint32_t`             | zeroed                                         |
| `0x3C` | 4    | (padding)              | --                                             |
| `0x40` | 8    | `KTxDocumentImporter*` | back-pointer to owning document importer       |
| `0x48` | 8    | `void*`                | import mode helper (from `_GetImpModeHelper()`)  |
| `0x50` | 8    | `void*`                | IKTxImportDocument provider (arg2)             |
| `0x58` | 8    | `void*`                | settings.xml part reader                       |
| `0x60` | 8    | `void*`                | webSettings.xml part reader                    |
| `0x68` | 8    | `void*`                | section XML stream pointer (zeroed init)       |
| `0x70` | 4    | `uint32_t`             | zeroed                                         |
| `0x74` | 4    | (padding)              | --                                             |
| `0x78` | 8    | `void*`                | zeroed                                         |
| `0x80` | 8    | `KPropertyBag*`        | settings property bag (refcounted, 0x2C bytes) |
| `0x88` | 8    | `uint64_t`             | property bag refcount sentinel (d8 = 0x800000001) |
| `0x90` | 8    | `void*`                | auxiliary settings data pointer                |

### Constructor Pseudocode

```
// Address: 0x2935ac (via trampoline 0x2937a0)
// x0 = this (0x98 bytes), x1 = KTxDocumentImporter*, x2 = IKTxImportDocument*
KTxSettingsImporter* KTxSettingsImporter::KTxSettingsImporter(
    KTxDocumentImporter* docImp, void* importDoc
) {
    // Init embedded KTxWriteProtectedInfo at +0x08
    KTxWriteProtectedInfo::KTxWriteProtectedInfo(this + 8);  // 0x29322c

    this->flags = 0;                         // +0x00
    *(uint64_t*)(this + 0x28) = 0;           // pair slot 1
    *(uint64_t*)(this + 0x30) = 0;           // pair slot 2
    this->field_0x38 = 0;                    // +0x38
    this->sectionXml = nullptr;              // +0x68
    *(void**)(this + 0x80) = nullptr;        // property bag init

    // Allocate 0x2C-byte property bag
    // d8 = 0x800000001 (refcount=1, size indicator=0x80000000)
    this->propBagRef.init();                 // +0x88 = d8 value

    void* propBag = XFastAllocate(0x2C);
    // Initialize: refcount=1, capacity=0x10001, zero data
    *(uint32_t*)(propBag + 0x00) = 1;        // refcount
    *(uint32_t*)(propBag + 0x04) = propBag_size;
    // ... more init (KPropertyBag vtable at 0x3ade80)
    this->propBagPtr = propBag + 8;          // +0x80

    this->docImporter = docImp;              // +0x40

    // Get import mode helper
    void* modeHelper = docImp->_GetImpModeHelper();  // 0x2645d8
    *(void**)(this + 0x48) = modeHelper;
    *(void**)(this + 0x50) = importDoc;      // +0x50

    this->field_0x70 = 0;                   // +0x70
    this->field_0x78 = nullptr;             // +0x78

    // Open settings.xml part via importDoc
    void* settingsReader = importDoc->OpenPart(
        GUID_SettingsPart_Y4  // 0x3108f0 (16-byte GUID)
    );
    *(void**)(this + 0x58) = settingsReader;

    // Open webSettings.xml part
    void* webSettingsReader = importDoc->OpenPart(
        GUID_WebSettingsPart_Q  // 0x310900 (16-byte GUID)
    );
    *(void**)(this + 0x60) = webSettingsReader;
    if (webSettingsReader) webSettingsReader->AddRef();

    // Open auxiliary settings data
    void* auxSettings = ...;  // from 0x310910 GUID
    *(void**)(this + 0x90) = auxSettings;
    if (auxSettings) auxSettings->AddRef();

    return this;
}
```

### _GetSettingsImporter (Lazy Init)

```
// Address: 0x25f4c0
KTxSettingsImporter* KTxDocumentImporter::_GetSettingsImporter() {
    KTxSettingsImporter* imp = *(KTxSettingsImporter**)(this + 0x110);
    if (imp == nullptr) {
        imp = new KTxSettingsImporter();     // operator new(0x98)
        void* importDoc = *(void**)(this + 0x88);
        imp->KTxSettingsImporter(this, importDoc);   // 0x2935ac
        *(KTxSettingsImporter**)(this + 0x110) = imp;
    }
    return imp;
}
```

---

## 5. Settings Import Pseudocode

### ImportSetting(unsigned int, unsigned long) -- Property Dispatcher

**Address:** `0x260d7c`

```
// Address: 0x260d7c
void KTxDocumentImporter::ImportSetting(uint32_t propertyId, uint64_t value) {
    KTxSettingsImporter* settingsImp = _GetSettingsImporter();  // 0x25f4c0
    settingsImp->SetProperty(propertyId, value);                // 0x293bcc
}
```

### SetProperty (0x293bcc) -- Settings Property Router

```
// Address: 0x293bcc
void KTxSettingsImporter::SetProperty(uint32_t propertyId, uint64_t value) {
    if (this->docImporter->IsIOBreak())  // via [this+0x40]
        return;

    // Strip high byte mask from property ID for range check
    uint32_t stripped = propertyId & 0x0FF0FFFF;

    // If property ID <= 0xDA: delegate to core document provider
    if (stripped <= 0xDA) {
        void* provider = *(void**)(this + 0x58);   // settings provider
        void* vtable = *(void**)provider;
        void* fn = *(void**)(vtable + 0x20);        // vtable slot for SetProperty
        fn(provider, propertyId, value);
        return;
    }

    // Properties 0xDB..0xE2: header/footer reference types
    uint32_t hdrFtrIdx = propertyId - 0xDB;
    if (hdrFtrIdx > 7) return;  // out of range

    // Special case: property 0xE0 (hdrFtrIdx == 5) -- sets field at +0x70
    if (hdrFtrIdx == 5) {
        *(uint32_t*)(this + 0x70) = (uint32_t)value;
        return;
    }

    // For properties 0xDB-0xDF, 0xE1-0xE2: store in property bag at +0x68
    // Ensure property bag exists at [this + 0x68]
    void** bagSlot = (void**)(this + 0x68);
    if (*bagSlot == nullptr) {
        KPropertyBag* bag = _CreatePropertyBag();   // 0x3ade80 vtable
        *bagSlot = bag;
    }

    // For 0xDC-0xDF: look up actual string pointer from table at 0x310920
    // Table[0] = 3, Table[1] = 4, Table[2] = 1, Table[3] = 2
    if (hdrFtrIdx >= 1 && hdrFtrIdx <= 4 && value != 0) {
        uint32_t lookupIdx = hdrFtrIdx - 1;  // propertyId - 0xDC
        // Table at 0x310920: maps to header/footer type enum values
        // 0xDC -> 3 (first header), 0xDD -> 4 (first footer)
        // 0xDE -> 1 (even header), 0xDF -> 2 (even footer)
        value = headerFooterTypeTable[lookupIdx];
    }

    // Store the resolved value in the property bag
    _EnsurePropertyBagReady(bagSlot);
    void* bag = *bagSlot;
    // Encode property bag key: 0xE0000025 | encoded_index
    uint32_t key = 0xE0000025 | encodedIndex;  // varies per switch case
    bag->SetProperty(key, value);  // 0x1f234
}
```

### DyImportSetting -- Full Settings Import Phase

**Orchestrator call site:** `0x1596e8`
**Actual function:** `0x16438c` -> `0x161f18`

The orchestrator phase sequence around settings:

```
// Address: 0x1596e8 and surrounding context
void ImportPhase_Settings(KTxDocumentImporter* imp) {
    // Phase: ImportCustomXmlSchema
    imp->ImportCustomXmlSchema();             // 0x16a718  (DyImportDefaultShapeProp)
    if (IsIOBreak()) return;

    // Phase: ImportWriteProtectedInfo
    imp->ImportWriteProtectedInfo();          // 0x159c98  (via [imp + 0x228])
    // This calls 0x17fee0 to validate/apply
    if (IsIOBreak()) return;

    // Phase: ImportProtectedInfo
    imp->ImportProtectedInfo();               // 0x16a968  (DyImportDrawingIds)
    if (IsIOBreak()) return;

    // Phase: SetTaskPartBeginning
    imp->SetTaskPartBeging(0);               // 0x26383c

    // Phase: DyImportSetting (the main settings.xml import)
    imp->DyImportSetting();                  // 0x16438c -> 0x161f18
    if (IsIOBreak()) return;

    // Phase: Import compat flags (post-settings)
    imp->ImportCompatFlags();                // 0x182908
    if (IsIOBreak()) return;
}
```

### DyImportSetting Entry (0x16438c)

```
// Address: 0x16438c
int KTxDocumentImporter::DyImportSetting() {
    if (IsIOBreak()) return 0;
    if (!IsOpen()) return 0;

    void* coreDoc = GetCoreDocument();     // 0x2645c4
    QString taskName = QString::fromLatin1("DyImportSetting");

    // Get progress tracker from core document
    void* progressTracker = coreDoc ? coreDoc->GetProgressTracker() : nullptr;
    ScopedTask task(progressTracker, taskName);

    // Delegate to the worker
    this->_DoImportSettings();              // 0x161f18
    task.finish();

    return 0;
}
```

### _DoImportSettings Worker (0x161f18) -- All Settings Properties

This is a 2560-byte function that imports approximately 60+ settings.
Base property ID constant: `w20 = 0xE0020039`

```
// Address: 0x161f18
void KTxDocumentImporter::_DoImportSettings() {
    // Base property ID: 0xE0020039
    uint32_t base = 0xE0020039;

    // -------- Section 1: Core document settings --------

    // Get settings reader
    void* reader = GetSettingsReader();     // via 0x159d50 + 0x1583dc
    void* webReader = GetWebSettingsReader();  // via 0x159d50 + 0x1583d0

    // Parse settings XML -> settingsData object
    void* settingsData = ParseSettings(webReader);  // 0x135ddc
    void* docImp = this->docImporter;   // [x19]

    // Property: mirrorMargins (bit 0 of [settingsData + 0x0A])
    //   ID = base | 6 = 0xE002003F
    ImportSetting(base | 6, (settingsData->field_0A >> 0) & 1);

    // Property: defaultTabStop
    //   Get from additional settings structure
    //   ID = base - 0x19 = 0xE0020020
    void* extraSettings = GetExtraSettings(reader);  // 0x139e9c
    uint16_t zoomType = extraSettings ? (extraSettings->field_52 & 7) : 1;
    // Map zoom type: 2->3, 3->3, 4->0, 5->2 (lookup table at 0x2f8400)
    if (zoomType >= 2 && zoomType <= 5) {
        static const uint64_t zoomMap[] = {3, 3, 0, 2};
        zoomValue = zoomMap[zoomType - 2];
    } else {
        zoomValue = 1;
    }
    ImportSetting(base - 0x19, zoomValue);     // 0xE0020020 -- zoom type

    // Property: zoomPercent
    //   ID = base - 0x18 = 0xE0020021
    uint16_t zoomPct = extraSettings ? (extraSettings->field_52 >> 3) & 0x1FF : 1;
    ImportSetting(base - 0x18, zoomPct);

    // Property: compat mode (w:compat/w:compatSetting val)
    //   ID = base = 0xE0020039
    if (extraSettings) {
        uint16_t compatBits = (extraSettings->field_52 >> 12) & 3;
        ImportSetting(base, compatBits);
    } else {
        ImportSetting(base, 0);
    }

    // Property: characterSpacingControl
    //   ID = base - 0x38 = 0xE0020001
    ImportSetting(base - 0x38, extraSettings->field_0A);

    // Property: doNotHyphenateCaps
    //   ID = base - 7 = 0xE0020032
    ImportSetting(base - 7, (extraSettings->field_34 >> 28) & 1);

    // Property: trackRevisions
    //   ID = base + 9 = 0xE0020042
    ImportSetting(base + 9, (extraSettings->field_34 >> 26) & 1);

    // Property: doNotUseMarginsForDrawingGridOrigin
    //   ID = base + 0xF = 0xE0020048
    ImportSetting(base + 0xF, (extraSettings->field_52 >> 15) & 1);

    // Property: gutterAtTop
    //   ID = base + 0x64 = 0xE002009D
    ImportSetting(base + 0x64, (extraSettings->field_00 >> 43) & 1);

    // Property: bookFoldRevPrinting
    //   ID = base + 0x61 = 0xE002009A
    ImportSetting(base + 0x61, (extraSettings->field_00 >> 44) & 1);

    // Property: displayHorizontalDrawingGridEvery
    //   ID = base + 0x62 = 0xE002009B
    ImportSetting(base + 0x62, extraSettings->field_10);

    // Property: displayVerticalDrawingGridEvery
    //   ID = base + 0x63 = 0xE002009C
    ImportSetting(base + 0x63, extraSettings->field_0E);

    // Property: documentProtection
    //   ID = base + 0x5E = 0xE0020097
    ImportSetting(base + 0x5E, (extraSettings->field_00 >> 46) & 1);

    // Property: autoHyphenation
    //   ID = base - 0x24 = 0xE0020015
    ImportSetting(base - 0x24, (extraSettings->field_34 >> 31) & 1);

    // -------- Section 2: Document view / web settings --------

    void* docView = GetDocViewSettings(reader);   // 0x139ed4
    if (docView) {
        // Property: defaultTabStop (from view settings)
        //   ID = base + 0xE = 0xE0020047
        ImportSetting(base + 0xE, (int16_t)docView->field_58);

        // Import font families, draw grid spacing, etc.
        // Properties F002001A and F002001B (string properties -- font names)
        ImportFontFamilies(docView);  // imports up to 100 ANSI font chars + 50 EA chars
    }

    // -------- Section 3: Revision settings --------

    // Properties for: trackFormatting, evenAndOddHeaders, etc.
    //   base - 0x23 = 0xE0020016 (evenAndOddHeaders bit 0)
    //   base - 0x22 = 0xE0020017 (evenAndOddHeaders bits 1-2)
    //   base - 0x20 = 0xE0020019 (bookView bits 3-4)
    ImportSetting(base - 0x23, (docView->field_5A >> 0) & 1);
    ImportSetting(base - 0x22, (docView->field_5A >> 1) & 3);
    ImportSetting(base - 0x20, (docView->field_5A >> 3) & 3);

    // -------- Section 4: Page margin defaults --------
    //   base - 0x2D = 0xE002000C -- drawingGridHorizontalSpacing
    //   base - 0x2C = 0xE002000D -- drawingGridVerticalSpacing
    //   base - 0x29 = 0xE0020010 -- characterSpacing 7-bit
    //   base - 0x28 = 0xE0020011 -- lineSpacing 7-bit
    //   base - 0x2B = 0xE002000E -- drawingGridHorizontalOrigin
    //   base - 0x2A = 0xE002000F -- drawingGridVerticalOrigin
    //   base - 0x27 = 0xE0020012 -- drawingGridDocGrid (bit 15)
    //   base - 0x0D = 0xE002002C -- (bit 11 of +0x19A offset)
    //   base - 0x0C = 0xE002002D -- (bit 12 of +0x19A offset)
    //   base - 0x0B = 0xE002002E -- (bit 13 of +0x19A offset)

    // -------- Section 5: Display / UI settings --------

    void* displaySettings = GetDisplaySettings(reader);  // 0x139f0c
    if (displaySettings) {
        // Property: doNotDisplayPageBoundaries bit
        //   ID = base + 0x94 = 0xE00200CD
        ImportSetting(base + 0x94, (displaySettings->field_1F8 >> 3) & 1);

        // Property: showXMLTags
        //   ID = base + 0x10 = 0xE0020049
        ImportSetting(base + 0x10, (displaySettings->field_21E >> 7) & 1);

        // Property: saveXmlDataOnly
        //   ID = base + 0x65 = 0xE002009E
        ImportSetting(base + 0x65, (displaySettings->field_21E >> 12) & 1);

        // Property: saveSubsetFonts
        //   ID = base + 0x66 = 0xE002009F
        ImportSetting(base + 0x66, (displaySettings->field_21E >> 13) & 1);

        // Property: field
        //   ID = base + 0x69 = 0xE00200A2
        ImportSetting(base + 0x69, (displaySettings->field_21E >> 14) & 1);
    }

    // -------- Section 6: DocVars / Rsids import --------
    this->ImportDocVarsAndRsids(reader);     // 0x162aac
    // Imports doc variables at base + 0x03..0x05 = 0xE002003C..3E
    // and RSID tracking info

    // -------- Section 7: Final settings import --------

    // Import zoom settings from web reader
    this->ImportZoomFromWebSettings(webReader);  // 0x16318c
    //   Uses base 0xE002001F for zoom properties

    // Import misc flags
    this->ImportMiscFlags(reader);           // 0x1634ac
    //   0xE1 = formsDesign flag
    //   0xDE = doNotTrackMoves
    //   0xDF = doNotTrackFormatting
    //   0xDC = adjustLineHeightInTable
    //   0xDD = balanceSingleByteDoubleByteWidth
    //   0xDB = (compat bit 0)

    // Import char spacing / grid settings
    this->ImportCharSpacingGrid(reader);     // 0x16359c
    //   0xE002003C = updateFields (bit 63)
    //   0xE002003D = bookFoldPrinting (bit 0)
    //   0xE002003E = doNotShadeFormData (bit 7)

    // Import final compat & display cleanup
    this->ImportFinalSettings();             // 0x163640
    //   Calls 0x1640cc, 0x164174, 0x164234, 0x1642dc

    // Property: proofState
    //   ID = 0xE0 -- flagged only if specific byte pattern found
    if (extraSettings && (extraSettings->field_05 >> 7) & 1) {
        ImportSetting(0xE0, 1);
    }

    // Property: characterWidthControl
    //   ID = base + 0xA = 0xE0020043
    ImportSetting(base + 0xA, 0x0B);  // hardcoded default value 11

    return 0;
}
```

---

## 6. Compatibility Mode Logic

### GetCompatibilityMode()

**Address:** `0x26393c`

```
// Address: 0x26393c
long KTxDocumentImporter::GetCompatibilityMode() {
    long cached = *(long*)(this + 0x1A0);
    if (cached != -1) {
        return cached;
    }

    // Query the core document for compatibility mode
    void* coreDoc = *(void**)(this + 0x88);
    void* vtable = *(void**)coreDoc;
    // vtable offset 0x210 = GetCompatibilityMode virtual call
    long mode = coreDoc->GetCompatibilityMode();  // vtable[0x210/8]

    // Cache the result
    *(long*)(this + 0x1A0) = mode;
    return mode;
}
```

### SetSourceDocCompatibilityMode(long)

**Address:** `0x264684`

```
// Address: 0x264684
void KTxDocumentImporter::SetSourceDocCompatibilityMode(long mode) {
    *(long*)(this + 0x1A8) = mode;
}
```

### IsSourceDocCompatibilityMode03()

**Address:** `0x2633d4`

```
// Address: 0x2633d4
bool KTxDocumentImporter::IsSourceDocCompatibilityMode03() const {
    long mode = *(long*)(this + 0x1A8);
    return (mode == 11);  // Word 2003 compat = value 11 (0x0B)
}
```

### How Compat Flags Are Transferred (0x182908)

The function at `0x182908` is the **compat-flags post-settings** phase.
It reads a parsed compatibility settings structure and bit-blits each
flag into the core document's compat flag bitfield.

```
// Address: 0x182908
int KTxDocumentImporter::ImportCompatFlags() {
    if (!IsOpen()) return 0;

    // Get compat data reader
    void* reader = this->GetSettingsReader();       // 0x159d50 -> 0x1585d8
    void* compatReader = reader;

    // Create compat flag storage (KTxSelectionInfo-like, via 0x293464)
    // This is a property-bag holder initialized to zero
    CompatFlagStorage flagStore;
    flagStore.init();                                // 0x293464

    // Parse compat settings XML
    void* compatData = compatReader->ParseCompat(); // 0x143908
    void* flagDest = flagStore.data;                // [sp]
    void* src = compatData;

    // Bit-blit loop: copy 24+ individual flag bits from compatData to flagDest
    // Each flag is at a specific bit position in a 64-bit word:
    //   bit 0: useSingleBorderforContiguousCells
    //   bit 1: wpJustification
    //   bit 2: noTabHangInd
    //   bit 3: noLeading
    //   bit 4: spaceForUL
    //   bit 5: noColumnBalance
    //   bit 6: balanceSingleByteDoubleByteWidth
    //   bit 7: noExtraLineSpacing
    //   bit 8: doNotLeaveBackslashAlone
    //   bit 9: ulTrailSpace
    //   bit 10: doNotExpandShiftReturn
    //   bit 11: spacingInWholePoints
    //   bit 12: lineWrapLikeWord6
    //   bit 13: printBodyTextBeforeHeader
    //   bit 14: noLineBreaksAfterPunctuation (bit 14)
    //   bit 15: noSpaceRaiseLower (bit 15)
    //   bits 16-22: drawingGridPixels (7-bit field)
    //   bit 23: footnoteLayoutLikeWW8
    //   byte 3 (bits 24-31): adjustLineHeightInTable (8-bit field)
    //   bits 32-63: additional 32 compat flags from field at +4

    // The 64-bit flag word at [flagDest + 0] is built by bfxil/bfi instructions
    uint64_t flags = 0;
    for (int i = 0; i < 24; i++) {
        uint64_t srcBit = (*(uint64_t*)src >> i) & 1;
        flags |= (srcBit << i);
    }
    // Additional multi-bit fields:
    // bits 16..22: 7-bit value from (*(uint64_t*)src >> 16) & 0x7F
    // bits 24..31: byte from *(uint8_t*)(src + 3)
    // bits 32..63: *(uint32_t*)(src + 4)

    // Store the assembled flags into the compat storage
    *(uint64_t*)flagDest = flags;
    // Store additional 32-bit fields at +8, +0xC, +0x10, +0x14
    // from src offsets +8, +0xC, +0x10, +0x14

    // Additional page layout compat fields:
    //   [flagDest + 0x18..0x1F]: 16-bit fields from src + 0x18, 0x1A
    //   [flagDest + 0x1C]: 32-bit from src + 0x1C
    //   [flagDest + 0x20]: two 16-bit half-words from src + 0x20, 0x22

    // Finally import the assembled compat structure
    this->ImportSelectionInfo(&flagStore);    // 0x260fd8
    flagStore.destroy();                      // 0x293524

    return 0;
}
```

---

## 7. Section Property Bag Constants

### Mandatory Section Property IDs (from table at 0x31089c)

These are the 6 property IDs that the section importer always ensures
have values in the section property bag:

| Table Index | Property ID | Hex    | Likely OOXML Mapping               |
|-------------|-------------|--------|-------------------------------------|
| 0           | 24          | `0x18` | `w:pgSz/@w:w` (page width)        |
| 1           | 26          | `0x1A` | `w:pgSz/@w:h` (page height)       |
| 2           | 22          | `0x16` | `w:pgMar/@w:top` (top margin)     |
| 3           | 25          | `0x19` | `w:pgMar/@w:bottom` (bottom margin)|
| 4           | 27          | `0x1B` | `w:pgMar/@w:left` (left margin)   |
| 5           | 23          | `0x17` | `w:pgMar/@w:right` (right margin) |

### Section Page Layout Property

| Property ID | Hex    | Meaning                                    |
|-------------|--------|--------------------------------------------|
| 21          | `0x15` | Section page layout structure (0xC8 bytes) |

### Header/Footer Reference Property IDs

| Property ID | Hex    | Meaning                              |
|-------------|--------|--------------------------------------|
| 0xDB        | `0xDB` | Header/footer compat base flag       |
| 0xDC        | `0xDC` | First page header ref (maps to type 3) |
| 0xDD        | `0xDD` | First page footer ref (maps to type 4) |
| 0xDE        | `0xDE` | Even page header ref (maps to type 1)  |
| 0xDF        | `0xDF` | Even page footer ref (maps to type 2)  |
| 0xE0        | `0xE0` | Header/footer mode flag (stored at +0x70)|
| 0xE1        | `0xE1` | Default header ref                     |
| 0xE2        | `0xE2` | Default footer ref                     |

The lookup table at `0x310920` maps `(propertyId - 0xDC)` to header/footer
type enum:

| Index (propId - 0xDC) | Enum Value | Meaning      |
|------------------------|------------|--------------|
| 0 (0xDC)               | 3          | First header |
| 1 (0xDD)               | 4          | First footer |
| 2 (0xDE)               | 1          | Even header  |
| 3 (0xDF)               | 2          | Even footer  |

---

## 8. Settings Property ID Dictionary

Base property constant: `0xE0020039`

All settings properties are computed as offsets from this base value.
The format is: `(base OP offset)` where OP is `+`, `-`, `|`, or direct.

### Document Layout Properties (base = 0xE0020039)

| Expression         | Computed ID    | OOXML / Purpose                              |
|--------------------|----------------|----------------------------------------------|
| `base \| 6`       | `0xE002003F`   | `w:mirrorMargins`                            |
| `base - 0x19`     | `0xE0020020`   | `w:zoom/@w:val` (zoom type)                  |
| `base - 0x18`     | `0xE0020021`   | `w:zoom/@w:percent` (zoom percentage)        |
| `base`            | `0xE0020039`   | `w:compat/w:compatSetting` mode value        |
| `base - 0x38`     | `0xE0020001`   | `w:characterSpacingControl`                  |
| `base - 7`        | `0xE0020032`   | `w:doNotHyphenateCaps`                       |
| `base + 9`        | `0xE0020042`   | `w:trackRevisions`                           |
| `base + 0xF`      | `0xE0020048`   | `w:doNotUseMarginsForDrawingGridOrigin`      |
| `base + 0x64`     | `0xE002009D`   | `w:gutterAtTop`                              |
| `base + 0x61`     | `0xE002009A`   | `w:bookFoldRevPrinting`                      |
| `base + 0x62`     | `0xE002009B`   | `w:displayHorizontalDrawingGridEvery`        |
| `base + 0x63`     | `0xE002009C`   | `w:displayVerticalDrawingGridEvery`          |
| `base + 0x5E`     | `0xE0020097`   | `w:documentProtection` enabled flag          |
| `base - 0x24`     | `0xE0020015`   | `w:autoHyphenation`                          |
| `base + 0xE`      | `0xE0020047`   | `w:defaultTabStop`                           |
| `base + 0xA`      | `0xE0020043`   | `w:characterWidthControl` (hardcoded 0x0B)   |
| `base + 2`        | `0xE002003B`   | `w:noPunctuationKerning` (special case)      |

### View / Display Properties

| Expression         | Computed ID    | OOXML / Purpose                              |
|--------------------|----------------|----------------------------------------------|
| `base - 0x23`     | `0xE0020016`   | `w:evenAndOddHeaders` (bit 0)               |
| `base - 0x22`     | `0xE0020017`   | `w:evenAndOddHeaders` (bits 1-2, sub-type)  |
| `base - 0x20`     | `0xE0020019`   | `w:bookView` (bits 3-4)                     |
| `base + 0x94`     | `0xE00200CD`   | `w:doNotDisplayPageBoundaries`               |
| `base + 0x10`     | `0xE0020049`   | `w:showXMLTags`                              |
| `base + 0x65`     | `0xE002009E`   | `w:saveXmlDataOnly`                          |
| `base + 0x66`     | `0xE002009F`   | `w:saveSubsetFonts`                          |
| `base + 0x69`     | `0xE00200A2`   | (display flag, bit 14 of field_21E)          |

### Drawing Grid Properties

| Expression         | Computed ID    | OOXML / Purpose                              |
|--------------------|----------------|----------------------------------------------|
| `base - 0x2D`     | `0xE002000C`   | `w:drawingGridHorizontalSpacing`             |
| `base - 0x2C`     | `0xE002000D`   | `w:drawingGridVerticalSpacing`               |
| `base - 0x29`     | `0xE0020010`   | `w:characterSpacing` (7-bit)                 |
| `base - 0x28`     | `0xE0020011`   | `w:lineSpacing` (7-bit)                      |
| `base - 0x2B`     | `0xE002000E`   | `w:drawingGridHorizontalOrigin`              |
| `base - 0x2A`     | `0xE002000F`   | `w:drawingGridVerticalOrigin`                |
| `base - 0x27`     | `0xE0020012`   | (drawing grid bit 15)                        |
| `base - 0x0D`     | `0xE002002C`   | (bit 11 of +0x19A word)                      |
| `base - 0x0C`     | `0xE002002D`   | (bit 12 of +0x19A word)                      |
| `base - 0x0B`     | `0xE002002E`   | (bit 13 of +0x19A word)                      |

### Document Properties (from docView + rsid sections)

| Expression              | Computed ID     | OOXML / Purpose                          |
|-------------------------|-----------------|------------------------------------------|
| `base + 0x6C`          | `0xE00200A5`    | `w:autoFormatOverride` (bit 3)          |
| `base + 0x82`          | `0xE00200BB`    | `w:doNotIncludeSubdocsInStats` bit 0    |
| `base + 0x83`          | `0xE00200BC`    | (bit 1)                                 |
| `base + 0x84`          | `0xE00200BD`    | (bit 2)                                 |
| `base + 0x85`          | `0xE00200BE`    | (bit 3)                                 |
| `base + 0x86`          | `0xE00200BF`    | (bit 5)                                 |
| `base + 0x87`          | `0xE00200C0`    | (bit 6)                                 |
| `base + 0x88`          | `0xE00200C1`    | (bit 7)                                 |
| `base + 0x89`          | `0xE00200C2`    | (bit 8)                                 |
| `base + 0x8A`          | `0xE00200C3`    | (bit 9)                                 |
| `base + 0x8B`          | `0xE00200C4`    | (bit 10)                                |
| `base + 0x8C`          | `0xE00200C5`    | (bit 11)                                |
| `base + 0x8D`          | `0xE00200C6`    | (bit 12)                                |
| `base + 0x8E`          | `0xE00200C7`    | (bit 13)                                |
| `base + 0x8F`          | `0xE00200C8`    | (bit 14)                                |
| `base + 0x90`          | `0xE00200C9`    | (bit 15)                                |
| `base + 7`             | `0xE0020040`    | `w:doNotTrackMoves` (bit 12 of 0x224)   |

### Compat / Misc Flags (direct IDs, no base offset)

| Direct ID | Hex    | OOXML / Purpose                              |
|-----------|--------|----------------------------------------------|
| 0xDB      | `0xDB` | w:compat bit 0 (base compat flag)            |
| 0xDC      | `0xDC` | w:adjustLineHeightInTable (bit 6 of 0x224)   |
| 0xDD      | `0xDD` | w:balanceSingleByteDoubleByteWidth (bit 7)   |
| 0xDE      | `0xDE` | w:doNotTrackMoves                            |
| 0xDF      | `0xDF` | w:doNotTrackFormatting                       |
| 0xE0      | `0xE0` | proofState flag (byte 5 bit 7)               |
| 0xE1      | `0xE1` | formsDesign flag                             |

### DocVar / Rsid Properties (base2 = 0xE0020003)

| Expression              | Computed ID     | OOXML / Purpose                          |
|-------------------------|-----------------|------------------------------------------|
| `base2 + 0`            | `0xE002001F`    | Doc variable / RSID import               |
| `base2 + 3`            | `0xE002003C`    | updateFields (via 0x16318c)              |
| `base2 + 4`            | `0xE002003D`    | bookFoldPrinting                         |
| `base2 + 5`            | `0xE002003E`    | doNotShadeFormData                       |

### Web / Additional Properties (base3 = 0xE002003C)

| Expression              | Computed ID     | OOXML / Purpose                          |
|-------------------------|-----------------|------------------------------------------|
| `base3`                | `0xE002003C`    | w:updateFields (bit 63)                  |
| `base3 \| 1`           | `0xE002003D`    | w:bookFoldPrinting (bit 0 of 0x224)     |
| `base3 \| 2`           | `0xE002003E`    | w:doNotShadeFormData (bit 7 of +0x19A)  |

### Header/Footer String Properties

| Property ID     | Hex          | Purpose                                 |
|-----------------|--------------|------------------------------------------|
| `F002001A`      | `0xF002001A` | ANSI font family name string            |
| `F002001B`      | `0xF002001B` | EA (East Asian) font family name string |
| `F002001A + 1`  | `0xF002001B` | (same, incremented)                     |

---

## 9. Complete Function Address Table

### Section Importer

| Address      | Function                                              |
|--------------|-------------------------------------------------------|
| `0x260a5c`   | `KTxDocumentImporter::ImportSection(KTxSection*)`     |
| `0x260ae8`   | `KTxDocumentImporter::_GetSectionImporter()`          |
| `0x292bec`   | `KTxSectionImporter::KTxSectionImporter()`            |
| `0x292bcc`   | `KTxSection::KTxSection()` (copy ctor)                |
| `0x292bdc`   | `KTxSection::KTxSection()` (default ctor)             |
| `0x292c04`   | `KTxSectionImporter::DoImportSection()` (992 bytes)   |
| `0x294058`   | `KTxSettingsImporter::GetSectionXml()` (returns +0x68)|
| `0x292fe4`   | Continuous section break handler                      |
| `0x29311c`   | Section finalize / validate check                     |
| `0x293024`   | Section importer: register section start              |
| `0x293094`   | Section importer: register section end                |
| `0x286f64`   | `ApplySection()` -- section property transfer         |
| `0x287140`   | `InsertSectionBreak()` -- break insertion             |
| `0x2870cc`   | Section state validation                              |
| `0x26fb60`   | Header/footer import: begin                           |
| `0x271240`   | Header/footer import: content transfer                |
| `0x271360`   | Header/footer import: end section math                |
| `0x27001c`   | Header/footer import: finalize math (1120 bytes)      |
| `0x2d6d70`   | Check IO mode 2 flag                                  |
| `0x2d86d0`   | Alt-path section context init                         |
| `0x2d89b4`   | Alt-path section transfer (moves +0x10 ptr)           |
| `0x2d8a80`   | Alt-path section: full setup + register               |
| `0x2d8ba4`   | Alt-path section: finalize                            |

### Settings Importer

| Address      | Function                                              |
|--------------|-------------------------------------------------------|
| `0x25f4c0`   | `KTxDocumentImporter::_GetSettingsImporter()`         |
| `0x2935ac`   | `KTxSettingsImporter::KTxSettingsImporter()`          |
| `0x2937a0`   | Constructor trampoline (jumps to 0x2935ac)            |
| `0x260d7c`   | `KTxDocumentImporter::ImportSetting(uint, ulong)`     |
| `0x293bcc`   | `KTxSettingsImporter::SetProperty()` (444 bytes)      |
| `0x16438c`   | `DyImportSetting()` entry (208 bytes)                 |
| `0x161f18`   | `_DoImportSettings()` worker (2560 bytes)             |
| `0x182908`   | `ImportCompatFlags()` post-settings (584 bytes)       |
| `0x260fd8`   | `ImportSelectionInfo(KTxSelectionInfo*)`               |
| `0x294050`   | SelectionInfo tail-call (returns +0x80 then 0x293528) |
| `0x293464`   | Compat flag storage constructor                       |
| `0x293524`   | Compat flag storage destructor                        |
| `0x293528`   | Property bag assign/copy                              |

### Settings Sub-Import Functions

| Address      | Function                                              |
|--------------|-------------------------------------------------------|
| `0x16a718`   | `ImportCustomXmlSchema()` (424 bytes)                 |
| `0x159c98`   | `ImportWriteProtectedInfo()` (entry, 20 bytes)        |
| `0x17fee0`   | WriteProtectedInfo validation                         |
| `0x16a968`   | `ImportProtectedInfo()` (1060 bytes)                  |
| `0x162aac`   | `ImportDocVarsAndRsids()` (1760 bytes)                |
| `0x16318c`   | `ImportDocVar()` / zoom from web (612 bytes)          |
| `0x1634ac`   | `ImportMiscFlags()` (240 bytes)                       |
| `0x16359c`   | `ImportCharSpacingGrid()` (164 bytes)                 |
| `0x163640`   | `ImportFinalSettings()` (68 bytes)                    |
| `0x1640cc`   | Final settings sub-step 1                             |
| `0x164174`   | Final settings sub-step 2 (check)                     |
| `0x164234`   | Final settings sub-step 3                             |
| `0x1642dc`   | Final settings sub-step 4                             |
| `0x163cdc`   | DocVar property importer                              |
| `0x163edc`   | DocVar RSID importer                                  |

### Compatibility Mode

| Address      | Function                                              |
|--------------|-------------------------------------------------------|
| `0x26393c`   | `GetCompatibilityMode()`                              |
| `0x264684`   | `SetSourceDocCompatibilityMode(long)`                 |
| `0x2633d4`   | `IsSourceDocCompatibilityMode03() const`              |

### Key Helper Functions

| Address      | Function                                              |
|--------------|-------------------------------------------------------|
| `0x25f518`   | `IsIOBreak()`                                         |
| `0x25f770`   | `IsOpen()`                                            |
| `0x25f150`   | `_GetCurTextStream()`                                 |
| `0x2645c4`   | `GetCoreDocument()`                                   |
| `0x2645cc`   | `_GetCoreDocument()`                                  |
| `0x2645d8`   | `_GetImpModeHelper()`                                 |
| `0x2647f8`   | `_GetMathMgr()`                                       |
| `0x2647c0`   | `_GetTextStreamNotifyCenter()`                        |
| `0x26383c`   | `SetTaskPartBeging(unsigned int)`                     |
| `0x159d50`   | Get settings reader accessor                          |
| `0x1583d0`   | Get web settings reader                               |
| `0x1583dc`   | Get settings reader (alternate)                       |
| `0x139e9c`   | Get extra settings structure                          |
| `0x139ed4`   | Get doc view settings                                 |
| `0x139ef0`   | Get display settings                                  |
| `0x139f0c`   | Get display settings (alternate)                      |
| `0x139f28`   | Get tracking/revision settings                        |
| `0x143908`   | Parse compat settings                                 |
| `0x1f178`    | `_EnsurePropertyBagReady()`                           |
| `0x1f234`    | `KPropertyBag::SetProperty(key, value)`               |
| `0x62998`    | Get property bag size descriptor                      |

---

## 10. VTable Layout: KTxSectionImporter

VTable at `0x3d8be8`:

| Slot | Offset | Address      | Purpose                                |
|------|--------|--------------|----------------------------------------|
| 0    | +0x00  | `0x2931ec`   | virtual method 0                       |
| 1    | +0x08  | `0x08e54c`   | virtual method 1 (from kso?)           |
| 2    | +0x10  | `0x08e554`   | virtual method 2                       |
| 3    | +0x18  | `0x08e55c`   | virtual method 3                       |
| 4    | +0x20  | `0x2930fc`   | virtual method 4 (section finalize)    |
| 5    | +0x28  | `0x08e56c`   | virtual method 5                       |
| 6    | +0x30  | `0x08e574`   | virtual method 6                       |
| 7    | +0x38  | `0x08e57c`   | virtual method 7                       |

---

## 11. Key Data Constants

| Address      | Type       | Value / Content                             |
|--------------|------------|---------------------------------------------|
| `0x31089c`   | uint32[6]  | `{0x18, 0x1a, 0x16, 0x19, 0x1b, 0x17}` -- mandatory section prop IDs |
| `0x310920`   | uint64[4]  | `{3, 4, 1, 2}` -- header/footer type enum map |
| `0x2f3128`   | GUID       | Section/document part GUID (16 bytes)       |
| `0x3108f0`   | GUID       | settings.xml part GUID                      |
| `0x310900`   | GUID       | webSettings.xml part GUID                   |
| `0x310910`   | GUID       | auxiliary settings part GUID                |
| `0x3d8be8`   | vtable     | KTxSectionImporter vtable                   |
| `0x3ade80`   | vtable     | kso::KPropertyBag vtable                    |
| `0x33b95c`   | string     | "DyImportSetting" (task name)               |
| `0x33ba94`   | string     | "DyImportDefaultShapeProp" (task name)      |
| `0x33baad`   | string     | "DyImportDrawingIds" (task name)            |
| `0x39a646`   | wstring    | L"KTxSectionImport" (callback registration) |
| `0x2f4e80`   | uint64     | `0x800000001` (refcount init sentinel)      |
| `0x2f4e00`   | uint64     | `0x2400000001` (property bag init)          |
| `0x2f4e78`   | uint64     | `0xC000000001` (section layout init)        |
| `0x2f8400`   | uint64[4]  | `{3, 3, 0, 2}` -- zoom type lookup table   |
