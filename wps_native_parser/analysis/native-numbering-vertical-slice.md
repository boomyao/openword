# Native Numbering Vertical Slice

This note closes the numbering vertical slice to implementation-grade
pseudocode, using the macOS arm64 build as the primary surface.

Source binaries:

- `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`
- `/Applications/wpsoffice.app/Contents/Frameworks/office6/kso.framework/kso`

See also:

- `wps_native_parser/analysis/native-importer-pseudocode-tranche-1.md`
- `wps_native_parser/analysis/native-linux-import-orchestrator-candidate.md`

## Summary

The numbering vertical slice is now materially closed across both libraries:

1. **kso.framework** (reader side) owns the XML-to-object parse:
   - `WmlNumberingPart::GetNumbering()` → `Numbering*`
   - `NumberingHandler` does the actual XML SAX walk
   - The resulting `Numbering` object holds:
     - abstract numbering definitions (`AbstractNum`)
     - concrete numbering instances (`Num`)
     - picture bullets (`NumPicBullet`)

2. **wpsio.framework** (importer/landing side) owns the document-model import:
   - `KTxDocumentImporter::_GetNumberingImporter()` → `KTxNumbering*`
   - A dedicated import function (`0x27c2d8`) is called from the styles
     orchestrator (`0x278bf0`) **after** style import completes
   - This function iterates abstract and concrete numbering and lands each
     into `KTxNumbering` / `KAutoNum` via `KTxPropertyHelper`

## Reader Side (kso.framework)

### Class Hierarchy

```
Numbering              (size 0x58)
├── AbstractNum        (size ~0x50)
│   ├── Lvl
│   │   ├── LvlText (via MakeLvlText)
│   │   ├── ParagraphPr (via MakeParagraphPr)
│   │   ├── RunPr (via MakeRunPr)
│   │   ├── Legacy (via MakeLegacy)
│   │   └── AlternateContent (via MakeAlternateContent)
│   └── Masker
├── Num
│   ├── LvlOverride
│   │   └── Masker
│   └── Masker
├── NumPicBullet (via AddNumPicBullet)
├── NumberingChange
│   └── Masker
└── Masker
```

### Exported Symbols

```
WordMainPart::GetNumberingPart()             @ 0x5cdf3c
WordMainPart::AddNumberingPart()             @ 0x5ce11c
WmlNumberingPart::WmlNumberingPart(Part*, OpenXmlPackage*)
                                              @ 0x5c8118
WmlNumberingPart::GetNumbering()             @ 0x5c813c

Numbering::Numbering()                       @ 0x5635f4
Numbering::~Numbering()                      @ 0x563868
Numbering::AddAbstractNum()                  @ 0x56386c
Numbering::GetAbstructNum(int)               @ 0x563bbc
Numbering::AbsNumCount()                     @ 0x563c04
Numbering::AddNum()                          @ 0x563978
Numbering::GetNum(int)                       @ 0x563c14
Numbering::NumCount()                        @ 0x563c5c
Numbering::AddNumPicBullet()                 @ 0x563abc
Numbering::MakeNumIdMacAtCleanup()           @ 0x563a7c

AbstractNum::AbstractNum()                   @ 0x562e14
AbstractNum::~AbstractNum()                  @ 0x562f04
AbstractNum::AddLvl()                        @ 0x563010
AbstractNum::GetLvl(int)                     @ 0x56311c
AbstractNum::LevelsCount()                   @ 0x562ffc

Lvl::Lvl()                                   @ 0x562b60
Lvl::~Lvl()                                  @ 0x562bcc
Lvl::MakeLegacy()                            @ 0x562c68
Lvl::MakeLvlText()                           @ 0x562c9c
Lvl::MakeParagraphPr()                       @ 0x562cf0
Lvl::MakeRunPr()                             @ 0x562d40
Lvl::MakeAlternateContent()                  @ 0x562d90

Num::Num()                                   @ 0x563204
Num::~Num()                                  @ 0x56322c
Num::AddLvlOverride()                        @ 0x563320
Num::GetLvlOverride(int)                     @ 0x56341c
Num::LvlOverridesCount()                     @ 0x5632dc

NumberingChange::NumberingChange()            @ 0x5641e8
NumberingChange::~NumberingChange()           @ 0x564248
NumberingChange::MakeChangeAttr()             @ 0x56429c
```

### GetNumbering Pseudocode

```cpp
// WmlNumberingPart::GetNumbering()  @ kso:0x5c813c
Numbering* WmlNumberingPart::GetNumbering() {
    Numbering* numbering = new Numbering();  // size 0x58
    NumberingHandler handler(numbering, this);
    this->_Read(0x0045025d, &handler, nullptr, 0, 0, 0);
    // handler dtor
    return numbering;
}
```

### AbstractNum Layout

```
+0x00  byte      flag/type
+0x08  ptr       (zeroed in ctor, probably child list or link)
+0x10  ptr[2]    (zeroed pair)
+0x28  WStr      (multiLevelType or similar name)
+0x38  WStr
+0x40  WStr
+0x48  WStr
```

## Importer Side (wpsio.framework)

### Class Hierarchy

```
KTxDocumentImporter
├── [this + 0x88]  : IKTxImportDocument* (import context/provider)
├── [this + 0x128] : KTxNumbering*       (lazy-created numbering importer)
└── ...

KTxNumbering           (size 0x40)
├── AddLevel(int)
├── AddLevelOverride(int)
├── GetLevel(int)
├── ClearLevels()
└── _ClearLevels(map<int, TxAutoNumLevel*>&)

KTxPropertyHelper (static methods)
├── SetAutoNumToPropertyBag(KTxDocumentImporter*, KTxNumbering*,
│     int* numId, int* ilvl, kso::KPropertyBag*& bag, int mode)
├── GetParaPropFromAutoNum(kso::KPropertyBag*, unsigned int)
└── IsListSameAsStyle(KTxDocumentImporter*, kso::KPropertyBag*)
```

### Property Constants

```
0x50000022  →  numId  (list number identifier)
0xe0000023  →  ilvl   (list level)
```

### _GetNumberingImporter Pseudocode

```cpp
// KTxDocumentImporter::_GetNumberingImporter()  @ wpsio:0x26456c
KTxNumbering* KTxDocumentImporter::_GetNumberingImporter() {
    KTxNumbering* imp = this->m_numberingImporter;  // [this + 0x128]
    if (!imp) {
        imp = (KTxNumbering*)operator new(0x40);
        imp->KTxNumbering(this, this->m_importDoc);  // [this + 0x88]
        this->m_numberingImporter = imp;              // [this + 0x128]
    }
    return imp;
}
```

### KTxNumbering Constructor Pseudocode

```cpp
// KTxNumbering ctor @ wpsio:0x275c9c
// arg0 = this (KTxNumbering*, size 0x40)
// arg1 = ownerImporter (KTxDocumentImporter*)
// arg2 = importDoc (IKTxImportDocument*)
KTxNumbering::KTxNumbering(KTxDocumentImporter* owner,
                            IKTxImportDocument* importDoc) {
    // Initialize linked-list nodes / tree nodes at offsets 0x10, 0x18, 0x20, 0x28, 0x30
    this->m_owner   = owner;     // [this + 0x00]
    this->m_importDoc = ...;     // from query

    // Query importDoc for GUID (at data ref 0x2f4a80) with virtual +0xc8
    void* queried = nullptr;
    importDoc->vtable->QueryInterface(importDoc, &GUID_at_0x2f4a80, &queried);

    // Initialize tree maps (abstract nums, concrete nums)
    this->m_absNumTree = {owner, queried};  // stored at [this + 0x00..0x08]
    sym.func.00264ed0(this->m_treeNode, owner->m_field_0x30);

    // Release queried if non-null
    if (queried) {
        queried->vtable->Release(queried);  // virtual +0x10
    }
    // Zero remaining fields
    this->m_field_0x30 = 0;
    this->m_field_0x38 = 0;
    this->m_field_0x28 = this->m_treeNode;
}
```

### Numbering Import Function Pseudocode

```cpp
// Import numbering definitions @ wpsio:0x27c2d8
// Called from styles orchestrator after all styles are imported
// arg0 = stylesContext (this from styles orchestrator)
void ImportNumberingDefinitions(StylesContext* ctx) {
    KTxDocumentImporter* importer = ctx->m_importer;  // [ctx + 0x00]
    KTxNumbering* numImp = importer->_GetNumberingImporter();

    // ---- Pass 1: Abstract numbering definitions ----
    // Iterate tree at [ctx + 0x48] through sentinel at [ctx + 0x50]
    TreeNode* node = ctx->m_absNumTreeFirst;     // [ctx + 0x48]
    TreeNode* sentinel = &ctx->m_absNumSentinel; // [ctx + 0x50]
    TreeNode* nameTree = &ctx->m_nameTree;       // [ctx + 0x120]
    KTxNumbering** numSlot = &ctx->m_numImpSlot; // [ctx + 0x128]

    while (node != sentinel) {
        if (importer->IsIOBreak()) break;

        // Look up name in name-tree
        void* nameEntry = TreeLookup(nameTree, node->key + 0x20);
        if (nameEntry != numSlot) {
            // Already have a named entry - different handling
            goto processConcreteForNode;
        }

        // Get the numbering part object
        void* numPart = node->m_value;  // [node + 0x28]
        if (!numPart) goto processConcreteForNode;

        // Check if abstract num has content: virtual +0xb8 == AbsNumCount()
        int absCount = numPart->vtable->fn_0xb8(numPart);
        if (absCount == 1) {
            // Single abstract num - iterate levels
            int levelCount = 0;
            void* levelObj = numPart;
            void* outLevel = nullptr;

            while (levelObj) {
                // virtual +0xe8 == GetAbstructNum(i) or level iterator
                HRESULT hr = levelObj->vtable->fn_0xe8(levelObj, &outLevel);
                if (FAILED(hr)) break;

                // Extract level data
                void* data = outLevel->m_field_0x10;
                void* lvl = (data && data[0] != 0)
                    ? *(void**)(data + 4)  // ldur x, [data, 4]
                    : nullptr;

                // Release outLevel
                outLevel->vtable->Release(outLevel);  // virtual +0x10
                levelCount++;
                if (!lvl) break;
                levelObj = lvl;
            }

            // Add to numbering import list
            ListInsert(&ctx->m_numImportList, {levelCount, numPart});

            if (outLevel) {
                outLevel->vtable->Release(outLevel);
            }
        }

        // Second pass on same node: concrete numbering level override check
        numPart = node->m_value;  // [node + 0x28]
        if (numPart) {
            absCount = numPart->vtable->fn_0xb8(numPart);
            if (absCount == 1) {
                outLevel = nullptr;
                numPart->vtable->fn_0xe8(numPart, &outLevel);
                if (!FAILED(hr)) {
                    // Try adding level override to numbering importer
                    if (numImp->AddLevelOverrideCheck(outLevel)) {
                        // virtual +0xe0 == SetLevelOverride
                        numPart->vtable->fn_0xe0(numPart, outLevel);
                    }
                }
                if (outLevel) {
                    outLevel->vtable->Release(outLevel);
                }
            }
        }

    processConcreteForNode:
        // For each abstract num, also handle concrete numbering
        // Calls sym.func.00276240 which sets numId/ilvl properties
        ImportConcreteNumbering(numImp, importer, node->m_value);

        node = TreeNext(node);
    }

    // ---- Pass 2: Concrete numbering (Num -> style cross-reference) ----
    // Iterate second list at [sp] through sentinel at [sp + 8]
    ListNode* cnode = ctx->m_concreteNumList;
    ListNode* csentinel = &ctx->m_concreteNumSentinel;
    TreeNode* styleTree = &ctx->m_styleTree;  // [ctx + 0x68]

    while (cnode != csentinel) {
        if (importer->IsIOBreak()) break;

        void* numObj = cnode->m_value;  // [cnode + 0x28]
        if (!numObj) goto nextConcrete;

        // Look up in style tree
        void* styleEntry = TreeLookup(styleTree, numObj);
        if (styleEntry && styleEntry->m_value) {
            // Cross-reference numbering with style
            // Calls sym.func.0029b4e0 which:
            //   1. Gets _GetStyleImporter()
            //   2. Resolves style by numbering
            //   3. Applies overrides
            ImportConcreteNumForStyle(importer, numObj, styleEntry->m_value);
        }

    nextConcrete:
        cnode = ListNext(cnode);
    }
}
```

### Concrete Numbering Import Helper

```cpp
// sym.func.00276240 @ wpsio:0x276240
// Called per concrete numbering to set numId/ilvl properties
void ImportConcreteNumbering(KTxNumbering* numImp,
                             KTxDocumentImporter* importer,
                             void* numPart) {
    if (!numPart) return;

    // Check abstract num count
    int count = numPart->vtable->fn_0xb8(numPart);  // AbsNumCount
    if (count != 1) return;

    // Get the first abstract num
    void* outAbsNum = nullptr;
    numPart->vtable->fn_0xe8(numPart, &outAbsNum);  // GetAbstructNum
    if (!outAbsNum) return;

    // Check if the abstract num has ilvl data at offset +0x30
    void* ilvlData = outAbsNum->m_field_0x30;  // [outAbsNum + 0x30]
    if (!ilvlData) goto release;

    // Check flags at ilvlData[0] for bit 2
    uint8_t flags = ilvlData[0];
    if (!(flags & 0x04)) {
        if (!(flags & 0x08)) goto release;
    } else {
        void* lvlPtr = *(void**)(ilvlData + 0x14);
        if (!lvlPtr) {
            if (!(flags & 0x08)) goto release;
        }
    }

    // Read existing ilvl property from the numbering importer
    int existingIlvl = 0;
    void* propBag = KTxPropertyHelper::GetParaProp(
        importer, outAbsNum->propertyBag,
        0x50000022,  // numId
        &existingIlvl
    );

    if (propBag && existingIlvl != 1) {
        // Read ilvl from abstract num
        int ilvl = 0;
        KTxPropertyHelper::GetParaProp(
            importer, outAbsNum->propertyBag,
            0xe0000023,  // ilvl
            &ilvl
        );

        // Apply through virtual +0x40 on the property bag
        propBag->vtable->fn_0x40(propBag, numPart, &ilvl);
    }

release:
    if (outAbsNum) {
        outAbsNum->vtable->Release(outAbsNum);
    }
}
```

### SetAutoNumToPropertyBag Pseudocode

```cpp
// KTxPropertyHelper::SetAutoNumToPropertyBag @ wpsio:0x298044
// Static helper that lands numbering data into a property bag
void KTxPropertyHelper::SetAutoNumToPropertyBag(
    KTxDocumentImporter* importer,
    KTxNumbering* numbering,
    int* numIdPtr,
    int* ilvlPtr,
    kso::KPropertyBag*& bag,
    int mode
) {
    KTxNumbering* numImp = importer->_GetNumberingImporter();
    // Tail-call into internal implementation:
    numImp->SetAutoNum(numbering, numIdPtr, ilvlPtr, bag, mode);
}
```

### Internal SetAutoNum Implementation

```cpp
// sym.func.00276030 @ wpsio
// Core numbering property application
void KTxNumbering_SetAutoNum(
    KTxNumbering* numImp,
    KTxNumbering* src,      // source numbering definition
    int* numIdPtr,          // input numId
    int* ilvlPtr,           // input ilvl (nullable)
    kso::KPropertyBag*& bag,
    int mode
) {
    if (src) {
        int numId = *numIdPtr;
        if (numId == 0) goto handleLevel;

        // Look up numId in the numbering importer's tree ([numImp + 0x30])
        TreeNode* found = TreeLookup(&numImp->m_numIdTree, numId);
        if (found && found->key >= numId) {
            void* numRef = found->m_value;  // [found + 0x28]
            if (numRef) goto applyExisting;
        }
    }

    // No existing entry - mark as needing new assignment
    needNew = true;

    if (ilvlPtr) {
        // Set ilvl property on bag
        int ilvlValue = *ilvlPtr;
        KTxPropertyHelper_Internal::SetProp(bag);
        KTxPropertyHelper_Internal::SetValue(
            bag->propertyBag,
            0xe0000023,  // ilvl property
            ilvlValue
        );
    }

    goto checkMode;

applyExisting:
    // Set numId property from existing reference
    KTxPropertyHelper_Internal::SetProp(bag);
    KTxPropertyHelper_Internal::SetValue(
        bag->propertyBag,
        0x50000022,  // numId property
        numRef
    );
    needNew = false;
    if (ilvlPtr) goto setIlvlFromPtr;

checkMode:
    if (mode) goto done;

    if (needNew && ilvlPtr) {
        // Look up existing numId property
        int existingNumId = 0;
        void* existing = KTxPropertyHelper::GetParaProp(
            numImp->m_owner, bag->propertyBag,
            0x50000022, &existingNumId
        );
        if (existingNumId == 0) {
            bag = existing ? existing : nullptr;
        }
        KTxPropertyHelper_Internal::SetProp(bag);
        KTxPropertyHelper_Internal::SetValue(
            bag->propertyBag,
            0x50000022,
            bag
        );
    } else if (!needNew && !ilvlPtr) {
        // Clear ilvl
        int existingIlvl = 0;
        void* existing = KTxPropertyHelper::GetParaProp(
            numImp->m_owner, bag->propertyBag,
            0xe0000023, &existingIlvl
        );
        if (existingIlvl == 0) {
            bag = existing ? existing : nullptr;
        }
        KTxPropertyHelper_Internal::SetProp(bag);
        KTxPropertyHelper_Internal::SetValue(
            bag->propertyBag,
            0xe0000023,
            bag
        );
    }

done:
    return;
}
```

## Styles Orchestrator Call Order

The numbering import is called from the styles orchestrator
(`ImportStyles` → `sym.func.278bf0`) in this order:

```
1. sym.func.278f80(ctx, styles)     — initial style processing / indexing
2. Per-style loop:
   - Dispatch on style type (0=table, 1=para, 2=char)
   - For type 0: sym.func.0027a99c  — import table style
   - For type 1: sym.func.002795c0  — import paragraph style
   - For type 2: sym.func.0027b7a0  — import character style
   - If paste-only: sym.func.00279140 — paste style import
3. Store latent style name at [ctx + 0xf0]
4. sym.func.0027bebc(ctx, 1)        — resolve paragraph style definitions
   (queries styles object virtual +0xa0 with type 0x00)
5. sym.func.0027bebc(ctx, 0)        — resolve table style definitions
   (queries virtual +0xa0 with type 'A' = 0x41)
6. sym.func.0027bebc(ctx, 2)        — resolve character style definitions
   (queries virtual +0xa0 with type 'i' = 0x69)
7. sym.func.0027c0d4(ctx)           — defaults / latent styles
8. sym.func.0027c2d8(ctx)           — ** NUMBERING IMPORT **
9. sym.func.0027c630(ctx, styles)   — post-numbering cross-reference
10. Store styles->field_0x38 at [ctx + 0x200] (theme/doc properties)
11. sym.func.0027c770(ctx)          — post-processing pass 1
12. sym.func.0027c944(ctx)          — post-processing pass 2
13. sym.func.00277898(ctx)          — cleanup / finalization
```

## Concrete Numbering → Style Cross-Reference (Pass 2)

```cpp
// sym.func.0029b4e0 @ wpsio
// Called in pass 2 to cross-reference concrete numbering with styles
void ImportConcreteNumForStyle(
    KTxDocumentImporter* importer,
    void* numObj,       // Num from Numbering
    void* styleData     // from style tree lookup
) {
    // Get the first level from the num object
    void* outLevel = nullptr;
    HRESULT hr = numObj->vtable->fn_0xe8(numObj, &outLevel); // iterate
    if (FAILED(hr) || !outLevel) {
        styleRef = nullptr;
    } else {
        // Extract level data (same pattern as pass 1)
        void* data = outLevel->m_field_0x10;
        styleRef = (data && data[0]) ? *(void**)(data + 4) : nullptr;
    }

    // Get style importer and resolve style name
    void* styleImp = importer->_GetStyleImporter();
    void* resolvedStyle = ResolveStyleByNumber(styleImp, styleRef, 0);

    // Import level data into resolved style
    ImportLevelIntoStyle(importer, resolvedStyle, outLevel, styleData);
    if (!success) goto cleanup;

    // Get style for write-back
    void* writeStyle = ResolveStyleByNumber(styleImp, numObj, 1);
    if (writeStyle && styleRef) {
        // Copy level properties
        CopyLevelProperties(writeStyle, resolvedStyle);
        // Check file format for additional processing
        int fmt = importer->_GetFileFormat();
        if (IsModernFormat(fmt)) {
            ApplyModernNumOverrides(importer, outLevel, styleRef, writeStyle);
        }
    }

    // Continue iteration through remaining levels
    while (outLevel) {
        // Process each remaining level...
        // styleImp->_GetStyleImporter()
        // ImportLevelIntoStyle(...)
    }

cleanup:
    if (outLevel) outLevel->vtable->Release(outLevel);
}
```

## Key Findings

1. **Numbering import happens inside `ImportStyles`**, not as a separate
   orchestrator phase. This matches the OOXML spec where `w:numbering.xml`
   references are resolved in the context of style definitions.

2. **Two-pass architecture**:
   - Pass 1: abstract numbering definitions → `KTxNumbering` levels
   - Pass 2: concrete numbering → style cross-reference

3. **Property bag constants** are now pinned:
   - `0x50000022` = `numId`
   - `0xe0000023` = `ilvl`

4. **KTxNumbering** is a lazy singleton per importer, allocated at 0x40 bytes,
   stored at `KTxDocumentImporter + 0x128`.

5. **The styles orchestrator** at `0x278bf0` dispatches style types using
   virtual `+0xa0` with discriminant codes:
   - `0x00` = paragraph styles
   - `0x41` ('A') = table styles
   - `0x69` ('i') = character styles

6. **Reader-side API** is clean and matches OOXML structure:
   ```
   Numbering::GetAbstructNum(i)  →  AbstractNum
   AbstractNum::GetLvl(i)        →  Lvl
   Numbering::GetNum(i)          →  Num
   Num::GetLvlOverride(i)        →  LvlOverride
   ```
