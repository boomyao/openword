# Revision / Exception / Bookmark / Comment Vertical Slice

Binary: `wpsio.framework/wpsio` (macOS arm64), `kso.framework/kso`

This document covers the tracked-change, exception, bookmark, and comment import
chains. It extends and refines the evidence in `native-revision-bookmark-comment-slice.md`
with concrete vtable addresses, object layouts with field offsets, RTTI hierarchies,
the lifecycle dispatch caller, and the BeginImport manager initialization sequence.

---

## 1. KTxDocumentImporter Manager Initialization (BeginImport)

`KTxDocumentImporter::BeginImport()` @ `0x25ec30` creates all range-class managers
in sequence.  The relevant initialization fragment at `0x25ec90`:

```
// 0x25ec90 -- inside BeginImport
IKTxImportDocument* importDoc = this->importDocument;   // [this + 0x08]

auto* bookmarkMgr = CreateBookmarkManager(this, importDoc);  // bl 0x2a239c
this->bookmarkMgr = bookmarkMgr;                             // str x0, [x19, 0xd8]

auto* commentMgr = CreateCommentManager(this, importDoc);    // bl 0x2a43bc
this->commentMgr = commentMgr;                               // str x0, [x19, 0xd0]

auto* exceptionMgr = CreateExceptionManager(this, importDoc); // bl 0x2d4320
this->exceptionMgr = exceptionMgr;                            // str x0, [x19, 0xf8]

auto* docfieldMgr = new(0x180) DocfieldManager;               // bl 0x2a2474
this->docfieldMgr = docfieldMgr;                              // str x20, [x19, 0xe0]

auto* extraMgr = new(0x48) ExtraManager;                      // bl 0x2a3668
this->extraMgr = extraMgr;                                    // str x20, [x19, 0x80]
```

### Manager Offset Summary

| Offset | Manager | Creator fn | Object Size |
|--------|---------|------------|-------------|
| `+0x78` | `_GetDataException()` data | `0x2d8db0` | 0x20 |
| `+0x80` | extra manager | `0x2a3668` | 0x48 |
| `+0xd0` | `KTxDocxCommentManager*` | `0x2a43bc` -> `0x2a66f8` | 0x90 |
| `+0xd8` | `KTxDocxBookmarkManager*` | `0x2a239c` -> `0x2a4480` | 0x298 |
| `+0xe0` | docfield manager | `0x2a2474` | 0x180 |
| `+0xe8` | `KTxDocxSdtRevManager*` | `0x25afa8` (lazy via `_GetSdtRevManager`) | 0x90 |
| `+0xf0` | `RangeClassManager*` | `0x25f468` (lazy via `_GetRangeClassManager`) | 0x30 |
| `+0xf8` | `KTxDocxExceptionManager*` | `0x2d4320` -> `0x2d43c8` | 0x168 |

---

## 2. Exception Import Chain

### 2.1 RTTI Hierarchy

```
KTxExceptionStart                       RTTI name @ 0x3113f0
  +-- KTxDocxExceptionStart             RTTI name @ 0x311448

KTxExceptionEnd                         RTTI name @ 0x311404
  +-- KTxDocxExceptionEnd               RTTI name @ 0x311460

KTxExceptionManager                     RTTI name @ 0x311418
  +-- KTxDocxExceptionManager           RTTI name @ 0x31142e
```

### 2.2 KTxDocxExceptionManager

**Created at:** `0x2d4320` (format-checked), constructor body at `0x2d43c8`

**Object size:** 0x168

**Layout:**
```
+0x00:       vtable* -> 0x3d9d18
+0x08..0x0f: padding/zero
+0x10..0x17: zero
+0x18..0x1f: zero
+0x20:       KTxDocumentImporter* parentImporter
+0x28:       start of slot array (8 slots x 0x28 stride)
             each slot:
               +0x00..0x1f: 32 bytes of zero (linked list / data)
               +0x20:       float 1.0f (0x3f800000) — scale factor
               +0x24..0x27: padding
+0x168:      end of object
```

Slot count: (0x168 - 0x28) / 0x28 = **8 slots**

**Vtable at `0x3d9d18`:**

| Offset | Address | Method |
|--------|---------|--------|
| `+0x00` | `0x2d448c` | `~KTxDocxExceptionManager()` D1 |
| `+0x08` | `0x2d4490` | `~KTxDocxExceptionManager()` D0 (deleting) |
| `+0x10` | `0x2d44a4` | `NewExceptionStart() -> KTxDocxExceptionStart*` |
| `+0x18` | `0x2d4514` | `NewExceptionEnd() -> KTxDocxExceptionEnd*` |
| `+0x20` | `0x2d456c` | `DelExceptionStart(KTxExceptionStart**)` -- **no-op** (ret) |
| `+0x28` | `0x2d42e0` | `DelExceptionEnd(KTxExceptionEnd**)` |
| `+0x30` | `0x2d4570` | `AddExceptionStart(KTxExceptionStart*, IKTextStream*)` |
| `+0x38` | `0x2d48ec` | `AddExceptionEnd(KTxExceptionEnd*, IKTextStream*)` |
| `+0x40` | `0x2d4318` | unknown (possibly Reset or Flush) |

### 2.3 KTxDocxExceptionStart

**Created by:** `NewExceptionStart()` @ `0x2d44a4`

**Allocation:** `new(0x20)` = 32 bytes

**Constructor chain:**
1. Zeroes all 0x20 bytes
2. Calls `KTxExceptionStart::KTxExceptionStart()` @ `0x2d34e4`:
   - Sets vtable to `0x3d9c50` (base class vtable)
   - Stores initial field values from constant at `0x3113e0`
3. Replaces vtable with `0x3d9d88` (KTxDocxExceptionStart vtable)
4. Initializes WStr at offset `+0x18`

**Object layout:**
```
+0x00: vtable* -> 0x3d9d88 (KTxDocxExceptionStart)
+0x08: int32  isRTL          (0 initially; set to bit15 of source field)
+0x0c: int32  charType       (-1 initially; set to source & 0x7f)
+0x10: int32  exceptionType  (-1 initially; set to (source & 0x7f) - 1, clamped >= 0)
+0x14: int32  charPosition   (0 initially; set to resolved CP, clamped >= -6)
+0x18: WStr   idString       (formatted as "%d" from exception index)
```

**KTxDocxExceptionStart vtable at `0x3d9d88`:**

| Offset | Address | Method |
|--------|---------|--------|
| `+0x00` | `0x2d4a4c` | dtor D1 |
| `+0x08` | `0x2d4a80` | dtor D0 (deleting) |

### 2.4 KTxDocxExceptionEnd

**Created by:** `NewExceptionEnd()` @ `0x2d4514`

**Allocation:** `new(0x10)` = 16 bytes

**Object layout:**
```
+0x00: vtable* -> 0x3d9dc0 (KTxDocxExceptionEnd)
+0x08: WStr   idString  (formatted with "%d" pattern, same id as matching Start)
```

**KTxDocxExceptionEnd vtable at `0x3d9dc0`:**

| Offset | Address | Method |
|--------|---------|--------|
| `+0x00` | `0x2d4ab8` | dtor D1 |
| `+0x08` | `0x2d4aec` | dtor D0 (deleting) |

### 2.5 Exception Lifecycle — The Caller at `0x1808e8`

The function at `0x1808e8` implements the complete New -> Fill -> Add -> Del lifecycle
for exception markers. It is called from the paragraph/run flush path.

```
// 0x1808e8 -- Exception import lifecycle
int HandleException(void* ctx, int direction, int charIndex) {
    // ctx->importer is at [ctx + 8]
    KTxDocumentImporter* importer = ctx->importer;
    
    IKTextStream* stream = GetTextStream(importer);
    int totalChars = stream->GetTotalChars();  // 0x1585a0
    int currentChar = stream->GetCharAt(charIndex);  // 0x140134
    
    if (currentChar >= charIndex)
        return 0;  // out of range
    
    if (direction != 0) {
        // --- EXCEPTION START ---
        KTxExceptionStart* excStart = importer->NewExceptionStart();  // vtable+0x10
        // Store on stack for later Del
        
        // Fill properties from source data:
        FillExceptionStartProps(importer, charIndex, sourceData, excStart);  // 0x1809cc
        //   excStart->idString = Format(L"%d", charIndex)
        //   excStart->isRTL    = (sourceField >> 15) & 1
        //   excStart->charType = sourceField & 0x7f
        //   excStart->exceptionType = ((sourceByte & 0x7f) - 1), clamped >= 0
        //   excStart->charPosition  = resolved character position, >= -6
        
        importer->AddExceptionStart(excStart);    // vtable+0x30
        importer->DelExceptionStart(&excStart);   // vtable+0x20 (no-op)
    } else {
        // --- EXCEPTION END ---
        KTxExceptionEnd* excEnd = importer->NewExceptionEnd();   // vtable+0x18
        
        if (excEnd != nullptr) {
            excEnd->idString = Format(L"%d", charIndex);
        }
        
        importer->AddExceptionEnd(excEnd);        // vtable+0x38
        importer->DelExceptionEnd(&excEnd);       // vtable+0x28
    }
    
    return 0;
}
```

### 2.6 Exception Property Fill — `0x1809cc`

```
// 0x1809cc
void FillExceptionStartProps(
    KTxDocumentImporter* importer,
    int charIndex,
    void* sourceData,     // pointer to source WML data
    KTxExceptionStart* exc)
{
    if (exc == nullptr) return;
    
    // Format the ID string
    exc->idString.Format(L"%d", charIndex);       // [exc + 0x18]
    
    // Extract packed fields from sourceData
    uint16_t field6 = *(uint16_t*)(sourceData + 6);
    exc->isRTL      = (field6 >> 15);             // [exc + 0x08]: 1 bit
    exc->charType   = field6 & 0x7f;              // [exc + 0x0c]: 7 bits
    
    uint8_t byte7   = *(uint8_t*)(sourceData + 7);
    int type = (byte7 & 0x7f) - 1;
    exc->exceptionType = (type > 0) ? type : 0;   // [exc + 0x10]: clamped >= 0
    
    // Resolve character position
    IKTextStream* stream = GetTextStream(importer);
    int16_t rawPos = *(int16_t*)(sourceData + 0);
    int cp;
    if (rawPos >= 1) {
        cp = ResolveCharPosition(stream, (rawPos & 0xffff) - 1);  // 0x13f63c
    } else {
        cp = rawPos;  // stays as -1 or similar sentinel
    }
    exc->charPosition = (cp > -6) ? cp : -6;      // [exc + 0x14]: clamped >= -6
}
```

### 2.7 KTxDocumentImporter Exception Dispatch Methods

**`NewExceptionStart()`** @ `0x262814`:
```
KTxExceptionStart* NewExceptionStart() {
    auto* mgr = this->exceptionMgr;   // [this + 0xf8]
    return mgr->vtable->NewStart(mgr); // vtable+0x10
}
```

**`NewExceptionEnd()`** @ `0x262824`:
```
KTxExceptionEnd* NewExceptionEnd() {
    auto* mgr = this->exceptionMgr;   // [this + 0xf8]
    return mgr->vtable->NewEnd(mgr);   // vtable+0x18
}
```

**`AddExceptionStart(KTxExceptionStart*)`** @ `0x262834`:
```
void AddExceptionStart(KTxExceptionStart* exc) {
    auto* mgr = this->exceptionMgr;          // [this + 0xf8]
    IKTextStream* stream = _GetCurTextStream();
    mgr->vtable->AddStart(mgr, exc, stream);  // vtable+0x30
}
```

**`AddExceptionEnd(KTxExceptionEnd*)`** @ `0x26286c`:
```
void AddExceptionEnd(KTxExceptionEnd* exc) {
    auto* mgr = this->exceptionMgr;
    IKTextStream* stream = _GetCurTextStream();
    mgr->vtable->AddEnd(mgr, exc, stream);    // vtable+0x38
}
```

**`DelExceptionStart(KTxExceptionStart**)`** @ `0x2628a4`:
```
void DelExceptionStart(KTxExceptionStart** pp) {
    auto* mgr = this->exceptionMgr;   // [this + 0xf8]
    mgr->vtable->DelStart(mgr, pp);    // vtable+0x20 (no-op in DOCX impl)
}
```

**`DelExceptionEnd(KTxExceptionEnd**)`** @ `0x2628b4`:
```
void DelExceptionEnd(KTxExceptionEnd** pp) {
    auto* mgr = this->exceptionMgr;
    mgr->vtable->DelEnd(mgr, pp);      // vtable+0x28
}
```

### 2.8 AddExceptionStart Internal (Manager-Side) — `0x2d4570`

The manager's `AddExceptionStart` at `0x2d4570` is the most complex function. Key operations:

```
void KTxDocxExceptionManager::AddExceptionStart(
    KTxExceptionStart* exc, IKTextStream* stream)
{
    if (exc == nullptr) return;
    
    int runEnd = stream->GetRunEnd();       // 0x286cc0
    if (runEnd == -1) return;
    
    int runCount = stream->GetRunCount();   // 0x286cb8
    
    // Allocate internal record (0x18 bytes)
    auto* record = new(0x18) ExceptionRecord;
    FillRecord(record, runEnd, runCount, exc);   // 0x2d4164
    
    // Check RTL flag
    if (exc->isRTL != 0) {                 // [exc + 0x08]
        auto* hashTable = stream->GetHashTable();  // 0x286cd8
        auto* entry = HashLookup(hashTable);       // 0x2ac518
        if (entry) record->column = entry->value;  // [record + 0x08]
    }
    
    // Copy exception name/id
    WStr name = exc->idString;              // [exc + 0x18]
    
    // Index into slot array: slot = this + 0x28 + (runCount * 0x28)
    auto* slot = &this->slots[runCount];
    slot->Insert(record, name);             // 0x2d4b98
    
    // Hash the name for quick lookup
    uint64_t hash = KTxHasher(exc->idString + 0x10);  // 0x295e44
    slot->hashValue = hash;                // [exc + 0x08] in record
}
```

---

## 3. Bookmark Import Chain

### 3.1 RTTI Hierarchy

```
KTxBookmarkStart                        (base — no RTTI name found; probably in kso)
  +-- KTxDocxBookmarkStart              RTTI name @ 0x310964

KTxBookmarkEnd                          (base)
  +-- KTxDocxBookmarkEnd                RTTI name @ 0x310c01

KTxBookmarkManager                      (base, abstract)
  +-- KTxDocxBookmarkManager            RTTI name @ 0x310be8
```

### 3.2 KTxDocxBookmarkManager

**Created at:** `0x2a239c`, constructor body at `0x2a4480`

**Object size:** 0x298

**Layout:**
```
+0x00:       vtable* -> 0x3d92a0
+0x08..0xcf: first slot group (5 slots x 0x28 stride, offset 0x08 to 0xd0)
             each slot: 32 zero bytes + float 1.0 at +0x20
+0xd0..0x197: second slot group (5 slots x 0x28 stride)
              same zero + 1.0 pattern
+0x198..0x1af: 24 bytes zeroed (3x qword 0)
+0x1b0..0x277: third slot group (5 slots x 0x28 stride)
               same zero + 1.0 pattern
+0x278:      self-pointer (linked-list sentinel)
+0x280..0x287: zero
+0x288:      zero
+0x290:      KTxDocumentImporter* parentImporter
```

**Vtable at `0x3d92a0`:**

| Offset | Address | Method |
|--------|---------|--------|
| `+0x00` | `0x2a46a4` | `~KTxDocxBookmarkManager()` D1 |
| `+0x08` | `0x2a46a8` | `~KTxDocxBookmarkManager()` D0 (deleting) |
| `+0x10` | `0x2a46bc` | `NewBookmarkStart() -> KTxDocxBookmarkStart*` (alloc 0x28) |
| `+0x18` | `0x2a4700` | `NewBookmarkEnd() -> KTxDocxBookmarkEnd*` (alloc 0x10) |
| `+0x20` | `0x2a46fc` | `DelBookmarkStart(KTxBookmarkStart**)` -- **no-op** (ret) |
| `+0x28` | `0x2a2364` | `DelBookmarkEnd(KTxBookmarkEnd**)` |
| `+0x30` | `0x2a4754` | `AddBookmarkStart(KTxBookmarkStart*, runEnd, runCount)` |
| `+0x38` | `0x2a50a8` | `AddBookmarkEnd(KTxBookmarkEnd*, runEnd, runCount)` |
| `+0x40` | `0x2a54c8` | Unknown (possibly Flush or iteration) |

### 3.3 KTxDocxBookmarkStart

**Created by:** `NewBookmarkStart()` @ `0x2a46bc` -> `0x2945c0`

**Allocation:** `new(0x28)` = 40 bytes

**Constructor at `0x2945c0`:**
```
KTxDocxBookmarkStart::KTxDocxBookmarkStart() {
    this->vtable = &KTxBookmarkStart_vtable;  // 0x3d8d20 (base)
    this->name.Init();                         // +0x08 (WStr)
    this->columnFirst = 0;                     // +0x10 (int32)
    this->vtable = &KTxDocxBookmarkStart_vtable; // 0x3d8d40 (final)
    this->id.Init();                           // +0x18 (WStr)
    this->columnLast = 0;                      // +0x20 (int32)
}
```

**Object layout:**
```
+0x00: vtable* -> 0x3d8d40
+0x08: WStr   name          (bookmark name, e.g. "_GoBack")
+0x10: int32  columnFirst   (0 initially)
+0x14: padding
+0x18: WStr   id            (bookmark ID string)
+0x20: int32  columnLast    (0 initially)
+0x24: padding
```

### 3.4 KTxDocxBookmarkEnd

**Created by:** `NewBookmarkEnd()` @ `0x2a4700`

**Allocation:** `new(0x10)` = 16 bytes

**Object layout:**
```
+0x00: vtable* -> 0x3d9310
+0x08: WStr   id   (bookmark ID string, matched to BookmarkStart)
```

### 3.5 Bookmark Dispatch (KTxDocumentImporter)

**`AddBookmarkStart(KTxBookmarkStart*)`** @ `0x2628c4`:
```
void AddBookmarkStart(KTxBookmarkStart* bkmk) {
    IKTextStream* stream = _GetCurTextStream();
    int runEnd   = stream->GetRunEnd();       // 0x286cc0: [stream+4] - [stream+0xc]
    int runCount = stream->GetRunCount();     // 0x286cb8: [stream+0x14]
    auto* mgr = this->bookmarkMgr;            // [this + 0xd8]
    mgr->vtable->AddStart(mgr, bkmk, runEnd, runCount);  // vtable+0x30
}
```

**`AddBookmarkEnd(KTxBookmarkEnd*)`** @ `0x262920`:
```
void AddBookmarkEnd(KTxBookmarkEnd* bkmk) {
    IKTextStream* stream = _GetCurTextStream();
    int runEnd   = stream->GetRunEnd();
    int runCount = stream->GetRunCount();
    auto* mgr = this->bookmarkMgr;
    mgr->vtable->AddEnd(mgr, bkmk, runEnd, runCount);    // vtable+0x38
}
```

### 3.6 TextStream Helpers

```
// 0x286cb8 - GetRunCount (returns field at stream+0x14)
int IKTextStream::GetRunCount() {
    return *(int*)(this + 0x14);
}

// 0x286cc0 - GetRunEnd (returns stream[+4] - stream[+0xc])
int IKTextStream::GetRunEnd() {
    return *(int*)(this + 4) - *(int*)(this + 0xc);
}

// 0x286cd0 - GetRunCount2 (returns field at stream+4)
int IKTextStream::GetRunCount2() {
    return *(int*)(this + 4);
}
```

---

## 4. Comment Import Chain

### 4.1 RTTI Hierarchy

```
KTxCommentRangeStart                    (base, no RTTI name found in wpsio)
  +-- KTxDocxCommentRangeStart          RTTI name @ 0x310cd9

KTxCommentRangeEnd                      (base)
  +-- KTxDocxCommentRangeEnd            RTTI name @ 0x310c8e

KTxCommentManager                       (base, abstract)
  +-- KTxDocxCommentManager             RTTI name @ 0x310c50
```

### 4.2 KTxDocxCommentManager

**Created at:** `0x2a43bc`, constructor body at `0x2a6620`

**Object size:** 0x90

**Layout:**
```
+0x00: vtable* -> 0x3d9348
+0x08..0x27: first sub-block (CommentRangeStart list? — WStr pair initialized)
+0x28:       float 1.0f (0x3f800000)
+0x2c..0x2f: padding
+0x30..0x3f: second sub-block (zeroed linked list)
+0x40..0x67: third sub-block (32 zero bytes + zero)
+0x68:       float 1.0f
+0x6c..0x6f: padding
+0x70:       zero (pointer)
+0x78:       KTxDocumentImporter* parentImporter
+0x80:       RangeClassManager*  (obtained via _GetRangeClassManager)
+0x88:       PropertyHelperImpl* (obtained via _GetPropertyHelperImpl)
```

**Vtable at `0x3d9348`:**

| Offset | Address | Method | Note |
|--------|---------|--------|------|
| `+0x00` | `0x2a67c0` | `~KTxDocxCommentManager()` D1 | |
| `+0x08` | `0x2a67c4` | `~KTxDocxCommentManager()` D0 | |
| `+0x10` | `0x2a67d8` | `Flush(IKTextStream*)` | Called from EndImport |
| `+0x18` | `0x2a706c` | `NewCommentRangeStart()` | |
| `+0x20` | `0x2a70c0` | `NewCommentRangeEnd()` | |
| `+0x28` | `0x2a434c` | `DelCommentRangeStart(KTxCommentRangeStart**)` | |
| `+0x30` | `0x2a4384` | `DelCommentRangeEnd(KTxCommentRangeEnd**)` | |
| `+0x38` | `0x2a7114` | `AddCommentRangeStart(IKTextStream*, KTxCommentRangeStart*)` | |
| `+0x40` | `0x2a7400` | `AddCommentRangeEnd(IKTextStream*, KTxCommentRangeEnd*)` | |
| `+0x48` | `0x2a77cc` | `AddCommentReference(IKTextStream*, KTxCommentInfo*, KPropertyBag*)` | |

### 4.3 KTxCommentInfo

**Constructor** @ `0x295d8c`

**Object layout (inferred from constructor, ~0x30 bytes):**
```
+0x00: int32  id           (= 0, the w:id attribute)
+0x04: padding
+0x08: WStr   author       (empty initially)
+0x10: void*  blocks       (= nullptr, comment body content pointer)
+0x18: WStr   initials     (= u"0" initially, from constant at 0x39a676)
+0x20: void*  date         (= nullptr, pointer to date structure)
+0x28: int32  extra        (= 0, flags or extended data)
```

### 4.4 Comment Dispatch (KTxDocumentImporter)

**`AddCommentRangeStart(KTxCommentRangeStart*)`** @ `0x262eb8`:
```
void AddCommentRangeStart(KTxCommentRangeStart* cr) {
    auto* mgr = this->commentMgr;                 // [this + 0xd0]
    IKTextStream* stream = _GetCurTextStream();
    mgr->vtable->AddRangeStart(mgr, stream, cr);   // vtable+0x38
}
```

**`AddCommentReference(KTxCommentInfo*, kso::KPropertyBag*)`** @ `0x262f28`:
```
void AddCommentReference(KTxCommentInfo* info, kso::KPropertyBag* props) {
    auto* mgr = this->commentMgr;                     // [this + 0xd0]
    IKTextStream* stream = _GetCurTextStream();
    mgr->vtable->AddReference(mgr, stream, info, props);  // vtable+0x48
}
```

---

## 5. Unified Manager Vtable Pattern

All four range-class managers follow the same virtual dispatch pattern:

| Vtable Offset | Semantic | Exception Mgr | Bookmark Mgr | Comment Mgr | SdtRev Mgr |
|---------------|----------|---------------|--------------|-------------|------------|
| `+0x00` | dtor D1 | `0x2d448c` | `0x2a46a4` | `0x2a67c0` | `0x25b1bc` |
| `+0x08` | dtor D0 | `0x2d4490` | `0x2a46a8` | `0x2a67c4` | `0x25b1c0` |
| `+0x10` | NewStart | `0x2d44a4` | `0x2a46bc` | `0x2a67d8`* | `0x25b1d4` |
| `+0x18` | NewEnd | `0x2d4514` | `0x2a4700` | `0x2a706c` | `0x25b278` |
| `+0x20` | DelStart | `0x2d456c` (nop) | `0x2a46fc` (nop) | `0x2a70c0` | `0x25b29c` |
| `+0x28` | DelEnd | `0x2d42e0` | `0x2a2364` | `0x2a434c` | `0x2d42e0`** |
| `+0x30` | AddStart | `0x2d4570` | `0x2a4754` | `0x2a4384`** | `0x25af70` |
| `+0x38` | AddEnd | `0x2d48ec` | `0x2a50a8` | `0x2a7114` | `0x25b61c` |

`*` Comment manager vtable[2] is `Flush()` not NewStart; NewStart is at vtable[3] (+0x18).

`**` Comment manager layout differs slightly because of extra Flush slot at +0x10, shifting the
New/Del/Add offsets: NewStart=+0x18, NewEnd=+0x20, DelStart=+0x28, DelEnd=+0x30,
AddStart=+0x38, AddEnd=+0x40, AddReference=+0x48.

---

## 6. Range-Class Dispatch Switch Table

The function at `0x26ffa0` dispatches range-class markers from a unified list during paragraph
flush. The switch variable is `[elem + 0] - 0x1f`, covering 12 cases:

```
// 0x26ffa0 -- RangeClass dispatch
void DispatchRangeClass(KTxDocumentImporter* imp, RangeClassItem* item) {
    int type = item->type;  // [item + 0]
    void* data = item->data; // [item + 0x10]
    
    switch (type - 0x1f) {
    case 0:  /* type 0x1f (31) */ imp->AddExceptionStart((KTxExceptionStart*)data); break;
    case 1:  /* type 0x20 (32) */ imp->AddExceptionEnd((KTxExceptionEnd*)data);     break;
    case 2:  /* type 0x21 (33) */ imp->AddBookmarkStart((KTxBookmarkStart*)data);   break;
    case 3:  /* type 0x22 (34) */ imp->AddBookmarkEnd((KTxBookmarkEnd*)data);       break;
    case 4:  /* type 0x23 (35) */ imp->AddCommentRangeStart((KTxCommentRangeStart*)data); break;
    case 5:  /* type 0x24 (36) */ imp->AddCommentRangeEnd((KTxCommentRangeEnd*)data);     break;
    case 6:  /* type 0x25 (37) */ imp->AddDocfieldStart((KTxDocfieldStart*)data);   break;
    case 7:  /* type 0x26 (38) */ imp->AddDocfieldEnd((KTxDocfieldEnd*)data);       break;
    case 8:  /* type 0x27 (39) */ return; /* no-op */
    case 10: /* type 0x29 (41) */ imp->AddSmartTagStart((KTxSmartTagStart*)data);   break;
    case 11: /* type 0x2a (42) */ imp->AddSmartTagEnd((KTxSmartTagEnd*)data);       break;
    default: return;
    }
}
```

**Range-class type code map:**

| Code | Hex | Element |
|------|-----|---------|
| 31 | `0x1f` | Exception start |
| 32 | `0x20` | Exception end |
| 33 | `0x21` | Bookmark start |
| 34 | `0x22` | Bookmark end |
| 35 | `0x23` | Comment range start |
| 36 | `0x24` | Comment range end |
| 37 | `0x25` | Docfield start |
| 38 | `0x26` | Docfield end |
| 39 | `0x27` | (reserved / no-op) |
| 41 | `0x29` | Smart tag start |
| 42 | `0x2a` | Smart tag end |

---

## 7. WmlContentCallBack Revision Methods (kso.framework)

The `WmlContentCallBack` class in kso defines virtual methods that serve as the XML-to-importer
callback interface. All base implementations are no-ops (return 0 or void). The concrete
importer callback overrides these.

**Revision-related virtual methods (default impls in kso):**

| Address (kso) | Method | Parameter Type |
|---------------|--------|----------------|
| `0x5c6994` | `AddIns(OwnerPtr2<WmlInsDel>)` | inline tracked insertion |
| `0x5c699c` | `AddDel(OwnerPtr2<WmlInsDel>)` | inline tracked deletion |
| `0x5c69a4` | `AddMoveTo(OwnerPtr2<WmlInsDel>)` | move destination |
| `0x5c69ac` | `AddMoveFrom(OwnerPtr2<WmlInsDel>)` | move source |
| `0x5c69e0` | `AddSdtInsRevStart(OwnerPtr2<WmlSdtRevStart>)` | SDT insertion start |
| `0x5c69e4` | `AddSdtInsRevEnd(OwnerPtr2<WmlSdtRevEnd>)` | SDT insertion end |
| `0x5c69e8` | `AddSdtDelRevStart(OwnerPtr2<WmlSdtRevStart>)` | SDT deletion start |
| `0x5c69ec` | `AddSdtDelRevEnd(OwnerPtr2<WmlSdtRevEnd>)` | SDT deletion end |

**Bookmark-related:**

| Address (kso) | Method |
|---------------|--------|
| `0x5c697c` | `AddBookmarkStart(OwnerPtr2<WmlBookmarkStart>)` |
| `0x5c6984` | `AddBookmarkEnd(OwnerPtr2<WmlBookmarkEnd>)` |

**Comment-related:**

| Address (kso) | Method |
|---------------|--------|
| `0x5c69bc` | `AddCommentRangeStart(OwnerPtr2<WmlCommentRangeStart>)` |
| `0x5c69c4` | `AddCommentRangeEnd(OwnerPtr2<WmlCommentRangeEnd>)` |
| `0x5c6a00` | `EnterComment(OwnerPtr2<WmlComment>)` |
| `0x5c6a08` | `LeaveComment()` |
| `0x5c6a10` | `AddCommentEx(OwnerPtr2<WmlCommentEx>)` |
| `0x5c6a18` | `EnterComments()` |
| `0x5c6a1c` | `LeaveComments()` |

**Sub-document entry (comments/footnotes flow through these):**

| Address (kso) | Method |
|---------------|--------|
| `0x5c6a20` | `EnterFootnote(OwnerPtr2<WmlFootnote>)` |
| `0x5c6a28` | `EnterEndnote(OwnerPtr2<WmlEndnote>)` |
| `0x5c6a30` | `LeaveFootnote()` |
| `0x5c6a38` | `LeaveEndnote()` |
| `0x5c6a40` | `EnterHeaderFooter()` |
| `0x5c6a44` | `LeaveHeaderFooter()` |
| `0x5c6a48` | `EnterDocument()` |
| `0x5c6a4c` | `LeaveDocument()` |

**WmlContentCallBack typeinfo:** `0x19b9e50` (kso)
**WmlContentCallBack vtable:** `0x19b9d08` (kso)

---

## 8. WmlContents Attach Methods (kso imports in wpsio)

These are the import-side stubs that wpsio calls into kso:

| Address (wpsio) | Method |
|-----------------|--------|
| `0x2ea560` | `WmlContents::AttachIns(WmlInsDel*)` |
| `0x2ea554` | `WmlContents::AttachDel(WmlInsDel*)` |
| `0x2ea548` | `WmlContents::AttachSdtInsRevStart(WmlSdtRevStart*)` |
| `0x2ea524` | `WmlContents::AttachSdtInsRevEnd(WmlSdtRevEnd*)` |
| `0x2ea53c` | `WmlContents::AttachSdtDelRevStart(WmlSdtRevStart*)` |
| `0x2ea518` | `WmlContents::AttachSdtDelRevEnd(WmlSdtRevEnd*)` |
| `0x2ea530` | `WmlContents::AttachBookmarkStart(WmlBookmarkStart*)` |
| `0x2ea50c` | `WmlContents::AttachBookmarkEnd(WmlBookmarkEnd*)` |

---

## 9. IKTxReadIterator and Filter Hierarchy

### 9.1 Base Interface

`IKTxReadIterator` is defined in kso. `KTxReadIterator` is its concrete implementation.

**KTxReadIterator symbols (kso):**
- Constructor: `0xaf4684`
- Init(AbstractTextStream*): `0xaf46a0`
- Seek(int): `0xaf46b0`
- Next(unsigned int): `0xaf4708`
- Prev(unsigned int): `0xaf4754`
- GetCurTextFont: `0xaf47a4`
- GetCurTextPara: `0xaf47c8`
- _GetCurChpx: `0xaf47e8`
- _GetCurPapx: `0xaf480c`
- GetCurParagraph: `0xaf4830`
- GetCurTextActions: `0xaf48a4`
- CreateReadIterator: `0xad42c8` (KTextStreamBase method)

**KTxReadIterator vtable at `0x1a10d50` (kso):**
```
+0x00: 0 (offset to top)
+0x08: typeinfo* -> 0x1a10dd8
+0x10: [0] 0xae35dc   destructor
+0x18: [1] 0          (pure virtual / unused)
+0x20: [2] 0          (pure virtual / unused)
+0x28: [3] 0xaf46b0   Seek(int)
+0x30: [4] 0xaf4708   Next(unsigned int)
+0x38: [5] 0xaf4754   Prev(unsigned int)
+0x40: [6] 0xaf47a4   GetCurTextFont
+0x48: [7] 0xaf47c8   GetCurTextPara
+0x50: [8] 0xaf47e8   _GetCurChpx
+0x58: [9] 0xaf480c   _GetCurPapx
+0x60: [10] 0xaf4830  GetCurParagraph
+0x68: [11] 0xaf48a4  GetCurTextActions
```

RTTI names (kso strings):
- `"15KTxReadIterator"` @ `0x156b57b`
- `"16IKTxReadIterator"` @ `0x156b58d`

### 9.2 Filter Chain Overview

The filter chain is built by `KIteratorFilterCreatorImpl` (wpsio). Three filter
wrapping families exist, each in KRead/KChpx/KPapx variants:

1. **KReadIteratorRevFilter** -- handles revision mark visibility
2. **KReadIteratorFmtRevFilter** -- handles format-change revisions
3. **KReadIteratorXMLNodeFilter** -- filters based on XML node type

See `native-revision-bookmark-comment-slice.md` sections 3.2-3.5 for full
`TxCreateIteratorFilterCreator` pseudocode, vtable addresses, and filter object
layouts.

---

## 10. Lifecycle Summary

### 10.1 The New -> Fill -> Add -> Del Pattern

Every range-class marker (exception, bookmark, comment range) follows the same
lifecycle:

1. **New** -- The manager allocates a fresh marker object (Start or End).
2. **Fill** -- The caller populates the marker's fields from XML source data.
3. **Add** -- The marker is registered in the manager with a text-stream position.
4. **Del** -- The marker pointer is released from the caller's stack.  In the DOCX
   implementation, `Del` for Start objects is typically a **no-op** (the manager owns
   the memory).

### 10.2 Import Flow

```
WML XML (kso)
  |
  v
WmlContentCallBack::AddIns/AddDel/AddBookmarkStart/...   (kso virtual)
  |
  v
Concrete callback override (in wpsio, unnamed)
  |
  v
WmlContents::Attach*(Wml*)     (kso import stubs in wpsio)
  |
  v
KTxParagraph/KTxRun creates RunElement with type code
  |
  v
During paragraph flush: DispatchRangeClass() @ 0x26ffa0
  |
  +-> KTxDocumentImporter::Add*(marker)
        |
        +-> Manager::AddStart/AddEnd(marker, textStreamPosition)
              |
              v
        Manager internal array slot
        
EndImport:
  |
  +-> FlushBookmarks() @ 0x29463c
  +-> FlushComments()  @ 0x294ce0
  +-> SdtRevManager::Flush()
  +-> ExceptionManager (flushed implicitly via range-class manager)
```

### 10.3 Manager Creation Sequence in BeginImport

```
BeginImport() @ 0x25ec30
  |
  1. CreateBookmarkManager()  -> store at [importer + 0xd8]
  2. CreateCommentManager()   -> store at [importer + 0xd0]
  3. CreateExceptionManager() -> store at [importer + 0xf8]
  4. CreateDocfieldManager()  -> store at [importer + 0xe0]
  5. CreateExtraManager()     -> store at [importer + 0x80]
  
  (SdtRevManager at +0xe8 is lazy-initialized on first use)
  (RangeClassManager at +0xf0 is lazy-initialized on first use)
```

---

## 11. Key Addresses Index

### Manager Creators and Constructors

| Address | Function |
|---------|----------|
| `0x25afa8` | SdtRevManager factory (format-dispatched) |
| `0x25b05c` | KTxDocxSdtRevManager constructor |
| `0x2a239c` | BookmarkManager creator |
| `0x2a4480` | KTxDocxBookmarkManager constructor |
| `0x2a43bc` | CommentManager creator |
| `0x2a6620` | KTxDocxCommentManager constructor |
| `0x2d4320` | ExceptionManager creator |
| `0x2d43c8` | KTxDocxExceptionManager constructor |

### Object Constructors

| Address | Class | Size |
|---------|-------|------|
| `0x2d34e4` | `KTxExceptionStart::KTxExceptionStart()` | 0x18 (base) |
| `0x2d44a4` | `KTxDocxExceptionManager::NewExceptionStart()` | alloc 0x20 |
| `0x2d4514` | `KTxDocxExceptionManager::NewExceptionEnd()` | alloc 0x10 |
| `0x2945c0` | `KTxDocxBookmarkStart` constructor | alloc 0x28 |
| `0x2a4700` | `KTxDocxBookmarkManager::NewBookmarkEnd()` | alloc 0x10 |
| `0x295d8c` | `KTxCommentInfo::KTxCommentInfo()` | ~0x30 |

### Vtables

| Address | Class |
|---------|-------|
| `0x3d9d18` | `KTxDocxExceptionManager` |
| `0x3d9d88` | `KTxDocxExceptionStart` |
| `0x3d9dc0` | `KTxDocxExceptionEnd` |
| `0x3d92a0` | `KTxDocxBookmarkManager` |
| `0x3d8d40` | `KTxDocxBookmarkStart` |
| `0x3d9310` | `KTxDocxBookmarkEnd` |
| `0x3d9348` | `KTxDocxCommentManager` |
| `0x3d7500` | `KTxDocxSdtRevManager` |
| `0x3d7580` | `KTxDocxSdtRevStart` |

### RTTI Name Strings

| Address | String |
|---------|--------|
| `0x310114` | `20KTxDocxSdtRevManager` |
| `0x31012b` | `18KTxDocxSdtRevStart` |
| `0x310140` | `16KTxDocxSdtRevEnd` |
| `0x310964` | `20KTxDocxBookmarkStart` |
| `0x310be8` | `22KTxDocxBookmarkManager` |
| `0x310c01` | `18KTxDocxBookmarkEnd` |
| `0x310c50` | `21KTxDocxCommentManager` |
| `0x310c8e` | `22KTxDocxCommentRangeEnd` |
| `0x310cd9` | `24KTxDocxCommentRangeStart` |
| `0x311418` | `19KTxExceptionManager` |
| `0x31142e` | `23KTxDocxExceptionManager` |
| `0x311448` | `21KTxDocxExceptionStart` |
| `0x311460` | `19KTxDocxExceptionEnd` |
| `0x3113f0` | `17KTxExceptionStart` |
| `0x311404` | `15KTxExceptionEnd` |

### Lifecycle Callers

| Address | Function |
|---------|----------|
| `0x1808e8` | Exception lifecycle: New->Fill->Add->Del (Start/End) |
| `0x1809cc` | Exception property fill (Start) |
| `0x26ffa0` | Range-class dispatch switch (type codes 0x1f..0x2a) |
| `0x25ec30` | BeginImport (manager creation) |
| `0x25f1b8` | EndImport (flush all managers) |
