# Paragraph and Run Import Vertical Slice

## Binary Sources
- **wpsio**: `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`
- **kso**: `/Applications/wpsoffice.app/Contents/Frameworks/office6/kso.framework/kso`

---

## 1. KTxParagraph Object Layout

**Constructor**: `0x00288d80` (size determined by callers allocating before calling)
**Vtable**: `0x3d8af0`

```
Offset  Size  Field                        Evidence
------  ----  -----                        --------
0x00    8     vtable ptr                   str x8, [x0] (0x3d8af0)
0x08    8     KPropertyBagRef (props)      str xzr, [x19, 8]; destructor calls vfunc release
0x10    8     d0 (double/int64)            str d0, [x19, 0x10]; initialized to 1.0 (0x3FF0000000000000)
                                           Contains paragraph type bitfield:
                                           [0x10].w0 = paragraph_has_numbering (checked in dispatch)
                                           [0x14].w0 = section_break_type
0x18    8     run_vector.begin (ptr*)      str xzr, [x20, 0x18]!
0x20    8     run_vector.end (ptr*)        stp xzr, xzr, [x19, 0x20]
0x28    8     run_vector.capacity (ptr*)   (from vector realloc logic)
0x30    var   WStr styleName               WStr::WStr() called on [this+0x30]
```

**Key observations:**
- The run vector at `[0x18..0x28]` is a `std::vector<RunElement*>` (pointers, each 8 bytes)
- Destructor at `0x00288e78` iterates `[0x18]` to `[0x20]`, calling `sym.func.00288c64` (RunElement destructor dispatcher) + `operator delete` on each element
- `GetType()` at `0x00289040` always returns 0 (distinguishes from KTxMathPara which returns nonzero)

**Virtual table (vtable at 0x3d8af0):**
```
[+0x00]  ~KTxParagraph()     -> 0x288f64
[+0x08]  ~KTxParagraph(del)  -> 0x288f68  (destructor + operator delete)
[+0x10]  GetType()           -> 0x289040  (returns 0)
[+0x18]  AddRun()            -> 0x289048
```

---

## 2. KTxRun (Run Element) Object Layout

**Constructor**: `0x0028d094` (allocated as 0x38 bytes for type=0, or 0x18 for simple types)
**Vtable**: `0x3d8ba8`

```
Offset  Size  Field                     Evidence
------  ----  -----                     --------
0x00    4     type_code (uint32)        str w1, [x0]; loaded as ldr w8, [x25] in dispatch
0x04    4     (padding)
0x08    8     KPropertyBagRef (refcnt)  str xzr, [x19, 8]; release in destructor
0x10    8     payload_ptr               str xzr, [x19, 0x10]; points to type-specific sub-object
0x14    4     (int field)               ldr w8, [x20, 0x14] in CopyProp
0x18    8     sub_vector.begin          str xzr, [x20, 0x18]!  (for run type 0, this is nested elements)
0x20    8     sub_vector.end            stp xzr, xzr, [x19, 0x20]
0x28    8     sub_vector.capacity
0x30    var   WStr                      WStr::WStr() called at [this+0x30]
```

**`KTxRun::CopyProp(KPropertyBagRef&, int&, int&)` at 0x0028d1d8:**
```cpp
void KTxRun::CopyProp(KPropertyBagRef& outBag, int& outA, int& outB) {
    KPropertyBagRef* curBag = &outBag;
    KPropertyBagRef* myBag  = this->propBag;  // [this+0x08]
    if (*curBag != myBag) {
        if (*curBag) (*curBag)->Release();
        *curBag = myBag;
        if (myBag) myBag->AddRef();
    }
    outA = *(int*)(this + 0x10);  // int at offset 0x10
    outB = *(int*)(this + 0x14);  // int at offset 0x14
}
```

**Run element type codes (from factory at 0x00288b28):**

| Code | Enum Name           | Factory Action                                 |
|------|---------------------|-------------------------------------------------|
| 0    | TEXT_RUN            | `new(0x38) KTxRun()` -- full run with sub-elements |
| 1    | HOST_RUN            | (falls through, no sub-object)                 |
| 2    | ALT_CHUNK           | (falls through, no sub-object)                 |
| 3    | EXCEPTION_START     | `NewExceptionStart(importer)`                  |
| 4    | EXCEPTION_END       | `NewExceptionEnd(importer)`                    |
| 5    | BOOKMARK_START      | `NewBookmarkStart(importer)`                   |
| 6    | BOOKMARK_END        | `NewBookmarkEnd(importer)`                     |
| 7    | DOCFIELD_START      | `NewDocfieldStart(importer)`                   |
| 8    | DOCFIELD_END        | `NewDocfieldEnd(importer)`                     |
| 9    | COMMENT_RANGE_START | `NewCommentRangeStart(importer)`               |
| 10   | COMMENT_RANGE_END   | `NewCommentRangeEnd(importer)`                 |
| 11   | SDT_REV_START       | `NewSdtRevStart(importer)`                     |
| 12   | SDT_REV_END         | `NewSdtRevEnd(importer)`                       |
| 13   | MATH_PARA           | `new(0x28) KTxMathPara()`                      |
| 14   | MATH                 | `new(0x38) KTxMath(flag=1)`                    |
| 15   | DOC_LOCK_START      | `NewDocLockStart(importer)`                    |
| 16   | DOC_LOCK_END        | Handled via `NewDocLockEnd(importer)`          |

**`GetRunType()` at `0x002901f0`:** Returns `*(uint32_t*)this` (the type code at offset 0).

---

## 3. Complete Pseudocode: ImportParagraph

### Top-level: `KTxDocumentImporter::ImportParagraph(KTxParagraph*)` at `0x002609e0`

```cpp
void KTxDocumentImporter::ImportParagraph(KTxParagraph* para) {
    // this = KTxDocumentImporter*
    // Check if import mode is "tracked changes" (mode byte at [this+0x150]+7 == 2)
    uint64_t impMode = this->impModeHelper;  // [this+0x150]
    if (*(uint8_t*)(impMode + 7) == 2) {
        // REVISION MODE PATH
        // Uses a different context (the table/tracked-changes importer at [this+0x90])
        ImportContext ctx;
        ctx.Init(this, this->tableStreamCtx);  // sym.func.002d86d0
        ctx.ProcessParagraph(para);             // sym.func.002d870c
    } else {
        // NORMAL PATH
        ITextStream* textStream = this->_GetCurTextStream();  // func.0025f150

        // Build the paragraph processing context on the stack (0x20 bytes):
        //   [ctx+0x00] = this (KTxDocumentImporter*)
        //   [ctx+0x08] = paragraphContext (from _GetParagraphContext)
        //   [ctx+0x10] = propertyHelper (from _GetPropertyHelperImpl)
        //   [ctx+0x18] = textStream
        ParagraphImportContext ctx;
        ctx.importer       = this;                              // [sp+0x00]
        ctx.textStream     = textStream;                        // [sp+0x18]
        ctx.paraContext    = _GetParagraphContext();             // func.00262534
        ctx.propertyHelper = _GetPropertyHelperImpl();          // func.0026453c

        // Main processing: iterate runs and dispatch
        _ProcessParagraphRuns(&ctx, para, /*isNested=*/0);      // sym.func.0028a39c
    }
}
```

### `_GetParagraphContext()` at `0x00262534`

```cpp
ParagraphContext* KTxDocumentImporter::_GetParagraphContext() {
    if (this->paragraphContext)  // [this+0x130]
        return this->paragraphContext;

    uint64_t impMode = this->impModeHelper;  // [this+0x150]
    if (hasBitFlag(impMode, 3, 1)) {
        // Body-text mode: allocate 0x90 byte context
        auto* ctx = new(0x90) BodyParagraphContext(this, this->callbackObj);
        this->paragraphContext = ctx;
    } else if (hasBitFlag(impMode, 1, 1)) {
        // Header/footer mode: allocate 0x60 byte context
        auto* ctx = new(0x60) HdrFtrParagraphContext(this, this->callbackObj);
        this->paragraphContext = ctx;
    } else {
        // Default mode: allocate 0x58 byte context
        auto* ctx = new(0x58) DefaultParagraphContext(this, this->callbackObj);
        this->paragraphContext = ctx;
    }
    return this->paragraphContext;
}
```

### `_ProcessParagraphRuns()` at `0x0028a39c`

```cpp
void _ProcessParagraphRuns(ParagraphImportContext* ctx, KTxParagraph* para, int isNested) {
    if (!para) return;

    KTxDocumentImporter* imp = ctx->importer;  // [ctx+0x00]
    if (imp->IsIOBreak()) return;

    // Check run count: [para+0x20] - [para+0x18] gives byte size; /8 = count
    int runCount = (para->runVec.end - para->runVec.begin) / 8;
    if (runCount == 0) return;

    // Check the import mode (for tracked changes / incremental import)
    ImpModeHelper* modeHelper = imp->_GetImpModeHelper();
    bool isIncrementalMode = modeHelper->IsIncremental();  // sym.func.002d6c64

    if (isIncrementalMode) {
        // Incremental mode: dispatch runs directly
        _DispatchRunElements(ctx, para, isNested);  // sym.func.0028a454
    } else {
        // Normal mode: pre-process paragraph properties, then dispatch, then post-process
        int didStyleApply = 0;
        _PreProcessParagraph(ctx, para, &didStyleApply);  // sym.func.0028a898
        _DispatchRunElements(ctx, para, isNested);          // sym.func.0028a454
        _PostProcessParagraph(ctx, didStyleApply);          // sym.func.0028a954
    }
}
```

### `_PreProcessParagraph()` at `0x0028a898`

```cpp
void _PreProcessParagraph(ParagraphImportContext* ctx, KTxParagraph* para, int* outDidStyleApply) {
    KTxPropertyHelper* propHelper = ctx->propertyHelper;  // [ctx+0x10]
    KPropertyBagRef* paraPropBag  = (para + 0x08);        // property bag at para+8

    if (!*paraPropBag) goto postProcess;

    ITextStream* textStream = ctx->textStream;             // [ctx+0x18]
    ParagraphContext* paraCtx = ctx->paraContext;           // [ctx+0x08]

    // Fetch the document model's current section status
    auto* docModel = textStream->GetDocModel();
    auto* sectionInfo = docModel->GetCurrentInfo();

    if (sectionInfo && (sectionInfo->flags & 0x02)) {
        // Section info has numbering reference; skip style apply here
        goto postProcess;
    }

    // Inspect the property bag's inner structure for numbering / style data
    KPropertyBag* bag = (*paraPropBag)->inner;  // [paraPropBag->ptr + 0x10]
    if (bag) {
        int flags = *(int*)bag;
        if (flags & 0x08) {
            // Has numbering data at [bag+0x1c]
            void* numRef = *(void**)(bag + 0x1c);
            if (numRef) goto applyStyle;
        }
        if (flags & 0x10) {
            // Has ilvl data at [bag+0x24]
            void* ilvl = *(void**)(bag + 0x24);
            if (ilvl) goto applyStyle;
        }
        goto postProcess;
    }
    goto postProcess;

applyStyle:
    // Apply numbering style from paragraph context
    paraCtx->ApplyNumberingStyle(propHelper, textStream, paraPropBag);
    *outDidStyleApply = 1;

postProcess:
    // Update math manager with paragraph info
    KTxMathMgr* mathMgr = imp->_GetMathMgr();
    mathMgr->OnParagraphProps(textStream, (*paraPropBag)->inner);
}
```

---

## 4. Run Element Dispatch Logic

### `_DispatchRunElements()` at `0x0028a454` (1268 bytes)

This is the core run dispatch loop. It iterates through the paragraph's run vector and dispatches each element by its type code via a switch table.

```cpp
void _DispatchRunElements(ParagraphImportContext* ctx, KTxParagraph* para, int isNested) {
    int runCount = (para->runVec.end - para->runVec.begin) / 8;
    int hasNumbering = *(int*)(para + 0x10);  // paragraph type flags

    // Adjust count: if hasNumbering, skip the last element (it's the numbering marker)
    int adjustedCount = runCount - (hasNumbering != 0 ? 1 : 0);
    if (adjustedCount == 0) goto finalize;

    // Switch table at address 0x3107bc (byte offsets for jump targets)
    uint8_t* switchTable = (uint8_t*)0x3107bc;
    KPropertyBagRef* paraPropBag = (para + 0x08);  // [x22] = para+8
    WStr* paraStyleName = (WStr*)(para + 0x30);     // [x24] = para+0x30
    void* lastRunPropBag = nullptr;                  // [x23] tracks accumulated run props

    for (int i = 0; i < adjustedCount; i++) {
        if (ctx->importer->IsIOBreak()) goto finalize;

        RunElement* runElem = para->runVec.begin[i];
        int typeCode = runElem->type_code;

        // For type 0 (text runs), special paste handling
        if (typeCode == 0 /* TEXT_RUN */) {
            lastRunPropBag = runElem->payload_ptr;  // accumulate from run->0x10
        }

        // Check paste-with-prop mode
        if (!ctx->importer->IsPastePureTextWithProp()) {
            goto normalDispatch;
        }
        // In paste-pure-text mode, for type 0 runs: apply style from source
        if (typeCode == 0) {
            auto* styleImp = ctx->importer->_GetStyleImporter();
            KTxRun* run = (KTxRun*)runElem->payload_ptr;
            styleImp->ApplyRunStyle(paraStyleName, run + 0x30, run + 0x08);
        }

    normalDispatch:
        if (typeCode > 0x10) goto handleExtended;

        switch (typeCode) {
        case 0: // TEXT_RUN
            if (isNested) break;  // skip in nested context
            _CommitTextRun(ctx->importer, ctx->textStream,
                           runElem->payload_ptr, lastRunPropBag,
                           *paraPropBag);
            break;

        case 1: // HOST_RUN
            lastRunPropBag = runElem->payload_ptr;
            break;

        case 2: // ALT_CHUNK
            if (isNested) break;
            ctx->importer->ImportAltChunkStream(runElem->payload_ptr);
            break;

        case 3: // EXCEPTION_START
            ctx->importer->AddExceptionStart(runElem->payload_ptr);
            break;

        case 4: // EXCEPTION_END
            ctx->importer->AddExceptionEnd(runElem->payload_ptr);
            break;

        case 5: // BOOKMARK_START
            ctx->importer->AddBookmarkStart(runElem->payload_ptr);
            break;

        case 6: // BOOKMARK_END
            ctx->importer->AddBookmarkEnd(runElem->payload_ptr);
            break;

        case 7: // DOCFIELD_START
            ctx->importer->AddDocfieldStart(runElem->payload_ptr);
            break;

        case 8: // DOCFIELD_END
            ctx->importer->AddDocfieldEnd(runElem->payload_ptr);
            break;

        case 9: // COMMENT_RANGE_START
            ctx->importer->AddCommentRangeStart(runElem->payload_ptr);
            break;

        case 10: // COMMENT_RANGE_END
            ctx->importer->AddCommentRangeEnd(runElem->payload_ptr);
            break;

        case 11: // SDT_REV_START
            ctx->importer->AddSdtRevStart(runElem->payload_ptr);
            break;

        case 12: // SDT_REV_END
            ctx->importer->AddSdtRevEnd(runElem->payload_ptr);
            break;

        case 13: // MATH_PARA
            if (isNested) break;
            {
                KTxMathMgr* mathMgr = ctx->importer->_GetMathMgr();
                mathMgr->ImportMathPara(ctx->textStream, runElem->payload_ptr);
            }
            break;

        case 14: // MATH (inline)
            if (!isNested) {
                if (ctx->importer->IsPastePureTextWithProp()) break;
            }
            {
                KTxMathMgr* mathMgr = ctx->importer->_GetMathMgr();
                mathMgr->ImportMath(ctx->textStream, runElem->payload_ptr);
            }
            break;

        case 15: // DOC_LOCK_START
            ctx->importer->AddDocLockStart(runElem->payload_ptr);
            break;

        case 16: // DOC_LOCK_END
            ctx->importer->AddDocLockEnd(runElem->payload_ptr);
            break;
        }

    handleExtended:
        // For type codes > 16, special paste-mode handling
        if (typeCode > 0x10 && !isNested) {
            if (!ctx->importer->IsUseOriginFormatPaste()) {
                // Official printing view check
                if (!ctx->importer->IsPasteInOfficialView()) {
                    // Default run dispatch -- full import
                    continue;
                }
                if (!ctx->importer->IsUsePasteRecoveryDefault()) {
                    // Paste recovery path
                    _ImportRunWithPasteRecovery(ctx, para, runElem);
                    continue;
                }
            }
            // Origin format paste path
            _ImportRunWithOriginFormat(ctx, para, runElem);
        }
    }

finalize:
    // After all runs: check if paragraph has numbering/section data
    int paraTypeFlags = *(int*)(para + 0x10);
    int sectionFlags  = *(int*)(para + 0x14);

    if ((paraTypeFlags | isNested) != 0) return;  // skip finalize for nested/math

    if (sectionFlags != 0) {
        // Has section properties -- extract and apply
        KPropertyBagRef* propBag = paraPropBag;
        _ExtractAndApplyProperties(propBag, ...);
        // ... complex property extraction using KPropertyBag read/write
        // Sets property 0xe0000006 = 4 (run property ilvl equivalent for sections)
        // Sets property 0xb0000001 with section property bag pointer
    }

    // Final: if only 1 run and it's type TEXT_RUN, handle empty paragraph
    if (runCount == 1 && !isNested) {
        RunElement* lastRun = para->runVec.begin[runCount - 1];
        if (lastRun->type_code == 0) {
            KTxRun* run = (KTxRun*)lastRun->payload_ptr;
            if ((run->subVec.end - run->subVec.begin) == 8) {
                // Single sub-element: check if it's type 0x0a (paragraph end marker)
                RunElement* subElem = run->subVec.begin[0];
                if (subElem->type_code == 0x0a) {
                    // Empty paragraph -- still apply properties
                    ...
                }
            }
        }
    }
}
```

### `_CommitTextRun()` at `0x00292aec`

```cpp
void _CommitTextRun(KTxDocumentImporter* imp, ITextStream* textStream,
                    void* runData, void* lastRunPropBag, KPropertyBagRef propBag) {
    // Wraps the actual commit in sym.func.00292040
    TextRunContext trCtx;
    trCtx.lastRunPropBag = lastRunPropBag;
    trCtx.importer       = imp;
    trCtx.textStream     = textStream;
    trCtx.propBag        = propBag;
    trCtx.runData        = runData;

    _DoCommitTextRun(&trCtx, runData, propBag);  // sym.func.00292040
}
```

### `_DoCommitTextRun()` at `0x00292040` (text run inner dispatch)

This function iterates sub-elements within a KTxRun (text run), dispatching each by its own type code. The sub-element switch is at `0x002920e4` with a table at `0x31081e` (16-bit entries, 45 cases).

```cpp
void _DoCommitTextRun(TextRunContext* ctx, void* runData, KPropertyBagRef propBag) {
    if (!runData) return;
    KTxRun* run = (KTxRun*)runData;
    int subCount = (run->subVec.end - run->subVec.begin) / 8;
    if (subCount == 0) return;

    for (int i = 0; i < subCount; i++) {
        if (ctx->importer->IsIOBreak()) break;

        RunSubElement* subElem = run->subVec.begin[i];
        int subType = subElem->type_code;

        // Pre-check: types 1..5 (shapes/drawings) skip if paste-pure-text
        if (subType >= 1 && subType <= 5) {
            if (ctx->importer->IsPastePureTextWithProp()) {
                subType = subElem->type_code;  // re-read and fall through
            }
        }

        switch (subType) {
        // 0x00 = field-related: field begin/sep/end handling
        case 0:  // FIELD_DISPATCH
            // Accesses field manager, dispatches field content
            break;

        // 0x08 = DML_SHAPE
        case 8:
            ctx->importer->_GetDrawingImporter()->ImportDmlShape(
                subElem->payload, ctx->textStream, ...);
            break;

        // 0x09 = VML_SHAPE
        case 9:
            // Similar drawing import path
            break;

        // 0x0b = FOOTNOTE_REF
        case 11:
            ctx->importer->_GetFootEndnoteImporter()->ImportFootnote(
                ctx->textStream, subElem->payload, ...);
            break;

        // 0x0f = FOOTNOTE_REFERENCE
        case 15:
            // Footnote reference
            break;

        // 0x10 = ENDNOTE_REFERENCE (from sub-element dispatch)
        case 16:
            // Endnote reference
            break;

        // 0x12 = COMMENT_REFERENCE
        case 18:
            // Comment reference -- checks section type (1=footnote area, 2=endnote area)
            {
                auto* textStr = ctx->textStream;
                int sectionType = textStr->GetSectionType();
                if ((sectionType & ~4) == 1) {  // allow 1 and 5
                    textStr->ImportCommentRef(subElem->payload, ...);
                }
            }
            break;

        // 0x1d = COMMENT_RANGE_START (at sub-element level)
        case 29:
            ctx->importer->AddCommentRangeStart(subElem->payload + 0x10);
            ctx->importer->DelCommentRangeStart(subElem);
            break;

        // 0x27 = SECTION_DISPATCH
        case 39:
            {
                auto* fieldMgr = ctx->importer->_GetFieldManager(1);
                fieldMgr->OnSectionData(ctx->propBag, para->propBag);
            }
            break;

        // 0x2d = max handled type (45 cases total 0..44)
        default:
            break;
        }
    }
}
```

---

## 5. Run Property Reading Flow

### How run formatting flows from XML to importer

1. **XML Reader** (in kso's `WmlContents`) reads `<w:rPr>` elements
2. Properties are stored into a `kso::KPropertyBag` via `sym.func.0001f234` (the property-bag Set function)
3. The property bag is attached to the `KTxRun` at offset `+0x08`
4. During import, `KTxRun::CopyProp()` at `0x0028d1d8` extracts:
   - The property bag reference (refcounted copy)
   - Two integer values at `[this+0x10]` and `[this+0x14]`

### `KTxPropertyHelper::DifRunPropFromHistory()` at `0x0029d998` (8476 bytes)

This massive function compares a run's property bag against the "history" (accumulated from the previous run) and emits only the deltas. It processes properties in this order:

```cpp
void KTxPropertyHelper::DifRunPropFromHistory(
    KTxDocumentImporter* imp,
    kso::KPropertyBag* runBag,
    kso::KPropertyBag*& histBag,
    kso::KPropertyBag* defaultBag)
{
    // Each call to sym.func.0029bd24 compares one property:
    //   DifProp(imp, runBag, histBag, defaultBag, propId, defaultValue)

    // w23 = 0xe0000008 (base for run properties)
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000023, ...);  // ilvl
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000008, ...);  // (base)
    DifProp(imp, runBag, histBag, defaultBag, 0xe000000a, ...);  // bold/italic flags
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000009, ...);  // font/size?
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000030, ...);  // underline style
    DifProp(imp, runBag, histBag, defaultBag, 0xe000000d, ...);  // color related
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000032, ...);  // highlight
    DifProp(imp, runBag, histBag, defaultBag, 0xe000000e, ...);  // strike
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000033, ...);  // shading
    DifProp(imp, runBag, histBag, defaultBag, 0xe000002c, ...);  // spacing
    DifProp(imp, runBag, histBag, defaultBag, 0xe000002d, ...);  // position
    DifProp(imp, runBag, histBag, defaultBag, 0xe000000a, ...);  // font complex
    DifProp(imp, runBag, histBag, defaultBag, 0xe000000b, ...);  // font size
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000026, ...);  // kern
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000027, ...);  // text effect
    DifProp(imp, runBag, histBag, defaultBag, 0xe000002e, ...);  // w:lang
    DifProp(imp, runBag, histBag, defaultBag, 0xe000002f, ...);  // w:lang bidi
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000036, ...);  // ligature
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000011, ...);  // vanish
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000010, ...);  // caps
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000013, ...);  // emboss/imprint
    DifProp(imp, runBag, histBag, defaultBag, 0xe0000012, ...);  // outline/shadow
    // ... continues for ~60+ properties total
}
```

### Style application during import

In `sym.func.0028abcc` (the origin-format-paste run import), the style importer is invoked:
```cpp
auto* styleImp = imp->_GetStyleImporter();       // func.00260970
KTxRun* run = (KTxRun*)runElem->payload_ptr;

// Check property bag entries for paragraph style conflicts
// Property 0xe0000036 through 0xe000003c checked in this path
styleImp->ApplyRunStyleWithConflictCheck(
    paraStyleName,      // [para+0x30] WStr
    run + 0x30,         // run's WStr (run style name)
    run + 0x08,         // run's property bag
    paraPropBag,
    ...
);
```

In `sym.func.0028b168` (the paste-recovery run import):
```
Property IDs used for paste recovery:
  0xe000000b = font size (for recovery comparison)
  0xe0000059 = (recovery default font)
  0xe0000039 = font name (for recovery comparison)
  0xe000005a = (recovery default font name)
```

---

## 6. Paragraph Property Reading Flow

### `KTxPropertyHelper::DifParaPropFromHistory()` at `0x0029c034` (3340 bytes)

```cpp
void KTxPropertyHelper::DifParaPropFromHistory(
    KTxDocumentImporter* imp,
    kso::KPropertyBag*& paraBag,
    kso::KPropertyBag* defaultBag)
{
    // w24 = 0xe0000017 (base for paragraph properties)
    // Each call to sym.func.0029cd80:
    //   DifParaProp(imp, paraBag, defaultBag, propId, existingValue)

    DifParaProp(imp, paraBag, defaultBag, 0xe0000017, ...);  // alignment (jc)
    DifParaProp(imp, paraBag, defaultBag, 0xe0000015, ...);  // spacing before
    DifParaProp(imp, paraBag, defaultBag, 0xe0000016, ...);  // spacing after / lineRule
    DifParaProp(imp, paraBag, defaultBag, 0xe000001a, ...);  // indent left
    DifParaProp(imp, paraBag, defaultBag, 0xe000001c, ...);  // indent right
    DifParaProp(imp, paraBag, defaultBag, 0xe0000026, ...);  // hanging/firstLine
    DifParaProp(imp, paraBag, defaultBag, 0xe000000e, ...);  // bidi / RTL
    DifParaProp(imp, paraBag, defaultBag, 0xe000001e, ...);  // keep with next
    DifParaProp(imp, paraBag, defaultBag, 0xe000001d, ...);  // keep lines
    DifParaProp(imp, paraBag, defaultBag, 0xe0000025, ...);  // tab definition
    DifParaProp(imp, paraBag, defaultBag, 0xe000001f, ...);  // page break before
    DifParaProp(imp, paraBag, defaultBag, 0xe0000011, ...);  // suppress auto hyphens
    DifParaProp(imp, paraBag, defaultBag, 0xe0000010, ...);  // widow/orphan control
    DifParaProp(imp, paraBag, defaultBag, 0xe000000a, ...);  // outline level
    DifParaProp(imp, paraBag, defaultBag, 0xe0000009, ...);  // numbering reference
    DifParaProp(imp, paraBag, defaultBag, 0xe000002b, ...);  // context spacing
    DifParaProp(imp, paraBag, defaultBag, 0xe000002d, ...);  // mirror indent
    DifParaProp(imp, paraBag, defaultBag, 0xe000002c, ...);  // auto spacing
    DifParaProp(imp, paraBag, defaultBag, 0xe000002e, ...);  // text alignment
    DifParaProp(imp, paraBag, defaultBag, 0xe0000008, ...);  // suppress line numbers
    DifParaProp(imp, paraBag, defaultBag, 0xe0000019, ...);  // run property override

    // Numbering property IDs (via sym.func.0029cee0):
    DifParaPropStr(imp, paraBag, defaultBag, 0xe0000038, ...);  // numId (string)
    DifParaPropStr(imp, paraBag, defaultBag, 0xe0000037, ...);  // ilvl (string)
    DifParaPropStr(imp, paraBag, defaultBag, 0xe0000036, ...);  // numFmt override
    DifParaPropStr(imp, paraBag, defaultBag, 0xe000003e, ...);  // spacing rule
    DifParaPropStr(imp, paraBag, defaultBag, 0xe000003d, ...);  // spacing line
    DifParaPropStr(imp, paraBag, defaultBag, 0xe000003c, ...);  // spacing before auto
    DifParaPropStr(imp, paraBag, defaultBag, 0xe000003b, ...);  // spacing after auto
    DifParaPropStr(imp, paraBag, defaultBag, 0xe000003a, ...);  // contextual spacing override
    DifParaPropStr(imp, paraBag, defaultBag, 0xe0000039, ...);  // para style id
    
    // Border/frame properties (via sym.func.0029d034):
    DifParaBorder(imp, paraBag, defaultBag, 0x2e, 8);   // border top
    DifParaBorder(imp, paraBag, defaultBag, 0x30, 5);   // border bottom

    // Shading/pattern properties (via sym.func.0029d300):
    DifParaShading(imp, paraBag, defaultBag, 0x31);      // shading fill
    DifParaShading(imp, paraBag, defaultBag, 0x33);      // shading pattern
    DifParaShading(imp, paraBag, defaultBag, 0x32);      // shading background
    DifParaShading(imp, paraBag, defaultBag, 0x34);      // shading foreground
    DifParaShading(imp, paraBag, defaultBag, 0x35);      // shading value

    // Additional pass for the 'w:pPr/w:tabs' complex structure
    // (memcmp of 0x506 bytes for tab stop array)
    
    // numId/ilvl special handling
    DifParaProp(imp, paraBag, defaultBag, 0x04, ...);           // plain int prop
    DifParaProp(imp, paraBag, defaultBag, 0xe0000018, 0x0a);   // spacing line value
    DifParaProp(imp, paraBag, defaultBag, 0xe0000014, 0);      // spacing before value
    DifParaProp(imp, paraBag, defaultBag, 0xe000001b, 1);      // indent first line
}
```

---

## 7. Property Bag Constant Dictionary

### Run Properties (0xE00000xx range)

| Constant       | Semantic Meaning           | Source Function                    |
|----------------|----------------------------|------------------------------------|
| `0xe0000001`   | font family / run style    | DifRunPropFromHistory + section    |
| `0xe0000002`   | bold / italic bitfield     | DifRunPropFromHistory              |
| `0xe0000005`   | font size (half-points)    | DifRunPropFromHistory              |
| `0xe0000006`   | run ilvl / section type    | _DispatchRunElements, section code |
| `0xe0000008`   | suppress line numbers (run)| DifRunPropFromHistory (base)       |
| `0xe0000009`   | font name / numRef         | DifRunPropFromHistory              |
| `0xe000000a`   | bold/italic complex script | DifRunPropFromHistory              |
| `0xe000000b`   | font size complex script   | DifRunPropFromHistory, paste       |
| `0xe000000d`   | text color                 | DifRunPropFromHistory              |
| `0xe000000e`   | strikethrough              | DifRunPropFromHistory              |
| `0xe0000010`   | caps / smallCaps           | DifRunPropFromHistory              |
| `0xe0000011`   | vanish (hidden text)       | DifRunPropFromHistory              |
| `0xe0000012`   | outline / shadow           | DifRunPropFromHistory              |
| `0xe0000013`   | emboss / imprint           | DifRunPropFromHistory              |
| `0xe0000023`   | ilvl (indentation level)   | DifRunPropFromHistory (first prop) |
| `0xe0000026`   | kern                       | DifRunPropFromHistory              |
| `0xe0000027`   | text effect / animation    | DifRunPropFromHistory              |
| `0xe000002c`   | character spacing          | DifRunPropFromHistory              |
| `0xe000002d`   | vertical position          | DifRunPropFromHistory              |
| `0xe000002e`   | language (w:lang val)      | DifRunPropFromHistory              |
| `0xe000002f`   | language bidi              | DifRunPropFromHistory              |
| `0xe0000030`   | underline style            | DifRunPropFromHistory              |
| `0xe0000032`   | highlight color            | DifRunPropFromHistory              |
| `0xe0000033`   | shading                    | DifRunPropFromHistory              |
| `0xe0000036`   | ligatures                  | DifRunPropFromHistory              |
| `0xe0000039`   | font name (for paste)      | sym.func.0028b168 paste recovery  |
| `0xe0000059`   | recovery default font      | sym.func.0028b168 paste recovery  |
| `0xe000005a`   | recovery default font name | sym.func.0028b168 paste recovery  |

### Paragraph Properties (0xE00000xx range)

| Constant       | Semantic Meaning                   | Source Function              |
|----------------|------------------------------------|------------------------------|
| `0xe0000008`   | suppress line numbers (para)       | DifParaPropFromHistory       |
| `0xe0000009`   | numbering reference                | DifParaPropFromHistory       |
| `0xe000000a`   | outline level                      | DifParaPropFromHistory       |
| `0xe000000e`   | bidi / RTL paragraph               | DifParaPropFromHistory       |
| `0xe0000010`   | widow/orphan control               | DifParaPropFromHistory       |
| `0xe0000011`   | suppress auto hyphens              | DifParaPropFromHistory       |
| `0xe0000014`   | spacing before value               | DifParaPropFromHistory       |
| `0xe0000015`   | spacing before                     | DifParaPropFromHistory       |
| `0xe0000016`   | spacing after / lineRule           | DifParaPropFromHistory       |
| `0xe0000017`   | alignment (jc)                     | DifParaPropFromHistory (base)|
| `0xe0000018`   | spacing line value                 | DifParaPropFromHistory       |
| `0xe0000019`   | run property override in para      | DifParaPropFromHistory       |
| `0xe000001a`   | indent left                        | DifParaPropFromHistory       |
| `0xe000001b`   | indent first line                  | DifParaPropFromHistory       |
| `0xe000001c`   | indent right                       | DifParaPropFromHistory       |
| `0xe000001d`   | keep lines together                | DifParaPropFromHistory       |
| `0xe000001e`   | keep with next                     | DifParaPropFromHistory       |
| `0xe000001f`   | page break before                  | DifParaPropFromHistory       |
| `0xe0000020`   | (via DifParaPropStr)               | DifParaPropFromHistory       |
| `0xe0000021`   | (via DifParaPropStr)               | DifParaPropFromHistory       |
| `0xe0000022`   | (via DifParaPropStr) - numFmt ref  | DifParaPropFromHistory       |
| `0xe0000023`   | ilvl (same as run)                 | DifParaPropFromHistory       |
| `0xe0000024`   | (via DifParaPropStr)               | DifParaPropFromHistory       |
| `0xe0000025`   | tab stops definition               | DifParaPropFromHistory       |
| `0xe0000026`   | hanging / first line indent        | DifParaPropFromHistory       |
| `0xe0000027`   | (via DifParaPropStr)               | DifParaPropFromHistory       |
| `0xe000002b`   | context spacing                    | DifParaPropFromHistory       |
| `0xe000002c`   | auto spacing                       | DifParaPropFromHistory       |
| `0xe000002d`   | mirror indent                      | DifParaPropFromHistory       |
| `0xe000002e`   | text alignment (vertical)          | DifParaPropFromHistory       |
| `0xe0000036`   | numFmt override (string)           | DifParaPropFromHistory       |
| `0xe0000037`   | ilvl (string form)                 | DifParaPropFromHistory       |
| `0xe0000038`   | numId (string form)                | DifParaPropFromHistory       |
| `0xe0000039`   | paragraph style id (string)        | DifParaPropFromHistory       |
| `0xe000003a`   | contextual spacing override (str)  | DifParaPropFromHistory       |
| `0xe000003b`   | spacing after auto (str)           | DifParaPropFromHistory       |
| `0xe000003c`   | spacing before auto (str)          | DifParaPropFromHistory       |
| `0xe000003d`   | spacing line (str)                 | DifParaPropFromHistory       |
| `0xe000003e`   | spacing rule (str)                 | DifParaPropFromHistory       |

### Previously Known Properties

| Constant       | Semantic Meaning     | Source                        |
|----------------|----------------------|-------------------------------|
| `0x50000022`   | numId (integer form) | Known from prior analysis     |
| `0xe0000023`   | ilvl                 | Known from prior analysis     |
| `0x04`         | (small int property) | DifParaPropFromHistory inline |
| `0x0f`         | tab stops blob       | Section import at 0x29c868    |
| `0x15`         | section properties   | Section import at 0x292ebc    |
| `0xb0000001`   | section prop bag ref | _DispatchRunElements section  |

---

## 8. Function Address Index

### Core Import Path
| Address      | Symbol/Function                                              |
|-------------|--------------------------------------------------------------|
| `0x002609e0` | `KTxDocumentImporter::ImportParagraph(KTxParagraph*)`        |
| `0x0028a354` | ParagraphImportContext::Init (stores importer, textStream, helpers) |
| `0x0028a39c` | _ProcessParagraphRuns (orchestrator: pre, dispatch, post)    |
| `0x0028a454` | _DispatchRunElements (1268 bytes, main switch)               |
| `0x0028a898` | _PreProcessParagraph (numbering/style pre-application)       |
| `0x0028a954` | _PostProcessParagraph (math manager + numbering finalize)    |
| `0x00292aec` | _CommitTextRun (wrapper for text run commit)                 |
| `0x00292040` | _DoCommitTextRun (text run inner sub-element dispatch, 744 bytes) |

### Object Constructors / Destructors
| Address      | Symbol                                                       |
|-------------|--------------------------------------------------------------|
| `0x00288d80` | `KTxParagraph::KTxParagraph()`                               |
| `0x00288e78` | `KTxParagraph::~KTxParagraph()`                              |
| `0x00289040` | `KTxParagraph::GetType()` (returns 0)                        |
| `0x00289048` | `KTxParagraph::AddRun()`                                     |
| `0x0028d094` | `KTxRun::KTxRun()`                                          |
| `0x0028d11c` | `KTxRun::~KTxRun()`                                         |
| `0x0028d1d8` | `KTxRun::CopyProp(KPropertyBagRef&, int&, int&)`            |
| `0x002901f0` | `KTxRun::GetRunType()`                                       |
| `0x00288b28` | Run element factory (switch on type code, creates sub-objects)|
| `0x00288c64` | Run element destructor dispatcher (switch on type code)      |

### Paragraph Add* Methods (building the paragraph run vector)
| Address      | Symbol                                                       |
|-------------|--------------------------------------------------------------|
| `0x00289048` | `KTxParagraph::AddRun()`                                     |
| `0x0028915c` | `KTxParagraph::AddAltChunk(IStream*)`                        |
| `0x0028926c` | `KTxParagraph::AddExceptionStart(KTxDocumentImporter*)`      |
| `0x00289390` | `KTxParagraph::AddExceptionEnd(KTxDocumentImporter*)`        |
| `0x002896fc` | `KTxParagraph::AddBookmarkStart(KTxDocumentImporter*)`       |
| `0x00289820` | `KTxParagraph::AddBookmarkEnd(KTxDocumentImporter*)`         |
| `0x00289944` | `KTxParagraph::AddDocfieldStart(KTxDocumentImporter*)`       |
| `0x00289a68` | `KTxParagraph::AddDocfieldEnd(KTxDocumentImporter*)`         |
| `0x00289b8c` | `KTxParagraph::AddCommentRangeStart(KTxDocumentImporter*)`   |
| `0x00289cb0` | `KTxParagraph::AddCommentRangeEnd(KTxDocumentImporter*)`     |
| `0x00289dd4` | `KTxParagraph::AddSdtRevStart(KTxDocumentImporter*)`         |
| `0x00289ef8` | `KTxParagraph::AddSdtRevEnd(KTxDocumentImporter*)`           |
| `0x0028a01c` | `KTxParagraph::AddMathPara()`                                |
| `0x0028a130` | `KTxParagraph::AddMath()`                                    |
| `0x0028a244` | `KTxParagraph::AddHostRun(char16_t*)`                        |

### KTxRun Add* Methods (sub-elements within a text run)
| Address      | Symbol                                                       |
|-------------|--------------------------------------------------------------|
| `0x0028d258` | `KTxRun::AddTab()`                                           |
| `0x0028d364` | `KTxRun::AddPTab(TxPTab)`                                    |
| `0x0028d4a4` | `KTxRun::AddEndLine()`                                       |
| `0x0028d5b0` | `KTxRun::AddEndPage()`                                       |
| `0x0028d6bc` | `KTxRun::AddEndColumn()`                                     |
| `0x0028d7c8` | `KTxRun::AddZeroSpace()`                                     |
| `0x0028d8d4` | `KTxRun::AddSoftHyphen()`                                    |
| `0x0028d9e0` | `KTxRun::AddFieldBegin()`                                    |
| `0x0028daec` | `KTxRun::AddFieldSep()`                                      |
| `0x0028dbf8` | `KTxRun::AddFieldEnd()`                                      |
| `0x0028dd04` | `KTxRun::AddFootnoteRef()`                                   |
| `0x0028de10` | `KTxRun::AddEndnoteRef()`                                    |
| `0x0028df1c` | `KTxRun::AddCommonText(char16_t*)`                           |
| `0x0028e02c` | `KTxRun::AddSymbol(TxSymbol)`                                |
| `0x0028e164` | `KTxRun::AddDmlShape(WmlDrawing*)`                           |
| `0x0028e274` | `KTxRun::AddNewDmlShape()`                                   |
| `0x0028e384` | `KTxRun::AddVmlShape(vml::KVmlPicture*)`                     |
| `0x0028e494` | `KTxRun::AddNewVmlShape()`                                   |
| `0x0028e5a4` | `KTxRun::AddCommentReference(KTxCommentInfo*)`               |
| `0x0028e6b4` | `KTxRun::AddSdtBegin(TxSdtType)`                            |
| `0x0028e7c8` | `KTxRun::AddSdtEnd(TxSdtType)`                              |
| `0x0028e8e0` | `KTxRun::AttachSdtEnd(TxSdt*)`                               |
| `0x0028ec38` | `KTxRun::AddSubText(int, int)`                               |
| `0x0028ed7c` | `KTxRun::AddParagraphEnd()`                                  |
| `0x0028ee88` | `KTxRun::AddNoBreakHyphen()`                                 |
| `0x0028ef94` | `KTxRun::AddAltChunk(IStream*)`                              |
| `0x0028f0a4` | `KTxRun::AddFootnoteReference(KTxFootEndnote*)`              |
| `0x0028f1c8` | `KTxRun::AddEndnoteReference(KTxFootEndnote*)`               |
| `0x0028f534` | `KTxRun::AddExceptionStart(KTxExceptionStart*)`              |
| `0x0028f644` | `KTxRun::AddExceptionEnd(KTxExceptionEnd*)`                  |
| `0x0028f754` | `KTxRun::AddBookmarkStart(KTxBookmarkStart*)`                |
| `0x0028f864` | `KTxRun::AddBookmarkEnd(KTxBookmarkEnd*)`                    |
| `0x0028f974` | `KTxRun::AddDocfieldStart(KTxDocfieldStart*)`                |
| `0x0028fa84` | `KTxRun::AddDocfieldEnd(KTxDocfieldEnd*)`                    |
| `0x0028fb94` | `KTxRun::AddCommentRangeStart(KTxCommentRangeStart*)`        |
| `0x0028fca4` | `KTxRun::AddCommentRangeEnd(KTxCommentRangeEnd*)`            |
| `0x0028fdb4` | `KTxRun::AddCustomXmlBegin()`                                |
| `0x0028fec0` | `KTxRun::AddCustomXmlEnd()`                                  |
| `0x0028ffd0` | `KTxRun::AddCr()`                                            |
| `0x002900d8` | `KTxRun::AddDocShape(unsigned int)`                          |
| `0x002918e8` | `KTxRun::AddParagraph()`                                     |
| `0x002919f8` | `KTxRun::AddSection()`                                       |

### Property Helper Methods
| Address      | Symbol                                                       |
|-------------|--------------------------------------------------------------|
| `0x0029c034` | `KTxPropertyHelper::DifParaPropFromHistory(...)`             |
| `0x0029d998` | `KTxPropertyHelper::DifRunPropFromHistory(...)`              |
| `0x002a01e8` | `KTxPropertyHelper::DifRowPropFromHistory(...)`              |
| `0x00298ae8` | `KTxPropertyHelper::GetRunPropFromParaStyle(...)`            |
| `0x00298a38` | `KTxPropertyHelper::GetParaPropFromParaDefault(...)`         |
| `0x00298a90` | `KTxPropertyHelper::GetRunPropFromRunDefault(...)`           |
| `0x00298d3c` | `KTxPropertyHelper::GetRunPropFromRunStyleAndRunDefault(...)` |
| `0x00299b98` | `KTxPropertyHelper::IsListSameAsStyle(...)`                  |
| `0x00299144` | `KTxPropertyHelper::IsParaIndentProp(unsigned int)`          |

### Importer Infrastructure
| Address      | Symbol                                                       |
|-------------|--------------------------------------------------------------|
| `0x00262534` | `KTxDocumentImporter::_GetParagraphContext()`                |
| `0x0026453c` | `KTxDocumentImporter::_GetPropertyHelperImpl()`              |
| `0x002645d8` | `KTxDocumentImporter::_GetImpModeHelper()`                   |
| `0x00260970` | `KTxDocumentImporter::_GetStyleImporter()`                   |
| `0x002647f8` | `KTxDocumentImporter::_GetMathMgr()`                         |
| `0x0025f150` | `KTxDocumentImporter::_GetCurTextStream()`                   |
| `0x0025f518` | `KTxDocumentImporter::IsIOBreak()`                           |
| `0x00263350` | `KTxDocumentImporter::IsUseOriginFormatPaste()`              |
| `0x00263370` | `KTxDocumentImporter::IsPastePureTextWithProp()`             |
| `0x00264930` | `KTxDocumentImporter::IsPasteInOfficialView()`               |
| `0x00263358` | `KTxDocumentImporter::IsUsePasteRecoveryDefault()`           |
| `0x002d6d70` | Mode check: `*(uint8_t*)(this+7) == 2` (revision mode)      |

---

## 9. Data Flow Summary

```
XML Reader (kso WmlContents)
    |
    v
KTxParagraph constructed
    |- property bag at [para+0x08]
    |- style name at [para+0x30]
    |- type flags at [para+0x10, 0x14]
    |
    +-- AddRun() / AddBookmarkStart() / AddMath() / etc.
        |
        v
    KTxParagraph.runVector = [ RunElement*, RunElement*, ... ]
        Each RunElement:
            [+0x00] type_code (0..16)
            [+0x08] propBagRef  (for annotations: importer backref)
            [+0x10] payload_ptr (KTxRun* for type 0, annotation object for 3..16)
                |
                For type 0 (KTxRun):
                    [+0x08] run property bag
                    [+0x10] (unused?)
                    [+0x18] sub-element vector
                    [+0x30] run style name (WStr)
                        |
                        v
                    Sub-elements: tab, text, field, shape, footnote, etc.
    |
    v
KTxDocumentImporter::ImportParagraph(para)
    |
    +-- _GetParagraphContext()    -> creates Body/HdrFtr/Default context
    +-- _GetPropertyHelperImpl() -> returns KTxPropertyHelper
    +-- _GetCurTextStream()      -> returns current ITextStream
    |
    +-- _PreProcessParagraph()
    |       |- Checks numbering flags in property bag
    |       |- Applies numbering style via paragraph context
    |       |- Notifies math manager
    |
    +-- _DispatchRunElements()   (THE CORE LOOP)
    |       |- For each RunElement in para->runVector:
    |       |    switch(typeCode):
    |       |       0: _CommitTextRun -> iterate KTxRun sub-elements
    |       |       1: accumulate host run props
    |       |       2: import alt-chunk stream
    |       |       3-4: exception start/end
    |       |       5-6: bookmark start/end
    |       |       7-8: docfield start/end
    |       |       9-10: comment range start/end
    |       |       11-12: SDT revision start/end
    |       |       13: math paragraph
    |       |       14: inline math
    |       |       15-16: doc lock start/end
    |       |
    |       |- After loop: handle section properties at [para+0x14]
    |       |- Handle empty paragraph (single text run with para-end marker)
    |
    +-- _PostProcessParagraph()
            |- Math manager finalization
            |- If style was applied: numbering cleanup
```
