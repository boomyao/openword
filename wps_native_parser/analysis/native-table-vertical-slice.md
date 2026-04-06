# Native Table Import Vertical Slice (macOS arm64)

Binary: `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`
Reader: `/Applications/wpsoffice.app/Contents/Frameworks/office6/kso.framework/kso`

This document records the reverse-engineered structure and pseudocode for the
**table import** subsystem of WPS Office's .docx importer, recovered from the
macOS arm64 binary using radare2.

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
