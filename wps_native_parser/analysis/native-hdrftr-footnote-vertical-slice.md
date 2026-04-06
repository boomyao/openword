# Native Header/Footer & Footnote/Endnote Import Vertical Slice (macOS arm64)

Binary: `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`
Reader: `/Applications/wpsoffice.app/Contents/Frameworks/office6/kso.framework/kso`

This document records the complete reverse-engineered structure and pseudocode
for the **header/footer import**, **footnote/endnote import**, and
**text stream management** subsystems of WPS Office's .docx importer,
recovered from the macOS arm64 binary using radare2.

---

## 1. TxSubdocType Enum

The `TxSubdocType` enum governs which kind of sub-document is being imported.
It is used by `EnterDocument`, `LeaveDocument`, `IsNeedImportSubDoc`, and the
internal text-stream context init.

Recovered from the `EnterDocument` range check (`cmp w1, 7` at `0x261e78`) and
the jump table at `0x310660` used in the subdocument context init at `0x286850`:

```
enum TxSubdocType {
    BODY          = 0,   // main document body
    HEADER_FOOTER = 1,   // header or footer content
    FOOTNOTE      = 2,   // footnote content
    TEXTBOX       = 3,   // textbox / txbxContent (special: skips allocation)
    ENDNOTE       = 4,   // endnote content
    COMMENT       = 5,   // comment content
    GLOSSARY      = 6,   // glossary document
    UNKNOWN_7     = 7,   // (range-checked, same as default)
};
```

Evidence:
- `EnterDocument(TxSubdocType, int)` at `0x261e64`:
  - `cmp w1, 7` / `b.hi` throws exception for values > 7
  - `cmp w1, 3` / `b.eq` takes special textbox path (no allocation)
- `IsNeedImportSubDoc(TxSubdocType)` at `0x2633e4`:
  - If current stream type == 2, returns true only for type 0 or type 6
  - If current stream type == 0, returns true for type 0
  - Otherwise returns true unconditionally
- Jump table byte values `[02, 15, 17, 1e, 1a, 1d, 00, 00]` dispatch to
  different stream-init code paths per type

---

## 2. Text Stream Management

### 2.1 KTxDocumentImporter Layout (stream-related offsets)

| Offset   | Type                          | Purpose                                        |
|----------|-------------------------------|------------------------------------------------|
| `+0x48`  | `TextStreamStack`             | stack structure for push/pop of text streams   |
| `+0x50`  | `void**`                      | deque bucket array pointer                     |
| `+0x68`  | `uint64_t`                    | deque internal offset                          |
| `+0x70`  | `uint64_t`                    | deque element count (0 = empty)                |
| `+0x88`  | `IKTxImportDocument*`         | core import document interface                 |
| `+0x130` | `void*`                       | paragraphContext                                |
| `+0x138` | `KTxFootEndnoteImporter*`     | foot/endnote importer (lazy-init)              |
| `+0x150` | `ImpModeHelper*`              | import mode helper                             |
| `+0x170` | `void*`                       | curTextStreamDoc (current subdoc text stream)  |
| `+0x178` | `TextStreamNotifyCenter*`     | text stream notify center (lazy-init)          |
| `+0x180` | `KTxMathMgr*`                 | math manager (lazy-init)                       |
| `+0x190` | `KTxSectionImporter*`         | section importer (lazy-init)                   |
| `+0x1b0` | `uint32_t`                    | initial text stream position                   |
| `+0x1b8` | `void*`                       | deferred section-boundary processor            |
| `+0x1c0` | `void*`                       | critical section lock object                   |
| `+0x1d0` | `uint32_t`                    | part-time import flag (0 = normal, 1 = partial)|

### 2.2 _GetCurTextStream()

**Address:** `0x25f150`

```
// Address: 0x25f150
ITextStream* KTxDocumentImporter::_GetCurTextStream() {
    void* dequeCount = *(void**)(this + 0x70);  // element count in deque
    if (dequeCount != nullptr) {
        // Non-empty deque -- return the subdoc text stream
        return *(ITextStream**)(this + 0x170);  // curTextStreamDoc
    }
    // Empty deque -- throw exception (no active text stream)
    throw ks_exception(0x80000008);
}
```

The text stream is **not** a simple pointer dereference when the stream stack
is active.  The `+0x70` field counts how many subdocument contexts have been
pushed.  When zero (only during initial setup or after final cleanup), the
function throws.

### 2.3 GetCurSubDocType()

**Address:** `0x25f1a4`

```
// Address: 0x25f1a4
int KTxDocumentImporter::GetCurSubDocType() {
    ITextStream* ts = _GetCurTextStream();     // 0x25f150
    return ts->GetSubDocType();                // tail-call to 0x286cb8
}
```

### 2.4 EnterDocument(TxSubdocType, int)

**Address:** `0x261e64`

This is the central entry point for switching into a sub-document context
(header, footer, footnote, endnote, comment, etc.).

```
// Address: 0x261e64
void KTxDocumentImporter::EnterDocument(TxSubdocType subdocType, int streamIdx) {
    if (subdocType > 7)
        throw ks_exception(0x80000008);

    void* coreDoc = *(void**)(this + 0x88);   // IKTxImportDocument*
    void* newStreamDoc = nullptr;

    if (subdocType == TEXTBOX) {
        // Textbox path: do NOT allocate a new subdoc context
        newStreamDoc = nullptr;
    } else {
        // Allocate a 0x50-byte SubdocContext
        SubdocContext* ctx = new SubdocContext();          // operator new(0x50)
        ctx->init(this, coreDoc, subdocType);              // 0x2866a4 -> 0x286740
        newStreamDoc = ctx;
    }

    // Store as current text stream doc
    *(void**)(this + 0x170) = newStreamDoc;                // curTextStreamDoc

    // Initialize the stream with the given stream index
    newStreamDoc->InitStream(streamIdx);                   // 0x286778

    // Push onto the text stream stack
    TextStreamStack_push(this + 0x48, this + 0x170);      // 0x265ebc
}
```

### 2.5 LeaveDocument(IKRange**)

**Address:** `0x261f28`

```
// Address: 0x261f28
void KTxDocumentImporter::LeaveDocument(IKRange** outRange) {
    void* dequeCount = *(void**)(this + 0x70);
    if (dequeCount == nullptr)
        throw ks_exception(0x80000008);

    // Finalize the current subdoc text stream
    void* curStream = *(void**)(this + 0x170);
    if (curStream != nullptr) {
        curStream->FinalizeStream();                       // 0x2867f4
    }

    // Delete current subdoc stream if present
    void* curStream2 = *(void**)(this + 0x170);
    if (curStream2 != nullptr) {
        curStream2->Cleanup();                             // 0x286774
        operator delete(curStream2);
    }

    // Clear current stream pointer
    *(void**)(this + 0x170) = nullptr;

    // Pop from text stream stack
    TextStreamStack_pop(this + 0x48);                      // 0x2666f4

    // Restore previous stream from deque
    void* dequeCount2 = *(void**)(this + 0x70);
    if (dequeCount2 != nullptr) {
        // Re-derive the previous text stream from deque
        uint64_t offset = *(uint64_t*)(this + 0x68);
        void** buckets = *(void***)(this + 0x50);
        uint64_t idx = (dequeCount2 + offset - 1);
        uint64_t bucket = (idx >> 6) & 0x3FFFFFFFFFFFFFF8;
        uint64_t slot   = idx & 0x1FF;
        void* prevStream = ((void**)buckets[bucket])[slot];
        *(void**)(this + 0x170) = prevStream;
    }
    // else: stack is now empty -- 0x170 stays null (we're back to top level)
}
```

The text stream stack is implemented as a `std::deque<void*>` with 512-element
buckets (evidenced by the `>> 6` and `& 0x1FF` arithmetic).

### 2.6 SubdocContext Object Layout

**Size:** 0x50 bytes (80 bytes, allocated via `operator new(0x50)`)
**Constructor:** `0x2866a4`

| Offset | Size | Type                   | Purpose                                     |
|--------|------|------------------------|---------------------------------------------|
| `0x00` | 4    | `uint32_t`             | import mode (from `_GetImpMode()`)          |
| `0x04` | 4    | `int32_t`              | stream start position (init: -1)            |
| `0x08` | 4    | `int32_t`              | stream end position (init: -1)              |
| `0x0C` | 4    | `int32_t`              | write cursor (init: -1)                     |
| `0x10` | 4    | `int32_t`              | read cursor (init: -1)                      |
| `0x14` | 4    | `uint32_t`             | TxSubdocType                                |
| `0x18` | 8    | `KTxDocumentImporter*` | back-pointer to document importer           |
| `0x20` | 8    | `IKTxImportDocument*`  | core import document interface              |
| `0x28` | 8    | `void*`                | section part (obtained via GUID 0x2f3128)   |
| `0x30` | 8    | `void*`                | property helper impl                        |
| `0x38` | 8    | `void*`                | imp mode helper                             |
| `0x40` | 8    | `void*`                | range class manager                         |
| `0x48` | 8    | `void*`                | allocated resource (freed on cleanup)       |

---

## 3. Header/Footer Import Chain

### 3.1 Overview

The header/footer import follows this chain:

1. **Reader side (kso):** `HdrFtrHandler` in kso parses `<w:hdr>` or `<w:ftr>` tokens
   (`0x38024e` / `0x38024f`) and calls `WmlContentCallBack` vtable slots:
   - `+0x110`: `EnterHeaderFooter()`
   - `+0x118`: `LeaveHeaderFooter()`

2. **Importer side (wpsio):** The `_KDxHeaderFooter` callback consumer
   (RTTI: `16_KDxHeaderFooter`, logged as `_KDxHeaderFooter_DxImportHeaderFooter`)
   implements these callbacks and orchestrates:
   - `KTxDocumentImporter::EnterDocument(HEADER_FOOTER=1, streamIdx)`
   - `WordMainPart::GetHeaderFooterPart(rId)->Read(this)`
   - `KTxDocumentImporter::LeaveDocument(&outRange)`

3. **Section importer:** Section properties at IDs `0xDB`--`0xE2` store the
   header/footer references (rIds) in the section's property bag.  The
   `KTxSection` object at `+0x08` carries the header/footer reference list pointer.

### 3.2 Section Property IDs for Headers/Footers

These property IDs are stored in the section property bag during
`DoImportSection` at `0x292c04`:

| PropID | Hex    | Meaning                                    |
|--------|--------|--------------------------------------------|
| 0xDB   | `0xDB` | Default header reference (rId)             |
| 0xDC   | `0xDC` | Default footer reference (rId)             |
| 0xDD   | `0xDD` | First-page header reference (rId)          |
| 0xDE   | `0xDE` | First-page footer reference (rId)          |
| 0xDF   | `0xDF` | Even-page header reference (rId)           |
| 0xE0   | `0xE0` | Even-page footer reference (rId)           |
| 0xE1   | `0xE1` | (reserved / additional header ref)         |
| 0xE2   | `0xE2` | (reserved / additional footer ref)         |

These rIds map to `WordMainPart::GetHeaderFooterPart(rId)` in kso, which
returns the specific `OpenXmlPart` for that header or footer.

### 3.3 _KDxHeaderFooter Callback Consumer

**RTTI name:** `_KDxHeaderFooter` (at `0x30e414`)
**Log tag:** `_KDxHeaderFooter_DxImportHeaderFooter` (at `0x33bd89`)

This class derives from `WmlContentCallBack` and serves as the callback
consumer when reading header/footer parts.

Pseudocode for the import flow (reconstructed from callback-slot-map evidence
and `EnterDocument`/`LeaveDocument` disassembly):

```
// Called by the section importer when it encounters header/footer rIds
void _KDxHeaderFooter::DxImportHeaderFooter(
    KTxDocumentImporter* docImp,
    WStr const& rId,
    int streamIdx
) {
    // Enter a HEADER_FOOTER subdocument context
    docImp->EnterDocument(TxSubdocType::HEADER_FOOTER, streamIdx);

    // Ask kso to read the header/footer part
    // GetHeaderFooterPart returns an OpenXmlPart* for the given rId
    OpenXmlPart* hfPart = wordMainPart->GetHeaderFooterPart(rId);
    if (hfPart != nullptr) {
        hfPart->Read(this);  // this = callback consumer
    }

    // Leave the subdocument context, restoring the previous text stream
    IKRange* range = nullptr;
    docImp->LeaveDocument(&range);
}
```

### 3.4 Section Content Flow: How Headers/Footers Get Attached

In `DoImportSection` (at `0x292c04`), the section's header/footer list
(stored at `KTxSection + 0x08`) is passed to `ApplySection` at `0x286f64`.

```
// From DoImportSection Phase D:
void* bodyContent   = *(void**)(section + 0x00);
void* hdrFtrList    = *(void**)(section + 0x08);  // header/footer reference list
void* sectionPropBag = *(void**)(section + 0x10);

// This inserts the section boundary into the body stream,
// carrying the header/footer list and section properties
textStream->ApplySection(bodyContent, hdrFtrList, sectionPropBag);
```

The `hdrFtrList` is a collection of header/footer IKRange pointers that were
populated during the header/footer import passes.  Each entry corresponds to
one of the section property IDs (0xDB--0xE2).

---

## 4. Footnote/Endnote Import Chain

### 4.1 KTxFootEndnote Object Layout

**Size:** 0x18 bytes (24 bytes)
**VTable address:** `0x3d9010` (KTxFootEndnote vtable + 0x10)

| Offset | Size | Type     | Purpose                                        |
|--------|------|----------|------------------------------------------------|
| `0x00` | 8    | `void*`  | vtable pointer                                 |
| `0x08` | 8    | `WStr`   | footnote/endnote id string                     |
| `0x10` | 4    | `int32_t`| footnote/endnote type (0 = footnote, nonzero = endnote) |

#### Default Constructor

```
// Address: 0x295f18
void KTxFootEndnote::KTxFootEndnote() {
    this->vtable = &vtable_KTxFootEndnote + 0x10;  // 0x3d9010
    WStr::WStr(&this->id);                          // init WStr at +0x08
    this->type = 0;                                 // +0x10
}
```

#### Parameterized Constructor

```
// Address: 0x295f88
void KTxFootEndnote::KTxFootEndnote(WStr const& id, int type) {
    this->vtable = &vtable_KTxFootEndnote + 0x10;
    WStr::WStr(&this->id);
    this->id = id;         // WStr::operator=(WStr const&)
    this->type = type;     // +0x10
}
```

#### Destructor

```
// Address: 0x295ff4
void KTxFootEndnote::~KTxFootEndnote() {
    this->vtable = &vtable_KTxFootEndnote + 0x10;
    WStr::~WStr(&this->id);
}
```

### 4.2 KTxUofFootEndnote Object Layout

**Size:** same 0x18 bytes (inherits KTxFootEndnote layout)
**VTable address:** `0x3d9030` (KTxUofFootEndnote vtable + 0x10)

The UOF variant replaces the `WStr id` at `+0x08` with an `IKRange*` pointer
conceptually, but physically the layout is the same -- the vtable is set to
`0x3d9030` instead.

```
// Address: 0x296084
void KTxUofFootEndnote::KTxUofFootEndnote() {
    // First: set KTxFootEndnote vtable
    this->vtable = &vtable_KTxFootEndnote + 0x10;
    WStr::WStr(&this->id);
    // Then: override to KTxUofFootEndnote vtable
    this->vtable = &vtable_KTxUofFootEndnote + 0x10;  // 0x3d9030
    this->type = 0;
}
```

### 4.3 KTxFootEndnoteImporter Object Layout

**Size:** 0x50 bytes (80 bytes, allocated via `operator new(0x50)`)
**Stored at:** `[KTxDocumentImporter + 0x138]`

Three concrete vtable variants exist:

| Class                         | VTable Offset  | Constructor        |
|-------------------------------|----------------|--------------------|
| `KTxFootEndnoteImporter`      | `+0x50`        | `0x29624c` (base)  |
| `KTxUofFootEndnoteImporter`   | `+0x90`        | `0x296a5c`         |
| `KTxDocxFootEndnoteImporter`  | `+0xD0`        | `0x297178`         |

All three share the same base layout:

| Offset | Size | Type                   | Purpose                                     |
|--------|------|------------------------|---------------------------------------------|
| `0x00` | 8    | `void*`                | vtable pointer                              |
| `0x08` | 8    | `KTxDocumentImporter*` | back-pointer to document importer           |
| `0x10` | 8    | `void*`                | range class manager (from `_GetRangeClassManager`) |
| `0x18` | 8    | `void*`                | core import document (`IKTxImportDocument*`)|
| `0x20` | 8    | `void*`                | footnote vector begin                       |
| `0x28` | 8    | `void*`                | footnote vector end (write cursor)          |
| `0x30` | 8    | `void*`                | (zero-init)                                 |
| `0x38` | 8    | `void*`                | endnote vector begin                        |
| `0x40` | 8    | `void*`                | endnote vector end (write cursor)           |
| `0x48` | 8    | `void*`                | (zero-init / capacity)                      |

#### Base Constructor Pseudocode

```
// Address: 0x29624c
void KTxFootEndnoteImporter::KTxFootEndnoteImporter(
    KTxDocumentImporter* docImp,
    IKTxImportDocument* coreDoc
) {
    this->vtable = &vtable_KTxFootEndnoteImporter_base;  // 0x3d9050
    this->docImporter = docImp;                           // +0x08
    this->coreDoc = coreDoc;                              // +0x18

    // Zero-init the vectors (footnotes at +0x20..+0x2F, endnotes at +0x30..+0x48)
    memset(this + 0x20, 0, 32);    // stp q0, q0 at [this + 0x30]
    // +0x20 also zeroed separately

    // Get range class manager
    this->rangeClassMgr = docImp->_GetRangeClassManager();  // +0x10

    // Copy initial vector pointers (begin = end for empty vectors)
    this->footnoteVecEnd = this->footnoteVecBegin;  // +0x28 = +0x20
    this->endnoteVecEnd  = this->endnoteVecBegin;   // +0x40 = +0x38
}
```

### 4.4 _GetFootEndnoteImporter()

**Address:** `0x261da8`

```
// Address: 0x261da8
KTxFootEndnoteImporter* KTxDocumentImporter::_GetFootEndnoteImporter() {
    KTxFootEndnoteImporter* imp = *(KTxFootEndnoteImporter**)(this + 0x138);
    if (imp != nullptr)
        return imp;

    // Lazy allocation
    KTxDocumentImporter* docImp = this;
    void* coreDoc = *(void**)(this + 0x08);         // IKTxImportDocument*
    bool isDocx = coreDoc->IsDocxFormat();           // 0x2dce70

    imp = (KTxFootEndnoteImporter*)operator new(0x50);

    IKTxImportDocument* importDoc = *(IKTxImportDocument**)(this + 0x88);

    if (isDocx) {
        // DOCX path: construct KTxDocxFootEndnoteImporter
        KTxDocxFootEndnoteImporter::KTxDocxFootEndnoteImporter(imp, this, importDoc);
        // vtable -> 0x3d90D0
    } else {
        // UOF path: construct KTxUofFootEndnoteImporter
        KTxUofFootEndnoteImporter::KTxUofFootEndnoteImporter(imp, this, importDoc);
        // vtable -> 0x3d9090
    }

    *(KTxFootEndnoteImporter**)(this + 0x138) = imp;
    return imp;
}
```

### 4.5 ImportFootnoteBody / ImportEndnoteBody

**Addresses:** `0x261d74` (footnote), `0x261d78` (endnote)

Both are stubs in the base `KTxDocumentImporter` class -- they simply `ret`.
The actual work is done by the concrete importer obtained via
`_GetFootEndnoteImporter()`.

```
// Address: 0x261d74
void KTxDocumentImporter::ImportFootnoteBody(KTxFootEndnote* fn) {
    // Base class stub -- no-op (ret)
}

// Address: 0x261d78
void KTxDocumentImporter::ImportEndnoteBody(KTxFootEndnote* en) {
    // Base class stub -- no-op (ret)
}
```

The real import is triggered via `ImportFootnoteBodyForUof`:

```
// Address: 0x261d7c
void KTxDocumentImporter::ImportFootnoteBodyForUof(KTxUofFootEndnote* fn) {
    KTxFootEndnoteImporter* imp = _GetFootEndnoteImporter();
    // vtable dispatch: call imp->ImportFootnoteBody(fn)
    // vtable[+0x20] for Docx, vtable[+0x20] for Uof
    imp->vtable->ImportFootnoteBody(imp, fn);  // br x2 after ldr x2, [x8, 0x20]
}
```

```
// Address: 0x261e34
void KTxDocumentImporter::ImportEndnoteBodyForUof(KTxUofFootEndnote* en) {
    KTxFootEndnoteImporter* imp = _GetFootEndnoteImporter();
    // vtable dispatch: call imp->ImportEndnoteBody(en)
    imp->vtable->ImportEndnoteBody(imp, en);   // br x2 after ldr x2, [x8, 0x28]
}
```

### 4.6 KTxDocxFootEndnoteImporter: ImportFootnoteBody

**Address:** `0x2971b0` (vtable slot `+0x10` at `0x3d90e0`)

```
// Address: 0x2971b0
void KTxDocxFootEndnoteImporter::ImportFootnoteBody(KTxFootEndnote* fn) {
    if (fn == nullptr) return;

    // Get range class manager and create a property bag
    void* rcm = this->rangeClassMgr;  // +0x10
    void* propBag = rcm->CreatePropertyBag(0x80000007);  // 0x296bcc

    // Get the footnote id and type from the KTxFootEndnote
    WStr* fnId   = (WStr*)(fn + 0x18);   // the id string
    int   fnType = *(int*)(fn + 0x10);    // footnote type

    // Associate the property bag with the footnote
    propBag->SetFootnoteId(fnId, fnType);  // 0x296e44

    if (fnType == 0) return;  // type 0 = separator/continuation, skip

    // Append to the footnote vector
    void** vecEnd = (void**)(this + 0x28);
    void** vecCap = (void**)(this + 0x2C);  // (within same pair)
    // std::vector<void*>::push_back(propBag)
    vector_push_back(&this->footnoteVec, propBag);
}
```

### 4.7 KTxRun::AddFootnoteReference / AddEndnoteReference

These are called from the run-level sub-element dispatch when a
`<w:footnoteReference>` or `<w:endnoteReference>` element is encountered.

**Address (footnote):** `0x28f0a4`
**Address (endnote):** `0x28f1c8`

```
// Address: 0x28f0a4
void KTxRun::AddFootnoteReference(KTxFootEndnote* fn) {
    // Allocate a 0x18-byte sub-element descriptor
    SubElement* elem = new SubElement();         // operator new(0x18)
    elem->init(/*type=*/0x10, fn);               // 0x28cdc0, type 0x10 = FOOTNOTE_REF

    // Append to this run's sub-element vector at +0x18..+0x28
    vector_push_back(&this->subElements, elem);
}
```

```
// Address: 0x28f1c8
void KTxRun::AddEndnoteReference(KTxFootEndnote* en) {
    SubElement* elem = new SubElement();         // operator new(0x18)
    elem->init(/*type=*/0x12, en);               // 0x28cdc0, type 0x12 = ENDNOTE_REF

    vector_push_back(&this->subElements, elem);
}
```

**Sub-element type codes:**
- `0x10` = footnote reference
- `0x12` = endnote reference

These correspond to the sub-element dispatch cases:
- Case 11 in the dispatch table -> footnote reference handling
- Case 15/16 -> endnote reference handling

### 4.8 KDxFootEndnote Callback Consumer (reader-to-importer bridge)

**RTTI name:** `KDxFootEndnote` (at `0x30e543`)
**Log tags:**
- `KDxFootEndnote_ImportFootnoteBody` (at `0x33bdb1`)
- `KDxFootEndnote_ImportEndnoteBody` (at `0x33bdd3`)
- `KDyFootEndnote_ImportFootEndnoteBody` (at `0x33bb45`)

The importer-side callback consumers call:

```
// Pseudocode for KDxFootEndnote (DOCX path)
void KDxFootEndnote::EnterFootnote(OwnerPtr2<WmlFootnote> fn) {
    // Extract footnote id and type from the WmlFootnote
    // Call docImporter->EnterDocument(TxSubdocType::FOOTNOTE, streamIdx)
    // Parse content via standard paragraph/run callbacks
}

void KDxFootEndnote::LeaveFootnote() {
    // Call docImporter->LeaveDocument(&range)
    // Store the resulting IKRange as the footnote body
}

void KDxFootEndnote::EnterEndnote(OwnerPtr2<WmlEndnote> en) {
    // Call docImporter->EnterDocument(TxSubdocType::ENDNOTE, streamIdx)
}

void KDxFootEndnote::LeaveEndnote() {
    // Call docImporter->LeaveDocument(&range)
}
```

The full import path for footnotes:

```
// KDxFootEndnote invokes reading of the footnotes.xml part
WmlFootnotesPart* fnPart = GetFootnotesPart();  // kso part
fnPart->Read(this);  // this = KDxFootEndnote as WmlContentCallBack

// For each <w:footnote> element, kso calls:
//   this->EnterFootnote(wmlFootnoteData)    // vtable +0xf0
//   ... paragraph content callbacks ...
//   this->LeaveFootnote()                   // vtable +0x100

// Similarly for endnotes:
WmlEndnotesPart* enPart = GetEndnotesPart();
enPart->Read(this);
//   this->EnterEndnote(wmlEndnoteData)      // vtable +0xf8
//   ... paragraph content callbacks ...
//   this->LeaveEndnote()                    // vtable +0x108
```

---

## 5. Reader Side (kso)

### 5.1 WmlContentCallBack VTable Slot Map (header/footer/footnote region)

From the callback-slot-map analysis and kso handler disassembly:

| VTable Offset | Method                                          | Token       |
|---------------|-------------------------------------------------|-------------|
| `+0xC8`       | `EnterComment(OwnerPtr2<WmlComment>)`           | `0x38024a`  |
| `+0xD0`       | `LeaveComment()`                                | `0x38024a`  |
| `+0xE0`       | `EnterComments()`                               | `0x38024b`  |
| `+0xE8`       | `LeaveComments()`                               | --          |
| `+0xF0`       | `EnterFootnote(OwnerPtr2<WmlFootnote>)`         | `0x38012c`  |
| `+0xF8`       | `EnterEndnote(OwnerPtr2<WmlEndnote>)`           | `0x38012d`  |
| `+0x100`      | `LeaveFootnote()`                               | `0x38012c`  |
| `+0x108`      | `LeaveEndnote()`                                | `0x38012d`  |
| `+0x110`      | `EnterHeaderFooter()`                           | `0x38024e/f`|
| `+0x118`      | `LeaveHeaderFooter()`                           | `0x38024e/f`|
| `+0x120`      | `EnterDocument()`                               | `0x380264`  |
| `+0x128`      | `LeaveDocument()`                               | `0x380264`  |

### 5.2 FootnoteHandler (kso)

**RTTI name:** `FootnoteHandler` (at kso `0x150f9d7`)

Processes `<w:footnotes>` part, dispatching `<w:footnote>` (token `0x38012c`) elements.

For each footnote:
- `StartElement(0x38012c, attrs)` -> constructs `WmlFootnote` from attributes,
  calls `callback->EnterFootnote(wmlFootnote)` (vtable `+0xF0`)
- Content parsing (paragraphs, runs) via standard `WmlContentCallBack` slots
- `EndElement(0x38012c)` -> calls `callback->LeaveFootnote()` (vtable `+0x100`)

The `AddElementAttr` method at handler RTTI `HFootnoteHandler14AddElementAttrEjP9XmlRoAttr`
processes footnote attributes (id, type).

### 5.3 EndnoteHandler (kso)

**RTTI name:** `EndnoteHandler` (at kso `0x150f9fe`)

Same structure as `FootnoteHandler` but for `<w:endnotes>` / `<w:endnote>` (token `0x38012d`):
- `StartElement(0x38012d, attrs)` -> `callback->EnterEndnote(wmlEndnote)` (vtable `+0xF8`)
- `EndElement(0x38012d)` -> `callback->LeaveEndnote()` (vtable `+0x108`)

### 5.4 WmlFootnotesPart / WmlEndnotesPart (kso)

**RTTI names:**
- `WmlFootnotesPart` (at kso `0x150fb27`)
- `WmlEndnotesPart` (at kso `0x150fb3a`)

These are `OpenXmlPart` subclasses representing `word/footnotes.xml` and
`word/endnotes.xml`.  Their `Read(WmlContentCallBack*)` method is called
from the importer side:

```
// KDxFootEndnote calls into kso:
WmlFootnotesPart::Read(WmlContentCallBack* callback);
WmlEndnotesPart::Read(WmlContentCallBack* callback);
```

The relationship URIs:
- Footnotes: `http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes`
- Endnotes:  `http://schemas.openxmlformats.org/officeDocument/2006/relationships/endnotes`

Content types:
- `application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml`
- (similar for endnotes)

### 5.5 HdrFtrHandler (kso)

Handles `<w:hdr>` (token `0x38024e`) and `<w:ftr>` (token `0x38024f`):
- `StartElement` -> `callback->EnterHeaderFooter()` (vtable `+0x110`)
- `EndElement` -> `callback->LeaveHeaderFooter()` (vtable `+0x118`)

The header/footer part is obtained by rId:
```
WordMainPart::GetHeaderFooterPart(WStr const& rId)  // imported at 0x2ea638
```

---

## 6. _GetTextStreamNotifyCenter()

**Address:** `0x2647c0`

```
// Address: 0x2647c0
TextStreamNotifyCenter* KTxDocumentImporter::_GetTextStreamNotifyCenter() {
    TextStreamNotifyCenter* center = *(TextStreamNotifyCenter**)(this + 0x178);
    if (center != nullptr)
        return center;

    // Lazy allocation: 0x18 bytes
    center = (TextStreamNotifyCenter*)operator new(0x18);
    // Initialize as two self-pointers (linked list head) + null
    center->prev = center;     // +0x00
    center->next = center;     // +0x08
    center->data = nullptr;    // +0x10
    *(TextStreamNotifyCenter**)(this + 0x178) = center;
    return center;
}
```

The notify center is a doubly-linked list (circular, initialized to point at
itself) used to notify observers when sections are inserted, streams are
switched, etc.

---

## 7. EndImport Cleanup

### 7.1 _EndImport(int)

**Address:** `0x25f564`

```
// Address: 0x25f564
void KTxDocumentImporter::_EndImport(int arg) {
    uint32_t partTimeFlag = *(uint32_t*)(this + 0x1D0);
    if (partTimeFlag != 0) {
        __EndImportPartTimeImport(arg);   // 0x264264
    } else {
        __EndImport(arg);                 // 0x264170
    }
}
```

### 7.2 __EndImport(int)

**Address:** `0x264170`

This is the main cleanup path.  Key operations related to headers/footers
and footnotes:

```
// Address: 0x264170
void KTxDocumentImporter::__EndImport(int arg) {
    // 1. Cleanup numbered-list/bullet importer
    void* listImp = *(void**)(this + 0x160);
    if (listImp != nullptr)
        listImp->Finalize();                   // 0x2b320c

    // 2. Check IO mode
    if (IsIOMode2())                           // 0x2d6d70
        return;

    // 3. Finalize math manager
    void* mathMgr = *(void**)(this + 0x180);
    if (mathMgr != nullptr)
        mathMgr->Finalize();                   // 0x270e8c

    // 4. Finalize numbering importer
    void* numImp = *(void**)(this + 0x128);
    if (numImp != nullptr)
        numImp->Finalize();                    // 0x275d9c

    // 5. FINALIZE FOOTNOTE/ENDNOTE IMPORTER
    void* footEndnoteImp = *(void**)(this + 0x138);
    if (footEndnoteImp != nullptr)
        footEndnoteImp->Finalize();            // 0x296358

    // 6. Finalize style importer
    void* styleImp = *(void**)(this + 0x110);
    if (styleImp != nullptr)
        styleImp->Finalize();                  // 0x293804

    // 7. Process deferred section boundary
    void* deferredSectBound = *(void**)(this + 0x1B8);
    if (deferredSectBound != nullptr) {
        ITextStream* ts = _GetCurTextStream();
        int subDocType = ts->GetSubDocType();  // 0x286cb8
        int streamPos  = ts->GetStreamPos();   // 0x286cd0
        deferredSectBound->Process(subDocType, streamPos, /*final=*/1);  // 0x243d50

        // Cleanup
        void* dsb2 = *(void**)(this + 0x1B8);
        if (dsb2 != nullptr) {
            dsb2->Cleanup();                   // 0x243928
            operator delete(dsb2);
        }
        *(void**)(this + 0x1B8) = nullptr;
    }

    // 8. Leave the root document context
    LeaveDocument(nullptr);                    // 0x261f28

    // 9. Cleanup revision importer
    void* revImp = *(void**)(this + 0x100);
    if (revImp != nullptr)
        revImp->Finalize();                    // 0x2dc110

    // 10. Cleanup comment importer
    void* commentImp = *(void**)(this + 0xC0);
    if (commentImp != nullptr)
        commentImp->Finalize();                // 0x25d854

    // 11. Cleanup custom XML data
    void* customXml = *(void**)(this + 0x198);
    if (customXml != nullptr)
        customXml->Finalize();                 // 0x2e17dc
}
```

### 7.3 KTxFootEndnoteImporter::Finalize()

**Address:** `0x296358` (called from `__EndImport` step 5)

This function is called during EndImport cleanup.  It processes the
accumulated footnote and endnote vectors:

```
// Address: 0x296358 (reached via vtable dispatch)
void KTxFootEndnoteImporter::Finalize() {
    // Set base vtable
    this->vtable = &vtable_base;  // 0x3d9050

    // Free endnote vector resources
    void* endnoteVec = this->endnoteVecBegin;  // +0x38
    if (endnoteVec != nullptr) {
        // Mark capacity end = current end
        this->endnoteCapEnd = endnoteVec;       // +0x40
        operator delete(endnoteVec);
    }

    // Free footnote vector resources
    void* footnoteVec = this->footnoteVecBegin; // +0x20
    if (footnoteVec != nullptr) {
        this->footnoteCapEnd = footnoteVec;     // +0x28
        operator delete(footnoteVec);
    }
}
```

### 7.4 _EndImportForSuspendIO

**Address:** `0x25f594`

In the suspend-IO path (progressive loading), the cleanup also handles
footnotes/endnotes:

```
void KTxDocumentImporter::_EndImportForSuspendIO() {
    // ... various property finalization ...

    // Finalize footnote/endnote importer (same offset 0x138)
    void* footEndnoteImp = *(void**)(this + 0x138);
    if (footEndnoteImp != nullptr)
        footEndnoteImp->Finalize();         // 0x296358

    // ... cleanup custom XML, etc. ...
}
```

---

## 8. Property Bag Constants

### 8.1 Section Properties Related to Headers/Footers

| PropID | Constant Name (inferred)            | Meaning                          |
|--------|-------------------------------------|----------------------------------|
| `0x15` | `SECT_PAGE_PROPERTIES`              | Section page layout (0xC8 bytes) |
| `0x16` | `SECT_MARGIN_LEFT`                  | Mandatory margin property        |
| `0x17` | `SECT_MARGIN_RIGHT`                 | Mandatory margin property        |
| `0x18` | `SECT_MARGIN_TOP`                   | Mandatory margin property        |
| `0x19` | `SECT_MARGIN_BOTTOM`                | Mandatory margin property        |
| `0x1A` | `SECT_MARGIN_HEADER`                | Header margin distance           |
| `0x1B` | `SECT_MARGIN_FOOTER`                | Footer margin distance           |
| `0xDB` | `SECT_HDR_DEFAULT`                  | Default header rId               |
| `0xDC` | `SECT_FTR_DEFAULT`                  | Default footer rId               |
| `0xDD` | `SECT_HDR_FIRST`                    | First-page header rId            |
| `0xDE` | `SECT_FTR_FIRST`                    | First-page footer rId            |
| `0xDF` | `SECT_HDR_EVEN`                     | Even-page header rId             |
| `0xE0` | `SECT_FTR_EVEN`                     | Even-page footer rId             |
| `0xE1` | `SECT_HDR_EXTRA`                    | Extra header ref                 |
| `0xE2` | `SECT_FTR_EXTRA`                    | Extra footer ref                 |

### 8.2 Run Sub-Element Type Codes for Footnote/Endnote References

| Type Code | Hex    | Meaning                                         |
|-----------|--------|-------------------------------------------------|
| `0x10`    | `0x10` | Footnote reference (`<w:footnoteReference>`)    |
| `0x12`    | `0x12` | Endnote reference (`<w:endnoteReference>`)      |

### 8.3 Footnote/Endnote Property Bag Creation Flags

| Flag           | Value          | Purpose                                     |
|----------------|----------------|---------------------------------------------|
| `0x80000007`   | `-0x7FFFFFF9`  | Property bag creation flag for foot/endnote |
| `0x80050004`   | w24 composite  | Stream section part GUID lookup key         |

---

## 9. Complete Import Flow Summary

### Headers/Footers

```
1. [kso]  WordMainPart parses <w:sectPr> containing <w:headerReference r:id="rId7" w:type="default"/>
2. [kso]  Section properties (IDs 0xDB-0xE2) are stored in KTxSection property bag
3. [wpsio] For each header/footer rId:
   a. _KDxHeaderFooter::DxImportHeaderFooter(docImp, rId, streamIdx)
   b. docImp->EnterDocument(HEADER_FOOTER=1, streamIdx)
      - Allocates 0x50-byte SubdocContext
      - Stores as curTextStreamDoc at +0x170
      - Pushes onto text stream stack at +0x48
   c. GetHeaderFooterPart(rId)->Read(callbackConsumer)
      - kso calls EnterHeaderFooter() / LeaveHeaderFooter()
      - Content parsed as standard paragraphs/runs
   d. docImp->LeaveDocument(&range)
      - Pops text stream stack
      - Restores previous stream from deque
4. [wpsio] DoImportSection passes hdrFtrList (section+0x08) to ApplySection
5. [wpsio] ApplySection inserts section boundary with header/footer ranges
```

### Footnotes/Endnotes

```
1. [kso]  WmlFootnotesPart::Read(callback) parses word/footnotes.xml
2. [kso]  For each <w:footnote>:
   a. FootnoteHandler calls callback->EnterFootnote(wmlFootnote)  [vtable +0xF0]
3. [wpsio] KDxFootEndnote::EnterFootnote():
   a. docImp->EnterDocument(FOOTNOTE=2, streamIdx)
   b. Paragraph/run content is imported into the footnote text stream
4. [kso]  FootnoteHandler calls callback->LeaveFootnote()           [vtable +0x100]
5. [wpsio] KDxFootEndnote::LeaveFootnote():
   a. docImp->LeaveDocument(&range)
   b. Range is stored as footnote body content

6. [wpsio] In body text, when <w:footnoteReference w:id="N"> is encountered:
   a. KTxRun::AddFootnoteReference(fn) creates sub-element type 0x10
   b. This links the body-text position to the footnote body

7. [wpsio] During EndImport:
   a. KTxFootEndnoteImporter::Finalize() processes accumulated vectors
   b. Footnote/endnote ranges are resolved against body references
```

### Endnotes (parallel to footnotes)

```
Same as footnotes but with:
- TxSubdocType::ENDNOTE = 4
- WmlEndnotesPart::Read()
- EndnoteHandler (token 0x38012d)
- EnterEndnote/LeaveEndnote (vtable +0xF8/+0x108)
- KTxRun::AddEndnoteReference -> sub-element type 0x12
```

---

## 10. KTxFootEndnoteImporter VTable Layout

### Base class (`+0x50` from vtable page)

| Slot | Offset | Address      | Method                        |
|------|--------|--------------|-------------------------------|
| 0    | `+0x00`| `0x296330`   | `~KTxFootEndnoteImporter()`  |
| 1    | `+0x08`| `0x296334`   | `~KTxFootEndnoteImporter()` (deleting) |
| 2    | `+0x10`| `0x296348`   | `vfunc2()`                    |
| 3    | `+0x18`| `0x29634c`   | `vfunc3()`                    |
| 4    | `+0x20`| `0x296350`   | `ImportFootnoteBody()`        |
| 5    | `+0x28`| `0x296354`   | `ImportEndnoteBody()`         |

### KTxDocxFootEndnoteImporter (`+0xD0` from vtable page)

| Slot | Offset | Address      | Method                        |
|------|--------|--------------|-------------------------------|
| 0    | `+0x00`| `0x297198`   | `~KTxDocxFootEndnoteImporter()` |
| 1    | `+0x08`| `0x29719c`   | `~` (deleting)                |
| 2    | `+0x10`| `0x2971b0`   | `ImportFootnoteBody(fn)`      |
| 3    | `+0x18`| `0x2972d0`   | `ImportEndnoteBody(en)`       |
| 4    | `+0x20`| `0x296350`   | (inherited)                   |
| 5    | `+0x28`| `0x296354`   | (inherited)                   |

### KTxUofFootEndnoteImporter (`+0x90` from vtable page)

| Slot | Offset | Address      | Method                        |
|------|--------|--------------|-------------------------------|
| 0    | `+0x00`| `0x296a7c`   | `~KTxUofFootEndnoteImporter()` |
| 1    | `+0x08`| `0x296a80`   | `~` (deleting)                |
| 2    | `+0x10`| `0x296a94`   | `ImportFootnoteBodyForUof(fn)` |
| 3    | `+0x18`| `0x29703c`   | `ImportEndnoteBodyForUof(en)` |
| 4    | `+0x20`| `0x296350`   | (inherited)                   |
| 5    | `+0x28`| `0x296354`   | (inherited)                   |

---

## 11. Key Address Reference

| Address      | Symbol / Purpose                                            |
|--------------|-------------------------------------------------------------|
| `0x0025ec30` | `KTxDocumentImporter::BeginImport()`                        |
| `0x0025f150` | `KTxDocumentImporter::_GetCurTextStream()`                  |
| `0x0025f1a4` | `KTxDocumentImporter::GetCurSubDocType()`                   |
| `0x0025f1b8` | `KTxDocumentImporter::EndImport()`                          |
| `0x0025f564` | `KTxDocumentImporter::_EndImport(int)`                      |
| `0x0025f594` | `KTxDocumentImporter::_EndImportForSuspendIO()`             |
| `0x00261d74` | `KTxDocumentImporter::ImportFootnoteBody(KTxFootEndnote*)`  |
| `0x00261d78` | `KTxDocumentImporter::ImportEndnoteBody(KTxFootEndnote*)`   |
| `0x00261d7c` | `KTxDocumentImporter::ImportFootnoteBodyForUof()`           |
| `0x00261da8` | `KTxDocumentImporter::_GetFootEndnoteImporter()`            |
| `0x00261e34` | `KTxDocumentImporter::ImportEndnoteBodyForUof()`            |
| `0x00261e64` | `KTxDocumentImporter::EnterDocument(TxSubdocType, int)`     |
| `0x00261f28` | `KTxDocumentImporter::LeaveDocument(IKRange**)`             |
| `0x002633e4` | `KTxDocumentImporter::IsNeedImportSubDoc(TxSubdocType)`     |
| `0x00264170` | `KTxDocumentImporter::__EndImport(int)`                     |
| `0x00264264` | `KTxDocumentImporter::__EndImportPartTimeImport(int)`       |
| `0x002647c0` | `KTxDocumentImporter::_GetTextStreamNotifyCenter()`         |
| `0x00260a5c` | `KTxDocumentImporter::ImportSection(KTxSection*)`           |
| `0x00260ae8` | `KTxDocumentImporter::_GetSectionImporter()`                |
| `0x00265ebc` | `TextStreamStack::push()`                                   |
| `0x002666f4` | `TextStreamStack::pop()`                                    |
| `0x002866a4` | `SubdocContext::init(docImp, coreDoc, subdocType)`          |
| `0x00286740` | `SubdocContext::init()` (tail-call target)                  |
| `0x00286778` | `SubdocContext::InitStream(streamIdx)`                      |
| `0x002867f4` | `SubdocContext::FinalizeStream()`                           |
| `0x00286774` | `SubdocContext::Cleanup()`                                  |
| `0x00286cb8` | `ITextStream::GetSubDocType()`                              |
| `0x00286cd0` | `ITextStream::GetStreamPos()`                               |
| `0x00286f64` | `ApplySection(ctx, textStream, propBag, hdrFtrRefs)`        |
| `0x0028f0a4` | `KTxRun::AddFootnoteReference(KTxFootEndnote*)`            |
| `0x0028f1c8` | `KTxRun::AddEndnoteReference(KTxFootEndnote*)`             |
| `0x00292c04` | `KTxSectionImporter::DoImportSection(textStream, section)`  |
| `0x0029624c` | `KTxFootEndnoteImporter base constructor`                   |
| `0x00296358` | `KTxFootEndnoteImporter::Finalize()`                        |
| `0x00296a5c` | `KTxUofFootEndnoteImporter constructor`                     |
| `0x00296bcc` | `RangeClassManager::CreatePropertyBag(flags)`               |
| `0x00296e44` | `PropertyBag::SetFootnoteId(id, type)`                      |
| `0x00297178` | `KTxDocxFootEndnoteImporter constructor`                    |
| `0x002971b0` | `KTxDocxFootEndnoteImporter::ImportFootnoteBody(fn)`        |
| `0x002972d0` | `KTxDocxFootEndnoteImporter::ImportEndnoteBody(en)`         |
| `0x00295f18` | `KTxFootEndnote::KTxFootEndnote()`                          |
| `0x00295f88` | `KTxFootEndnote::KTxFootEndnote(WStr, int)`                 |
| `0x00295ff4` | `KTxFootEndnote::~KTxFootEndnote()`                         |
| `0x00296084` | `KTxUofFootEndnote::KTxUofFootEndnote()`                    |
| `0x002ea638` | `imp.WordMainPart::GetHeaderFooterPart(WStr const&)`        |
