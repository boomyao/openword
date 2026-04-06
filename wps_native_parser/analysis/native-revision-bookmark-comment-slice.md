# Revision Marks, Bookmarks, Comments, and Footnotes/Endnotes — Vertical Slice

Binary: `wpsio.framework/wpsio` (macOS arm64)

---

## 1. KTxDocumentImporter Layout — Manager Offsets

The `KTxDocumentImporter` object owns sub-managers accessed via lazy-init getters. Key offsets:

| Offset | Field | Getter | Notes |
|--------|-------|--------|-------|
| `+0x88` | `IKTxImportDocument*` | — | The target document model |
| `+0x08` | format discriminator | — | Used to choose UOF vs WML paths |
| `+0xb0` | settings object | — | Lazily created |
| `+0xd0` | comment manager | `[x0, 0xd0]` inline load | Manages comment ranges + references |
| `+0xd8` | bookmark manager | `[x0, 0xd8]` inline load | Manages bookmark start/end |
| `+0xe0` | smart-tag/perm manager | — | Used in EndImport |
| `+0xe8` | `KTxDocxSdtRevManager*` | `_GetSdtRevManager()` @ `0x262c50` | SDT revision tracking |
| `+0xf0` | range-class manager | `_GetRangeClassManager()` @ `0x25f468` | Size 0x30 |
| `+0xf8` | numbering state | — | Used in EndImport |
| `+0x110` | settings importer | `_GetSettingsImporter()` @ `0x25f4c0` | Size 0x98 |
| `+0x118` | — | — | Flushed in EndImport |
| `+0x128` | — | — | Flushed in EndImport |
| `+0x138` | foot/endnote importer | `_GetFootEndnoteImporter()` @ `0x261da8` | Size 0x50 |
| `+0x150` | progress monitor | — | Checked in EndImport |
| `+0x160` | drawing importer | `GetDrawingImporter()` @ `0x262fb0` | Inline accessor |
| `+0x170` | current sub-document | — | Pushed/popped by EnterDocument/LeaveDocument |
| `+0x1b8` | deferred flush object | — | Flushed in EndImport |
| `+0x1d0` | suspend-IO flag | — | int32, checked for partial imports |

---

## 2. Revision Mark Import (Track Changes)

### 2.1 WML Layer — `WmlInsDel` and `WmlSdtRev*`

The WML XML parser (in a separate dylib linked to wpsio) produces two distinct revision-mark object families:

**Inline Insertions/Deletions (`<w:ins>`, `<w:del>`):**
- `WmlContents::AttachIns(WmlInsDel*)` — imp @ `0x2ea560`
- `WmlContents::AttachDel(WmlInsDel*)` — imp @ `0x2ea554`
- `WmlInsDel::GetChangeAttr()` — imp @ `0x2ed200` — returns author/date/id
- `WmlInsDel::Count()` — imp @ `0x2ed20c`
- `WmlInsDel::GetAt(unsigned int)` — imp @ `0x2ed218`

**SDT (Structured Document Tag) Revisions (`<w:customXmlInsRangeStart>`, etc.):**
- `WmlContents::AttachSdtInsRevStart(WmlSdtRevStart*)` — imp @ `0x2ea548`
- `WmlContents::AttachSdtInsRevEnd(WmlSdtRevEnd*)` — imp @ `0x2ea524`
- `WmlContents::AttachSdtDelRevStart(WmlSdtRevStart*)` — imp @ `0x2ea53c`
- `WmlContents::AttachSdtDelRevEnd(WmlSdtRevEnd*)` — imp @ `0x2ea518`

### 2.2 KTxDocxSdtRevManager

Created lazily at `[KTxDocumentImporter + 0xe8]`.

**Factory:** `_GetSdtRevManager()` @ `0x262c50`
```
KTxDocxSdtRevManager* _GetSdtRevManager() {
    if (this->sdtRevManager == nullptr) {               // +0xe8
        this->sdtRevManager = CreateSdtRevManager(      // 0x25afa8
            this, this->importDocument, this->formatId);
    }
    return this->sdtRevManager;
}
```

**SdtRevManager factory** @ `0x25afa8`:
- Checks format discriminator at `[importer + 0x08]`
- For DOCX format: `new(0x90) KTxDocxSdtRevManager(importer, importDocument, ...)` at `0x25b05c`
- RTTI: `"20KTxDocxSdtRevManager"` @ `0x310114`

**KTxDocxSdtRevManager layout** (size 0x90):
- `+0x00`: vtable → `0x3d7500`
- `+0x08..+0x68`: 6 x 16-byte zero-initialized storage regions (linked lists of pending revisions)
- `+0x70`: self-pointer (sentinel node)
- `+0x78`: parent importer
- `+0x88`: IKTxImportDocument*

**Vtable methods** (via `[vtable + offset]`):
| Vtable Offset | Method | Purpose |
|---------------|--------|---------|
| `+0x10` | `NewSdtRevStart()` | Allocate a new `KTxSdtRevStart` |
| `+0x18` | `NewSdtRevEnd()` | Allocate a new `KTxSdtRevEnd` |
| `+0x20` | `DelSdtRevStart(KTxSdtRevStart**)` | Free a rev-start |
| `+0x28` | — | (Del end variant) |
| `+0x30` | `AddSdtRevStart(iter, KTxSdtRevStart*, streamPos)` | Record ins-start in stream |
| `+0x38` | `AddSdtRevEnd(iter, KTxSdtRevEnd*, streamPos)` | Record ins/del-end in stream |
| `+0x48` | `SetSdtRevValid(flags)` | Mark revision validity bits |

### 2.3 Importer Dispatch — `AddSdtRevStart` / `AddSdtRevEnd`

**`KTxDocumentImporter::AddSdtRevStart(KTxSdtRevStart*)`** @ `0x262c88`:
```
void AddSdtRevStart(KTxSdtRevStart* rev) {
    IKTextStream* stream = _GetCurTextStream();
    KTxDocxSdtRevManager* mgr = _GetSdtRevManager();   // lazy-init at +0xe8
    int streamPos = stream->GetRunCount();               // 0x286cd0
    mgr->vtable->AddSdtRevStart(mgr, rev, streamPos);   // vtable+0x30
}
```

**`KTxDocumentImporter::AddSdtRevEnd(KTxSdtRevEnd*)`** @ `0x262cf4`:
```
void AddSdtRevEnd(KTxSdtRevEnd* rev) {
    IKTextStream* stream = _GetCurTextStream();
    KTxDocxSdtRevManager* mgr = _GetSdtRevManager();
    int streamPos = stream->GetRunCount();
    mgr->vtable->AddSdtRevEnd(mgr, rev, streamPos);     // vtable+0x38
}
```

**`KTxDocumentImporter::SetSdtRevValid(unsigned int flags)`** @ `0x262d60`:
```
void SetSdtRevValid(unsigned int flags) {
    KTxDocxSdtRevManager* mgr = _GetSdtRevManager();
    mgr->vtable->SetSdtRevValid(mgr, flags);            // vtable+0x48
}
```

### 2.4 Paragraph/Run-Level Revision Attachment

Both `KTxParagraph` and `KTxRun` create inline run-elements that get appended to the run vector `[this + 0x18..0x28]`.

**`KTxParagraph::AddSdtRevStart(KTxDocumentImporter*)`** @ `0x289dd4`:
```
void AddSdtRevStart(KTxDocumentImporter* importer) {
    RunElement* elem = new(0x18) RunElement;
    elem->type = 0x0b;                    // SDT_REV_START
    elem->importerRef = importer;
    elem->data = importer->NewSdtRevStart();
    this->runElements.push_back(elem);
    // ... importer->AddSdtRevStart() called later during flush
}
```

**Run element type codes** (stored at `[elem + 0]`):

| Code | Meaning | Creator Method |
|------|---------|----------------|
| `0x0b` | SDT revision start | `KTxParagraph::AddSdtRevStart` |
| `0x0c` | SDT revision end | `KTxParagraph::AddSdtRevEnd` (inferred) |
| `0x0e` | Comment reference | `KTxRun::AddCommentReference` |
| `0x0f` | Footnote ref marker | `KTxRun::AddFootnoteRef` |
| `0x10` | Footnote reference | `KTxRun::AddFootnoteReference` |
| `0x11` | Endnote ref marker | `KTxRun::AddEndnoteRef` |
| `0x12` | Endnote reference | `KTxRun::AddEndnoteReference` |
| `0x28` | Bookmark start | `KTxRun::AddBookmarkStart` |
| `0x29` | Bookmark end | `KTxRun::AddBookmarkEnd` (inferred) |
| `0x2c` | Comment range start | `KTxRun::AddCommentRangeStart` |
| `0x2d` | Comment range end | `KTxRun::AddCommentRangeEnd` (inferred) |

### 2.5 Revision Property Serialization

**`KTxPropertyHelper::SetRevisionToRunPropertyBag`** @ `0x2975f8`:
```
void SetRevisionToRunPropertyBag(
    kso::KPropertyBag*& propBag,
    kso::KPropertyBag*& target,
    tagTxChpRevision* rev)
{
    // Allocates 0x2c bytes via XFastAllocate
    // Copies 0x24 bytes from tagTxChpRevision into allocated block:
    //   +0x00..+0x07: refcount + dealloc-size header
    //   +0x08..+0x17: first 16 bytes (q0)
    //   +0x18..+0x27: next 16 bytes (q1)
    //   +0x28..+0x2b: last 4 bytes
    // Sets property type = 7 (revision-run property)
    // Calls internal _SetProperty(propBag, 7, target)
}
```

**`KTxPropertyHelper::SetRevisionToParaPropertyBag`** @ `0x2974a4`:
```
void SetRevisionToParaPropertyBag(
    kso::KPropertyBag*& propBag,
    kso::KPropertyBag*& target,
    tagTxRevisionItem* rev)
{
    // Allocates 0x14 bytes via XFastAllocate
    // Copies 12 bytes from tagTxRevisionItem:
    //   +0x00..+0x07: header
    //   +0x08..+0x0f: first 8 bytes (author index + date)
    //   +0x10..+0x13: last 4 bytes
    // Sets property type = 5 (revision-para property)
    // Calls internal _SetProperty(propBag, 5, target)
}
```

**tagTxChpRevision** (size ~0x24):
- Run-level revision data: format change attrs (`rPrChange`)
- Encodes author index, date, and changed character properties

**tagTxRevisionItem** (size ~0x0c):
- Paragraph-level revision: `pPrChange` data
- Encodes author index, date

### 2.6 EndImport Revision Flush

In `KTxDocumentImporter::EndImport()` @ `0x25f1b8`, revisions are flushed by calling:
```
// Flush SdtRevManager
_GetSdtRevManager()->Flush(importDocument, sdtRevManager);  // 0x25a910

// Flush bookmark manager via RangeClassManager
rangeClassMgr = _GetRangeClassManager();
FlushBookmarks(importDocument, bookmarkMgr, rangeClassMgr); // 0x29463c

// Flush comment/smart-tag manager via RangeClassManager
FlushComments(importer, importDocument, commentMgr, rangeClassMgr, extraData); // 0x294ce0
```

---

## 3. IKReadIterator Filter Hierarchy

### 3.1 Filter Types (RTTI Evidence)

From typeinfo name strings:

**Base classes:**
- `IKReadIterator` — abstract interface (RTTI @ `0x2f5fe6`)
- `KIteratorFilterCondition` — base condition (RTTI @ `0x2f4995`)

**Filter wrappers (3 iterator variants x 4 filter types = 12 classes):**

| Filter Family | KRead* | KChpx* | KPapx* | Condition |
|---------------|--------|--------|--------|-----------|
| Plain filter | `KReadIteratorFilter` | `KChpxIteratorFilter` | `KPapxIteratorFilter` | none |
| Rev filter | `KReadIteratorRevFilter` | `KChpxIteratorRevFilter` | `KPapxIteratorRevFilter` | revision-aware |
| FmtRev filter | `KReadIteratorFmtRevFilter` | `KChpxIteratorFmtRevFilter` | `KPapxIteratorFmtRevFilter` | format+revision |
| XMLNode filter | `KReadIteratorXMLNodeFilter` | `KChpxIteratorXMLNodeFilter` | `KPapxIteratorXMLNodeFilter` | XML-node-aware |

**Condition classes:**
- `KIteratorFmtRevFilterCondition` (RTTI @ `0x2f4974`)
- `KIteratorXMLNodeFilterCondition` (RTTI @ `0x2f49b0`)
- `KFilterConditionList` (RTTI @ `0x2f48b0`)

**Creator:**
- `IKIteratorFilterCreator` — abstract interface (RTTI @ `0x2f6062`)
- `KIteratorFilterCreatorImpl` — concrete impl (RTTI @ `0x2f6045`)

### 3.2 TxCreateIteratorFilterCreator

**Entry point:** `__TxCreateIteratorFilterCreator` @ `0xa1d84`
```
IKIteratorFilterCreator* TxCreateIteratorFilterCreator(IKReadIterator* baseIter) {
    auto* creator = new(0x18) KIteratorFilterCreatorImpl;
    creator->vtable = &KIteratorFilterCreatorImpl_vtable;  // 0x3b2220
    creator->baseIterator = nullptr;                       // +0x10
    creator->wrappedIter = baseIter;                       // +0x08
    return creator;
}
```

### 3.3 KIteratorFilterCreatorImpl Vtable

Vtable at `0x3b2220`:

| Offset | Address | Method |
|--------|---------|--------|
| `+0x00` | `0x0a0e68` | `~KIteratorFilterCreatorImpl()` (release inner) |
| `+0x08` | `0x0a0eac` | `~KIteratorFilterCreatorImpl()` + delete |
| `+0x10` | `0x0a0ef0` | `SetInnerIterator(IKReadIterator*)` — stores at `+0x10`, calls AddRef |
| `+0x18` | `0x0a0f1c` | `CreateFilter(pair<int,int>*, IKReadIterator**)` — dispatches to `+0x20` |
| `+0x20` | `0x0a0f34` | `CreateFilterChain(int type, int subtype, IKReadIterator**)` — main creation |
| `+0x28` | `0x0a120c` | `CreateFilterChain2(...)` — extended variant |
| `+0x30` | `0x0a17f0` | `CreateFilterChain3(...)` — another variant |

### 3.4 Filter Chain Creation Logic

**`CreateFilterChain`** @ `0x0a0f34` (simplified pseudocode):
```
HRESULT CreateFilterChain(int filterType, int filterSubtype, IKReadIterator** ppResult) {
    *ppResult = nullptr;
    IKReadIterator* inner = this->wrappedIter;  // +0x08
    
    // Get base data from inner iterator
    inner->vtable->GetData(inner, &params, &data);  // vtable+0x20
    
    // Walk the condition list at this->filterList (+0x10)
    KFilterConditionList* list = this->filterList;
    if (!list) goto done;
    
    for (each condition in list->items) {
        int condType = condition->vtable->GetType(condition);  // vtable+0x08
        
        switch (condType) {
        case 1:  // Plain filter
            filter = new(0x30) KReadIteratorFilter;
            filter->type = -1;
            filter->initialized = false;
            filter->innerIter = data;
            filter->condRef = 1;
            filter->vtable = &KReadIteratorFilter_vtable;   // 0x3b1fa8+0x10
            data->AddRef();
            filter->vtable = &KReadIteratorRevFilter_vtable; // 0x3b2598 (final)
            break;
            
        case 3:  // XMLNode filter
            filter = new(0x30) KReadIteratorXMLNodeFilter;
            // Similar init, uses XMLNode vtable at 0x3b2000+offset
            break;
            
        case 2:  // FmtRev filter
            filter = new(0x40) KReadIteratorFmtRevFilter;
            // Larger: extra 0x10 bytes for format-revision state
            // Zeroes +0x30..+0x3f
            filter->vtable = &KReadIteratorFmtRevFilter_vtable;
            break;
        }
        
        // Initialize filter
        filter->vtable->Init(filter, filterType, filterSubtype);
        
        // Chain: this filter wraps the previous
        // prev becomes inner, filter becomes new outer
    }
    
    *ppResult = filter;
    return S_OK;
}
```

**Filter vtable addresses** (for KRead* variant; KChpx* and KPapx* are parallel):

| Filter | Vtable Base | Alloc Size |
|--------|-------------|------------|
| `KReadIteratorFilter` | `0x3b1fa8 + 0x10` | 0x30 |
| `KReadIteratorFmtRevFilter` | `0x3b20a0 + 0x10` (intermediate) | 0x40 |
| `KReadIteratorXMLNodeFilter` | `0x3b2160 + 0x10` (intermediate) | 0x30 |
| `KReadIteratorRevFilter` | `0x3b2598 + 0x10` (after chain re-vtable) | 0x30 |

**Filter object layout** (common, size 0x30):
```
+0x00: vtable*
+0x08: int filterType     (= -1 initially)
+0x0c: bool initialized   (= false initially)
+0x10: double[2]          (= 0xFFFFFFFFFFFFFFFF sentinel)
+0x20: IKReadIterator* innerIterator  (the wrapped iterator)
+0x28: int refCount       (= 1)
```

For `KReadIteratorFmtRevFilter` (size 0x40): additional fields at `+0x30..+0x3f` initialized to zero.

### 3.5 The Four Filter Types

1. **Plain Filter (`KReadIteratorFilter`)** — basic passthrough/transformation filter
2. **Rev Filter (`KReadIteratorRevFilter`)** — handles revision mark visibility (show/hide insertions and deletions)
3. **FmtRev Filter (`KReadIteratorFmtRevFilter`)** — handles format-change revisions (`rPrChange`, `pPrChange`)
4. **XMLNode Filter (`KReadIteratorXMLNodeFilter`)** — filters based on XML node type/structure

---

## 4. Bookmark Import Chain

### 4.1 Manager Location

The bookmark manager lives at `[KTxDocumentImporter + 0xd8]`. It is accessed directly (no lazy getter — it's initialized during importer construction).

### 4.2 WML Layer

- `WmlContents::AttachBookmarkStart(WmlBookmarkStart*)` — imp @ `0x2ea530`
- `WmlContents::AttachBookmarkEnd(WmlBookmarkEnd*)` — imp @ `0x2ea50c`

### 4.3 Importer Methods

**`NewBookmarkStart()`** @ `0x26297c`:
```
KTxBookmarkStart* NewBookmarkStart() {
    auto* mgr = this->bookmarkMgr;           // [this + 0xd8]
    return mgr->vtable->NewStart(mgr);        // vtable+0x10
}
```

**`NewBookmarkEnd()`** @ `0x26298c`:
```
KTxBookmarkEnd* NewBookmarkEnd() {
    auto* mgr = this->bookmarkMgr;
    return mgr->vtable->NewEnd(mgr);           // vtable+0x18
}
```

**`AddBookmarkStart(KTxBookmarkStart*)`** @ `0x2628c4`:
```
void AddBookmarkStart(KTxBookmarkStart* bkmk) {
    IKTextStream* stream = _GetCurTextStream();
    int runEnd = stream->GetRunEnd();           // 0x286cc0
    int runCount = stream->GetRunCount();       // 0x286cb8
    auto* mgr = this->bookmarkMgr;             // [this + 0xd8]
    mgr->vtable->AddStart(mgr, bkmk, runEnd, runCount);  // vtable+0x30
}
```

**`AddBookmarkEnd(KTxBookmarkEnd*)`** @ `0x262920`:
```
void AddBookmarkEnd(KTxBookmarkEnd* bkmk) {
    IKTextStream* stream = _GetCurTextStream();
    int runEnd = stream->GetRunEnd();
    int runCount = stream->GetRunCount();
    auto* mgr = this->bookmarkMgr;
    mgr->vtable->AddEnd(mgr, bkmk, runEnd, runCount);    // vtable+0x38
}
```

**`DelBookmarkStart(KTxBookmarkStart**)`** @ `0x26299c`:
```
void DelBookmarkStart(KTxBookmarkStart** pp) {
    auto* mgr = this->bookmarkMgr;
    mgr->vtable->DelStart(mgr, pp);            // vtable+0x20
}
```

**`DelBookmarkEnd(KTxBookmarkEnd**)`** @ `0x2629ac`:
```
void DelBookmarkEnd(KTxBookmarkEnd** pp) {
    auto* mgr = this->bookmarkMgr;
    mgr->vtable->DelEnd(mgr, pp);              // vtable+0x28
}
```

### 4.4 Bookmark Manager Vtable

| Offset | Method |
|--------|--------|
| `+0x10` | `NewStart() → KTxBookmarkStart*` |
| `+0x18` | `NewEnd() → KTxBookmarkEnd*` |
| `+0x20` | `DelStart(KTxBookmarkStart**)` |
| `+0x28` | `DelEnd(KTxBookmarkEnd**)` |
| `+0x30` | `AddStart(KTxBookmarkStart*, runEnd, runCount)` |
| `+0x38` | `AddEnd(KTxBookmarkEnd*, runEnd, runCount)` |

### 4.5 Run-Level Bookmark Attachment

**`KTxRun::AddBookmarkStart(KTxDocumentImporter*)`** @ `0x28e9f0`:
```
void AddBookmarkStart(KTxDocumentImporter* importer) {
    RunElement* elem = new(0x18) RunElement;
    elem->type = 0x28;                          // BOOKMARK_START
    elem->importerRef = importer;
    elem->data = importer->NewBookmarkStart();   // allocate from manager
    this->runElements.push_back(elem);
    // Later: importer->AddBookmarkStart() called
}
```

**`KTxRun::AddBookmarkStart(KTxBookmarkStart*)`** @ `0x28f754`:
```
void AddBookmarkStart(KTxBookmarkStart* bkmk) {
    RunElement* elem = new(0x18) RunElement;
    elem->type = 0x28;
    elem->data = nullptr;
    elem->bookmark = bkmk;
    this->runElements.push_back(elem);
}
```

### 4.6 Paragraph-Level Bookmark Attachment

`KTxParagraph::AddBookmarkStart(KTxDocumentImporter*)` @ `0x2896fc` and
`KTxParagraph::AddBookmarkEnd(KTxDocumentImporter*)` @ `0x289820` follow the same pattern
as the run-level versions, creating run-elements with type codes 0x28/0x29.

### 4.7 EndImport Bookmark Flush

In `EndImport()`, the bookmark manager at `+0xd8` is flushed via:
```
rangeClassMgr = _GetRangeClassManager();           // +0xf0
FlushBookmarks(importDocument, bookmarkMgr, rangeClassMgr);  // 0x29463c
```

This converts pending `KTxBookmarkStart`/`KTxBookmarkEnd` pairs into the final document model,
matching start/end by bookmark ID and recording the character positions.

---

## 5. Comment Import Chain

### 5.1 Manager Location

The comment manager lives at `[KTxDocumentImporter + 0xd0]`. Like the bookmark manager, it is
accessed directly.

### 5.2 WML Layer

Comments are parsed from two OPC parts:
- `WmlCommentsPart::Read(WmlContentCallBack*)` — imp @ `0x2ea8b4` — main comments
- `WmlCommentsExtendedPart::Read(WmlContentCallBack*)` — imp @ `0x2eab78` — extended comments (threaded replies)

The `WordMainPart` provides access:
- `WordMainPart::GetCommentsPart()` — imp @ `0x2ea5cc`
- `WordMainPart::GetCommentsExtendedPart()` — imp @ `0x2ea65c`

### 5.3 KTxCommentInfo

**Constructor** @ `0x295d8c` (size determined from field accesses, ~0x30):
```
KTxCommentInfo::KTxCommentInfo() {
    this->id = 0;                    // +0x00 (int, stored as wzr before +0x18 offset)
    this->author.Init();             // +0x08 (WStr)
    this->initials.Init();           // +0x18 (WStr)
    this->initials = u"0";           // default initials = "0" (from 0x39a676)
    this->date = nullptr;            // +0x20 (pointer)
    this->extra = 0;                 // +0x28 (int)
    this->blocks = nullptr;          // +0x10 (pointer)
}
```

**Layout:**
```
+0x00: int id
+0x08: WStr author
+0x10: void* blocks           (comment body content)
+0x18: WStr initials          (default "0")
+0x20: void* date             (pointer to date structure)
+0x28: int extra              (flags or extended data)
```

### 5.4 Importer Methods

**`NewCommentRangeStart()`** @ `0x262f70`:
```
KTxCommentRangeStart* NewCommentRangeStart() {
    auto* mgr = this->commentMgr;               // [this + 0xd0]
    return mgr->vtable->NewRangeStart(mgr);      // vtable+0x18
}
```

**`NewCommentRangeEnd()`** @ `0x262f80`:
```
KTxCommentRangeEnd* NewCommentRangeEnd() {
    auto* mgr = this->commentMgr;
    return mgr->vtable->NewRangeEnd(mgr);        // vtable+0x20
}
```

**`AddCommentRangeStart(KTxCommentRangeStart*)`** @ `0x262eb8`:
```
void AddCommentRangeStart(KTxCommentRangeStart* cr) {
    auto* mgr = this->commentMgr;                // [this + 0xd0]
    IKTextStream* stream = _GetCurTextStream();
    mgr->vtable->AddRangeStart(mgr, stream, cr);  // vtable+0x38
}
```

**`AddCommentRangeEnd(KTxCommentRangeEnd*)`** @ `0x262ef0`:
```
void AddCommentRangeEnd(KTxCommentRangeEnd* cr) {
    auto* mgr = this->commentMgr;
    IKTextStream* stream = _GetCurTextStream();
    mgr->vtable->AddRangeEnd(mgr, stream, cr);    // vtable+0x40
}
```

**`AddCommentReference(KTxCommentInfo*, kso::KPropertyBag*)`** @ `0x262f28`:
```
void AddCommentReference(KTxCommentInfo* info, kso::KPropertyBag* props) {
    auto* mgr = this->commentMgr;
    IKTextStream* stream = _GetCurTextStream();
    mgr->vtable->AddReference(mgr, stream, info, props);  // vtable+0x48
}
```

**`DelCommentRangeStart(KTxCommentRangeStart**)`** @ `0x262f90`:
```
void DelCommentRangeStart(KTxCommentRangeStart** pp) {
    auto* mgr = this->commentMgr;
    mgr->vtable->DelRangeStart(mgr, pp);     // vtable+0x28
}
```

**`DelCommentRangeEnd(KTxCommentRangeEnd**)`** @ `0x262fa0`:
```
void DelCommentRangeEnd(KTxCommentRangeEnd** pp) {
    auto* mgr = this->commentMgr;
    mgr->vtable->DelRangeEnd(mgr, pp);       // vtable+0x30
}
```

### 5.5 Comment Manager Vtable

| Offset | Method |
|--------|--------|
| `+0x10` | `Flush(IKTextStream*)` — called in EndImport |
| `+0x18` | `NewRangeStart() → KTxCommentRangeStart*` |
| `+0x20` | `NewRangeEnd() → KTxCommentRangeEnd*` |
| `+0x28` | `DelRangeStart(KTxCommentRangeStart**)` |
| `+0x30` | `DelRangeEnd(KTxCommentRangeEnd**)` |
| `+0x38` | `AddRangeStart(IKTextStream*, KTxCommentRangeStart*)` |
| `+0x40` | `AddRangeEnd(IKTextStream*, KTxCommentRangeEnd*)` |
| `+0x48` | `AddReference(IKTextStream*, KTxCommentInfo*, KPropertyBag*)` |

### 5.6 Run-Level Comment Attachment

**`KTxRun::AddCommentReference(KTxCommentInfo*)`** @ `0x28e5a4`:
```
void AddCommentReference(KTxCommentInfo* info) {
    RunElement* elem = new(0x18) RunElement;
    elem->type = 0x0e;                        // COMMENT_REFERENCE
    elem->data = nullptr;
    elem->commentInfo = info;
    this->runElements.push_back(elem);
}
```

**`KTxRun::AddCommentRangeStart(KTxCommentRangeStart*)`** @ `0x28fb94`:
```
void AddCommentRangeStart(KTxCommentRangeStart* cr) {
    RunElement* elem = new(0x18) RunElement;
    elem->type = 0x2c;                        // COMMENT_RANGE_START
    elem->data = nullptr;
    elem->rangeStart = cr;
    this->runElements.push_back(elem);
}
```

### 5.7 EndImport Comment Flush

From `EndImport()` @ `0x25f37c`:
```
auto* commentMgr = this->commentMgr;          // [this + 0xd0]
if (commentMgr) {
    IKTextStream* stream = _GetCurTextStream();
    commentMgr->vtable->Flush(commentMgr, stream);   // vtable+0x10
}
```

The comment body (mini-document) is imported via `WmlCommentsPart::Read()` which invokes the
`WmlContentCallBack` interface, parsing each `<w:comment>` element as a sub-document containing
paragraphs and runs.

---

## 6. Footnote/Endnote Import Chain

### 6.1 Shared Type: KTxFootEndnote

Both footnotes and endnotes use the same `KTxFootEndnote` type.

**Constructor (default)** @ `0x295f18` (size ~0x14):
```
KTxFootEndnote::KTxFootEndnote() {
    this->vtable = &KTxFootEndnote_vtable;  // 0x3d9000+0x10
    this->id.Init();                         // +0x08 (WStr — the footnote ID string)
    this->type = 0;                          // +0x10 (int — 0=footnote, 1=endnote inferred)
}
```

**Constructor (with ID)** @ `0x295f88`:
```
KTxFootEndnote::KTxFootEndnote(const WStr& id, int type) {
    this->vtable = &KTxFootEndnote_vtable;
    this->id.Init();
    this->id = id;
    this->type = type;
}
```

**Layout:**
```
+0x00: vtable*
+0x08: WStr id              (string ID from XML, e.g., "1", "2")
+0x10: int type             (0 = footnote, non-zero = endnote)
```

### 6.2 WML Layer

- `WmlFootnotesPart::Read(WmlContentCallBack*)` — imp @ `0x2ea92c`
- `WmlEndnotesPart::Read(WmlContentCallBack*)` — imp @ `0x2ea8c0`

### 6.3 _GetFootEndnoteImporter

**Factory** @ `0x261da8`:
```
IFootEndnoteImporter* _GetFootEndnoteImporter() {
    if (this->footEndnoteImporter != nullptr)    // [this + 0x138]
        return this->footEndnoteImporter;
    
    int formatKind = DetectFormat(this->formatId);  // 0x2dce70
    auto* imp = new(0x50) FootEndnoteImporter;
    
    if (formatKind) {
        // WML/DOCX path
        InitWmlFootEndnoteImporter(imp, this, this->importDocument);  // 0x297178
        // Sets vtable to 0x3d90d0
    } else {
        // UOF path
        InitUofFootEndnoteImporter(imp, this, this->importDocument);  // 0x296a5c
        // Sets vtable to 0x3d9090
    }
    
    this->footEndnoteImporter = imp;
    return imp;
}
```

### 6.4 Importer Entry Points

**`ImportFootnoteBody(KTxFootEndnote*)`** @ `0x261d74`:
```
void ImportFootnoteBody(KTxFootEndnote*) {
    return;  // NOP — body import happens in the WML callback path
}
```

**`ImportEndnoteBody(KTxFootEndnote*)`** @ `0x261d78`:
```
void ImportEndnoteBody(KTxFootEndnote*) {
    return;  // NOP — same as footnote
}
```

The actual body import happens through the UOF path:

**`ImportFootnoteBodyForUof(KTxUofFootEndnote*)`** @ `0x261d7c`:
```
void ImportFootnoteBodyForUof(KTxUofFootEndnote* note) {
    auto* imp = _GetFootEndnoteImporter();
    imp->vtable->ImportFootnoteBody(imp, note);   // vtable+0x20
}
```

**`ImportEndnoteBodyForUof(KTxUofFootEndnote*)`** @ `0x261e34`:
```
void ImportEndnoteBodyForUof(KTxUofFootEndnote* note) {
    auto* imp = _GetFootEndnoteImporter();
    imp->vtable->ImportEndnoteBody(imp, note);     // vtable+0x28
}
```

### 6.5 Run-Level Footnote/Endnote Attachment

**`KTxRun::AddFootnoteRef()`** @ `0x28dd04`:
```
void AddFootnoteRef() {
    RunElement* elem = new(0x18) RunElement;
    elem->type = 0x0f;                        // FOOTNOTE_REF
    elem->data = nullptr;
    this->runElements.push_back(elem);
}
```

**`KTxRun::AddFootnoteReference(KTxFootEndnote*)`** @ `0x28f0a4`:
```
void AddFootnoteReference(KTxFootEndnote* note) {
    RunElement* elem = new(0x18) RunElement;
    // Internally calls builder at 0x28cdc0 which:
    //   elem->type = 0x10                    // FOOTNOTE_REFERENCE
    //   elem->data = new KTxFootEndnote(note->id, note->type)
    this->runElements.push_back(elem);
}
```

**`KTxRun::AddEndnoteRef()`** @ `0x28de10`:
```
void AddEndnoteRef() {
    RunElement* elem = new(0x18) RunElement;
    elem->type = 0x11;                        // ENDNOTE_REF
    elem->data = nullptr;
    this->runElements.push_back(elem);
}
```

**`KTxRun::AddEndnoteReference(KTxFootEndnote*)`** @ `0x28f1c8`:
```
void AddEndnoteReference(KTxFootEndnote* note) {
    RunElement* elem = new(0x18) RunElement;
    // elem->type = 0x12                      // ENDNOTE_REFERENCE
    // elem->data = new KTxFootEndnote(note->id, note->type)
    this->runElements.push_back(elem);
}
```

### 6.6 UOF Footnote Type: KTxUofFootEndnote

An alternative type used for UOF format:

**Constructor** @ `0x296084`:
```
KTxUofFootEndnote::KTxUofFootEndnote() {
    vtable = &KTxUofFootEndnote_vtable;  // 0x3d9020+0x10
    range = nullptr;                      // +0x08
    type = 0;                            // +0x10
}
```

**Constructor (with range)** @ `0x29610c`:
```
KTxUofFootEndnote::KTxUofFootEndnote(IKRange* range, int type) {
    vtable = &KTxUofFootEndnote_vtable;
    this->range = range;
    this->type = type;
}
```

### 6.7 Foot/Endnote Importer (WML path)

The WML foot/endnote importer (vtable @ `0x3d90d0`) processes footnote/endnote body content
as a sub-document. Its `ImportFootnoteBody` method:
1. Creates an `IKRange` for the footnote content region
2. Invokes body-paragraph import using the shared callback framework
3. Records the content range association with the footnote ID
4. Collects footnotes in a vector at `[imp + 0x20..0x28]`

### 6.8 EndImport Footnote Flush

From `__EndImport()` @ `0x264170`:
```
// Flush foot/endnote importer
auto* fnImp = this->footEndnoteImporter;     // [this + 0x138]
if (fnImp) {
    fnImp->Flush();                            // 0x296358
}
```

---

## 7. EnterDocument / LeaveDocument — Sub-Document Switching

**`EnterDocument(TxSubdocType type, int param)`** @ `0x261e64`:
```
void EnterDocument(TxSubdocType type, int param) {
    if (type > 7) throw ks_exception(0x80010008);
    
    if (type == 3) {
        // Special case (header/footer?)
        subDoc = nullptr;
    } else {
        subDoc = new(0x50) SubDocumentContext(this, importDocument, type);  // 0x286740
    }
    
    subDoc->SetParam(param);                              // 0x286778
    this->currentSubDoc = subDoc;                          // +0x170
    PushSubDoc(&this->subDocStack, &this->currentSubDoc);  // 0x265ebc
}
```

**`TxSubdocType` enum values** (inferred from range check `type > 7`):
| Value | Likely Meaning |
|-------|----------------|
| 0 | Main document body |
| 1 | Header |
| 2 | Footer |
| 3 | Special (null context) |
| 4 | Footnotes |
| 5 | Endnotes |
| 6 | Comments |
| 7 | Text box |

---

## 8. Complete Run-Element Type Map

| Code | Hex | Element | Creator |
|------|-----|---------|---------|
| 0x0b | `0B` | SDT revision start | `KTxParagraph::AddSdtRevStart` |
| 0x0c | `0C` | SDT revision end | `KTxParagraph::AddSdtRevEnd` |
| 0x0e | `0E` | Comment reference | `KTxRun::AddCommentReference` |
| 0x0f | `0F` | Footnote ref marker | `KTxRun::AddFootnoteRef` |
| 0x10 | `10` | Footnote reference | `KTxRun::AddFootnoteReference` |
| 0x11 | `11` | Endnote ref marker | `KTxRun::AddEndnoteRef` |
| 0x12 | `12` | Endnote reference | `KTxRun::AddEndnoteReference` |
| 0x28 | `28` | Bookmark start | `KTxRun::AddBookmarkStart` |
| 0x29 | `29` | Bookmark end | `KTxRun::AddBookmarkEnd` |
| 0x2c | `2C` | Comment range start | `KTxRun::AddCommentRangeStart` |
| 0x2d | `2D` | Comment range end | `KTxRun::AddCommentRangeEnd` |

---

## 9. Summary of Addresses

### Key Functions

| Address | Symbol |
|---------|--------|
| `0x0a1d84` | `TxCreateIteratorFilterCreator` |
| `0x0a0f34` | Filter chain creation (type 1/2/3 dispatch) |
| `0x0a120c` | Filter chain creation variant 2 |
| `0x0a17f0` | Filter chain creation variant 3 |
| `0x25afa8` | SdtRevManager factory |
| `0x25b05c` | KTxDocxSdtRevManager constructor |
| `0x25f150` | `_GetCurTextStream()` |
| `0x25f1b8` | `EndImport()` |
| `0x25f468` | `_GetRangeClassManager()` |
| `0x25f4c0` | `_GetSettingsImporter()` |
| `0x25f564` | `_EndImport(int)` |
| `0x261d74` | `ImportFootnoteBody` (NOP) |
| `0x261d78` | `ImportEndnoteBody` (NOP) |
| `0x261da8` | `_GetFootEndnoteImporter()` |
| `0x261e64` | `EnterDocument(TxSubdocType, int)` |
| `0x261f28` | `LeaveDocument(IKRange**)` |
| `0x2628c4` | `AddBookmarkStart(KTxBookmarkStart*)` |
| `0x262920` | `AddBookmarkEnd(KTxBookmarkEnd*)` |
| `0x26297c` | `NewBookmarkStart()` |
| `0x26298c` | `NewBookmarkEnd()` |
| `0x262c50` | `_GetSdtRevManager()` |
| `0x262c88` | `AddSdtRevStart(KTxSdtRevStart*)` |
| `0x262cf4` | `AddSdtRevEnd(KTxSdtRevEnd*)` |
| `0x262d60` | `SetSdtRevValid(unsigned int)` |
| `0x262da8` | `NewSdtRevStart()` |
| `0x262de8` | `NewSdtRevEnd()` |
| `0x262eb8` | `AddCommentRangeStart(KTxCommentRangeStart*)` |
| `0x262ef0` | `AddCommentRangeEnd(KTxCommentRangeEnd*)` |
| `0x262f28` | `AddCommentReference(KTxCommentInfo*, KPropertyBag*)` |
| `0x262f70` | `NewCommentRangeStart()` |
| `0x262f80` | `NewCommentRangeEnd()` |
| `0x264170` | `__EndImport(int)` |
| `0x286cb8` | TextStream::GetRunCount |
| `0x286cc0` | TextStream::GetRunEnd |
| `0x286cd0` | TextStream::GetRunCount2 |
| `0x289dd4` | `KTxParagraph::AddSdtRevStart(importer)` |
| `0x289ef8` | `KTxParagraph::AddSdtRevEnd(importer)` |
| `0x28cdc0` | Run element builder (footnote/endnote) |
| `0x28dd04` | `KTxRun::AddFootnoteRef()` |
| `0x28de10` | `KTxRun::AddEndnoteRef()` |
| `0x28e5a4` | `KTxRun::AddCommentReference(KTxCommentInfo*)` |
| `0x28e9f0` | `KTxRun::AddBookmarkStart(importer)` |
| `0x28f0a4` | `KTxRun::AddFootnoteReference(KTxFootEndnote*)` |
| `0x28f1c8` | `KTxRun::AddEndnoteReference(KTxFootEndnote*)` |
| `0x28f754` | `KTxRun::AddBookmarkStart(KTxBookmarkStart*)` |
| `0x28fb94` | `KTxRun::AddCommentRangeStart(KTxCommentRangeStart*)` |
| `0x2974a4` | `SetRevisionToParaPropertyBag` |
| `0x2975f8` | `SetRevisionToRunPropertyBag` |
| `0x295d8c` | `KTxCommentInfo::KTxCommentInfo()` |
| `0x295f18` | `KTxFootEndnote::KTxFootEndnote()` |
| `0x295f88` | `KTxFootEndnote::KTxFootEndnote(WStr, int)` |
| `0x296358` | FootEndnoteImporter::Flush |
| `0x296a5c` | UOF FootEndnoteImporter constructor |
| `0x297178` | WML FootEndnoteImporter constructor |
| `0x29463c` | FlushBookmarks |
| `0x294ce0` | FlushComments |
| `0x2a1eb8` | RangeClassManager constructor |

### Key Vtables / RTTI

| Address | Class |
|---------|-------|
| `0x3b1fa8+0x10` | KReadIteratorFilter vtable |
| `0x3b20a0+0x10` | KChpxIteratorFilter vtable |
| `0x3b2160+0x10` | KPapxIteratorFilter vtable |
| `0x3b2220` | KIteratorFilterCreatorImpl vtable |
| `0x3d7500` | KTxDocxSdtRevManager vtable |
| `0x3d9000+0x10` | KTxFootEndnote vtable |
| `0x3d9020+0x10` | KTxUofFootEndnote vtable |
| `0x3d9090` | UOF FootEndnoteImporter vtable |
| `0x3d90d0` | WML FootEndnoteImporter vtable |

### WML Imports (from linked library)

| Address | Symbol |
|---------|--------|
| `0x2ea50c` | `WmlContents::AttachBookmarkEnd` |
| `0x2ea518` | `WmlContents::AttachSdtDelRevEnd` |
| `0x2ea524` | `WmlContents::AttachSdtInsRevEnd` |
| `0x2ea530` | `WmlContents::AttachBookmarkStart` |
| `0x2ea53c` | `WmlContents::AttachSdtDelRevStart` |
| `0x2ea548` | `WmlContents::AttachSdtInsRevStart` |
| `0x2ea554` | `WmlContents::AttachDel(WmlInsDel*)` |
| `0x2ea560` | `WmlContents::AttachIns(WmlInsDel*)` |
| `0x2ea5cc` | `WordMainPart::GetCommentsPart()` |
| `0x2ea65c` | `WordMainPart::GetCommentsExtendedPart()` |
| `0x2ea8b4` | `WmlCommentsPart::Read(WmlContentCallBack*)` |
| `0x2ea8c0` | `WmlEndnotesPart::Read(WmlContentCallBack*)` |
| `0x2ea92c` | `WmlFootnotesPart::Read(WmlContentCallBack*)` |
| `0x2eab78` | `WmlCommentsExtendedPart::Read(WmlContentCallBack*)` |
| `0x2ed200` | `WmlInsDel::GetChangeAttr()` |
| `0x2ed20c` | `WmlInsDel::Count()` |
| `0x2ed218` | `WmlInsDel::GetAt(unsigned int)` |
