# Native Style Importer Vertical Slice (macOS arm64)

Binary: `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`

This document records the complete reverse-engineering of the WPS Office .docx
style importer subsystem, recovered from the macOS arm64 binary using radare2.

---

## 1. Style Importer Object Layout

**Constructor**: `0x2774a4` (tail-called from `0x277894`)
**Object size**: `0x220` bytes (544 decimal), allocated via `operator new(0x220)` at `0x26098c`
**Lazy-init getter**: `KTxDocumentImporter::_GetStyleImporter()` at `0x260970`

The getter checks `[this + 0x118]` for a cached pointer. On first call it
allocates 0x220 bytes, ensures a helper at `[this + 0x148]` exists, then calls
the constructor passing `(new_obj, documentImporter)`.

### Field Offset Map

| Offset | Size | Type / Purpose | Evidence |
|--------|------|----------------|----------|
| `0x00` | 8 | `KTxDocumentImporter*` parent back-pointer | Set in ctor from arg1 (`x27`) |
| `0x08` | 8 | `IKTxImportStyleCollection*` (from CoreDocument vtbl+0xc8 call) | Set at `0x277600`; maps to core document's style collection GUID #1 |
| `0x10` | 8 | `IKTxImportStyleCollection*` (second collection, GUID #2) | Set at `0x277630`; maps to core document's style collection GUID #2 |
| `0x18` | 8 | Reserved / unused pair | Zeroed at `0x2776b4` |
| `0x20` | 8 | `IKStyleObj*` scratch / current-style-being-resolved | Zeroed in cleanup `0x27791c` |
| `0x28` | 8 | `IKTxImportDocument*` (cached from `_GetCoreDocument()`) | Set at `0x2775f4` |
| `0x30`-`0x38` | RB-tree header | Name-indexed style tree #1 (para styles by name, sentinel at `0x30`) | Init: `stp x24, xzr` at `0x2775b4`; sentinel node at `+0x38` |
| `0x40` | 8 | Tree #1 size / nil | Zeroed at `0x27754c` |
| `0x48`-`0x58` | RB-tree | **paraStyleMap** -- maps style name (WStr) to style object | Sentinel/root init `0x277564`; used at `0x27c114` (NumberingStyleLink) |
| `0x60`-`0x70` | RB-tree | **charStyleMap** -- maps char style name to style object | Init `0x277584`; sentinel at `+0x68` |
| `0x78`-`0x88` | Sorted vector / set | **Prop bag set #1** (paragraph) | Cleared in cleanup `0x2778ac` |
| `0x90`-`0xa0` | Sorted vector / set | **Prop bag set #2** (character) | Cleared in cleanup `0x2778b8` |
| `0xa8`-`0xb8` | Sorted vector / set | **Prop bag set #3** (table) | Cleared in cleanup `0x2778c0` |
| `0xc0`-`0xd0` | RB-tree | **tableStyleMap** -- maps table style name | Init `0x27756c`; sentinel at `+0xc8` |
| `0xd8`-`0xe8` | RB-tree | **charStyleCollection** (used in `_FlushStylesByType(1)`) | Offset used at `0x27bf40` |
| `0xf0`-`0x100` | RB-tree | **tableStyleCollection** (used in `_FlushStylesByType(0)`) | Offset `0xf0` used at `0x27bf20` |
| `0x108`-`0x118` | RB-tree | **charStyleCollection2** (used in `_FlushStylesByType(2)`) | Offset `0x108` at `0x27bf00` |
| `0x120`-`0x130` | RB-tree | **styleIdMap** -- maps raw style ID to style node | Init sentinel at `0x277688`; searched in main loop `0x278d9c` |
| `0x138`-`0x148` | RB-tree | **formatBrushParaCache** (paragraph style cache for format brush) | Used at `0x2796d0` |
| `0x150`-`0x160` | RB-tree | **formatBrushTableCache** (table style cache for format brush) | Used at `0x27aab4` |
| `0x168`-`0x178` | RB-tree | **pendingFlushMap** -- styles pending property flush at EndImport | Used in flush `0x27dfc0` and `0x27e57c` |
| `0x180`-`0x190` | RB-tree | **paraStyleLinkMap** (para -> linked style record) | Used at `0x27aa18`, `0x279640` |
| `0x198`-`0x1a8` | RB-tree | **tabStopsMap** (style-id to tab stop data) | Used at `0x280d00` |
| `0x1b0`-`0x1c0` | RB-tree | **insertFileStyleMap** (for IsInsertFile cross-reference) | Used at `0x27c7a0` |
| `0x1e0`-`0x1f0` | RB-tree | **flushPropBagMap** (for EndImport property merge) | Used at `0x27e0b0` |
| `0x1f8` | 8 | `IKPropertyBag*` default paragraph property bag (Thai feature) | Set at `0x27c664`; checked in `0x27c648` |
| `0x200` | 8 | `IKFilterEventNotify*` / doc theme cached ref | Assigned from `KTxStyles[0x38]` at `0x278ec4` |
| `0x208` | 4 | `importMode` flag (int32) -- from `_GetImpModeHelper()` | Set at `0x27769c` |
| `0x20c` | 4 | `importMode2` flag (int32) | Set at `0x2776b0` |
| `0x210`-`0x21f` | WStr | **defaultParaStyleName** (WStr inline) | Initialized at `0x2775e4`; set at `0x279714` when `w25==0` (para type) |
| `0x218` | 4 | `flushedFlag` (bool/int) -- set to 1 after flush completes | Checked at `0x27dfe0`; set at `0x27e4dc` |

---

## 2. The 13-Phase Style Orchestrator

The main style import function at `0x278bf0` executes these phases in order.
It is called from `KTxDocumentImporter::ImportStyles(KTxStyles*)` at `0x2608fc`.

```
Phase  Address     Description
-----  ----------  ----------------------------------------------------------
 1     0x278c4c    PreProcessStyles(KTxStyles*)
                   Iterates the pre-style array [styles+0x18], calling
                   _PreProcessSingleStyle() at 0x27fcb4 for each.

 2     0x278c54    Check IsPastePureTextWithProp()
                   If true, tail-calls PasteTextOnlyStyles() at 0x2779cc
                   and returns.

 3     0x278c88    Check IsUseOriginFormatPaste()
                   If true, calls PasteTextOnlyStyles() at 0x2779cc

 4     0x278c9c    Check IsUsePasteRecoveryDefault()
                   If true, also calls PasteTextOnlyStyles()

 5     0x278ce0-   Main style iteration loop
       0x278e60    For each KTxStyle* in the styles vector [KTxStyles+0x00]:
                     a. Check IsIOBreak() -- abort if IO cancelled
                     b. If type == 0x41 ('A', table), save name in tableNameWStr
                     c. If style has no name, generate one from "_Style %d"
                     d. Call ImportSingleStyle() at 0x27900c
                     e. If style accepted:
                        - If importMode flag set and styleId <= 0xffd,
                          insert into styleIdMap [+0x120]
                        - Insert duplicate-name record into styleIdMap
                          if name already exists
                        - Call ValidateStyleTypeAgainstExisting() at 0x283fe0
                     f. Dispatch by KTxStyle.linkageType [+0x18]:
                        - 0: ImportParagraphStyleProps() at 0x27a99c
                        - 1: ImportCharacterStyleProps() at 0x2795c0
                        - 2: ImportTableStyleProps() at 0x27b7a0
                     g. If style rejected but IsPasteStylesOnly:
                        Call ImportPasteStyleOnly() at 0x279140

 6     0x278e78    StoreLastTableStyleName(WStr) at 0x283f6c
                   Saves the last table style name into [this+0xf0]

 7     0x278e88    FlushStylesByType(type=1) -- paragraph
                   Calls _FlushStylesByType() at 0x27bebc with arg=1

 8     0x278e94    FlushStylesByType(type=0) -- table
                   Calls _FlushStylesByType() at 0x27bebc with arg=0

 9     0x278ea0    FlushStylesByType(type=2) -- character
                   Calls _FlushStylesByType() at 0x27bebc with arg=2

10     0x278eac    ResolveBaseStyleLinks() at 0x27c0d4
                   Walks tableStyleMap [+0xc0], resolves base-style
                   inheritance via vtbl+0xb8 (GetStyleType) and
                   vtbl+0x1a8 (HasBaseStyle). Sets basedOn via
                   vtbl+0xa8 (SetBaseStyle).

11     0x278eb4    ImportNumberingStyles() at 0x27c2d8
                   Gets the numbering importer via _GetNumberingImporter().
                   For each style in paraStyleMap [+0x48]:
                     - Looks up style in styleIdMap [+0x120]
                     - If style is paragraph type (vtbl+0xb8 returns 1):
                       counts numbering levels via iterator (vtbl+0xe8)
                       and inserts into ordered map
                     - Checks if numbering importer can accept
                       (vtbl+0xe0 on numbering importer)
                   Then walks charStyleMap [+0x60] for list-linked styles.

12     0x278ec0    SetDefaultPropertyBag() at 0x27c630
                   Stores default style from KTxStyles[0x30] into
                   [this+0x1f8]. If no default style and Thai feature
                   is enabled, creates a synthetic property bag with:
                     - Property 0xe0000045 = 0xc8 (200 -- Thai default size)
                     - Property 0xe0000008 = 0x8a1 (2209 -- Thai font ID)

13     0x278efc    SetupDefaultNormalStyle() at 0x27c944
                   If document is open and format is OOXML:
                     - Gets or creates the "Normal" style (type=0, no name)
                     - If style lacks basedOn link (bit 2 of flags[0x10]):
                       Gets property iterator from vtbl+0xd8
                       Sets basedOn link from [this+0x200]
                       Sets vtbl+0xf0 (CommitStyleProps)
                     - Releases iterator

POST:  0x278f10    ResetInternalState() at 0x277898
                   Clears property bag sets at +0x78, +0x90, +0xa8
                   Resets tree at +0xc0
                   Resets tree at +0x60
                   Frees buffer at [this + hidden offset]
                   Zeros [this+0x20]

POST:  0x278f18    Cleanup ordered-map (local variable) via 0x74728
```

---

## 3. ImportSingleStyle() -- `0x27900c`

This is the core gating function that determines whether a given KTxStyle
should be imported into the document model.

```pseudocode
// Address: 0x27900c
// Returns: bool (w20) -- 1 = import this style, 0 = skip
bool ImportSingleStyle(StyleImporter* self, KTxStyle* style)
{
    IKTxImportStyleCollection* collection = self->styleCollection;   // [self + 0x10]
    if (collection == NULL)
        return true;   // no collection means accept all

    KTxDocumentImporter* docImp = self->docImporter;  // [self + 0x00]
    if (docImp->IsOpen())
        goto checkPasteOnly;

    return true;  // document not open -- accept

checkPasteOnly:
    // Get style type discriminant and name
    uint32_t styleType = style->styleType;  // [style + 0x20]
    WStr* styleName = &style->name;         // [style + 0x08]

    // Resolve WStr::s_null to nullptr
    char16_t* namePtr = (styleName == &WStr::s_null + 8) ? nullptr : styleName;

    // Find or create style in collection
    IKStyle* docStyle = _FindOrCreateStyle(self, styleType, namePtr);
    // at 0x27cb94

    if (docStyle == NULL) {
        // Style not found -- check if paste-only mode
        if (docImp->IsPasteStylesOnly()) {
            if (docImp->IsCoverStylesOnly())
                return false;  // skip entirely
        }
        goto checkAcceptAll;
    }

    docStyle->AddRef();  // vtbl+0x08

acceptCheck:
    // Check if collection can accept more styles
    IKTxImportStyleCollection* coll = self->styleCollection;
    bool canAdd = coll->CanAddStyle();  // vtbl+0x30
    if (!canAdd) {
        // Collection is full -- auto-accept
        result = true;
        if (docStyle != NULL)
            goto releaseAndReturn;
        return true;
    }

    if (docStyle == NULL)
        return false;  // style exists but no doc counterpart

    // Check if style is built-in (bit 5 of flags byte at [docStyle+0x10])
    uint8_t flags = docStyle->flags;  // [docStyle + 0x10]
    if (flags & 0x20) {
        // Built-in style -- skip (already exists)
        result = false;
        goto releaseAndReturn;
    }

    // Check paste-styles-only mode
    if (docImp->IsPasteStylesOnly()) {
        // Call _CheckPasteStyleMatch at 0x280c40
        // Checks style type via vtbl+0xb8, gets linked style via vtbl+0xc8,
        // returns bit 5 of linked-style flags[0x10]
        int match = _CheckPasteStyleMatch(self, docStyle);
        result = (match == 0);
        goto releaseAndReturn;
    }

    result = true;  // normal import -- accept

releaseAndReturn:
    docStyle->Release();  // vtbl+0x10
    return result;
}
```

---

## 4. _FindOrCreateStyle() -- `0x27cb94`

```pseudocode
// Address: 0x27cb94
// Attempts to find a style by numeric ID first, then by name
IKStyle* _FindOrCreateStyle(StyleImporter* self, uint32_t styleType,
                            char16_t* name)
{
    IKStyle* result = NULL;
    IKTxImportStyleCollection* coll = self->coreDocument;  // [self + 0x08]

    // Try by numeric ID first (if valid, i.e. <= 0xffd)
    if (styleType <= 0xffd) {
        result = coll->GetStyleByTypeId(styleType, &out);
        // vtbl+0xa0, passing type discriminant
        if (result != NULL) {
            result->Release();  // balance
            return result;
        }
    }

    // Fall back to name-based lookup
    result = coll->GetStyleByName(name, &out);
    // vtbl+0x98
    if (result != NULL) {
        result->Release();
        return result;
    }

    return NULL;
}
```

---

## 5. PreProcessStyles() -- `0x278f80`

```pseudocode
// Address: 0x278f80
void PreProcessStyles(StyleImporter* self, KTxStyles* styles)
{
    if (styles == NULL) return;

    // styles->preStyles is at [styles + 0x18]
    KTxPreStyle** begin = styles->preStyles.begin;  // [styles + 0x18]
    KTxPreStyle** end   = styles->preStyles.end;    // [styles + 0x20]
    size_t count = (end - begin);
    if (count == 0) return;

    for (size_t i = 0; i < count; i++) {
        if (self->docImporter->IsIOBreak()) return;

        // bounds check
        KTxPreStyle** curBegin = styles->preStyles.begin;
        KTxPreStyle** curEnd   = styles->preStyles.end;
        if (i >= (curEnd - curBegin)) {
            // out of range -- trap
            __builtin_trap();
        }

        KTxPreStyle* ps = curBegin[i];
        _PreProcessSingleStyle(self, ps);
        // at 0x27fcb4
    }
}
```

---

## 6. _PreProcessSingleStyle() -- `0x27fcb4`

Sets latent-style properties on the core document's style objects.

```pseudocode
// Address: 0x27fcb4
void _PreProcessSingleStyle(StyleImporter* self, KTxPreStyle* ps)
{
    if (ps == NULL) return;

    uint32_t styleId = ps->styleId;  // [ps + 0x00]
    if (styleId == 0xffe) return;    // sentinel -- skip

    // Look up style in document by ID
    IKTxImportStyleCollection* coll = self->coreDocument;  // [self + 0x08]
    IKStyle* style = coll->GetStyleByTypeId(styleId, &out);
    // vtbl+0xa0

    if (style == NULL) return;

    // Set latent properties from KTxPreStyle fields
    uint32_t isLocked = ps->isLocked;  // [ps + 0x04]
    if (isLocked != 0)
        style->SetLocked(isLocked);      // vtbl+0x120
    else
        style->SetUnlocked(isLocked);    // vtbl+0x128

    style->SetUIPriority(ps->uiPriority);      // vtbl+0x130, [ps + 0x08]
    style->SetSemiHidden(ps->semiHidden);       // vtbl+0x138, [ps + 0x0c]
    style->SetUnhideWhenUsed(ps->unhideUsed);   // vtbl+0x140, [ps + 0x10]
    style->SetQFormat(ps->qFormat);             // vtbl+0x148, [ps + 0x14]

    style->Release();  // vtbl+0x10
}
```

---

## 7. _FlushStylesByType() -- `0x27bebc`

Called three times: for table (arg=0), paragraph (arg=1), character (arg=2).

```pseudocode
// Address: 0x27bebc
void _FlushStylesByType(StyleImporter* self, int styleTypeCode)
{
    IKStyle* iterStyle = NULL;

    // Select the source tree and collection based on type
    RBTree* sourceTree;
    switch (styleTypeCode) {
        case 0:  // table
            self->coreDocument->GetStyleByTypeId(0x41 /*'A'*/, &iterStyle);
            sourceTree = &self->tableStyleCollection;  // [self + 0xf0]
            break;
        case 1:  // paragraph
            self->coreDocument->GetStyleByTypeId(0 /*para*/, &iterStyle);
            sourceTree = &self->charStyleCollection;  // [self + 0xd8]
            break;
        case 2:  // character
            self->coreDocument->GetStyleByTypeId(0x69 /*'i'*/, &iterStyle);
            sourceTree = &self->charStyleCollection2;  // [self + 0x108]
            break;
        default:
            goto cleanup;
    }

    if (self->docImporter->IsIOBreak()) goto cleanup;

    bool isPaste = self->docImporter->IsPaste();
    bool isOriginFormat = self->docImporter->IsUseOriginFormatPaste();

    if (isPaste && !isOriginFormat) {
        // Paste mode without origin format:
        // Build local ordered set from sourceTree, then iterate
        LocalOrderedSet orderedSet;
        BuildOrderedStyleSet(sourceTree, &orderedSet);
        // 0x283d4c

        for each (entry in orderedSet) {
            IKStyle* existing = FindStyleInTree(sourceTree, entry);
            if (existing != sourceTree->end())
                _FlushSingleStyle(sp + 0x20, existing);
                // 0x27fad4
        }
        DestroyOrderedSet(&orderedSet);
    } else {
        // Normal / origin-format paste:
        // Iterate the source tree directly
        for (node = sourceTree->begin(); node != sourceTree->end(); ++node) {
            _FlushSingleStyle(sp + 0x20, node);
            // Each node contains style name + style object ref
        }
    }

cleanup:
    if (iterStyle)
        iterStyle->Release();
}
```

---

## 8. ResolveBaseStyleLinks() -- `0x27c0d4`

```pseudocode
// Address: 0x27c0d4
void ResolveBaseStyleLinks(StyleImporter* self)
{
    WStr tmpName;

    // Iterate tableStyleMap [self + 0xc0]
    RBTreeNode* node = self->tableStyleMap.begin();  // [self + 0xc0]
    RBTreeNode* sentinel = &self->tableStyleMap.sentinel; // [self + 0xc8]

    while (node != sentinel) {
        if (self->docImporter->IsIOBreak()) break;

        // Copy linked style name
        tmpName = node->linkedStyleName;  // [node + 0x28]

        // Check if name is empty
        if (tmpName.empty()) {
            // Already has name -- look up in paraStyleMap
            IKStyle* paraStyle = FindInTree(self->paraStyleMap, tmpName);
            if (paraStyle == self->paraStyleMap.end()) goto advance;
        }

        IKStyle* thisStyle  = node->styleObj;   // [node + 0x28] resolved
        IKStyle* otherStyle = node->otherObj;    // [node + 0x20] resolved

        if (thisStyle == NULL || otherStyle == NULL) goto advance;

        // Check type compatibility
        int thisType  = thisStyle->GetStyleType();   // vtbl+0xb8
        int otherType = otherStyle->GetStyleType();  // vtbl+0xb8

        if (thisType != 1) goto advance;  // must be paragraph style

        // Complex logic: check if either has a base style (vtbl+0x1a8)
        // and whether types are compatible for linking
        bool otherHasBase = otherStyle->HasBaseStyle();
        if (otherHasBase && otherStyle->GetStyleType() == 1
            && thisStyle->GetStyleType() == 2)
            goto advance;  // char based on para -- skip

        if (!otherHasBase) goto tryReverse;

        if (otherHasBase && otherStyle->GetStyleType() == 1
            && thisStyle->GetStyleType() == 2)
            goto advance;

tryReverse:
        // If both pass checks: set base style link
        otherStyle->SetBaseStyle(thisStyle);  // vtbl+0xa8

advance:
        node = node->next();  // RB-tree in-order successor
    }
}
```

---

## 9. ImportNumberingStyles() -- `0x27c2d8`

```pseudocode
// Address: 0x27c2d8
void ImportNumberingStyles(StyleImporter* self)
{
    // Get numbering importer
    IKNumberingImporter* numImp =
        self->docImporter->_GetNumberingImporter();

    // Phase A: Walk paraStyleMap, count numbering levels for each para style
    OrderedMap<int, IKStyle*> numLevelMap;
    // Map sentinel at sp, sp+8

    RBTreeNode* node = self->paraStyleMap.begin();  // [self + 0x48]
    RBTreeNode* sentinel = &self->paraStyleMap.sentinel; // [self + 0x50]

    while (node != sentinel) {
        if (self->docImporter->IsIOBreak()) break;

        // Look up in styleIdMap
        WStr* name = &node->styleName;  // [node + 0x20]
        IKStyle* found = FindInTree(self->styleIdMap, name);
        if (found != self->styleIdMap.end()) goto insertToMap;

        // Get style object
        IKStyle* style = node->styleObj;  // [node + 0x28]
        if (style == NULL) goto advance;

        // Check if paragraph style
        if (style->GetStyleType() != 1) goto checkNumLink;

        // Count numbering levels
        int levelCount = 0;
        IKStyle* cursor = style;
        IKPropertyIterator* iter = NULL;

        while (cursor != NULL) {
            cursor->GetPropertyIterator(&iter);  // vtbl+0xe8
            // iter returns next linked style
            // Check [iter+0x10] for validity byte
            if (iter->data[0x10] == NULL) {
                cursor = NULL;
            } else {
                uint8_t valid = *(uint8_t*)(iter->data[0x10]);
                if (valid & 1)
                    cursor = *(IKStyle**)(iter->data[0x10] + 4);
                else
                    cursor = NULL;
            }
            iter->Release();
            levelCount++;
            iter = NULL;
        }

        // Insert (levelCount, style) into numLevelMap
        numLevelMap.insert(levelCount, style);

insertToMap:
        // After counting, check if style is para type again
        style = node->styleObj;
        if (style == NULL) goto advance;
        if (style->GetStyleType() != 1) goto advance;

        // Check if numbering import can accept
        IKPropertyIterator* numIter = NULL;
        style->GetPropertyIterator(&numIter);  // vtbl+0xe8
        if (numIter != NULL) {
            if (numImp->CanAcceptNumbering(numIter))  // at 0x2761c0
                style->SetNumberingRef(numIter);      // vtbl+0xe0
        }
        if (numIter) numIter->Release();

advance:
        // Forward numbering for this style
        numImp->ForwardNumbering(self->docImporter, style);
        // at 0x276240

        node = node->next();
    }

    // Phase B: Walk charStyleMap for list-linked styles
    RBTreeNode* node2 = numLevelMap.begin();
    while (node2 != numLevelMap.sentinel) {
        if (self->docImporter->IsIOBreak()) break;

        IKStyle* style = node2->styleObj;
        if (style != NULL) {
            // Look up in charStyleMap
            IKStyle* charFound = FindInCharMap(self->charStyleMap, style);
            if (charFound != NULL) {
                // Call numbering apply
                self->docImporter->ApplyNumbering(style);
                // at 0x29b4e0
            }
        }
        node2 = node2->next();
    }

    // Cleanup
    DestroyOrderedMap(&numLevelMap);
}
```

---

## 10. ImportParagraphStyleProps() -- `0x2795c0` (linkageType == 1)

This is one of the three style property application functions (3596 bytes).

```pseudocode
// Address: 0x2795c0
void ImportParagraphStyleProps(StyleImporter* self, KTxStyle* txStyle)
{
    // Extract key fields from KTxStyle
    IKPropertyBag* pPropBag = txStyle->propBag;          // [txStyle + 0x60]
    IKPropertyBag* rPropBag = txStyle->runPropBag;       // [txStyle + 0x68]
    WStr* styleName = &txStyle->name;                    // [txStyle + 0x10]

    // Create pair (pPropBag, rPropBag) via helper at 0x2773e4
    PropertyPair pair;
    InitPropertyPair(&pair, pPropBag, rPropBag);

    // Clone style name
    WStr nameClone(styleName);

    // Store para+run prop pair into paraStyleLinkMap [self + 0x180]
    self->paraStyleLinkMap.insert(nameClone, pair);
    // at 0x281958

    // Release refs from pair
    pair.release();

    // Cleanup name clone
    nameClone.~WStr();

    // Release prop bag refs
    rPropBag->Release();
    pPropBag->Release();

    // Handle format brush mode
    if (self->docImporter->IsFormatBrush()) {
        // Cache into formatBrushParaCache [self + 0x138]
        WStr key(styleName);
        WStr basedOnKey(&txStyle->basedOnName);  // [txStyle + 0x28]
        self->formatBrushParaCache.insert(key, basedOnKey);
        // at 0x281e48
        key.~WStr();
        basedOnKey.~WStr();
    }

    // Resolve style reference
    WStr* styleNameRef = &txStyle->name;       // [txStyle + 0x08] (ID name)
    uint32_t styleType = txStyle->styleType;   // [txStyle + 0x18] via [+0x08 + 0x18]

    // If styleType == 0 (para), store default para style name
    if (styleType == 0) {
        self->defaultParaStyleName = styleName;  // [self + 0x210]
    }

    // Find or create style in document
    IKStyle* docStyle = _FindOrCreateStyle(self, styleType, namePtr);

    if (docStyle != NULL) {
        docStyle->AddRef();
    }

    bool isPasteStylesOnly = self->docImporter->IsPasteStylesOnly();

    if (docStyle != NULL && !isPasteStylesOnly) {
        // Normal import path -- check import mode
        if (self->docImporter->_GetImpModeHelper()->ShouldImportStyle()) {
            // Insert into paraStyleMap [self + 0x48]
            WStr mapKey(styleName);
            docStyle->AddRef();
            self->paraStyleMap.insert(mapKey, docStyle);
            mapKey.~WStr();

            // Also insert into charStyleMap [self + 0x60]
            docStyle->AddRef();
            self->charStyleMap.insert(styleName, docStyle);
        }
    }

    // Main property application
    // Calls _ApplyStyleProperties() at 0x27d040 with:
    //   self, txStyle, typeCode=2, outFlag, outFlag2, outBag
    // This resolves:
    //   - The style's basedOn chain
    //   - The property bag merge
    //   - The paragraph properties
    //   - The run properties
    _ApplyStyleProperties(self, txStyle, /*typeCode=*/2,
                          &outFlag, &outFlag2, &outBag);

    // Post-application: if style accepted
    if (outBag != NULL) {
        // If outFlag indicates numbering link:
        //   insert into pendingFlushMap [self + 0x168]
        if (txStyle->numId != 0) {
            self->pendingFlushMap.insert(docStyle, outBag);
        }
    }

    // ... (additional property checks, ~250 more lines)
    // Handles: semiHidden, unhideWhenUsed, qFormat, locked,
    // uiPriority via further vtable calls on docStyle
}
```

---

## 11. ImportTableStyleProps() -- `0x27a99c` (linkageType == 0)

```pseudocode
// Address: 0x27a99c
void ImportTableStyleProps(StyleImporter* self, KTxStyle* txStyle)
{
    IKPropertyBag* propBag = txStyle->propBag;  // [txStyle + 0x60]
    if (propBag == NULL) return;

    WStr* styleName = &txStyle->name;  // [txStyle + 0x10]

    // Create property pair (propBag, NULL)
    PropertyPair pair;
    InitPropertyPair(&pair, propBag, NULL);

    // Store into paraStyleLinkMap [self + 0x180]
    WStr nameClone(styleName);
    self->paraStyleLinkMap.insert(nameClone, pair);

    // Handle format brush
    if (self->docImporter->IsFormatBrush()) {
        WStr key(styleName);
        WStr basedOn(&txStyle->basedOnName);
        self->formatBrushTableCache.insert(key, basedOn);
        // at 0x281e48 using [self + 0x150]
    }

    // Find or create style
    uint32_t styleType = txStyle->styleType;
    IKStyle* docStyle = _FindOrCreateStyle(self, styleType, namePtr);

    if (docStyle != NULL) {
        docStyle->AddRef();

        if (self->docImporter->_GetImpModeHelper()->ShouldImportStyle()) {
            // Insert into paraStyleMap [self + 0x48]
            WStr mapKey(styleName);
            docStyle->AddRef();
            self->paraStyleMap.insert(mapKey, docStyle);
        }
    }

    bool isPasteStylesOnly = self->docImporter->IsPasteStylesOnly();

    // Call _ApplyStyleProperties (same as para but typeCode=2)
    _ApplyStyleProperties(self, txStyle, 2,
                          &outFlag, &outFlag2, &outBag);

    // ... continued property application
}
```

---

## 12. ImportCharacterStyleProps() -- `0x27b7a0` (linkageType == 2)

```pseudocode
// Address: 0x27b7a0
void ImportCharacterStyleProps(StyleImporter* self, KTxStyle* txStyle)
{
    WStr* styleName = &txStyle->name;          // [txStyle + 0x08]
    uint32_t styleType = txStyle->styleType;   // via [txStyle + 0x08 + 0x18]

    // Resolve name
    char16_t* namePtr = IsNullStr(styleName) ? NULL : styleName;

    // Find or create
    IKStyle* docStyle = _FindOrCreateStyle(self, styleType, namePtr);

    if (docStyle == NULL) goto endCleanup;

    docStyle->AddRef();

    // Check table style name from main loop
    // (passed from orchestrator -- last table style name)

    // Build a property pair and apply
    // Similar flow to paragraph but handles char-specific properties
    // Also manages linked style pairs (paragraph<->character linking)
    // via the link fields in KTxStyle

    // ... (1420 bytes of property application logic)
}
```

---

## 13. ValidateStyleTypeAgainstExisting() -- `0x283fe0`

```pseudocode
// Address: 0x283fe0
void ValidateStyleTypeAgainstExisting(KTxStyles* styles, KTxStyle* txStyle)
{
    if (styles == NULL || txStyle == NULL) return;

    WStr* styleId = &txStyle->basedOnId;  // [txStyle + 0x28]

    // Look up in styles collection
    IKStyle* existing = styles->GetStyleById(styleId);
    // at 0x276dc0

    if (existing == NULL) return;

    // Compare types
    uint32_t existingType = existing->linkageType;  // [existing + 0x18]
    uint32_t newType      = txStyle->linkageType;   // [txStyle + 0x18]

    if (existingType != newType) {
        // Type mismatch -- clear the basedOn ID to prevent linking
        txStyle->basedOnId.clear();  // WStr::clear()
    }
}
```

---

## 14. ImportPasteStyleOnly() -- `0x279140`

Called when `ImportSingleStyle()` returns false but `IsPasteStylesOnly()` is true.

```pseudocode
// Address: 0x279140
void ImportPasteStyleOnly(StyleImporter* self, KTxStyle* txStyle)
{
    if (txStyle == NULL) return;

    WStr* styleName = &txStyle->name;
    uint32_t styleType = txStyle->styleType;  // [txStyle + 0x20]

    IKStyle* docStyle = _FindOrCreateStyle(self, styleType, namePtr);

    if (docStyle != NULL) {
        // Found existing style in document
        WStr nameClone(txStyle->name + 0x10);

        // Insert into paraStyleMap [self + 0x48]
        self->paraStyleMap.insert(nameClone, docStyle);

        // Also look up basedOn style
        IKStyle* basedOn = FindInTree(self->paraStyleMap, txStyle->basedOnName);
        if (basedOn != self->paraStyleMap.end()) {
            IKStyle* basedOnStyle = basedOn->styleObj;
            if (basedOnStyle == NULL) return;

            // Verify type compatibility
            if (basedOnStyle->GetStyleType() == 2  // character
                && docStyle->GetStyleType() == 1)  // paragraph
            {
                // Set up basedOn link
                basedOnStyle->SetLinkedStyle(docStyle);  // vtbl+0xc0
                basedOnStyle->CommitProperties();        // vtbl+0x100

                // Get property iterator
                IKPropertyIterator* iter = NULL;
                docStyle->GetPropertyIterator(&iter);  // vtbl+0xd8

                // Walk numbering properties
                // ... (handles iterator chain similar to numbering import)
            }
        }
    } else {
        // Style not found -- handle by linkageType
        uint32_t linkType = txStyle->linkageType;  // [txStyle + 0x18]

        if (linkType == 0) {
            // Table style -- get collection for table type
            IKStyle* tableStyle = NULL;
            self->coreDocument->GetStyleByTypeId(0x41, &tableStyle);

            WStr nameClone(txStyle->name);
            self->paraStyleMap.insertOrAssign(nameClone, tableStyle);

        } else if (linkType == 1) {
            // Para style
            IKStyle* paraStyle = NULL;
            self->coreDocument->GetStyleByTypeId(0, &paraStyle);

            WStr nameClone(txStyle->name);
            self->paraStyleMap.insertOrAssign(nameClone, paraStyle);
        }
        // linkType == 2 (char) -- no action for paste-only
    }
}
```

---

## 15. Style Flush at EndImport -- `0x27eb1c`

```pseudocode
// Address: 0x27eb1c
void StyleImporter_EndImport(StyleImporter* self)
{
    if (self->docImporter->EnablePartTimeImportFeature()) {
        // Part-time import: call FlushWithPartTime() at 0x27dfc0
        FlushWithPartTime(self);
    } else {
        // Normal: call FlushFinal() at 0x27e57c
        FlushFinal(self);
    }
}
```

### FlushWithPartTime() -- `0x27dfc0`

```pseudocode
// Address: 0x27dfc0
void FlushWithPartTime(StyleImporter* self)
{
    if (self->flushedFlag)  // [self + 0x218]
        return;

    bool isOOXML = self->docImporter->_GetFileFormat()->IsOOXML();

    // Walk pendingFlushMap [self + 0x168]
    RBTreeNode* node = self->pendingFlushMap.begin();
    RBTreeNode* sentinel = &self->pendingFlushMap.sentinel; // [self + 0x170]

    while (node != sentinel) {
        if (self->docImporter->IsIOBreak()) break;

        // Resolve style for this node
        self->docImporter->ResolveStyle(node->styleName);

        if (!isOOXML) goto advance;

        IKStyle* style = node->styleObj;
        if (style == NULL) goto advance;

        IKPropertyBag* defaultBag = self->defaultPropBag; // [self + 0x1f8]

        // Must be paragraph type
        if (style->GetStyleType() != 1) goto advance;

        // Check if style needs auto-numbering fixup
        if (_IsAutoNumberingStyle(style))  // at 0x280f64
            goto advance;

        // Get property iterator from style
        IKPropertyIterator* iter = NULL;
        style->GetPropertyIterator(&iter);

        if (iter == NULL || defaultBag == NULL) goto noMerge;

        // Merge property bags
        // Insert (style, iter) into flushPropBagMap [self + 0x1e0]
        self->flushPropBagMap.insert(style, iter);

        // Iterate properties in iter's bag
        // For each property:
        //   - Check if it's a paragraph-indent property
        //     via IsParaIndentProp() at 0x299144
        //   - If so, get the auto-num property
        //     via GetParaPropFromAutoNum() at 0x298d94
        //   - Special handling for property 0xa0000003:
        //     Copy the numbering reference value into the bag
        for (propIdx = 0; propIdx < iter->propertyCount; propIdx++) {
            uint32_t propId = computePropId(iter, propIdx);
            void* propValue = getPropValue(iter, propIdx);

            if (!defaultBag->HasProperty(propId)) {
                if (IsParaIndentProp(propId)) {
                    void* autoVal = GetParaPropFromAutoNum(iter, propId);
                    if (autoVal != NULL) {
                        if (propId == 0xa0000003) {
                            // Special numbering ref property
                            // Copy linked numbering value
                            CopyNumberingRefProp(iter, propValue);
                        }
                        continue;
                    }
                }
                // Copy property to default bag
                defaultBag->SetProperty(propId, propValue);
            }
        }

        // Commit: set the merged bag back on the style
        style->SetPropertyBag(iter);  // vtbl+0xe0

    noMerge:
        // Get next property bag level
        style->GetNextPropertyBag(&nextIter);  // vtbl+0xd8
        if (nextIter != NULL) {
            // Repeat similar merge for second-level properties
            // ... (handles linked char properties)
            style->SetLinkedPropertyBag(nextIter);  // vtbl+0xd0
        }

advance:
        node = node->next();
    }

    // Cleanup pendingFlushMap
    self->pendingFlushMap.clear();

    self->flushedFlag = 1;  // [self + 0x218] = 1
}
```

---

## 16. PasteTextOnlyStyles() -- `0x2779cc`

Called for paste-pure-text-with-prop and origin-format-paste modes.
This is a large function (1960 bytes) that handles style import during
paste operations. It follows the same general pattern as the main loop
but uses a separate code path optimized for paste scenarios.

```pseudocode
// Address: 0x2779cc
void PasteTextOnlyStyles(StyleImporter* self, KTxStyles* styles)
{
    // Local ordered maps for para and table styles
    RBTree localParaMap;  // on stack, sentinel at [fp - 0x68]
    RBTree localCharMap;  // on stack

    KTxStyle** begin = styles->styleArray.begin;  // [styles + 0x00]
    KTxStyle** end   = styles->styleArray.end;    // [styles + 0x08]

    if ((end - begin) == 0) goto cleanup;

    for (size_t i = 0; i < count; i++) {
        if (self->docImporter->IsIOBreak()) break;

        KTxStyle* style = begin[i];
        uint32_t linkType = style->linkageType;  // [style + 0x18]

        if (linkType == 0) {
            // Table style -- process similarly to main loop
            // but insert into localParaMap instead
        } else if (linkType == 1) {
            // Paragraph style
            IKPropertyBag* pBag = style->propBag;    // [style + 0x60]
            IKPropertyBag* rBag = style->runPropBag;  // [style + 0x68]

            PropertyPair pair;
            InitPropertyPair(&pair, pBag, rBag);

            WStr nameClone(style->name);
            localParaMap.insert(nameClone, pair);

            // ... release refs, cleanup

            // Handle linked table style if present
            if (style->tableProps != NULL) {  // [style + 0x70]
                // Allocate KTxTableStyle (0x10 bytes)
                // Copy properties into it
                // Insert into format brush table cache
            }
        }
        // linkType == 2 handled in separate branch
    }

cleanup:
    // Destroy local maps
}
```

---

## 17. Property Bag Constants Discovered

| Constant | Hex | Meaning |
|----------|-----|---------|
| `0xe0000045` | Thai default font size prop | Set to 0xc8 (200 = 10pt * 20) |
| `0xe0000008` | Thai default font ID prop | Set to 0x8a1 (2209) |
| `0xa0000003` | Numbering reference property | Special merge handling in flush |
| `0xa0000000` | (mask) Property domain: `0xa` = paragraph | Upper nibble encodes domain |
| `0xe0000000` | (mask) Property domain: `0xe` = run/character | Upper nibble encodes domain |
| `0xf0000000` | Property domain mask | `(propId & 0xf0000000)` extracts domain |

### Style Type Discriminants

| Value | Char | Meaning |
|-------|------|---------|
| `0x00` | -- | Paragraph style |
| `0x41` | 'A' | Table style |
| `0x69` | 'i' | Character style |
| `0xffd` | -- | Maximum valid style ID (builtin range check) |
| `0xffe` | -- | Sentinel / invalid style ID |

### KTxStyle Linkage Types (at offset +0x18)

| Value | Meaning |
|-------|---------|
| `0` | Table style linkage |
| `1` | Paragraph style linkage |
| `2` | Character style linkage |

---

## 18. KTxStyle Object Layout (Inferred from Usage)

| Offset | Type | Field Name | Evidence |
|--------|------|------------|----------|
| `0x00` | ptr | vtable / first field | |
| `0x08` | WStr | ID name (style identifier) | Used as lookup key in `_FindOrCreateStyle` |
| `0x10` | WStr | Display name | Copied in paragraph/table/char import |
| `0x18` | uint32 | linkageType (0=table, 1=para, 2=char) | Dispatch at `0x278dec` |
| `0x20` | uint32 | styleType (numeric ID: 0=para, 0x41=table, 0x69=char) | Passed to `_FindOrCreateStyle` |
| `0x28` | WStr | basedOn style ID | Validated at `0x283fe0`, cleared on mismatch |
| `0x30` | WStr | basedOn style name (alt) | Used in `StoreLastTableStyleName` |
| `0x38` | uint32 | numId / numbering link | Used in `_ApplyStyleProperties` |
| `0x44` | uint32 | pair of uint32s (flags) | Loaded via `ldp w2, w3` at `0x27d0bc` |
| `0x4c` | uint32 | priority/flags | Loaded at `0x27d09c` |
| `0x60` | ptr | `IKPropertyBag*` paragraph properties | Main property bag |
| `0x68` | ptr | `IKPropertyBag*` run/character properties | Secondary property bag |
| `0x70` | ptr | `IKTableStyleProps*` table-specific properties | Checked at `0x277b20` |

---

## 19. KTxStyles Object Layout (Inferred from Usage)

| Offset | Type | Field Name | Evidence |
|--------|------|------------|----------|
| `0x00` | ptr | styleArray.begin | `ldp x9, x8, [x20]` at `0x278cb0` |
| `0x08` | ptr | styleArray.end | Second of pair |
| `0x18` | ptr | preStyles.begin | `ldp x8, x9, [x21, 0x18]` at `0x278fa0` |
| `0x20` | ptr | preStyles.end | |
| `0x30` | ptr | defaultPropertyBag | `ldr x20, [x20, 0x30]` at `0x278ec4` (in styles) |
| `0x38` | ptr | documentThemeRef | `ldr x20, [x20, 0x38]` at `0x278ec4` (also from styles) |

---

## 20. KTxPreStyle Object Layout

| Offset | Type | Field Name | Evidence |
|--------|------|------------|----------|
| `0x00` | uint32 | styleId | Loaded at `0x27fccc`; compared to `0xffe` |
| `0x04` | uint32 | isLocked | `[ps + 4]` at `0x27fcf8` |
| `0x08` | uint32 | uiPriority | `[ps + 8]` at `0x27fd1c` |
| `0x0c` | uint32 | semiHidden | `[ps + 0xc]` at `0x27fd30` |
| `0x10` | uint32 | unhideWhenUsed | `[ps + 0x10]` at `0x27fd44` |
| `0x14` | uint32 | qFormat | `[ps + 0x14]` at `0x27fd58` |

---

## 21. IKStyle Virtual Table Offsets (Recovered from Usage)

| Vtbl Offset | Method | Evidence |
|-------------|--------|----------|
| `+0x08` | `AddRef()` | Standard COM ref counting |
| `+0x10` | `Release()` | Standard COM ref counting |
| `+0x30` | `CanAddStyle()` | Checked at `0x279090` |
| `+0x98` | `GetStyleByName(name, &out)` | Called at `0x27cbe4` |
| `+0xa0` | `GetStyleByTypeId(type, &out)` | Called at `0x27cbc4`, `0x27befc` |
| `+0xa8` | `SetBaseStyle(IKStyle*)` | Called at `0x27c248` |
| `+0xb8` | `GetStyleType() -> int` | Returns 1=para, 2=char; called pervasively |
| `+0xc0` | `SetLinkedStyle(IKStyle*)` | Called at `0x279218` |
| `+0xc8` | `GetLinkedStyle(&out)` | Called at `0x280c74` |
| `+0xd0` | `SetLinkedPropertyBag(bag)` | Called at `0x27e490` |
| `+0xd8` | `GetPropertyBag(&out)` | Called at `0x27c9a8`, `0x27e33c` |
| `+0xe0` | `SetPropertyBag(bag)` | Called at `0x27e478`, `0x279278` |
| `+0xe8` | `GetPropertyIterator(&out)` | Called at `0x27c380`, `0x279258` |
| `+0xf0` | `CommitStyleProps()` | Called at `0x27c9f0` |
| `+0x100` | `CommitProperties()` | Called at `0x279228` |
| `+0x120` | `SetLocked(val)` | Called at `0x27fd04` |
| `+0x128` | `SetUnlocked(val)` | Called at `0x27fd10` |
| `+0x130` | `SetUIPriority(val)` | Called at `0x27fd24` |
| `+0x138` | `SetSemiHidden(val)` | Called at `0x27fd38` |
| `+0x140` | `SetUnhideWhenUsed(val)` | Called at `0x27fd4c` |
| `+0x148` | `SetQFormat(val)` | Called at `0x27fd60` |
| `+0x1a8` | `HasBaseStyle() -> bool` | Called at `0x27c18c` |

---

## 22. Function Address Cross-Reference

| Address | Function | Size | Called From |
|---------|----------|------|-------------|
| `0x260970` | `_GetStyleImporter()` | 92 | 27 xrefs from KTxDocumentImporter |
| `0x2774a4` | StyleImporter constructor | 608 | `0x277894` (trampoline) |
| `0x277898` | `ResetInternalState()` | 152 | `0x278f10` (post-import cleanup) |
| `0x2779cc` | `PasteTextOnlyStyles()` | 1960 | `0x278c80`, `0x278ca4` |
| `0x278bf0` | **Main style orchestrator** | 840 | `0x2608fc` (ImportStyles) |
| `0x278f80` | `PreProcessStyles()` | 140 | `0x278c4c` |
| `0x27900c` | `ImportSingleStyle()` | 260 | `0x278d78` |
| `0x279140` | `ImportPasteStyleOnly()` | 824 | `0x278e24` |
| `0x2795c0` | `ImportParagraphStyleProps()` | 3596 | `0x278e08` (linkType==1) |
| `0x27a99c` | `ImportTableStyleProps()` | 2596 | `0x278e44` (linkType==0) |
| `0x27b7a0` | `ImportCharacterStyleProps()` | 1420 | `0x278e34` (linkType==2) |
| `0x27bebc` | `_FlushStylesByType()` | 464 | `0x278e8c/98/a4` (3 calls) |
| `0x27c0d4` | `ResolveBaseStyleLinks()` | 496 | `0x278eac` |
| `0x27c2d8` | `ImportNumberingStyles()` | 736 | `0x278eb4` |
| `0x27c630` | `SetDefaultPropertyBag()` | 276 | `0x278ec0` |
| `0x27c770` | `InsertFileStyleCrossRef()` | 436 | `0x278f00` (phase 12) |
| `0x27c944` | `SetupDefaultNormalStyle()` | 232 | `0x278f08` |
| `0x27cb94` | `_FindOrCreateStyle()` | 140 | 8 call sites |
| `0x27d040` | `_ApplyStyleProperties()` | 928 | `0x279e84`, `0x27aba4`, `0x27b9ec` |
| `0x27dfc0` | `FlushWithPartTime()` | 1344 | `0x27eb44` |
| `0x27e57c` | `FlushFinal()` | 1308 | `0x27eb54` |
| `0x27eb1c` | `StyleImporter_EndImport()` | 60 | `0x25f314`, `0x25f634` |
| `0x27fad4` | `_FlushSingleStyle()` | 480 | `0x27bfdc`, `0x27c004` |
| `0x27fcb4` | `_PreProcessSingleStyle()` | 216 | `0x278fe0` |
| `0x280c40` | `_CheckPasteStyleMatch()` | 120 | `0x2790b4` |
| `0x283f6c` | `StoreLastTableStyleName()` | 116 | `0x278e80` |
| `0x283fe0` | `ValidateStyleTypeAgainstExisting()` | 84 | `0x278de4` |
| `0x284034` | `_GetStylePropertyBag()` | 116 | `0x27981c`, `0x27b88c` |

---

## 23. String Constants

| Address | String (UTF-16) | Usage |
|---------|-----------------|-------|
| `0x39a5fc` | `_Style %d` | Auto-generated style name when name is empty |
| `0x39a60c` | `%s%d` | Alternate name generation pattern |

---

## 24. Architectural Notes

1. **Style type is encoded in two different fields**: `styleType` at `+0x20`
   (numeric: 0, 0x41, 0x69) is the OOXML type code used for lookup in the
   document model. `linkageType` at `+0x18` (0, 1, 2) determines which
   property application function is called.

2. **The flush happens in two places**: once during `ImportStyles()` (phases 7-9,
   which flush by type into the document model), and again at `EndImport()`
   (which merges pending property bags and handles numbering fixups).

3. **Paste modes branch early**: Phases 2-4 check three different paste flags
   and divert to `PasteTextOnlyStyles()` which is a parallel, simplified
   style import path.

4. **The numbering import (phase 11) is nested inside style import**: it uses
   the numbering importer obtained via `_GetNumberingImporter()` and processes
   only paragraph-type styles that have numbering references.

5. **The Thai feature special-case** in phase 12 (`SetDefaultPropertyBag`)
   creates synthetic default properties if no default paragraph style exists
   and the Thai feature flag is enabled. This sets font size to 10pt (0xc8)
   and font ID to 2209 (0x8a1).

6. **Property domain encoding**: Property IDs use the top nibble to encode
   the property domain: `0xa` = paragraph, `0xe` = run/character. The lower
   28 bits encode the specific property. The special value `0xa0000003` is
   the numbering reference property that gets special merge handling.
