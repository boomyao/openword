# Drawing and Math Vertical Slice -- Native Import Analysis

Binary: `wpsio.framework/wpsio` (arm64, macOS)  
Reader: `kso.framework/kso`

---

## 1. KTxDocumentImporter Object Layout (Drawing/Math Fields)

Recovered field offsets on `KTxDocumentImporter`:

| Offset | Type | Field |
|--------|------|-------|
| 0x088 | ptr | coreDocumentProvider (IKCoreDocumentProvider*) |
| 0x090 | ptr | importModeContext (used in Begin/EndMetro) |
| 0x0b0 | ptr | coreMathMgr (IKOMathMgr*) -- lazy-init via virtual dispatch |
| 0x0c0 | ptr | sdtManager |
| 0x0c8 | ptr | fieldManager |
| 0x150 | ptr | pasteOrDropHelper / importModeHelper (KDxMetroBlobDocument*) |
| 0x160 | ptr | drawingImporter (KTxDrawingImporter*, size 0x38) |
| 0x168 | ptr | breakIO |
| 0x170 | ptr | curTextStreamDoc (subdoc) |
| 0x178 | ptr | textStreamNotifyCenter |
| 0x180 | ptr | mathMgr (KTxMathMgr*, size 0x278) |
| 0x1b0 | int32 | gvmlPasteSavedPageBreakMode |
| 0x1c0 | ptr | breakIOAlt |
| 0x1d0 | int32 | breakIOFlag |

---

## 2. Drawing Import Entry Points

### 2.1 GetDrawingImporter / _GetDrawingImporter

```
// 0x262fb0 -- trivial getter
IKTxDrawingImporter* KTxDocumentImporter::GetDrawingImporter() {
    return this->drawingImporter;  // [this + 0x160]
}

// 0x260394 -- lazy-init factory
KTxDrawingImporter* KTxDocumentImporter::_GetDrawingImporter() {
    KTxDrawingImporter* imp = this->drawingImporter;  // [this + 0x160]
    if (!imp) {
        imp = new(0x38) KTxDrawingImporter;       // alloc 56 bytes
        void* coreDoc = this->vtbl->GetCoreDocument(this);  // vtbl[0x70]
        KTxDrawingImporter::Init(imp, /*docImporter=*/this, /*coreDoc=*/coreDoc);  // 0x2b2474 -> 0x2b23fc
        this->drawingImporter = imp;               // [this + 0x160] = imp
    }
    return imp;
}
```

Cross-references to `_GetDrawingImporter` (13 call sites): from `_BeginImport`, `PasteGvml`, `BeginMetroImport`, `ImportMetroBlob`, `EndMetroImport`, `BeginChartTemplateImport`, `EndChartTemplateImport`, `ImportVBAObject`, etc.

### 2.2 _GetDrawingCallBack

```
// 0x264708 -- stub, returns nullptr
void* KTxDocumentImporter::_GetDrawingCallBack() {
    return nullptr;  // not used in this docx path
}
```

The drawing callback is **not** stored on KTxDocumentImporter. Instead, the callback is created transiently inside `KTxDrawingImporter` methods (see section 3).

---

## 3. KTxDrawingImporter Object Layout (size = 0x38)

Constructor at `0x2b23fc`:

```
void KTxDrawingImporter::Init(this, KTxDocumentImporter* docImp, void* coreDoc) {
    this->vtbl = &KTxDrawingImporter_vtable;       // [this + 0x00] = 0x3d9920
    this->docImporter = docImp;                     // [this + 0x08]
    this->coreDoc = coreDoc;                        // [this + 0x10]
    this->drawingHelper = nullptr;                  // [this + 0x18] -- size 0x350, alloc'd in helper init
    this->vmlPicHandler = nullptr;                  // [this + 0x20] -- size 0x48
    this->shapeCallback = nullptr;                  // [this + 0x28] -- size 0x10
    this->mediaManager = nullptr;                   // [this + 0x30] -- size 0x20
    
    // Init the drawing helper (0x350 byte object at 0x2af3e0)
    this->drawingHelper = new(0x350) KTxDgDrawingHelper(docImp, coreDoc);
}
```

**Layout:**

| Offset | Size | Field |
|--------|------|-------|
| 0x00 | 8 | vtbl ptr (at 0x3d9920) |
| 0x08 | 8 | docImporter (KTxDocumentImporter*) |
| 0x10 | 8 | coreDoc |
| 0x18 | 8 | drawingHelper (size 0x350, alloc'd at 0x2af3e0) |
| 0x20 | 8 | vmlPicHandler (size 0x48, alloc'd at 0x2bee58) |
| 0x28 | 8 | shapeCallback (size 0x10, alloc'd at 0x2c35e0) |
| 0x30 | 8 | mediaManager (size 0x20, alloc'd at 0x2de0e0) |

### 3.1 KTxDrawingImporter vtable (at 0x3d9920)

| Slot | Address | Likely Method |
|------|---------|---------------|
| 0 | 0x2b24f8 | ImportShape(WmlDrawing*) |
| 1 | 0x2b25d0 | ImportVmlShape(vml::KVmlPicture*) |
| 2 | 0x2b264c | ImportVmlShapeAlt(vml::...) |
| 3 | 0x2b2670 | ImportVmlShapeIfOpen(vml::...) |
| 4 | 0x2b26b4 | ImportShapeComplex(...) |
| 5 | 0x2b2744 | ImportShapeWithMedia(...) |
| 6 | 0x2b27e8 | ImportShapeFromBlob(...) |
| 7 | 0x2b2864 | ImportDmlShape(DmlShape*, ...) |
| 8 | 0x2b2d9c | (additional method) |
| 9 | 0x2b2db4 | (additional method) |
| 10 | 0x2b2e30 | (additional method) |
| 11 | 0x2b2eac | (additional method) |
| 12 | 0x2b2efc | (additional method) |
| 13 | 0x2b2ed4 | (additional method) |
| D0 | 0x2b24e0 | ~KTxDrawingImporter() (deleting) |
| D1 | 0x2b24e4 | ~KTxDrawingImporter() (complete + delete) |

### 3.2 Lazy-init sub-objects

The three sub-objects on `KTxDrawingImporter` are lazy-init:

```
// 0x2b2578 -- _GetVmlPicHandler, lazy creates 0x48 byte obj
KTxDgVmlPicHandler* KTxDrawingImporter::_GetVmlPicHandler() {
    if (!this->vmlPicHandler) {
        this->vmlPicHandler = new(0x48) KTxDgVmlPicHandler(this, this->drawingHelper);
    }
    return this->vmlPicHandler;
}

// 0x2b280c -- _GetShapeCallback, lazy creates 0x10 byte obj
KTxDgShapeCallback* KTxDrawingImporter::_GetShapeCallback() {
    if (!this->shapeCallback) {
        this->shapeCallback = new(0x10) KTxDgShapeCallback(this, this->drawingHelper);
    }
    return this->shapeCallback;
}

// 0x2b25f4 -- _GetMediaManager, lazy creates 0x20 byte obj
KTxDgMediaManager* KTxDrawingImporter::_GetMediaManager() {
    if (!this->mediaManager) {
        this->mediaManager = new(0x20) KTxDgMediaManager(this, this->drawingHelper);
    }
    return this->mediaManager;
}
```

---

## 4. MetroBlob Import Path (DML/DrawingML)

### 4.1 BeginMetroImport (0x260470)

```
int KTxDocumentImporter::BeginMetroImport() {
    KDxMetroBlobDocument* blob = new(0x38) KDxMetroBlobDocument(
        this->importModeContext,   // [this + 0x90]
        this                       // docImporter
    );
    this->pasteOrDropHelper = blob;   // [this + 0x150]
    
    KTxDrawingImporter* imp = this->_GetDrawingImporter();
    imp->PrepareForImport();           // 0x2b2f1c -- iterates drawing parts
    
    return 0;
}
```

### 4.2 ImportMetroBlob (0x2604cc)

```
int KTxDocumentImporter::ImportMetroBlob(IKShape* shape, WmlDrawing* drawing, tagRECT* rect) {
    KTxDrawingImporter* imp = this->_GetDrawingImporter();
    // Stores shape+rect at drawingHelper->offset_0x300, then imports
    return KTxDrawingImporter::ImportMetroBlobShape(imp, shape, drawing, rect);
    // -> branches to 0x2b6c50, which:
    //    1. Stores (shape, rect) pair at drawingHelper[0x300]
    //    2. Gets shapeCallback via _GetShapeCallback()
    //    3. Delegates to 0x2c3e00 -> 0x2c38bc (_ImportDmlShape)
}
```

### 4.3 EndMetroImport (0x260508)

```
int KTxDocumentImporter::EndMetroImport() {
    KTxDrawingImporter* imp = this->_GetDrawingImporter();
    imp->EndImport(/*mode=*/1);        // 0x2b320c -- cleanup
    this->_ReleaseImportModeHelper();
    return 0;
}
```

### 4.4 Core DML Shape Import (0x2c38bc)

```
int KTxDgDmlImporter::_ImportDmlShape(
    KTxDgShapeCallback* cb, WmlDrawing* drawing /*or equivalent*/
) {
    // 1. Get core document provider
    // 2. Create logging context "KTxDgDmlImporter::_ImportDmlShape"
    // 3. Get GraphicData from drawing's anchor/inline
    int graphicType = GraphicData::GetType(graphicData, 0);
    
    // 4. Dispatch on graphicType
    if ((graphicType & ~1) == 6) {
        // Types 6/7 -> chart or similar embedded graphic
        importChartOrEmbed(cb, graphicData);
    } else {
        // Normal shape -- get AbstractShape from GraphicData
        AbstractShape* shape = GraphicData::GetShape(graphicData, 0);
        importShape(cb, shape);
    }
}
```

---

## 5. GVML Paste Path

### 5.1 BeginGvmlPaste (0x2602c8)

```
int KTxDocumentImporter::BeginGvmlPaste() {
    // Create import mode context
    KDxMetroBlobDocument* blob = new(0x38) KDxMetroBlobDocument(
        this->importModeContext, this
    );
    
    // Get or init coreMathMgr
    IKOMathMgr* mathMgr = this->_GetCoreMathMgr();  // [this + 0xb0], lazy via [0x88]->vtbl[0x7f8]
    
    // Save current page break mode
    int savedMode = mathMgr->vtbl[0x1a8](mathMgr, 1);  // SetBreakMode(1)
    this->gvmlPasteSavedPageBreakMode = savedMode;      // [this + 0x1b0]
    
    this->pasteOrDropHelper = blob;
    this->_BeginImport();
}
```

### 5.2 PasteGvml (0x26034c)

```
void KTxDocumentImporter::PasteGvml(DmlGroupShape* groupShape) {
    KTxDrawingImporter* imp = this->_GetDrawingImporter();
    ITextStream* ts = this->_GetCurTextStream();
    // Dispatch to ImportDmlShapeForGvml
    KTxDrawingImporter::ImportDmlForGvml(imp, groupShape, ts, nullptr);
    // -> 0x2b6c14 -> shapeCallback -> 0x2c3a8c
}
```

### 5.3 GVML Shape Import Dispatch (0x2c3a8c)

```
int KTxDgDmlImporter::ImportDmlShapeForGvml(
    KTxDgShapeCallback* cb, DmlGroupShape* group, ITextStream* ts, void* extra
) {
    // Logging: "KTxDgDmlImporter::ImportDmlShapeForGvml"
    
    int importMode = 3;  // default
    
    if (DmlGroupShapeBase::Size(group) == 1) {
        DmlShape* child = DmlGroupShapeBase::GetChild(group, 0);
        if (child && (DmlShape::IsPicture(child) || DmlShape::IsGraphicFrame(child))) {
            importMode = determineMode(child);  // 0x1fc830
        }
    }
    
    // Check if import allowed
    if (importMode == 7) { /* special handling */ }
    
    // Iterate children and import each
    for (uint32_t i = 0; i < DmlGroupShapeBase::Size(group); i++) {
        DmlShape* child = DmlGroupShapeBase::GetChild(group, i);
        importSingleDmlShape(cb, child, ...);
    }
}
```

---

## 6. EndImport Drawing Cleanup (0x2b320c)

```
void KTxDrawingImporter::EndImport(int mode) {
    bool partTime = this->docImporter->EnablePartTimeImportFeature();
    if (!partTime) {
        this->_EndImportInternal();  // 0x2b32f0
    }
    
    if (mode == 1) {
        // Metro/chart import -- single-pass finalize
        this->_FinalizeSingleShapeImport();  // 0x2b5c60
    } else {
        // Full document import -- multi-step finalize
        this->_FinalizeShapeTree();          // 0x2b3540
        this->_ProcessShapeConnections();    // 0x2b3938
        this->_ApplyFieldShapes();           // 0x2b3c0c
        this->_ProcessGroupShapes();         // 0x2b4b30
        this->_ProcessOleObjects();          // 0x2b53d8
        this->_ProcessOleObjectsAlt();       // 0x2b5434
        this->_ProcessTextBoxes();           // 0x2b586c
        this->_ProcessWatermarks();          // 0x2b594c
        this->_ProcessMiscShapes();          // 0x2b5a48
    }
    
    this->_CommitToDrawingCanvas();          // 0x2b5f38
    
    // Post-process: update data manager
    auto* helper = this->drawingHelper;
    if (helper->dataAtOffset298) {
        releaseDataMgr(helper->dataAtOffset298);
    }
    
    // Check if document supports VML fallback
    void* coreDoc = helper->coreDoc;
    if (coreDoc->vtbl[0x718](coreDoc)) {    // HasVmlFallback()
        this->_ApplyVmlFallback();           // 0x2b6454
    } else {
        this->_ApplyDmlOnly();               // 0x2b62b4
    }
    
    this->_FinalCleanup();                   // 0x2b64f4
    this->_ResetState();                     // 0x2b6570
    helper->shapeCount = 0;                  // [helper + 0x32c] = 0
}
```

---

## 7. VML vs DML Dispatch

The VML/DML dispatch is **not** done via separate `KTxDgDmlCallback` / `KTxDgVmlCallback` classes on the wpsio side. Instead:

### 7.1 kso-side: `DmlDrawingCallback` in kso

In `kso.framework`, the key callback class is:
- `DmlDrawingCallback` (vtable at `0x19ae848`, typeinfo at `0x19ae870`)
  - `AddLockedCanvas(DmlGroupShape*)` at `0x57ff20`
  - Used by `DmlCbDrawingHandler(DmlDrawingCallback*, OpenXmlPart*)` at `0x58b600`
  - Also: `ksodrawing::GraphicHandler::ReadSubElements(tag, XmlRoAttr*, DrawingCallback*, vector<AbstractShape*>&)` at `0x8569b0`

### 7.2 wpsio-side: Dispatch in KTxDrawingImporter

The `KTxDrawingImporter` vtable has separate slots for:
- **DML shapes**: slot 7 (`ImportDmlShape` at `0x2b2864`) -- handles `DmlShape*` objects
- **VML shapes**: slots 1-2 (`ImportVmlShape` at `0x2b25d0`, `0x2b264c`) -- handles `vml::KVmlPicture*`

The VML pic handler at `0x2beed8` iterates VML pictures:
```
void KTxDgVmlPicHandler::ImportVmlPictures(vml::KVmlPicture* pics) {
    for (uint32_t i = 0; i < vml::KVmlPicture::Count(pics); i++) {
        auto* data = vml::KVmlPicture::Get(pics, i);
        if (data->type == 1) {  // [data + 8] == 1
            IKShape* shapePtr = vml::KVmlPictureData::GetShapePtr(data);
            this->callback->vtbl[0x18](this->callback, shapePtr);  // AddShape
            break;
        }
    }
}
```

### 7.3 Decision point in reading layer (kso)

The `WmlDrawing` class in kso (`0x6479b4`) provides:
- `WmlDrawing::MakeAnchor()` at `0x647a14` -- for floating drawings (wp:anchor)
- `WmlDrawing::MakeInline()` at `0x647ab4` -- for inline drawings (wp:inline)

Both anchor and inline can contain either DML or VML content. The reader parses the XML and creates the appropriate shape objects. The wpsio importer then receives either DML (`DmlShape*`, `DmlGroupShape*`) or VML (`vml::KVmlPicture*`) objects.

---

## 8. Drawing Helper Internal Object (size = 0x350)

Created at `0x2af3e0`, stored at `KTxDrawingImporter[0x18]`.

Key internal offsets (from constructor analysis):

| Offset | Type | Purpose |
|--------|------|---------|
| 0x000 | ptr | coreDoc reference |
| 0x018-0x048 | structs | Multiple vector/deque structures (7 nested collections) |
| 0x090-0x0b0 | structs | Additional vector pairs |
| 0x258 | ptr | Some sub-structure |
| 0x278 | ptr | Some sub-structure |
| 0x290 | ptr | Some sub-structure |
| 0x2f0 | ptr | Some sub-structure |
| 0x300 | ptr | metroBlobPair (IKShape*, tagRECT*) -- for ImportMetroBlob |
| 0x32c | int32 | shapeCount (reset to 0 at end-import) |

---

## 9. Shape Callback Object (size = 0x10)

Created at `0x2c35e0` -- trivial two-pointer struct:

```
struct KTxDgShapeCallback {
    void* drawingImporter;    // [0x00] = KTxDrawingImporter*
    void* drawingHelper;      // [0x08] = from drawingHelper's coreDoc chain
};
```

Used as the bridge between the drawing importer and the shape-level import functions.

---

## 10. Math Import Chain

### 10.1 _GetCoreMathMgr (0x25f118)

```
IKOMathMgr* KTxDocumentImporter::_GetCoreMathMgr() {
    IKOMathMgr* mgr = this->coreMathMgr;  // [this + 0xb0]
    if (!mgr) {
        // Get from coreDocumentProvider via virtual dispatch
        void* provider = this->coreDocumentProvider;  // [this + 0x88]
        mgr = provider->vtbl[0x7f8](provider);  // GetOMathMgr()
        this->coreMathMgr = mgr;                 // [this + 0xb0]
    }
    return mgr;
}
```

### 10.2 _GetMathMgr (0x2647f8)

```
KTxMathMgr* KTxDocumentImporter::_GetMathMgr() {
    KTxMathMgr* mgr = this->mathMgr;  // [this + 0x180]
    if (!mgr) {
        mgr = new(0x278) KTxMathMgr;
        
        // Ensure coreMathMgr is initialized
        IKOMathMgr* coreMgr = this->coreMathMgr;  // [this + 0xb0]
        if (!coreMgr) {
            void* provider = this->coreDocumentProvider;
            coreMgr = provider->vtbl[0x7f8](provider);
            this->coreMathMgr = coreMgr;
        }
        
        KTxMathMgr::Init(mgr, /*docImporter=*/this, /*coreMathMgr=*/coreMgr);  // 0x26f9d0
        this->mathMgr = mgr;  // [this + 0x180]
    }
    return mgr;
}
```

### 10.3 KTxMathMgr Initialization (0x26f9d0 -> 0x26f8f0)

The `KTxMathMgr` (size = 0x278) manages 8 ring-buffer queues for different math content types:

```
void KTxMathMgr::Init(this, KTxDocumentImporter* docImp, IKOMathMgr* coreMgr) {
    // Register with text-stream notify center
    auto* notifyCenter = docImp->_GetTextStreamNotifyCenter();
    notifyCenter->Unregister(this->notifyReceiver);  // [this + 0x10]
    
    // Reset notify receiver
    if (this->notifyReceiver) {
        this->notifyReceiver->vtbl[0x40](...);  // Reset()
    }
    
    // Clean up 8 ring-buffer queues (offsets 0x18..0x198, stride 0x30 each)
    for (int i = 0; i < 8; i++) {
        auto* queue = &this->queues[i];  // this + 0x40 + i*0x30
        // Drain queue, delete each KTxMathContentItem
        while (!queue->empty()) {
            auto* item = queue->back();
            if (item->data) {
                item->ptrField = item->data;
                delete item->data;
            }
            delete item;
            queue->pop_back();
        }
    }
    
    // Clean up additional structures at 0x260, 0x240, etc.
}
```

---

## 11. KTxMathContents -- Math Element Factory

### 11.1 Class overview

`KTxMathContents` (vtable at `0x3d7968`, typeinfo at `0x3d8568`) manages a `std::vector<KTxMathContentItem*>` for accumulating math elements during import.

**Layout (inferred):**

| Offset | Type | Field |
|--------|------|-------|
| 0x00 | 8 | vtbl |
| 0x08 | 8 | items.begin (vector<KTxMathContentItem*>) |
| 0x10 | 8 | items.end |
| 0x18 | 8 | items.capacity_end |

### 11.2 KTxMathContentItem Layout

Each content item is a 0x18 byte wrapper:

| Offset | Type | Field |
|--------|------|-------|
| 0x00 | int32 | typeTag (enum, see below) |
| 0x08 | ptr | extra / unused |
| 0x10 | ptr | mathElement (polymorphic object) |

### 11.3 Math Element Type Tags

Derived from the switch table at `0x26b528` (42 cases) and the `AddMathXxx` factory methods:

| Tag | Element | Size | vtable page | AddMathXxx address |
|-----|---------|------|-------------|-------------------|
| 0 | MathArg (KTxMathContents) | 0x38 | 0x3d88a0 | 0x267ed8 |
| 9 | Math | 0x38 | 0x3d88a0 | 0x2689f4 |
| 10 | MathRun | 0x30 | 0x3d81e8 | 0x26a310 (via 0x26b528) |
| 11 | MathAcc | 0x30 | 0x3ac128+0x10 | 0x268b34 |
| (others by switch) | (various) | varies | | |

### 11.4 Factory Pattern

All `AddMathXxx` methods follow the same pattern:

```
KTxMathContents* KTxMathContents::AddMathAcc() {  // 0x268b34, representative
    // 1. Allocate wrapper
    KTxMathContentItem* item = new(0x18) KTxMathContentItem;
    item->typeTag = 11;    // MathAcc
    item->extra = nullptr;

    // 2. Allocate the actual math element
    KTxMathAcc* acc = new(0x30) KTxMathAcc;
    // Initialize acc fields (vtable from RTTI, default property values)
    acc->vtbl = &KTxMathAcc_vtable;  // from reloc 0x3ac128+0x10
    acc->defaultChar = 0x0302;       // combining circumflex accent
    // zero remaining fields

    item->mathElement = acc;

    // 3. Push to this->items vector
    this->items.push_back(item);

    // 4. Return the math element (for chaining)
    return (KTxMathContents*) item->mathElement;
}
```

Similarly, `AddMath()` at `0x2689f4`:
```
KTxMathContents* KTxMathContents::AddMath() {
    KTxMathContentItem* item = new(0x18) KTxMathContentItem;
    item->typeTag = 9;
    item->extra = nullptr;
    
    // Alloc a nested KTxMathContents (0x38 bytes, vtable 0x3d88a0)
    KTxMathContents* math = new(0x38) KTxMathContents;
    math->isMathZone = true;   // [math + 0x30] = 1 (byte)
    item->mathElement = math;
    
    this->items.push_back(item);
    return math;
}
```

And `AddRun()` at `0x26a310`:
```
KTxMathContents* KTxMathContents::AddRun() {
    KTxMathContentItem* item = new(0x18) KTxMathContentItem;
    // Delegates to factory switch at 0x26b528 with typeTag=10
    initMathContentItem(item, /*tag=*/10, /*extra=*/nullptr);
    this->items.push_back(item);
    return item->mathElement;
}
```

### 11.5 Complete Factory Method Address Table

| Method | Address | Type Tag |
|--------|---------|----------|
| AddMathArg | 0x267ed8 | 0 |
| AddMathNum | 0x268014 | -- |
| AddMathDen | 0x268150 | -- |
| AddMathFName | 0x26828c | -- |
| AddMathLim | 0x2683c8 | -- |
| AddMathMatrixRow | 0x268504 | -- |
| AddMathSub | 0x268640 | -- |
| AddMathSup | 0x26877c | -- |
| AddMathDegree | 0x2688b8 | -- |
| AddMath | 0x2689f4 | 9 |
| AddMathAcc | 0x268b34 | 11 |
| AddMathBar | 0x268c78 | -- |
| AddMathBorderBox | 0x268db8 | -- |
| AddMathBox | 0x268ef8 | -- |
| AddMathDelimiter | 0x269040 | -- |
| AddMathEqArr | 0x269198 | -- |
| AddMathFraction | 0x2692d8 | -- |
| AddMathFunc | 0x269414 | -- |
| AddMathGroupChar | 0x26954c | -- |
| AddMathLimLow | 0x269698 | -- |
| AddMathLimUpp | 0x2697d0 | -- |
| AddMathMatrix | 0x269908 | -- |
| AddMathNary | 0x269a54 | -- |
| AddMathPhantom | 0x269ba0 | -- |
| AddMathRad | 0x269ce8 | -- |
| AddMathScrPre | 0x269e24 | -- |
| AddMathScrSub | 0x269f5c | -- |
| AddMathScrSubSup | 0x26a094 | -- |
| AddMathScrSup | 0x26a1d0 | -- |
| AddRun | 0x26a310 | 10 |
| AddExceptionStart | 0x26a424 | -- |
| AddExceptionEnd | 0x26a548 | -- |
| AddDocLockStart | 0x26a66c | -- |
| AddDocLockEnd | 0x26a674 | -- |
| AddBookmarkStart | 0x26a67c | -- |
| AddBookmarkEnd | 0x26a7a0 | -- |
| AddCommentRangeStart | 0x26a8c4 | -- |
| AddCommentRangeEnd | 0x26a9e8 | -- |
| AddDocfieldStart | 0x26ab0c | -- |
| AddDocfieldEnd | 0x26ac30 | -- |
| AddSdtRevStart | 0x26ad54 | -- |
| AddSdtRevEnd | 0x26ae78 | -- |
| AddSmartTagStart | 0x26af9c | -- |
| AddSmartTagEnd | 0x26b0b0 | -- |
| AttachMathContentItem | 0x26b1e4 | -- |
| DetachMathContentItem | 0x26b2dc | -- |
| GetType | 0x26a308 | -- |

---

## 12. kso-side: Math DOM Classes

### 12.1 Two-layer architecture

**Reading layer** (`WmlMathXxx` classes in kso, around `0x57e800`):
- `WmlMathPara` -- represents `<m:oMathPara>`, has `MakeMathParaPr()`, `MakeContents()`
- `WmlMathAcc`, `WmlMathArg`, `WmlMathBar`, `WmlMathBox`, `WmlMathRun`, etc.
- Each has a `MakeXxxPr()` factory for its property sub-element
- These are pure DOM/reader objects -- they parse XML and produce a tree

**Core layer** (`KOMathXxx` classes in kso, around `0x10e0000`):
- `KOMathNary` -- n-ary operator (summation, integral, etc.)
  - `Init(IKOMathMgr*, GCPRange*, GCPRange*, GCPRange*)` at `0x10edb4c`
  - `GetElement()`, `GetSub()`, `GetSup()`, `GetChar()`, `SetChar()`, etc.
- `KOMathBreak`, `KOMathBreaks`, `KOMathEditEnv`, `KOMathFunction`
- Interface: `IKOMathMgr` -- the math manager interface used throughout

**Utility functions** (in `omath::` namespace):
- `omath::addFunction(IKOMathMgr*, IKOMath*, int, OMathFunctionType, ...)` at `0x10fb430`
- `omath::insertMathArg(IKOMathMgr*, int, uint, KPropertyBag*, IKOMath**)` at `0x10f9dd0`
- `omath::matrixAddRow(IKOMathMgr*, IKOMathMat*, IKOMathArgs*)` at `0x10f9e70`
- `omath::matrixAddCol(IKOMathMgr*, IKOMathMat*, uint)` at `0x10fa538`
- `_CreateOMathArgs` at `0x10dad64`

### 12.2 Flow: XML -> WmlMath -> KTxMathContents -> IKOMathMgr

1. kso parses `<m:oMathPara>` XML, creates `WmlMathPara` tree
2. wpsio `KTxMathContents` consumes the `WmlMathPara` via `AddMathXxx()` calls
3. Each `AddMathXxx()` creates a `KTxMathContentItem` with a type tag
4. At commit time, `KTxMathMgr` drains the content items and calls `IKOMathMgr` / `omath::` APIs to create the core math objects (`KOMathNary`, etc.)

---

## 13. kso-side: Drawing Service

### 13.1 Entry points

- `_CreateDrawingService2` at `0x9b6d7c` -- factory for the drawing subsystem
- `_TerminateDrawingService2` at `0x9b6db8`
- `DrawingFunctionHelperInstance()` at `0x9b08d4`

### 13.2 Shape conversion utilities

- `DmlConvertToKsoShapeType` at `0x9b03f4` -- converts DML shape type to KSO internal enum
- `OplConvertToKsoShapeType` at `0x9b0368` -- converts OPL shape type
- `IsVmlShapes(oldapi::KsoShapeRange*)` at `0x9a2204` -- checks if shapes are VML

### 13.3 ksodrawing namespace classes

Key classes in `ksodrawing::`:
- `AbstractCanvas` -- drawing canvas base, `init(IKDrawingDataMgr*)`, `GetDrawingDataMgr()`
- `DrawingSession` -- manages shape selection, absolute positioning
- `GraphicHandler` -- `ReadSubElements(tag, XmlRoAttr*, DrawingCallback*, vector<AbstractShape*>&)`
- `ShapeVisual` -- rendering, `renderSelf()`, `needEmulation()`, `createRenderer()`
- `TransformFill`, `TransformLine`, `TransformColor`, `TransformInk`, `TransformOleobj` -- shape property transforms
- `TransformCanvas` -- `write4Dml()`, `write4Wml()` (export-side, but shows structure)

### 13.4 VML legacy support

- `_domdgio_CreateLegacyDgDomExporter(IKDrawingCanvas*, IKDgDomClientIntepret*, IKVmlIOMediaPool*, vml::ILegacyDgCallback**)` at `0x64c510`
- `_domgdio_CreateLegacyDefSpDomAcceptor(IKDrawingDataMgr*, IKMediaManage*, IKDgDomAdaptor*, vml::ILegacyDgCallback**)` at `0x64c4b0`

### 13.5 WmlDrawing (kso DOM)

- `WmlDrawing::WmlDrawing()` at `0x6479b4`
- `WmlDrawing::MakeAnchor()` at `0x647a14` -- creates anchor (floating) drawing wrapper
- `WmlDrawing::MakeInline()` at `0x647ab4` -- creates inline drawing wrapper
- `DmlPicture::GetNvPicDrawingPr()` at `0x639c0c` / `MakeNvPicDrawingPr()` at `0x639c14`

---

## 14. Chart Template Import

Follows the same pattern as MetroBlob:

```
// 0x26053c
int KTxDocumentImporter::BeginChartTemplateImport() {
    KDxMetroBlobDocument* blob = new(0x38) KDxMetroBlobDocument(
        this->importModeContext, this
    );
    this->pasteOrDropHelper = blob;
    KTxDrawingImporter* imp = this->_GetDrawingImporter();
    imp->PrepareForImport();  // same as BeginMetroImport
}

// 0x260590
int KTxDocumentImporter::EndChartTemplateImport() {
    KTxDrawingImporter* imp = this->_GetDrawingImporter();
    imp->EndImport(1);
    this->_ReleaseImportModeHelper();
}
```

---

## 15. TextBox Content Import

```
// 0x261e60 -- stub! Returns immediately
void KTxDocumentImporter::ImportTxbxContent(IWpsTxbxContent*) {
    return;  // No-op in this base class
}
```

Textbox content is handled via `EnterDocument(TxSubdocType, int)` at `0x261e64`, which creates a sub-document context for textbox content import and pushes it onto the document stack.

---

## 16. Summary of Import Dispatch Architecture

```
KTxDocumentImporter
  |
  +-- _GetDrawingImporter() -> KTxDrawingImporter (0x38 bytes)
  |     |
  |     +-- drawingHelper (0x350 bytes) -- shape data accumulator
  |     +-- vmlPicHandler (0x48 bytes)  -- VML picture iteration
  |     +-- shapeCallback (0x10 bytes)  -- bridge to import functions
  |     +-- mediaManager  (0x20 bytes)  -- media file management
  |     |
  |     +-- vtable slots:
  |           [0] ImportShape(WmlDrawing*)           -- main DML/VML entry
  |           [1] ImportVmlShape(KVmlPicture*)       -- VML specific
  |           [7] ImportDmlShape(DmlShape*, ...)     -- DML specific
  |
  +-- _GetMathMgr() -> KTxMathMgr (0x278 bytes)
  |     |
  |     +-- 8 ring-buffer queues for math content items
  |     +-- notifyReceiver for text-stream events
  |
  +-- _GetCoreMathMgr() -> IKOMathMgr* (from core doc provider)
  |
  +-- Import paths:
        |
        +-- BeginMetroImport -> PrepareForImport -> ImportMetroBlob -> EndMetroImport
        |     Uses: _GetDrawingImporter, drawingHelper[0x300], _ImportDmlShape
        |
        +-- BeginGvmlPaste -> PasteGvml -> EndGvmlPaste
        |     Uses: _GetDrawingImporter, _GetCoreMathMgr, ImportDmlShapeForGvml
        |
        +-- BeginChartTemplateImport -> ... -> EndChartTemplateImport
        |     Same pattern as MetroBlob
        |
        +-- Math import: KTxMathContents::AddMathXxx() factory methods
              -> accumulate KTxMathContentItem list
              -> KTxMathMgr drains via IKOMathMgr/omath:: APIs
```
