# Native Table Import Vertical Slice (macOS arm64)

Binary: `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`
Reader: `/Applications/wpsoffice.app/Contents/Frameworks/office6/kso.framework/kso`

This document records the reverse-engineered structure and pseudocode for the
**table import** subsystem of WPS Office's .docx importer, recovered from the
macOS arm64 binary using radare2.

**Revision 2** -- expanded with cell property serialization, exact property bag
constant IDs, vMerge encoding, grid calculation algorithm, border/margin
serialization, second callback import path, and `TableWidth` encoding.

---

## 1. Table Import Entry Points

All table lifecycle methods on `KTxDocumentImporter` follow the same delegation
pattern: get `ParagraphContext`, get `CurTextStream`, then vtable-dispatch
through ParagraphContext.

### 1.1 KTxDocumentImporter Table Methods

| Method                        | Address      | ParagraphContext VTable Slot |
|-------------------------------|--------------|-----------------------------|
| `EnterTable(KPropertyBag*)`   | `0x2624e8`   | `+0x10`                     |
| `LeaveTable()`                | `0x2625e4`   | `+0x18`                     |
| `EnterRow(KPropertyBag*)`     | `0x262620`   | `+0x20`                     |
| `LeaveRow(KTxParagraph*)`     | `0x26266c`   | `+0x28`                     |
| `EnterCell(KPropertyBag*)`    | `0x2626b8`   | `+0x30`                     |
| `LeaveCell()`                 | `0x262704`   | `+0x38`                     |
| `EnterTextFrameForTable(KPropertyBag*)`| `0x262740` | (special)            |
| `LeaveTextFrameForTable()`    | `0x2627e0`   | (special)                   |
| `IsNeedImportTable()`         | `0x261fc8`   | (628-byte gate function)    |

### 1.2 Delegation Pattern

All six Enter/Leave methods share this exact structure:

```
// Generic pattern (e.g. EnterTable at 0x2624e8)
void KTxDocumentImporter::EnterTable(KPropertyBag* props) {
    ParagraphContext* ctx = _GetParagraphContext();  // 0x262534, at [this+0x130]
    ITextStream* ts = _GetCurTextStream();           // 0x25f150
    // Dispatch through ParagraphContext vtable
    ctx->vtable[SLOT](ctx, ts, props);               // tail-call via br x3
}
```

### 1.3 ParagraphContext VTable (table-related slots)

| VTable Offset | Method                                            |
|---------------|---------------------------------------------------|
| `+0x10`       | `EnterTable(ITextStream*, KPropertyBag*)`         |
| `+0x18`       | `LeaveTable(ITextStream*)`                        |
| `+0x20`       | `EnterRow(ITextStream*, KPropertyBag*)`           |
| `+0x28`       | `LeaveRow(ITextStream*, KTxParagraph*)`           |
| `+0x30`       | `EnterCell(ITextStream*, KPropertyBag*)`          |
| `+0x38`       | `LeaveCell(ITextStream*)`                         |

Three ParagraphContext variants exist (from `_GetParagraphContext` at `0x262534`):
- `BodyParagraphContext` — 0x90 bytes (body import mode)
- `HdrFtrParagraphContext` — 0x60 bytes (header/footer mode)
- `DefaultParagraphContext` — 0x58 bytes (fallback)

---

## 2. Main Table Dispatch (kso-side to importer bridge)

### 2.1 Table Import Dispatcher

**Address:** `0x17a718` — Called from content callback when `<w:tbl>` is encountered.

```
// Address: 0x17a718
// arg1 = callback consumer context
// arg2 = WmlTable object from kso
void ImportTable(void* ctx, WmlTable* tbl) {
    KTxDocumentImporter* docImp = *(KTxDocumentImporter**)(ctx);

    // Gate check: can we import tables in this context?
    if (!docImp->IsNeedImportTable())     // 0x261fc8
        return;

    KPropertyBag* tablePropBag = *(KPropertyBag**)(tbl + 0x20);  // table properties
    if (tablePropBag == nullptr)
        return;

    // Pre-process table: extract grid/row info from WmlTable
    PreprocessTable(tbl);                   // 0x17a940

    // Enter the table
    docImp->EnterTable(tablePropBag);       // 0x2624e8

    // Iterate over rows: rows stored at [tbl+0x08..tbl+0x10]
    int rowCount = (*(tbl+0x10) - *(tbl+0x08)) / 8;
    for (int i = 0; i < rowCount; i++) {
        if (docImp->IsIOBreak())            // 0x25f518
            break;

        WmlTableRow* row = tbl->rows[i];
        ProcessRow(ctx, tbl, row);          // 0x17aec0
    }

    // Leave the table
    docImp->LeaveTable();                   // 0x2625e4
}
```

### 2.2 WmlTable Object Layout (kso-side)

From the dispatch code at `0x17a718` and preprocessor at `0x17a940`:

| Offset | Size | Type           | Purpose                                    |
|--------|------|----------------|--------------------------------------------|
| `0x00` | 8    | `void*`        | vtable / first field                       |
| `0x08` | 8    | `void**`       | row vector begin (WmlTableRow* array)      |
| `0x10` | 8    | `void**`       | row vector end                             |
| `0x18` | 8    | `void*`        | (reserved / capacity)                      |
| `0x20` | 8    | `KPropertyBag*`| table property bag                         |

RTTI class: `WmlTable` (231), with methods:
- `GetTablePr()` at `0x3adb58`
- `GetTableGrid()` at `0x3adb60`
- `AttachTablePr(TablePr*)` at `0x3adb70`
- `AttachTableGrid(TableGrid*)` at `0x3adb80`

### 2.3 WmlTableRow Object Layout (kso-side)

From the row processor at `0x17aec0`:

| Offset | Size | Type           | Purpose                                    |
|--------|------|----------------|--------------------------------------------|
| `0x00` | 8    | `void**`       | cell vector begin (WmlTableCell* array)    |
| `0x08` | 8    | `void**`       | cell vector end                            |
| `0x10` | 8    | `void**`       | child elements begin                       |
| `0x18` | 8    | `void**`       | child elements end                         |
| `0x28` | 8    | `void*`        | cell properties                            |
| `0x30` | 8    | `KPropertyBag*`| row property bag                           |

RTTI class: `WmlTableRow` (259)
- `GetTblRowPr() const` at `0x3ae0f8`
- `GetFirstCell() const` at `0x3ae100`

### 2.4 WmlTableCell Inferred Layout

From the cell processor at `0x17b1f0`:

| Offset | Size | Type            | Purpose                                   |
|--------|------|-----------------|-------------------------------------------|
| `0x00` | 8    | `void**`        | content vector begin (paragraph/table)    |
| `0x08` | 8    | `void**`        | content vector end                        |
| `0x18` | 8    | `KPropertyBag*` | cell property bag                         |

RTTI class: `WmlTableCell` (268)
- `GetTblCellPr() const` at `0x3ae1a8`

---

## 3. Row Processor

**Address:** `0x17aec0` (444 bytes)

```
// Address: 0x17aec0
void ProcessRow(void* ctx, WmlTable* tbl, WmlTableRow* row) {
    KTxDocumentImporter* docImp = *(KTxDocumentImporter**)(ctx);

    KPropertyBag* rowPropBag = *(KPropertyBag**)(row + 0x30);
    if (rowPropBag == nullptr) return;

    // Check child elements exist
    int childCount = (*(row+0x18) - *(row+0x10)) / 8;
    if (childCount == 0) return;

    // Phase 1: Initialize row context
    // Sets up [docImp], WmlTable reference, row data into local struct
    InitRowContext(&localCtx, docImp, tbl, row);    // 0x17c500
    PreprocessRowProperties(&localCtx);             // 0x17b07c

    // Phase 2: Check for floating table (text frame)
    KTxParagraph* lastPara = GetLastParagraph(row); // 0x17bb60
    bool inTextFrame = false;
    if (lastPara != nullptr) {
        void* paraProps = *(void**)(lastPara + 0x10);
        if (paraProps != nullptr) {
            uint32_t mask = *(uint32_t*)paraProps;
            // Check bit 4 (0x10): vertical merge present
            if (mask & 0x10) {
                void* vMerge = ldur(paraProps + 0x24);
                if (vMerge != nullptr) {
                    inTextFrame = true;  // floating table
                }
            }
            // Also check bit 3 (0x08)
            if (!inTextFrame && (mask & 0x08)) {
                void* extra = ldur(paraProps + 0x1c);
                if (extra != nullptr) {
                    inTextFrame = true;
                }
            }
        }
    }

    if (inTextFrame) {
        docImp->EnterTextFrameForTable(/*propBag*/);  // 0x262740
    }

    // Phase 3: Enter row
    docImp->EnterRow(rowPropBag);                      // 0x262620

    // Phase 4: Process cells
    int cellCount = (*(row+0x18) - *(row+0x10)) / 8;
    for (int i = 0; i < cellCount; i++) {
        if (docImp->IsIOBreak()) break;

        UpdateCellContext(&localCtx, i);               // 0x17b130
        WmlTableCell* cell = row->children[i];
        ProcessCell(ctx, cell);                        // 0x17b1f0
        FinalizeCellContext(&localCtx, i);             // 0x17b2a8
    }

    // Phase 5: Handle end-of-row paragraph
    // (row termination paragraph generation)
    UpdateCellContext(&localCtx, cellCount);            // 0x17b130
    KTxParagraph* endPara = GenerateRowEndParagraph(row);  // 0x17a7dc

    // Check if paragraph has sub-elements
    void* elemBegin = *(void**)(endPara + 0x18);
    void* elemEnd = *(void**)(endPara + 0x20);
    if (elemBegin == elemEnd) {
        // Empty paragraph: vtable dispatch to add content
        void* vtbl = *(void**)endPara;
        vtbl[0x18](endPara);                           // virtual call
        KTxRun::AddParagraphEnd();                     // 0x28ed7c
    }

    // Phase 6: Leave row
    docImp->LeaveRow(endPara);                         // 0x26266c

    FinalizeCellContext(&localCtx, cellCount);          // 0x17b2a8

    // Phase 7: Leave text frame if entered
    if (inTextFrame) {
        docImp->LeaveTextFrameForTable();              // 0x2627e0
    }

    // Phase 8: Cleanup
    CleanupRowContext(&localCtx);                      // 0x17b36c
}
```

---

## 4. Cell Processor

**Address:** `0x17b1f0` (184 bytes)

```
// Address: 0x17b1f0
void ProcessCell(void* ctx, WmlTableCell* cell) {
    KTxDocumentImporter* docImp = *(KTxDocumentImporter**)(ctx);

    KPropertyBag* cellPropBag = *(KPropertyBag**)(cell + 0x18);

    // Enter cell
    docImp->EnterCell(cellPropBag);                    // 0x2626b8

    // Iterate over cell content
    void** begin = *(void***)(cell + 0x00);
    void** end   = *(void***)(cell + 0x08);
    int contentCount = (end - begin) / 8;

    for (int i = 0; i < contentCount; i++) {
        if (docImp->IsIOBreak()) break;

        void* item = begin[i];
        int itemType = *(int*)item;

        if (itemType == 0) {
            // Paragraph
            KTxParagraph* para = *(KTxParagraph**)(item + 0x08);
            docImp->ImportParagraph(para);             // 0x2609e0
        } else if (itemType == 1) {
            // Nested table (recursive)
            WmlTable* nestedTbl = *(WmlTable**)(item + 0x08);
            ImportTable(ctx, nestedTbl);               // 0x17a718 (recursive)
        }
    }

    // Leave cell
    docImp->LeaveCell();                               // 0x262704
}
```

Cell content uses a tagged-union pattern:
- Type 0: `KTxParagraph*` at `+0x08` — paragraph content
- Type 1: `WmlTable*` at `+0x08` — nested table (recursive)

---

## 5. IsNeedImportTable

**Address:** `0x261fc8` (628 bytes)

This is a complex gate function that determines whether table import is
allowed in the current context.

```
// Address: 0x261fc8
bool KTxDocumentImporter::IsNeedImportTable() {
    // Phase 1: Check import mode helper
    void* impModeHelper = *(void**)(this + 0x150);
    if (impModeHelper->CheckTableAllowed())            // 0x2d61e8
        return true;

    // Phase 2: Check part-time import
    uint32_t partTimeFlag = *(uint32_t*)(this + 0x1d0);
    if (partTimeFlag != 0) {
        if (this->IsInPartTimeImport())                // 0x25f73c
            return true;
    }

    // Phase 3: Check current subdocument type
    ITextStream* ts = _GetCurTextStream();
    int subDocType = ts->GetSubDocType();              // 0x286cb8
    // Mask off bit 0 and check if == 6 (i.e., types 6 or 7)
    if ((subDocType & ~1) != 6)
        return true;  // Not glossary → tables are allowed

    // Phase 4: For glossary context, check core document provider
    void* coreDocProvider = *(void**)(this + 0x88);
    void* tableModule = coreDocProvider->vtable[0x118/8]();
    if (tableModule == nullptr) return true;

    // Phase 5: GUID-based query for table capability
    void* result = tableModule->QueryInterface(GUID_TABLE_MODULE, &outPtr);
    if (result == nullptr) return true;

    // Phase 6: Check for text frame restrictions
    //   - Vertical text boxes cannot contain tables
    //   - Resizable/rotatable text frames cannot contain tables
    //   - Shows user warning dialogs via krt::kCachedTr()
    // ...extensive validation logic...

    return false;  // table not allowed in this context
}
```

Key error messages found in this function:
- `"Cannot insert any object to the text box which can be resized or rotated."`
- `"You are attempting to paste one or more tables into a vertical text box or frame."`

---

## 6. Table Property Constants

### 6.1 Table Style Property

From `SetTableStyleToPropertyBag` at `0x29836c`:

```
// If style type == 3 (table style):
//   PropBag[0xe000006e] = KStyle* (table style pointer)
// If no table style found:
//   Falls back to SetNormalStyleToPropertyBag(docImp, 0x69, 0xe000006e, propBag)
//   i.e., look up "Normal" style (0x69) and store at 0xe000006e
```

| Constant       | OOXML Attribute              | Notes                                |
|----------------|------------------------------|--------------------------------------|
| `0xe000006e`   | `w:tblStyle`                 | Table style reference in table props |
| `0x69`         | Normal style fallback ID     | Used when no explicit table style    |

### 6.2 Row Property Constants (from DifRowPropFromHistory)

**Address:** `0x2a01e8` (1280 bytes)

The base value is `w21 = 0xe0000054` (loaded as `mov w21, 0x54; movk w21, 0xe000, lsl 16`).

Row property IDs are computed relative to this base:

| Constant       | Computation                  | OOXML Attribute (inferred)           |
|----------------|------------------------------|--------------------------------------|
| `0xe0000068`   | base + 0x14                  | `w:trPr` composite or height         |
| `0xe0000054`   | base (exact)                 | `w:tblPr` base / row base            |
| `0xe0000062`   | base + 0x0e                  | Row property (border related?)       |
| `0xe0000063`   | base + 0x0f                  | Row property                         |
| `0xe0000060`   | base + 0x0c                  | Row property                         |
| `0xe0000061`   | base + 0x0d                  | Row property                         |
| `0xe0000055`   | 0x55 with 0xe000 prefix      | Row/table property                   |
| `0xe000005d`   | base OR 0x09                 | Row property                         |
| `0xe000005f`   | base OR 0x0b                 | Row property                         |
| `0xe000005e`   | base OR 0x0a                 | Row property                         |
| `0xe000006a`   | base + 0x16                  | Row property                         |
| `0xe000006b`   | base + 0x17                  | Row property                         |
| `0x56`         | 'V' (small int)              | Border composite property            |

The DifRowPropFromHistory function also performs a complex border property
comparison at offset `+0x60` in the property bag, using the 8-slot bitmap
structure (same as KPropertyBag internals documented in font-vertical-slice).

### 6.3 Property ID Range Summary

| Range                  | Scope                        |
|------------------------|------------------------------|
| `0xe0000054 - 0xe000006f` | Table/row/cell properties  |
| `0xe000006e`           | Table style reference        |
| `0xe0000068`           | Row height / composite       |
| `0x56` (small int)     | Border composite diff        |

---

## 7. Table Pre-Processor

**Address:** `0x17a940` (1256 bytes)

This function pre-processes the WmlTable before import, extracting:
- Grid column widths (stored in TableGrid at `tbl->GetTableGrid()`)
- Cell span information (vertical merge tracking)
- Grid span computation per cell

```
// Address: 0x17a940
void PreprocessTable(WmlTable* tbl) {
    // Count rows
    int rowCount = (*(tbl+0x10) - *(tbl+0x08)) / 8;

    // Allocate grid-span tracking arrays
    Vector<uint16_t> gridSpans;    // at sp+0x38
    gridSpans.reserve(rowCount);
    Vector<uint16_t> vMergeState;  // at sp+0x20
    vMergeState.reserve(rowCount);

    for (int rowIdx = 0; rowIdx < rowCount; rowIdx++) {
        WmlTableRow* row = tbl->rows[rowIdx];
        KPropertyBag* rowProps = *(KPropertyBag**)(row + 0x30);
        if (rowProps == nullptr) continue;

        // Count cells in this row
        int cellCount = (*(row+0x18) - *(row+0x10)) / 8;
        if (cellCount == 0) continue;

        int gridCol = 0;
        for (int cellIdx = 0; cellIdx < cellCount; cellIdx++) {
            WmlTableCell* cell = row->children[cellIdx];
            if (cell == nullptr) continue;

            // Get cell property bag
            void* cellProps = *(void**)(cell + 0x18);
            if (cellProps == nullptr) continue;

            // Check for vertical merge (vMerge)
            // Read bitmap at cellProps+0x00
            // Bit 5 (0x20): presence of grid-span-related data at +0x70
            // Bit 1 (0x02): presence of vMerge indicator at cellProps+0x28+0x0c
            void* propData = *(void**)(cellProps + 0x70);
            if (propData != nullptr) {
                uint8_t flags = *(uint8_t*)propData;
                if (flags & 0x20) {
                    // Read grid span value at propData+0x2c
                    uint16_t span = *(uint16_t*)(propData + 0x2c);
                    gridCol += span;
                }
            }
        }
        // Store accumulated grid-span data
    }
}
```

### 7.1 Vertical Merge (vMerge) Detection

The preprocessor checks cell property bags for vertical merge state:
- Bitmap bit check at the cell property bag's root
- Tracks `w:vMerge` (restart vs continue) across rows
- Used to compute effective row spans for merged cells

---

## 8. EnterTextFrameForTable / LeaveTextFrameForTable

### 8.1 EnterTextFrameForTable

**Address:** `0x262740` (76 bytes)

Called when a table is inside a floating text frame:

```
// Address: 0x262740
void KTxDocumentImporter::EnterTextFrameForTable(KPropertyBag* props) {
    // Guard: props may be null
    if (props == nullptr) return;

    void* vtbl = *(void**)props;
    // ... frame initialization ...
    // Stores frame properties into the text stream
}
```

### 8.2 LeaveTextFrameForTable

**Address:** `0x2627e0`

```
// Address: 0x2627e0
void KTxDocumentImporter::LeaveTextFrameForTable() {
    // Symmetric cleanup: restore text stream state
}
```

The text frame path is triggered in the row processor when the last paragraph
of a row has specific property bits set (bit 3 or bit 4 at the paragraph
property bag root), indicating the table is wrapped in a `<w:framePr>` element.

---

## 9. Row Context Helpers

### 9.1 InitRowContext

**Address:** `0x17c500` (104 bytes)

```
// Address: 0x17c500
void InitRowContext(RowContext* ctx, KTxDocumentImporter* docImp,
                    WmlTable* tbl, WmlTableRow* row) {
    *(void**)(ctx + 0x00) = docImp;          // store docImp reference
    // Derive table token from WmlTable
    void* tblToken = DeriveTableToken(docImp); // 0x159da8
    // Get row/cell counts
    int rowIdx   = *(int*)(row + 0x00);
    int cellCount = *(int*)(tbl + 0x00);
    // Derive row token
    void* rowToken = DeriveRowToken(tblToken, rowIdx, cellCount); // 0x164d98
    *(void**)(ctx + 0x08) = rowToken;
    // Derive cell range token
    void* cellToken = DeriveCellToken(tblToken, *(int*)(row + 0x04), cellCount); // 0x164de0
    *(void**)(ctx + 0x10) = cellToken;
}
```

### 9.2 PreprocessRowProperties

**Address:** `0x17b07c`

Extracts row-level properties from the WmlTableRow's property bag.

### 9.3 GetLastParagraph

**Address:** `0x17bb60`

Retrieves the last paragraph from the row's data to check for floating-table
indicators.

---

## 10. kso-Side Table Reader Classes

### 10.1 WmlTable (kso)

RTTI class 231, size ~200,008 bytes (huge, includes all child storage).

Vtable methods:
| Method                   | Address      |
|--------------------------|--------------|
| `GetTablePr()`           | `0x3adb58`   |
| `GetTableGrid()`         | `0x3adb60`   |
| `AttachTablePr(TablePr*)`| `0x3adb70`   |
| `DetachTablePr()`        | `0x3adb78`   |
| `AttachTableGrid(TableGrid*)` | `0x3adb80` |
| `DetachTableGrid()`      | `0x3adb88`   |
| `WmlTable()`             | `0x3adb90`   |
| `~WmlTable()`            | `0x3adb98`   |
| `GetTablePr() const`     | `0x3de880`   |
| `GetFirstRow() const`    | `0x3de888`   |
| `GetTableGrid() const`   | `0x3de890`   |

### 10.2 TableGrid (kso)

RTTI class 237, size ~4296 bytes.
- `TableGrid()` at `0x3adc00`
- `~TableGrid()` at `0x3adc08`
- `GetTableGrid(unsigned int) const` at `0x3aecc0`

### 10.3 TablePr::Masker and TblRowPr::Masker (kso)

RTTI classes 223 and 230 — property masking helpers for table/row properties.

### 10.4 WordMainPart Table Attachment

- `AttachTable(WmlTable*)` at `0x3ad070`
- `AttachTableRow(WmlTableRow*)` at `0x3ad090`
- `DetachTableRow(unsigned int)` at `0x3ad098`

---

## 11. Other Table-Related Methods

### 11.1 AddTableStyle

**Address:** `0x2770d8` — Called from the style importer to register table styles.

### 11.2 GetToggleValueInTableStyle

**Address:** `0x2d54cc` — Resolves toggle properties inherited from table styles.

### 11.3 GetOfficialTableDefCellVertMargin

**Address:** `0x2645f0` — Returns default cell vertical margin for official format.

### 11.4 SetTableStyleToPropertyBag

**Address:** `0x29836c` (144 bytes)

```
// Address: 0x29836c
void KTxPropertyHelper::SetTableStyleToPropertyBag(
    KTxDocumentImporter* docImp,
    WStr const& styleName,
    KPropertyBag*& propBag
) {
    // Look up the style by name
    KTxStyleImporter* styleImp = docImp->_GetStyleImporter();  // 0x260970
    KStyle* style = styleImp->FindStyleByName(styleName);      // 0x27db68

    if (style == nullptr) {
        // No match: fall back to "Normal" style
        SetNormalStyleToPropertyBag(docImp, 0x69, 0xe000006e, propBag); // 0x298168
        return;
    }

    // Check style type
    int styleType = style->vtable[0xb8/8]();
    if (styleType != 3) {  // 3 = table style
        SetNormalStyleToPropertyBag(docImp, 0x69, 0xe000006e, propBag);
        return;
    }

    // Store the table style in the property bag
    EnsurePropertyBag(propBag);                // 0x1f178
    propBag->SetProperty(0xe000006e, style);   // 0x1f234
}
```

---

## 12. Complete Table Import Flow

```
1. [kso] Parser encounters <w:tbl> in document body
2. [kso] Constructs WmlTable with:
   - TablePr (property bag at +0x20)
   - TableGrid (column width definitions)
   - WmlTableRow array at +0x08..+0x10
3. [kso->wpsio] Calls content callback -> ImportTable dispatcher (0x17a718)

4. [wpsio] ImportTable:
   a. IsNeedImportTable() gate check (0x261fc8)
   b. PreprocessTable() -- extract grid spans, vMerge tracking (0x17a940)
   c. EnterTable(tablePropBag) -- delegates to ParagraphContext (0x2624e8)

5. [wpsio] For each row:
   a. InitRowContext() -- set up row/cell tokens (0x17c500)
   b. PreprocessRowProperties() (0x17b07c)
   c. Check floating table -> EnterTextFrameForTable() if needed (0x262740)
   d. EnterRow(rowPropBag) -- delegates to ParagraphContext (0x262620)

6. [wpsio] For each cell in row:
   a. UpdateCellContext() (0x17b130)
   b. ProcessCell():
      - EnterCell(cellPropBag) (0x2626b8)
      - For each content item:
        - Type 0: ImportParagraph(para) (0x2609e0)
        - Type 1: ImportTable(nestedTbl) (recursive 0x17a718)
      - LeaveCell() (0x262704)
   c. FinalizeCellContext() (0x17b2a8)

7. [wpsio] End of row:
   a. Generate row-end paragraph (0x17a7dc)
   b. LeaveRow(endPara) (0x26266c)
   c. LeaveTextFrameForTable() if floating (0x2627e0)

8. [wpsio] After all rows:
   a. LeaveTable() (0x2625e4)
```

---

## 13. Key Address Reference

| Address      | Symbol / Purpose                                            |
|--------------|-------------------------------------------------------------|
| `0x002624e8` | `KTxDocumentImporter::EnterTable(KPropertyBag*)`           |
| `0x002625e4` | `KTxDocumentImporter::LeaveTable()`                        |
| `0x00262620` | `KTxDocumentImporter::EnterRow(KPropertyBag*)`             |
| `0x0026266c` | `KTxDocumentImporter::LeaveRow(KTxParagraph*)`             |
| `0x002626b8` | `KTxDocumentImporter::EnterCell(KPropertyBag*)`            |
| `0x00262704` | `KTxDocumentImporter::LeaveCell()`                         |
| `0x00262740` | `KTxDocumentImporter::EnterTextFrameForTable(KPropertyBag*)` |
| `0x002627e0` | `KTxDocumentImporter::LeaveTextFrameForTable()`            |
| `0x00261fc8` | `KTxDocumentImporter::IsNeedImportTable()`                 |
| `0x00262534` | `KTxDocumentImporter::_GetParagraphContext()`              |
| `0x0017a718` | `ImportTable` (main dispatcher, kso bridge)                |
| `0x0017a940` | `PreprocessTable` (grid/vMerge extraction)                 |
| `0x0017aec0` | `ProcessRow` (row-level orchestrator)                      |
| `0x0017b1f0` | `ProcessCell` (cell-level orchestrator)                    |
| `0x0017a7dc` | `GenerateRowEndParagraph`                                  |
| `0x0017b07c` | `PreprocessRowProperties`                                  |
| `0x0017b130` | `UpdateCellContext`                                        |
| `0x0017b2a8` | `FinalizeCellContext`                                      |
| `0x0017b36c` | `CleanupRowContext`                                        |
| `0x0017bb60` | `GetLastParagraph` (floating table detection)              |
| `0x0017c500` | `InitRowContext`                                           |
| `0x0029836c` | `SetTableStyleToPropertyBag`                               |
| `0x002a01e8` | `DifRowPropFromHistory` (1280 bytes, row property diff)    |
| `0x002d54cc` | `GetToggleValueInTableStyle`                               |
| `0x002645f0` | `GetOfficialTableDefCellVertMargin`                        |
| `0x002770d8` | `AddTableStyle` (style importer)                           |
| `0x003adb58` | `WmlTable::GetTablePr()`                                   |
| `0x003adb60` | `WmlTable::GetTableGrid()`                                 |
| `0x003ad070` | `WordMainPart::AttachTable(WmlTable*)`                     |
| `0x003ae0f8` | `WmlTableRow::GetTblRowPr() const`                         |
| `0x003ae100` | `WmlTableRow::GetFirstCell() const`                        |
| `0x003ae1a8` | `WmlTableCell::GetTblCellPr() const`                       |
| `0x000adec4` | `TxSerialCellProp` (cell property serializer entry)        |
| `0x000ae2ac` | `TxSerialTableRow` (row property serializer entry)         |
| `0x000adf50` | Cell property serializer inner (824 bytes)                 |
| `0x000af144` | Cell width serializer (TableWidth)                         |
| `0x000af214` | Cell border serializer (8-direction)                       |
| `0x000af3b4` | Cell inner margin serializer (4-direction)                 |
| `0x000af4f4` | Cell diagonal border serializer                            |
| `0x000ae340` | Single border element serializer                           |
| `0x00205a40` | Second table import path (callback-based)                  |
| `0x00205b54` | Callback table finalization + LeaveTable                   |
| `0x00230b3c` | Callback table grid builder                                |
| `0x00224d8c` | Callback table property setter                             |

---

## 14. Cell Property Serialization (TxSerialCellProp)

### 14.1 Cell Property Serializer Entry

**Address:** `0x000adec4` (100 bytes)

```
// Address: 0x000adec4
int TxSerialCellProp(CellContainer* cellCtx, ISerialAcceptor* acceptor) {
    KPropertyBag* bag = cellCtx->propBag;  // [x0]
    if (bag) bag->AddRef();   // vtable[0x08]

    // Serialize all cell properties
    SerializeCellProperties(&localCtx, acceptor);  // 0x0adf50

    if (bag) bag->Release();  // vtable[0x10]
    return 0;
}
```

### 14.2 Cell Property Serializer Inner Function

**Address:** `0x000adf50` (824 bytes)

This function serializes all cell properties from the parsed WmlTableCell
property objects. The property bag root is at `[ctx + 0x00]`, and sub-objects
are accessed through offset chains.

**Property object tree** (from `[propBag->data]`):

```
[+0x10]  cellPrMainObj     (masker byte at [+0x00])
[+0x18]  cellPrSecondObj   (masker byte at [+0x00])
[+0x20]  cellGridSpanObj   (masker byte at [+0x00])
[+0x28]  cellBorderObj     (masker byte at [+0x00])
```

**Masker bits for cellPrMainObj (offset 0x10)**:

| Bit | Meaning                     | Value Offset  |
|-----|-----------------------------|---------------|
| 0   | has width (TableWidth)      | (from `[+0x18]` object) |
| 2   | has first int prop          | `+0x14`       |
| 3   | has style reference         | `+0x1c`       |
| 4   | has vertMerge attribute     | `+0x24` (byte)|
| 5   | has secondary width value   | `+0x2c`       |
| 6   | has shading at +0x34        | `+0x34` (int) |

**Masker bits for cellPrSecondObj (offset 0x18)**:

| Bit | Meaning                     | Value Offset  |
|-----|-----------------------------|---------------|
| 0   | has cellWidth/width data    | `+0x04`       |
| 1   | has gridSpan at +0x0c       | `+0x0c`       |
| 2   | has extended field at +0x14 | `+0x14`       |
| 5   | has vMerge indicator        | `+0x2c`       |
| 6   | has conditional vMerge      | `+0x34`       |
| 7   | has extended merge at +0x3c | `+0x3c`       |

**Cell property serialization order**:

```
1. width        -> SerializeCellWidth()     [0xaf144] using string "width" @ 0x33b709
2. vertMerge    -> SetIntProp()             using string "vertMerge" @ 0x33b70f
3. border       -> SerializeCellBorders()   [0xaf214] using string "border" @ 0x33b719
4. innerMargin  -> SerializeCellMargins()   [0xaf3b4] using string "innerMargin" @ 0x33b720
5. textDirection-> SetIntProp()             using string "textDirection" @ 0x33b72c
6. vertAlign    -> SetIntProp()             using string "vertAlign" @ 0x33b73a
7. autoWrap     -> SetBoolProp()            using string "autoWrap" @ 0x33b744
8. diagonals    -> SerializeDiagonals()     [0xae41c] using string (0x33b54b)
9. cell margins -> SerializeCellMarginBlock() [0xaf3b4]
10. shading     -> SetIntProp()             at [cellPrMain + 0x34]
11. secondary   -> SetIntProp()             at [cellPrMain + 0x2c]
```

### 14.3 Cell Width (TableWidth) Encoding

**Address:** `0x000af144` (172 bytes)

The `TableWidth` structure is a single 32-bit integer encoding both type and
value:

```cpp
// Address: 0x000af144
void SerializeCellWidth(char* name, uint32_t* rawWidth, ISerialAcceptor* acc) {
    if (name) {
        acc->BeginElement(name);     // vtable[0xa0]
    }
    acc->EndAttributes();            // vtable[0x10]

    uint32_t raw = *rawWidth;

    // Width type: top 2 bits
    uint32_t wType = raw >> 30;              // lsr w2, w8, 0x1e
    acc->SetIntProp("type", wType, 0);       // vtable[0x80], key @ 0x33b517

    // Width value: bottom 30 bits
    uint32_t wVal = raw & 0x3FFFFFFF;        // and w2, w8, 0x3fffffff
    acc->SetIntProp("width", wVal, 0);       // vtable[0x70], key @ 0x33b709

    acc->EndElement();               // vtable[0x18]
}
```

**Width type values** (top 2 bits of the 32-bit word):
- `0` = auto (`w:type="auto"`)
- `1` = dxa / twips (`w:type="dxa"`)
- `2` = pct / fiftieths of a percent (`w:type="pct"`)
- `3` = nil (`w:type="nil"`)

The `TableWidth` constructor is imported at `0x2e9708`.

### 14.4 Cell Border Serialization

**Address:** `0x000af214` (380 bytes)

Borders are serialized as up to 8 individual border elements. Each non-null
border pointer is dispatched to `sym.func.000ae340` (single border serializer):

| Border Name | String Address | OOXML Element         |
|-------------|---------------|-----------------------|
| `top`       | `0x33b6bc`    | `w:top`               |
| `left`      | `0x33b6c0`    | `w:left` / `w:start`  |
| `bottom`    | `0x33b6c5`    | `w:bottom`            |
| `right`     | `0x33b6cc`    | `w:right` / `w:end`   |
| `insideH`   | `0x33b6d2`    | `w:insideH`           |
| `insideV`   | `0x33b6da`    | `w:insideV`           |
| `tl2Br`     | `0x33b757`    | `w:tl2br` (diagonal)  |
| `tr2Bl`     | `0x33b75d`    | `w:tr2bl` (diagonal)  |

The function first calls `acc->BeginElement(name)` if a border group name
is provided, then iterates each border direction. If the border pointer is
non-null, it calls `sym.func.000ae340` to serialize the individual border
(line style, color, size, space).

### 14.5 Cell Inner Margin Serialization

**Address:** `0x000af3b4` (284 bytes)

Cell margins are serialized as 4 integer values:

```cpp
// Address: 0x000af3b4
void SerializeCellMargins(char* name, int* top, int* left,
                          int* bottom, int* right,
                          ISerialAcceptor* acc) {
    if (!top && !left && !bottom && !right) return;

    if (name) acc->BeginElement(name);  // vtable[0xa0]
    acc->EndAttributes();               // vtable[0x10]

    if (top)    acc->SetIntProp("top",    *top,    0);  // key @ 0x33b6bc
    if (left)   acc->SetIntProp("left",   *left,   0);  // key @ 0x33b6c0
    if (bottom) acc->SetIntProp("bottom", *bottom, 0);  // key @ 0x33b6c5
    if (right)  acc->SetIntProp("right",  *right,  0);  // key @ 0x33b6cc

    acc->EndElement();                  // vtable[0x18]
}
```

### 14.6 Diagonal Border Serialization

**Address:** `0x000af4f4` (160 bytes)

Each diagonal has three sub-properties:

```cpp
// Address: 0x000af4f4
void SerializeDiagonal(char* name, DiagonalBorder* diag, ISerialAcceptor* acc) {
    if (name) acc->BeginElement(name);  // vtable[0xa0]
    acc->EndAttributes();               // vtable[0x10]

    SerializeBorderRef("FirstPoint",  diag + 0x00, acc);  // key @ 0x33b763
    SerializeBorderRef("SecondPoint", diag + 0x08, acc);  // key @ 0x33b76e
    SerializeSingleBorder("Border",   diag + 0x10, acc);  // key @ 0x33b77a

    acc->EndElement();                  // vtable[0x18]
}
```

---

## 15. Vertical Merge (vMerge) Logic

### 15.1 vMerge Property Encoding

The `vertMerge` value is read from the cell property sub-object at offset
`[cellPrMainObj + 0x24]` when masker bit 4 is set.

**Encoding** (uint8_t at offset 0x24):

| Value | OOXML Meaning                                    |
|-------|--------------------------------------------------|
| 0     | No vMerge attribute (cell is not vertically merged) |
| 1     | `w:vMerge val="restart"` (start of merge group) |
| 2     | `w:vMerge` or `w:vMerge val="continue"` (continuation) |

The masker check at `0xadfa4`:
```
tbz w10, 4, skip      // bit 4 = has vertMerge
ldr w2, [x9, 0x24]    // read vertMerge byte (zero-extended)
```

### 15.2 vMerge in the Serializer

From `TxSerialCellProp` inner function at `0xadfb0`:
```cpp
if (cellPrMain && (cellPrMain->masker & (1 << 4))) {
    uint8_t vMergeVal = *(uint8_t*)(cellPrMain + 0x24);
    acc->SetIntProp("vertMerge", vMergeVal, 0);
    // string key "vertMerge" at 0x33b70f
}
```

### 15.3 vMerge in the Grid Pre-Pass

During the grid calculation (0x17a940), vertically merged cells still
contribute their gridSpan to the cumulative column count. The pre-pass reads
the gridSpan at `[cellPr+0x28]+0x0c` regardless of vMerge state, ensuring
grid columns align across merged rows:

```cpp
// At 0x17aa04-0x17aa20
void* propChain = *(ptr*)(cellElem + 0x18);  // cell properties
if (!propChain) continue;
void* gridSpanObj = *(ptr*)(propChain + 0x28);
if (!gridSpanObj) continue;
uint8_t bits = *(uint8_t*)gridSpanObj;
if (!(bits & 0x02)) continue;   // bit 1 = has gridSpan
uint32_t span = *(uint32_t*)(gridSpanObj + 0x0c);
cumulativeSpan += span;
```

---

## 16. Grid Calculation Algorithm

### 16.1 SetupTableGridVectors (0x17a940, 1256 bytes)

This function performs a pre-pass over all rows and cells to build two
parallel `std::vector<uint16_t>` arrays used during the import:

```cpp
void SetupTableGridVectors(WmlTableContainer* tbl) {
    void** rowBegin = *(void***)(tbl + 0x08);
    void** rowEnd   = *(void***)(tbl + 0x10);
    uint32_t rowCount = (rowEnd - rowBegin);  // pointer count

    // Two vectors of uint16_t, each reserved to rowCount capacity
    vector<uint16_t> gridWidths;   // sp + 0x38, tracks column widths
    vector<uint16_t> cellSpans;    // sp + 0x20, tracks cumulative gridSpan

    gridWidths.reserve(rowCount);  // 0x17b420
    cellSpans.reserve(rowCount);   // 0x17b420

    uint32_t globalRowIdx = 0;

    for (uint64_t r = 0; r < rowCount; r++) {
        WmlTableRow* row = rowBegin[r];
        KPropertyBag* rowPr = *(KPropertyBag**)(row + 0x30);
        if (!rowPr) continue;

        void** childBegin = *(void***)(row + 0x10);
        void** childEnd   = *(void***)(row + 0x18);
        uint32_t childCount = (childEnd - childBegin);
        if (childCount == 0) continue;

        globalRowIdx++;
        uint16_t cumSpan = 0;

        for (uint64_t c = 0; c < childCount; c++) {
            void* cellElem = childBegin[c];
            if (!cellElem) continue;
            void* cellPr = *(void**)(cellElem + 0x18);
            if (!cellPr) continue;
            void* gridObj = *(void**)(cellPr + 0x28);
            if (!gridObj) continue;
            uint8_t mask = *(uint8_t*)gridObj;
            if (!(mask & 0x02)) continue;
            cumSpan += *(uint32_t*)(gridObj + 0x0c);
        }

        // Read table-level grid info from rowPr
        void* tblGrid = *(void**)(rowPr + 0x70);
        if (tblGrid && (*(uint8_t*)tblGrid & 0x20)) {
            uint16_t width = *(uint16_t*)(tblGrid + 0x2c);
            gridWidths.push_back(width);
        }

        cellSpans.push_back(cumSpan);
    }

    // Phase 2: Find minimum values across all rows
    if (cellSpans.empty()) return;

    int16_t minWidth = *min_element(gridWidths);   // signed comparison via sxth
    int16_t minSpan  = *min_element(cellSpans);    // signed comparison via sxth

    // Phase 3: Normalize grid columns using the minimums
    // The min values become the base unit for grid column calculation.
    // Columns are divided proportionally based on the minimum span.
    // ... (remaining normalization at 0x17ac24+) ...
}
```

### 16.2 Grid Data Types

The grid uses `int16_t` (signed half-word) comparisons throughout, as
evidenced by `sxth` (sign-extend half-word) and `ldrsh` (load signed
half-word) instructions. This allows negative values to represent special
layout modes (e.g., percentage widths stored as negative twip values).

---

## 17. Row Property Constants (Extended)

### 17.1 DifRowPropFromHistory Constants (0x2a01e8)

This function diffs row properties between current and previous rows,
emitting only changed properties. The base value is `0xe0000054`:

```asm
mov  w21, 0x54          ; 'T'
movk w21, 0xe000, lsl 16  ; w21 = 0xe0000054
```

| Constant       | Computation       | Inferred OOXML Property              |
|----------------|-------------------|--------------------------------------|
| `0xe0000068`   | base + 0x14       | `w:trHeight` (row height)            |
| `0xe0000054`   | base              | `w:tblW` type / row base property    |
| `0xe0000062`   | base + 0x0e       | `w:tblHeader` (repeat as header)     |
| `0xe0000063`   | base + 0x0f       | `w:cantSplit` (no row split)         |
| `0xe0000060`   | base + 0x0c       | Row border left                      |
| `0xe0000061`   | base + 0x0d       | Row border right                     |
| `0xe0000055`   | literal 'U'       | Row type / cantSplit alternate       |
| `0xe000005d`   | base \| 0x09      | `w:jc` (row justification)           |
| `0xe000005f`   | base \| 0x0b      | `w:wAfter` (grid-after width)        |
| `0xe000005e`   | base \| 0x0a      | `w:wBefore` (grid-before width)      |
| `0xe000006a`   | base + 0x16       | Default cell margin top              |
| `0xe000006b`   | base + 0x17       | Default cell margin bottom           |
| `0xe0000056`   | literal 'V'       | Conditional formatting / shading     |

### 17.2 Conditional Formatting Property (0xe0000056)

The `0xe0000056` property stores an 8-slot structure (iterated at 0x2a04a0
with stride 0x0c bytes). The 8 slots correspond to the `w:tblLook`
conditional format types:

| Slot | Conditional Type        |
|------|-------------------------|
| 0    | firstRow                |
| 1    | lastRow                 |
| 2    | firstColumn             |
| 3    | lastColumn              |
| 4    | band1Vert               |
| 5    | band2Vert               |
| 6    | band1Horz               |
| 7    | band2Horz               |

The bitfield at `[propObj + 0x00]` indicates which slots are populated.
Each slot's data is accessed at `[propObj + 4 + slotIdx * 8]`.

---

## 18. Second Table Import Path (Callback-Based)

### 18.1 Entry: 0x205a40

This path is used when the WmlContentCallBack delivers table data rather
than the native XML reader path:

```cpp
// Address: 0x00205a40
void ImportTableViaCallback(KTxDocumentImporter* self,
                            WmlTable* wmlTable,
                            KPropertyBag* tblPropBag) {
    // Increment table nesting counter at [self + 0x2d8]
    self->IncrementTableNesting();   // add x0, x0, 0x2d8 -> 0x2073f0

    // Get or create table import context at [self + 0x238]
    TableImportContext* ctx = GetOrCreateTableCtx(self);  // 0x205ac8
    //   if null: allocate 0x20 bytes, init via 0x224a70
    //   store at [self + 0x238]

    // Setup table properties with style resolution
    ctx->SetupTableProperties(wmlTable, 1);  // 0x224d8c

    // Ensure table state object at [self + 0x278]
    if (!self->tableState) {
        self->tableState = operator_new(0x20);
        memset(self->tableState, 0, 0x20);
        // structure: [+0x00] ptr, [+0x08..0x10] pair, [+0x18] ptr
    }

    // Build grid and process
    self->tableState->BuildGrid();   // 0x230b3c

    // Enter table scope
    self->EnterTable(tblPropBag);    // 0x2624e8
}
```

### 18.2 Finalization: 0x205b54

```cpp
// Address: 0x00205b54
void FinalizeTableViaCallback(KTxDocumentImporter* self, WmlTable* wmlTable) {
    // Decrement table nesting at [self + 0x2d8]
    self->DecrementTableNesting();   // 0x207c9c

    // Get table context
    TableImportContext* ctx = GetOrCreateTableCtx(self);

    // Finalize row/cell processing
    ctx->FinalizeTableRows(wmlTable, 1);  // 0x224f54

    // Ensure table state
    if (!self->tableState) { /* same allocation as above */ }

    // Process final grid state
    self->tableState->Finalize();    // 0x230c60

    // Leave table scope (tail-call)
    self->LeaveTable();              // 0x2625e4
}
```

### 18.3 Callback Dispatcher Grid Check (0x22ab00)

Within the large callback dispatcher (0x227474, 27504 bytes), the table
property iteration uses this pattern:

```asm
mov  w25, 6
movk w25, 0xe000, lsl 16    ; w25 = 0xe0000006

; Loop over property array with stride 0x0c:
ldr  w9, [x8, x23]          ; load property tag
and  w9, w9, 0xf0000000     ; extract high nibble
orr  w20, w9, w24            ; combine with running offset
sub  w9, w20, 0xd            ; check range [0x0d..0x11]
cmp  w9, 4
ccmp w20, w25, 4, hs         ; also check if == 0xe0000006
```

This reveals that property IDs 0xe000000d through 0xe0000011 and
0xe0000006 are checked during table property iteration in the callback path.

---

## 19. GetOfficialTableDefCellVertMargin

**Address:** `0x002645f0` (120 bytes)

Returns the default vertical cell margin from document settings:

```cpp
int64_t KTxDocumentImporter::GetOfficialTableDefCellVertMargin() {
    void* settings = *(ptr*)(this + 0x10);  // document settings
    if (!settings) return 0;

    MVariant result;
    result.init();

    // Query property 0x19 from settings via vtable[0x18/8]
    int status = settings->vtable[3](settings, 0x19, nullptr, &result);

    if (status < 0) { MVariantClear(&result); return 0; }

    uint16_t varType = result.type;  // ldrh
    if (varType != 0x1a) { MVariantClear(&result); return 0; }

    int64_t margin = *(int64_t*)(result.data + 0x30);
    MVariantClear(&result);
    return margin;
}
```

---

## 20. Updated Complete Import Flow

```
1. [kso] Parser encounters <w:tbl> in document body
2. [kso] WmlContents::AddTable() [0x566464]:
   - allocates content element (0x10 bytes, type=0x0a)
   - allocates WmlTable (0x18 bytes) via WmlTable::WmlTable() [0x57875c]
   - appends to content vector
3. [kso] WmlTableRow / WmlTableCell objects built during parsing
   - WmlTableRow holds: cell vector, content vector, rowPr at +0x30
   - WmlTableCell holds: content vector, cellPr at +0x18

4. [kso->wpsio] Content callback dispatches to ImportTable

PATH A (native XML reader):
  5a. ImportTable dispatcher (0x17a718)
  6a. IsNeedImportTable() gate (0x261fc8)
  7a. SetupTableGridVectors() pre-pass (0x17a940):
      - Builds two uint16_t vectors: gridWidths, cellSpans
      - Reads gridSpan from [cellPr+0x28]+0x0c for each cell
      - Reads grid width from [rowPr+0x70]+0x2c for each row
      - Finds min values for grid normalization
  8a. EnterTable(tblPropBag) -> ParagraphContext vtable[+0x10]

PATH B (WmlContentCallBack):
  5b. ImportTableViaCallback (0x205a40)
  6b. Increments nesting counter at [importer + 0x2d8]
  7b. Gets/creates TableImportContext at [importer + 0x238]
  8b. Sets up table properties with style resolution (0x224d8c)
  9b. Gets/creates table state at [importer + 0x278]
  10b. EnterTable(tblPropBag)

COMMON (both paths):
  11. For each row:
      a. InitRowContext (0x17c500)
      b. ProcessRowGridAssignments (0x17b07c)
      c. FindFloatingTableParagraph (0x17bb60)
         -> EnterTextFrameForTable (0x262740) if floating
      d. EnterRow(rowPr) -> ParagraphContext vtable[+0x20]
      e. For each cell:
         - UpdateCellGridIndex (0x17b130)
         - EnterCell(cellPr) -> ParagraphContext vtable[+0x30]
         - For each content:
           type 0: ImportParagraph() (0x2609e0)
           type 1: ImportTable() [RECURSIVE] (0x17a718)
         - LeaveCell() -> ParagraphContext vtable[+0x38]
         - FinalizeCellGridIndex (0x17b2a8)
      f. GetOrCreateRowParagraph (0x17a7dc, allocates 0x38 bytes)
         -> AddParagraphEnd if empty (0x28ed7c)
      g. LeaveRow(trailPara) -> ParagraphContext vtable[+0x28]
      h. LeaveTextFrameForTable (0x2627e0) if floating

  12. LeaveTable() -> ParagraphContext vtable[+0x18]
```
