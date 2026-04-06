# Native Field Vertical Slice (Initial)

This note opens the field vertical slice from the macOS arm64 build.
Not yet at implementation-grade pseudocode, but materially constrains
the field import chain.

Source binary:

- `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`

See also:

- `wps_native_parser/analysis/native-numbering-vertical-slice.md`
- `wps_native_parser/analysis/native-importer-pseudocode-tranche-1.md`

## Summary

1. The field manager is a lazy singleton at `[KTxDocumentImporter + 0xc8]`,
   allocated at size 0x50.
2. Its constructor connects to the **IProjectionFacetBroker** stage-2 system
   (`49fecaff-9d8f-44dd-afa2-16cbcc1235a6`), confirming that the previously
   tracked projection facet family is directly consumed by field import.
3. `AddField(int position, mso_word::FLT type, int flags)` creates a 0x38-byte
   field record and inserts it into the manager's internal vector.
4. The RTTI surface shows a rich field class hierarchy with specialized handlers.

## Field Manager

### _GetFieldManager Pseudocode

```cpp
// KTxDocumentImporter::_GetFieldManager(int createIfNeeded)
// @ wpsio:0x263038
void* KTxDocumentImporter::_GetFieldManager(int createIfNeeded) {
    void* mgr = this->m_fieldManager;  // [this + 0xc8]
    if (!mgr && createIfNeeded) {
        mgr = (void*)operator new(0x50);  // size 0x50
        FieldManager_ctor(mgr, this, this->m_importDoc);  // [this + 0x88]
        this->m_fieldManager = mgr;  // [this + 0xc8]
    }
    return mgr;
}
```

### Field Manager Constructor

```cpp
// FieldManager ctor @ wpsio:0x2cf0c0
// arg0 = this (size 0x50)
// arg1 = ownerImporter (KTxDocumentImporter*)
// arg2 = importDoc (IKTxImportDocument*)
void FieldManager_ctor(void* this_, void* owner, void* importDoc) {
    // Zero all fields
    memset(this_, 0, 0x30);  // via movi + stp q0,q0 + str q0

    this_->m_owner       = owner;       // [this + 0x48]
    this_->m_importDoc   = importDoc;   // [this + 0x38]

    // --- Query 1: get projection base ---
    // importDoc->vtable->QueryInterface(importDoc, &GUID_1, &outObj)
    // GUID_1 at data ref 0x2f4a4c (same family as numbering query)
    void* projBase = nullptr;
    importDoc->vtable->fn_0xc8(importDoc, &GUID_at_0x2f4a4c, &projBase);

    // --- Query 2: IProjectionFacetBroker (stage-2) ---
    // projBase->vtable->fn_0x20(projBase,
    //   GUID = 49fecaff-9d8f-44dd-afa2-16cbcc1235a6,
    //   &outFacetBroker)
    void* facetBroker = nullptr;
    projBase->vtable->fn_0x20(projBase,
        0x49fecaff9d8f44dd, 0xa6351235cc16a2af,  // GUID bytes
        &facetBroker);
    this_->m_facetBroker = facetBroker;  // [this + 0x30]

    // --- Query 3: get second interface ---
    // importDoc->vtable->fn_0xc8(importDoc, &GUID_2, &outObj2)
    // GUID_2 at data ref 0x2f1f68
    void* iface2 = nullptr;
    importDoc->vtable->fn_0xc8(importDoc, &GUID_at_0x2f1f68, &iface2);
    this_->m_iface2 = iface2;  // [this + 0x40]

    // Release temporary refs
    if (iface2)      iface2->vtable->Release(iface2);
    if (facetBroker) facetBroker->vtable->Release(facetBroker);
    if (projBase)    projBase->vtable->Release(projBase);
}
```

### Field Manager Layout

```
+0x00  [0x30 bytes zeroed]     — internal field storage / linked list
+0x18  vector<FieldRecord*>    — field record list (used by AddField)
+0x30  void*                   — IProjectionFacetBroker result
+0x38  void*                   — IKTxImportDocument* ref
+0x40  void*                   — second queried interface
+0x48  void*                   — KTxDocumentImporter* owner
```

## AddField

```cpp
// KTxDocumentImporter::AddField(int position, mso_word::FLT type, int flags)
// @ wpsio:0x262fd0
int KTxDocumentImporter::AddField(int position, mso_word::FLT type, int flags) {
    void* mgr = this->_GetFieldManager(1);  // create if needed
    void* textStream = this->_GetCurTextStream();
    int streamPos = GetCurrentPosition(textStream);  // sym.func.00286cb8

    // Tail-call into FieldManager::AddFieldRecord(mgr, streamPos,
    //   position, type, -1, flags)
    return mgr->AddFieldRecord(streamPos, position, type, -1, flags);
}
```

### Field Record Structure

```
// Allocated at size 0x38 in AddFieldRecord (sym.func.002cf360)
struct FieldRecord {
    int64_t  unknown_00;  // [+0x00] = -1 (via movi 0xffffffffffffffff)
    int32_t  unknown_08;  // [+0x08] = -1
    int32_t  fldType;     // [+0x0c] = FLT type
    int32_t  position;    // [+0x10] = position arg
    int32_t  flags;       // [+0x14] = flags arg
    void*    link_18;     // [+0x18] = nullptr
    int32_t  streamPos;   // [+0x20] = current stream position
    void*    link_28;     // [+0x28] = nullptr
    int32_t  status;      // [+0x30] = 0
};
```

## Field Class Hierarchy (RTTI)

From `wpsio.framework` RTTI strings:

### Import/Callback Infrastructure
```
KDocFieldHandler          — single field import handler
KDocFieldsHandler         — collection handler for fields
KDocFieldContext           — field import context
KDocFieldRgBeginHandler   — range begin handler
KDocFieldRgEndHandler     — range end handler
KImpDocFieldImportService — COM import service
                            (kbase::KComObject<KImpDocFieldImportService>)
IDocumentFieldData        — field data interface
KDocumentFieldData        — field data implementation
```

### Importer-Side (KTx* / KDx*)
```
KTxDocfieldStart          — field start marker (ctor + dtor only visible)
KTxDocfieldEnd            — field end marker (not in RTTI, but in method list)
_KDxFldSimpleOnPara       — inline fldSimple handler on paragraph
_KDxFldSimpleOnMath       — inline fldSimple handler on math content
```

### Field Type Implementations (KFld*)
```
KFldCommon                — common/generic field
KFldIgnore                — ignored field type
KFldShape                 — SHAPE field (for VML drawings)
KFldEmbedOle              — embedded OLE object field
KFldLinkOle               — linked OLE object field
_KFldOleObjectBase        — OLE object base class
KFldOleControl            — ActiveX OLE control
KFldHtmlControl           — HTML form control
KFldSpcial<FIELDTYPE=70>  — specialized field type 70
KFldSpcial<FIELDTYPE=71>  — specialized field type 71
KFldSpcial<FIELDTYPE=81>  — specialized field type 81
KFldSpcial<FIELDTYPE=83>  — specialized field type 83
```

### Export/Serialization
```
_KDyFldBase               — export base
_KDyFldCommon             — export common field
_KDyFldIgnore             — export ignored field
_KDyFldShape              — export SHAPE field
_KDyFldEmbedOle           — export embedded OLE
_KDyFldLinkOle            — export linked OLE
_KDyFldOleControl         — export OLE control
_KDyFldHtmlControl        — export HTML control
_KDyFldOleObjectBase      — export OLE base
_KDyFldSpcial<70..83>     — export specialized types
KDyDocField               — export doc field
KDyFieldExporter          — field exporter
KDyDocumentFieldsExporter — document-level field exporter
KExpDocFieldsRangeMap      — export range map
```

## Connection to IProjectionFacetBroker

The field manager constructor's query for
`49fecaff-9d8f-44dd-afa2-16cbcc1235a6` confirms that the stage-2
projection facet system (tracked separately in TASKS.md items 2-3) is a
**direct dependency of field import**.

This means the `IProjectionLookupFacet` token dictionary
(`HYPERLINK`, `EMBED`, `SHAPE`, `LINK`, `formtext`, `formcheckbox`,
`formdropdown`, `addin`) is the **field type resolution layer**:
field import uses it to map field instruction strings to numeric type codes.

## Next Steps (from initial analysis)

1. ~~Recover the field instruction parser~~ (done, sections 2 + 8 + 9)
2. ~~Map the `mso_word::FLT` enum values~~ (done, sections 1 + 7)
3. ~~Trace how the `IProjectionLookupFacet` token dictionary is consumed~~
   (done: field type resolver at `0x2cfda4` uppercases keyword,
   looks it up in 95-entry map built from name table at `0x39a7e0`;
   see section 8)
4. ~~Recover the field begin/end marker lifecycle~~ (done, section 4)
5. ~~Recover the form field property setters~~ (done, sections 3 + 10)

---

# Field Vertical Slice -- Deepening (2026-04-06)

## 1. `mso_word::FLT` / `kso_text::enumFIELDTYPE` Enum Values

The RTTI for `KFldSpcial<FIELDTYPE=N>` confirms the enum lives in
`kso_text::enumFIELDTYPE`. Values recovered from call sites and the
IProjectionLookupFacet token dictionary:

```
Decimal  Hex   OOXML / Usage               Evidence
-------  ----  -----------------------     --------
-1       0xFF  unknown / unresolved         default sentinel in AddField calls
 0       0x00  field-begin marker           dispatched when fldChar type==0
 1       0x01  field-separator marker       dispatched when fldChar type==1
 2       0x02  field-end marker             dispatched when fldChar type==2
49       0x31  EQ (equation/ruby)           0x21f28c: mov w2, 0x31 before AddField (ruby handler)
58       0x3A  EMBED                        token dictionary
70       0x46  formtext                     token dictionary + KFldSpcial<70>
71       0x47  formcheckbox                 token dictionary + KFldSpcial<71>
81       0x51  addin                        token dictionary + KFldSpcial<81>
83       0x53  formdropdown                 token dictionary + KFldSpcial<83>
88       0x58  HYPERLINK                    token dictionary + 0x21e1d8 & 0x2ccb8c: mov w2, 0x58
95       0x5F  SHAPE                        token dictionary
```

### FLT dispatch in the main handler (0x21d410)

The main field import handler at `sym.func.0021d410` reads the FldChar
type from `[fldChar + 4]` and dispatches:

```cpp
// @ wpsio:0x21d4d4
int fldCharType = fldChar->type;  // [fldChar + 4]
switch (fldCharType) {
    case 0:  // begin
        run->AddFieldBegin();
        break;
    case 1:  // separate
        run->AddFieldSep();
        break;
    case 2:  // end
        run->AddFieldEnd();
        break;
}
if (fldCharType == 0) {
    // Only on field-begin: resolve FLT and set properties
    int flt = fldChar->fltValue;  // [fldChar + 8], extracted from byte mask bit 1
    importer->AddField(flt, /*type=*/-1, /*flags=*/0);
    // ... then set form field properties based on FFData
}
```

## 2. Field Instruction Parser: WmlContentCallBack to AddField Chain

### kso.framework: XML Reader Side

The XML reader in kso parses `<w:fldChar>` and `<w:fldSimple>` elements:

```
kso symbol                                       address
------------------------------------------------ ----------
RunInnerContents::AddFldChar()                   0x0056ff30
WmlContents::AddFldSimple()                      0x00566214
FldSimple::GetFldSimplePr() const                0x00564d18
FldSimple::MakeContents()                        0x00564c88
FldSimple::MakeFldSimplePr()                     0x00564cc0
FldSimple::Count() const                         0x00564d20
FldSimple::GetAt(unsigned int) const             0x00564d30
FldChar::FldChar()                               0x0056dea4
FldChar::MakeFFData()                            0x0056df10
FldChar::MakeFldData()                           0x0056df60
```

#### FldChar layout (kso, size ~0x20)

```
struct FldChar {
    uint8_t  mask;        // [+0x00] bit flags
    uint32_t type;        // [+0x04] = 3 (default), 0=begin, 1=separate, 2=end
    void*    unknown_08;  // [+0x08]
    void*    ffData;      // [+0x10] FormFieldData* (lazy, via MakeFFData)
    void*    fldData;     // [+0x18] FldData* (lazy, via MakeFldData)
};
```

#### FormFieldData layout (kso, size 0x50)

Created by `FldChar::MakeFFData()` which calls `operator new(0x50)`.
Has sub-object factories:

```
FormFieldData::MakeTextInput()    -- text form field data
FormFieldData::MakeCheckBox()     -- checkbox form field data
FormFieldData::MakeDDList()       -- dropdown list form field data
FormFieldData::MakeHelpText()     -- help text
FormFieldData::MakeStatusText()   -- status text
```

### wpsio.framework: Importer Side

#### Main dispatch: sym.func.0021d410 (field char handler)

Called from `sym.func.00212f00` (the Run content dispatcher) at
`0x213430`. The Run dispatcher iterates `RunInnerContents` items and
dispatches by type. For field chars:

```cpp
// sym.func.0021d410 @ wpsio:0x21d410
// args: x0 = KTxDocumentImporter*, x1 = FldChar*, x2 = KTxRun*
void HandleFldChar(KTxDocumentImporter* imp, FldChar* fldChar, KTxRun* run) {
    if (!fldChar || !(fldChar->mask & 1)) return;

    // dispatch field begin/sep/end characters
    int type = fldChar->type;     // [fldChar + 4]
    if (type == 0)      run->AddFieldBegin();    // 0x28d9e0
    else if (type == 1) run->AddFieldSep();      // 0x28daec
    else if (type == 2) run->AddFieldEnd();      // 0x28dbf8

    if (type != 0) return;  // only process properties on field-begin

    int flt = (fldChar->mask & 2) ? fldChar->fltValue : 0;  // [fldChar+8]
    imp->AddField(flt, -1, 0);

    // Process FFData if present
    FFData* ffData = fldChar->ffData;  // [fldChar + 0x10]
    if (ffData) {
        processFFData(imp, fldChar, ffData);
    }
}
```

#### FldSimple handler: sym.func.0021ddfc

```cpp
// sym.func.0021ddfc @ wpsio:0x21ddfc
// Called from _KDxFldSimpleOnPara and _KDxFldSimpleOnMath contexts
void HandleFldSimple(KTxDocumentImporter* imp, FldSimple* fldSimple) {
    if (!fldSimple) return;
    FldSimplePr* pr = fldSimple->GetFldSimplePr();
    if (!pr || !(pr->mask & 4)) return;

    // Emit synthetic field begin/sep/end sequence
    KTxRun* run = imp->vtable->GetRun(imp);
    run->AddFieldBegin();                     // 0x28d9e0

    // Extract and set instruction text from FldSimplePr
    run2 = imp->vtable->GetRun(imp);
    char16_t* instrText = extractString(pr, 0x10);
    run2->vtable->SetText(run2, instrText);   // vtable[0x10]

    run3 = imp->vtable->GetRun(imp);
    run3->AddFieldSep();                      // 0x28daec

    int flt = (pr->mask & 2) ? pr->fltValue : 0;  // [pr + 8]
    imp->AddField(flt, -1, 0);

    // Process FldSimple contents recursively
    imp->ProcessFldSimpleContents(fldSimple);

    // Emit field end
    run4 = imp->vtable->GetRun(imp);
    run4->AddFieldEnd();                      // 0x28dbf8
}
```

### RTTI for _KDxFldSimple hierarchy

```
_KDxFldSimple           -- base class (RTTI @ 0x30e64f)
_KDxFldSimpleOnPara     -- paragraph-level fldSimple (RTTI @ 0x30e662)
_KDxFldSimpleOnMath     -- math-level fldSimple (RTTI @ 0x30e678)
```

## 3. Form Field Property Setters

All four form field property setters follow the same pattern:
1. Get FieldManager via `_GetFieldManager(1)`
2. Get current text stream via `_GetCurTextStream()`
3. Tail-call into the FieldManager's internal property setter

### SetFormFieldCommonProp (0x263094)

```cpp
// KTxDocumentImporter::SetFormFieldCommonProp(uint formType, uint propId,
//   unsigned long value, uint streamIndex)
// @ wpsio:0x263094
// Tail-calls: FieldManager::_SetFormFieldCommonProp @ 0x2cf640
void SetFormFieldCommonProp(uint formType, uint propId, ulong value, uint idx) {
    void* mgr = _GetFieldManager(1);
    void* stream = _GetCurTextStream();
    mgr->_SetFormFieldCommonProp(stream, formType, propId, value, idx);
}
```

**Property ID constants (w2 = propId)** recovered from call sites in
`sym.func.0021d410`:

```
propId  Hex   Description                                        formType
------  ----  ------------------------------------------------   --------
0x12    18    calcOnExit (bool)                                  any (0/1/2)
0x13    19    maxLength                                          any (0/1/2)
0x14    20    enabled (bool, from StatusText enabled flag)       any (0/1/2)
0x15    21    statusText enabled flag (bool)                     any (0/1/2)
0x16    22    name (string, from FFData.name)                    any (0/1/2)
0x17    23    helpText (string, from FFData.helpText)            any (0/1/2)
0x18    24    statusText (string, from FFData.entryMacro)        any (0/1/2)
0x19    25    helpText string content (from HelpText object)     any (0/1/2)
0x1a    26    entryMacro (string)                                any (0/1/2)
```

**formType values** passed as w1:
- `0` = checkbox form field
- `1` = checkbox form field (also used for dropdown in some paths)
- `2` = dropdown form field

The internal handler at `0x2cf640` dispatches on `propId - 0x12`:

```cpp
// FieldManager::_SetFormFieldCommonProp @ 0x2cf640
// switch (propId - 0x12), 9 cases
// Queries IProjectionFacetBroker to find the form field interface, then
// dispatches to the appropriate vtable slot:
//
//   case 0 (0x12): vtable[0x98]   -- calcOnExit
//   case 1 (0x13): vtable[0xa8]   -- maxLength
//   case 2 (0x16): vtable[0xd8]   -- name (string, len)
//   case 3 (0x17): vtable[0xf8]   -- helpText (string, len)
//   case 4 (0x16): vtable[0xb8]   -- name string setter
//   case 5 (0x17): vtable[0xc8]   -- helpText string setter
//   case 6 (0x18): vtable[0xe8]   -- statusText (string, len)
//   case 7 (0x19): vtable[0x108]  -- helpText content setter
//   case 8 (0x1a): vtable[0x118]  -- entryMacro (string, len)
```

### SetTextFormFieldProp (0x2630fc)

```cpp
// KTxDocumentImporter::SetTextFormFieldProp(uint propId, ulong value, uint idx)
// @ wpsio:0x2630fc
// Tail-calls: FieldManager::_SetTextFormFieldProp @ 0x2cf830
```

**Property ID constants** from call sites:

```
propId  Hex   Description                              Evidence
------  ----  ---------------------------------------- --------
1       0x01  maxLength (int)                          0x21dbdc
2       0x02  textType (enum, via lookup table)        0x21dc10
3       0x03  defaultValue (string)                    0x21daa0
4       0x04  format (string)                          0x21dbb4
5       0x05  defaultValue from run content (string)   0x21dc3c
```

The internal handler at `0x2cf830` dispatches on `propId - 1`:

```cpp
// FieldManager::_SetTextFormFieldProp @ 0x2cf830
// switch (propId - 1), 5 cases:
//   case 0 (propId=1): vtable[0x178]  -- set int value (maxLength)
//   case 1 (propId=2): vtable[0x148]  -- set int value (textType)
//   case 2 (propId=3): vtable[0x158]  -- set string (defaultValue, len)
//   case 3 (propId=4): vtable[0x188]  -- set string (format, len)
//   case 4 (propId=5): vtable[0x168]  -- set string (default from run, len)
```

#### Text format type resolution

The text format string at `[textFormData + 0x18]` is compared against
known format names using `_Xu2_stricmp`:

```
String (UTF-16LE)       Address      Maps to propId=4 format string
-------------------     ----------   --------------------------------
"uppercase"             0x3981f2     "UPPERCASE"
"lowercase"             0x39820c     "lowercase"
"first capital"         0x398226     "First capital"
"title case"            0x398252     "Title case"
```

If no match, the raw string from `[textFormData + 0x18]` is passed directly.

#### Text type enum (textType propId=2)

The text type value is looked up from a table at `0x30e6d0`:

```
textFormData->type (1-indexed)   table value   Meaning
-----------------------------    -----------   -------
1                                3             regular text
2                                4             number
3                                2             date
4                                1             current date
5                                0             current time
```

### SetCheckBoxFormFieldProp (0x26315c)

```cpp
// KTxDocumentImporter::SetCheckBoxFormFieldProp(uint propId, ulong value, uint idx)
// @ wpsio:0x26315c
// Tail-calls: FieldManager::_SetCheckBoxFormFieldProp @ 0x2cf9a8
```

**Property ID constants:**

```
propId  Hex   Description                              Evidence
------  ----  ---------------------------------------- --------
8       0x08  checked (bool/int, with 0x80000000 flag) 0x21d690
9       0x09  sizeAuto (bool from FFData bit 3)        0x21d56c
10      0x0a  size (int from FFData + 0xc)             0x21d588
```

The internal handler at `0x2cf9a8` dispatches on `propId - 8`:

```cpp
// FieldManager::_SetCheckBoxFormFieldProp @ 0x2cf9a8
// switch (propId - 8), 3 cases:
//   case 0 (propId=8):  vtable[0x148]  -- set checked value
//   case 1 (propId=9):  vtable[0x158]  -- set sizeAuto
//   case 2 (propId=10): vtable[0x168]  -- set size
```

### SetDropDownFormFieldProp (0x2631bc)

```cpp
// KTxDocumentImporter::SetDropDownFormFieldProp(uint propId, ulong value, uint idx)
// @ wpsio:0x2631bc
// Tail-calls: FieldManager::_SetDropDownFormFieldProp @ 0x2cfaa8
```

**Property ID constants:**

```
propId  Hex   Description                              Evidence
------  ----  ---------------------------------------- --------
13      0x0d  listEntry (string, iterated)             0x21d618
14      0x0e  result / selectedIndex (int)             0x21d668
15      0x0f  default (int)                            0x21d64c
```

The internal handler at `0x2cfaa8` dispatches on `propId - 0xd`:

```cpp
// FieldManager::_SetDropDownFormFieldProp @ 0x2cfaa8
// switch (propId - 0xd), 3 cases:
//   case 0 (propId=0xd):  -- add listEntry (string)
//       Uses vtable[0x148] to get list, then vtable[0xc8] to append item
//   case 1 (propId=0xe):  vtable[0x158]  -- set selectedIndex
//   case 2 (propId=0xf):  vtable[0x168]  -- set default
```

### SetAddInData (0x26321c)

```cpp
// KTxDocumentImporter::SetAddInData(char16_t const*, unsigned int)
// @ wpsio:0x26321c
// Tail-calls: FieldManager::_SetAddInData @ 0x2cfc04
```

Called after `addIn` field data is decoded from FldChar's field data
content. The data is extracted from a QByteArray, re-encoded, and passed
as a UTF-16 string.

## 4. Field Begin/End Marker Lifecycle

### Marker allocation hierarchy

The field begin/end markers are allocated through the KTxDocumentImporter
wrapper and stored in the document's internal text stream.

```
KTxDocumentImporter.m_docfieldManager = [this + 0xe0]
```

#### NewDocfieldStart (0x262a64)

```cpp
// @ wpsio:0x262a64
KTxDocfieldStart* KTxDocumentImporter::NewDocfieldStart() {
    void* docfieldMgr = this->m_docfieldManager;  // [this + 0xe0]
    return docfieldMgr->AllocStart();              // tail-call to 0x2a25b0
}
// AllocStart @ 0x2a25b0:
//   KTxDocfieldStart* obj = new (0x28) KTxDocfieldStart;
//   KTxDocfieldStart_ctor(obj);  // @ 0x294c7c -> 0x294c0c
//   return obj;
```

#### NewDocfieldEnd (0x262a6c)

```cpp
// @ wpsio:0x262a6c
KTxDocfieldEnd* KTxDocumentImporter::NewDocfieldEnd() {
    void* docfieldMgr = this->m_docfieldManager;  // [this + 0xe0]
    return docfieldMgr->AllocEnd();                // tail-call to 0x2a25f4
}
// AllocEnd @ 0x2a25f4:
//   KTxDocfieldEnd* obj = new (8);
//   obj->ptr = nullptr;
//   WStr_ctor(obj);  // initialize WStr at obj
//   return obj;
```

#### KTxDocfieldStart structure (size 0x28)

Destructor at `0x294c80` destroys three WStr members:

```
struct KTxDocfieldStart {
    WStr  field0;     // [+0x00] -- destroyed last (base WStr)
    WStr  field1;     // [+0x08] -- destroyed second
    WStr  field2;     // [+0x10] -- destroyed first
    // remaining 0x18 bytes: other data
};
```

#### KTxDocfieldEnd structure (size 8)

```
struct KTxDocfieldEnd {
    void* ptr;        // [+0x00] -- set to nullptr on alloc
    // WStr initialized at [+0x00] (reuses the pointer slot)
};
```

#### AddDocfieldStart (0x2629bc)

```cpp
// @ wpsio:0x2629bc
void KTxDocumentImporter::AddDocfieldStart(KTxDocfieldStart* start) {
    void* stream = _GetCurTextStream();
    int paraCount = GetParaCount(stream);      // @ 0x286cc0
    int position  = GetCurrentPosition(stream); // @ 0x286cb8
    void* docfieldMgr = this->m_docfieldManager;  // [this + 0xe0]
    docfieldMgr->InsertStart(start, paraCount, position);
    // tail-call to 0x2a266c which allocates a 0x18-byte record
    // and inserts into the docfield manager's array at
    // slot [paraCount * 0x28 + base]
}
```

#### AddDocfieldEnd (0x262a10)

```cpp
// @ wpsio:0x262a10
void KTxDocumentImporter::AddDocfieldEnd(KTxDocfieldEnd* end) {
    void* stream = _GetCurTextStream();
    int paraCount = GetParaCount(stream);
    int position  = GetCurrentPosition(stream);
    void* docfieldMgr = this->m_docfieldManager;  // [this + 0xe0]
    docfieldMgr->InsertEnd(end, paraCount, position);
}
```

#### DelDocfieldStart (0x262a74) / DelDocfieldEnd (0x262a7c)

```cpp
// @ wpsio:0x262a74
void KTxDocumentImporter::DelDocfieldStart(KTxDocfieldStart** pStart) {
    // this is a no-op (just `ret`) -- the pointer is cleaned up elsewhere
    // The implementation at 0x2a25f0 is a single `ret` instruction
}

// @ wpsio:0x262a7c
void KTxDocumentImporter::DelDocfieldEnd(KTxDocfieldEnd** pEnd) {
    void* docfieldMgr = this->m_docfieldManager;  // [this + 0xe0]
    docfieldMgr->FreeEnd(pEnd);  // tail-call to 0x2a2638
}
// FreeEnd @ 0x2a2638:
//   if (!*pEnd) return;
//   WStr_dtor((*pEnd)->str);    // destroy the WStr
//   operator delete(*pEnd);     // free the 8-byte allocation
//   *pEnd = nullptr;
```

### Complete field begin/end lifecycle (from 0x21891c / 0x2189c8)

```cpp
// Field begin lifecycle @ wpsio:0x21891c
void ProcessFieldBeginMarker(KTxDocumentImporter* imp, FldChar* fldChar) {
    if (!fldChar) return;
    uint8_t mask = fldChar->mask;
    if ((0x11 & ~mask) != 0) return;  // require bits 0 and 4

    FieldContext ctx;
    ctx.Init(imp, /*create=*/1, /*flags=*/0);     // @ 0x263618

    KTxDocfieldStart* start = imp->NewDocfieldStart();
    KTxDocfieldStart** pStart = &localVar;
    *pStart = start;

    imp->PopulateFieldStart(fldChar, start);       // @ 0x214af0
    imp->AddDocfieldStart(start);
    imp->DelDocfieldStart(pStart);  // cleanup (no-op for start)

    ctx.Destroy();                                  // @ 0x26369c
}

// Field end lifecycle @ wpsio:0x2189c8
void ProcessFieldEndMarker(KTxDocumentImporter* imp, FldChar* fldChar) {
    if (!fldChar) return;
    if (!(fldChar->mask & 1)) return;  // require bit 0

    FieldContext ctx;
    ctx.Init(imp, /*create=*/1, /*flags=*/0);

    KTxDocfieldEnd* end = imp->NewDocfieldEnd();
    KTxDocfieldEnd** pEnd = &localVar;
    *pEnd = end;

    imp->PopulateFieldEnd(fldChar, end);           // @ 0x214b94
    imp->AddDocfieldEnd(end);
    imp->DelDocfieldEnd(pEnd);  // frees the end marker

    ctx.Destroy();
}
```

### Callers of the lifecycle functions

The lifecycle functions are called from:
- `KTxParagraph::AddDocfieldStart(KTxDocumentImporter*)` @ `0x289980`
- `KTxParagraph::AddDocfieldEnd(KTxDocumentImporter*)` @ `0x289aa4`
- `KTxMathContents::AddDocfieldStart(KTxDocumentImporter*)` @ `0x26ab48`
- `KTxMathContents::AddDocfieldEnd(KTxDocumentImporter*)` @ `0x26ac6c`
- The field marker handlers at `0x21891c` / `0x2189c8`

## 5. kso.framework Field-Related Reader Exports

### WmlContentCallBack vtable methods (kso, vtable @ 0x019b9d08)

`WmlContentCallBack` is the central callback interface from the XML
reader to the importer. It does NOT have explicit field-begin/end methods
-- instead, fields arrive as structural content via `AddParagraph` which
contains `Run` objects with `FldChar` / `FldSimple` inner content items.

Key methods:

```
kso symbol                                              address
------------------------------------------------------  ----------
WmlContentCallBack::AddParagraph(WmlParagraph)          0x005c695c
WmlContentCallBack::AddTable(WmlTable)                  0x005c6964
WmlContentCallBack::AddBookmarkStart(WmlBookmarkStart)  0x005c697c
WmlContentCallBack::AddBookmarkEnd(WmlBookmarkEnd)      0x005c6984
WmlContentCallBack::AddIns(WmlInsDel)                   0x005c6994
WmlContentCallBack::AddDel(WmlInsDel)                   0x005c699c
WmlContentCallBack::AddPermStart(WmlPermStart)          0x005c696c
WmlContentCallBack::AddPermEnd(WmlPermEnd)              0x005c6974
WmlContentCallBack::AddCommentRangeStart(...)           0x005c69bc
WmlContentCallBack::AddCommentRangeEnd(...)             0x005c69c4
WmlContentCallBack::AddSdtBlock(WmlSdtBlock)            0x005c69dc
WmlContentCallBack::AddBackGround(WmlBackground)        0x005c69d4
WmlContentCallBack::AddLastSectionPr(SectPr)            0x005c69cc
WmlContentCallBack::AddAltChunk(AltChunk)               0x005c69b4
WmlContentCallBack::AddAlterContent(AlternativeContent) 0x005c698c
WmlContentCallBack::EnterDocument()                     0x005c6a48
WmlContentCallBack::LeaveDocument()                     0x005c6a4c
WmlContentCallBack::EnterComment(WmlComment)            0x005c6a00
WmlContentCallBack::LeaveComment()                      0x005c6a08
WmlContentCallBack::EnterFootnote(WmlFootnote)          0x005c6a20
WmlContentCallBack::LeaveFootnote()                     0x005c6a30
WmlContentCallBack::EnterEndnote(WmlEndnote)            0x005c6a28
WmlContentCallBack::LeaveEndnote()                      0x005c6a38
WmlContentCallBack::EnterHeaderFooter()                 0x005c6a40
WmlContentCallBack::LeaveHeaderFooter()                 0x005c6a44
WmlContentCallBack::EnterComments()                     0x005c6a18
WmlContentCallBack::LeaveComments()                     0x005c6a1c
WmlContentCallBack::GetNextParagraph()                  0x005c69f0
WmlContentCallBack::GetLastSectionPr()                  0x005c69f8
WmlContentCallBack::AddDocpart(WmlDocpart)              0x005c6a50
WmlContentCallBack::~WmlContentCallBack()               0x005c6950
```

### FldSimple reader model (kso)

```
kso symbol                                          address
--------------------------------------------------  ----------
FldSimple::FldSimple()                              0x00564c2c
FldSimple::~FldSimple()                             0x00564c3c
FldSimple::MakeContents()                           0x00564c88
FldSimple::MakeFldSimplePr()                        0x00564cc0
FldSimple::GetFldSimplePr() const                   0x00564d18
FldSimple::Count() const                            0x00564d20
FldSimple::GetAt(unsigned int) const                0x00564d30
FldSimplePr::Masker::Masker()                       0x00564c24
```

### FldChar reader model (kso)

```
kso symbol                                          address
--------------------------------------------------  ----------
FldChar::FldChar()                                  0x0056dea4
FldChar::~FldChar()                                 0x0056debc
FldChar::MakeFFData()                               0x0056df10
FldChar::MakeFldData()                              0x0056df60
FldChar::Masker::Masker()                           0x0056de9c
RunInnerContents::AddFldChar()                      0x0056ff30
```

### Part readers that consume WmlContentCallBack (kso)

```
kso symbol                                          address
--------------------------------------------------  ----------
WordMainPart::Read(WmlContentCallBack*, ...)        0x005cc4ac
WordMainPart::Persist(WmlContentCallBack*)          0x005cc8cc
WmlHdrFtrPart::Read(WmlContentCallBack*)            0x005c7f20
WmlCommentsPart::Read(WmlContentCallBack*)          0x005c7b34  (extended)
WmlCommentsPart::Read(WmlContentCallBack*)          0x005c7a2c
WmlFootnotesPart::Read(WmlContentCallBack*)         0x005c7c50
WmlEndnotesPart::Read(WmlContentCallBack*)          0x005c7db8
WmlCommentsExtendedPart::Read(WmlContentCallBack*)  0x005c7b34
```

### vml::KVmlOleData field codes (kso)

```
kso symbol                                          address
--------------------------------------------------  ----------
vml::KVmlOleData::SetFieldCodes(WStr const&)        0x0066bd78
vml::KVmlOleData::FieldCodes() const                0x0066bd80
```

### Handler constructors (kso)

```
DocumentHandler(WmlContentCallBack*, OpenXmlPart const*)    0x005c3214
HdrFtrHandler(WmlContentCallBack*, OpenXmlPart const*)      0x005c43cc
CommentHandler(WmlContentCallBack*, OpenXmlPart const*)     0x005c4634
CommentExHandler(WmlContentCallBack*, OpenXmlPart const*)   0x005c4a0c
EndnoteHandler(WmlContentCallBack*, OpenXmlPart const*)     0x005c53f4
FootnoteHandler(WmlContentCallBack*, OpenXmlPart const*)    0x005c4ea4
```

## 6. Run Content Marker Constants

The `KTxRun::AddFieldBegin/Sep/End` functions create 0x18-byte run
content items and push them into the run's content vector:

```cpp
// KTxRun::AddFieldBegin() @ 0x28d9e0
struct RunItem { int type; int _pad; void* data; };
// type = 0xb (11) for field begin
// type = 0xc (12) for field separator
// type = 0xd (13) for field end
// data = nullptr for all three
```

```
RunItem.type   Constant   Meaning
-----------    --------   -------
11             0x0b       field begin marker
12             0x0c       field separator marker
13             0x0d       field end marker
```

## Summary of Address Map

| Function | Address | Notes |
|---|---|---|
| `HandleFldChar` (main field handler) | `0x21d410` | dispatches begin/sep/end + FFData |
| `HandleFldSimple` | `0x21ddfc` | synthetic begin/instrText/sep/end |
| `HandleHyperlink` | `0x21e1ac` | FLT=0x58, builds ` HYPERLINK` instr |
| `HandleRuby` | `0x21f1bc` | FLT=0x31 (EQ field) |
| `HandleHyperlinkPptx` | `0x2ccb28` | FLT=0x58, from TextRunPr |
| `FieldBeginLifecycle` | `0x21891c` | New+Add+Del DocfieldStart |
| `FieldEndLifecycle` | `0x2189c8` | New+Add+Del DocfieldEnd |
| `NewDocfieldStart` | `0x262a64` | alloc 0x28 KTxDocfieldStart |
| `NewDocfieldEnd` | `0x262a6c` | alloc 8 KTxDocfieldEnd |
| `AddDocfieldStart` | `0x2629bc` | insert into docfield manager |
| `AddDocfieldEnd` | `0x262a10` | insert into docfield manager |
| `DelDocfieldStart` | `0x262a74` | no-op (ret) |
| `DelDocfieldEnd` | `0x262a7c` | free end marker |
| `SetFormFieldCommonProp` | `0x263094` | -> `0x2cf640` |
| `SetTextFormFieldProp` | `0x2630fc` | -> `0x2cf830` |
| `SetCheckBoxFormFieldProp` | `0x26315c` | -> `0x2cf9a8` |
| `SetDropDownFormFieldProp` | `0x2631bc` | -> `0x2cfaa8` |
| `SetAddInData` | `0x26321c` | -> `0x2cfc04` |
| `KTxRun::AddFieldBegin` | `0x28d9e0` | type=0xb |
| `KTxRun::AddFieldSep` | `0x28daec` | type=0xc |
| `KTxRun::AddFieldEnd` | `0x28dbf8` | type=0xd |

---

# Field Vertical Slice -- Further Deepening (2026-04-06b)

## 7. Complete mso_word::FLT / kso_text::enumFIELDTYPE Enum

### Field type keyword name table

A UTF-16 string table at `0x39a7e0`--`0x39b358` contains all 95 field
type keyword names in order. These appear in both mixed-case (OOXML
element style) and all-caps (MS Word field instruction style) forms.
The all-caps duplicate list starts at `0x39adba`.

The field type resolver function at `0x2cfda4` extracts the first word
from a field instruction string, uppercases it with `_Xu2_strupr`, and
looks it up in a 95-entry ordered map (initialized at `0x2d1a48` with
`w2 = 0x5f = 95` entries). The result `[match + 0x28]` gives the
numeric `enumFIELDTYPE` value. This value is stored at `[FieldRecord + 0xc]`.

### Recovered FLT table (95 entries)

The ordering in the name table, cross-referenced with the MS Word binary
format (MS-DOC FLT) and the known token dictionary values, yields:

```
FLT  Hex   Field Keyword           Category
---  ----  ----------------------  -------------------
  1  0x01  Bookmark                internal marker
  2  0x02  (unused)                (gap)
  3  0x03  Ref                     reference
  4  0x04  XE                      index entry
  5  0x05  FootnoteRef             reference
  6  0x06  Set                     variable
  7  0x07  If                      logic
  8  0x08  Index                   index
  9  0x09  TC                      TOC entry
 10  0x0a  StyleRef                reference
 11  0x0b  DocRef (unused alias)   reference
 12  0x0c  Seq                     numbering
 13  0x0d  TOC                     table of contents
 14  0x0e  Info                    document property
 15  0x0f  Title                   document property
 16  0x10  Subject                 document property
 17  0x11  Author                  document property
 18  0x12  Keywords                document property
 19  0x13  Comments                document property
 20  0x14  LastSavedBy             document property
 21  0x15  CreateDate              date/time
 22  0x16  SaveDate                date/time
 23  0x17  PrintDate               date/time
 24  0x18  RevNum                  document property
 25  0x19  EditTime                date/time
 26  0x1a  NumPages                document property
 27  0x1b  NumWords                document property
 28  0x1c  NumChars                document property
 29  0x1d  FileName                document property
 30  0x1e  Template                document property
 31  0x1f  Date                    date/time
 32  0x20  Time                    date/time
 33  0x21  Page                    page numbering
 34  0x22  = (eq formula)          calculation
 35  0x23  Quote                   literal text
 36  0x24  Include (deprecated)    include
 37  0x25  PageRef                 reference
 38  0x26  Ask                     user input
 39  0x27  Fillin                  user input
 40  0x28  Data (Database)         mail merge
 41  0x29  Next                    mail merge
 42  0x2a  NextIf                  mail merge
 43  0x2b  SkipIf                  mail merge
 44  0x2c  MergeRec                mail merge
 45  0x2d  DDERef (deprecated)     DDE
 46  0x2e  DDEAutoRef (deprecated) DDE
 47  0x2f  Glossary (deprecated)   autotext
 48  0x30  Print                   print
 49  0x31  EQ                      equation
 50  0x32  GotoButton              navigation
 51  0x33  MacroButton             macro
 52  0x34  AutoNumOut              auto-number
 53  0x35  AutoNumLgl              auto-number
 54  0x36  AutoNum                 auto-number
 55  0x37  (reserved/TIFF?)        (unused)
 56  0x38  Link                    OLE link
 57  0x39  Symbol                  special char
 58  0x3a  EMBED                   OLE embed
 59  0x3b  MergeField              mail merge
 60  0x3c  UserName                user info
 61  0x3d  UserInitials            user info
 62  0x3e  UserAddress             user info
 63  0x3f  BarCode                 barcode
 64  0x40  DocVariable             variable
 65  0x41  Section                 section
 66  0x42  SectionPages            section
 67  0x43  IncludePicture          include
 68  0x44  IncludeText             include
 69  0x45  FileSize                document property
 70  0x46  FormText                form field (KFldSpcial<70>)
 71  0x47  FormCheckBox            form field (KFldSpcial<71>)
 72  0x48  NoteRef                 reference
 73  0x49  TOA                     table of authorities
 74  0x4a  TA                      TOA entry
 75  0x4b  MergeSeq                mail merge
 76  0x4c  (reserved/Macro?)       (unused)
 77  0x4d  Private                 private data
 78  0x4e  Database                database
 79  0x4f  AutoText                autotext
 80  0x50  Compare                 logic
 81  0x51  Addin                   addin (KFldSpcial<81>)
 82  0x52  Subscriber (deprecated) subscriber
 83  0x53  FormDropDown            form field (KFldSpcial<83>)
 84  0x54  Advance                 formatting
 85  0x55  DocProperty             document property
 86  0x56  (Empty placeholder)     (unused)
 87  0x57  (reserved)              (unused)
 88  0x58  HYPERLINK               hyperlink
 89  0x59  AutoTextList            autotext
 90  0x5a  ListNum                 numbering
 91  0x5b  HtmlCtrl (OCX)          HTML control
 92  0x5c  BiDiOutline             bidi
 93  0x5d  AddressBlock            mail merge
 94  0x5e  GreetingLine            mail merge
 95  0x5f  SHAPE                   drawing shape
```

**Verification against known values:**
- formtext = 0x46 = 70: position 70 in table, confirmed by `KFldSpcial<FIELDTYPE=70>`
- formcheckbox = 0x47 = 71: position 71, confirmed by `KFldSpcial<FIELDTYPE=71>`
- addin = 0x51 = 81: position 81, confirmed by `KFldSpcial<FIELDTYPE=81>`
- formdropdown = 0x53 = 83: position 83, confirmed by `KFldSpcial<FIELDTYPE=83>`
- EMBED = 0x3a = 58: position 58, confirmed by token dictionary
- HYPERLINK = 0x58 = 88: position 88, confirmed by `mov w2, 0x58` at `0x21e1d8`
- SHAPE = 0x5f = 95: position 95, confirmed by token dictionary
- EQ = 0x31 = 49: position 49, confirmed by `mov w2, 0x31` at `0x21f28c` (ruby handler)

### FLT-to-KFld handler class mapping

```
FLT range         Handler class        Notes
-----------        -----------------   ----------------------------
70 (formtext)      KFldSpcial<70>      form field: text input
71 (formcheckbox)  KFldSpcial<71>      form field: checkbox
81 (addin)         KFldSpcial<81>      addin data
83 (formdropdown)  KFldSpcial<83>      form field: dropdown
58 (EMBED)         KFldEmbedOle        embedded OLE objects
56 (Link)          KFldLinkOle         linked OLE objects
95 (SHAPE)         KFldShape           VML drawing shapes
91 (HtmlCtrl)      KFldHtmlControl     HTML form controls
(any OLE control)  KFldOleControl      ActiveX controls
(all others)       KFldCommon          generic field handling
(ignored types)    KFldIgnore          suppressed field types
```

## 8. Field Type Resolver (detailed pseudocode)

### sym.func.002cfda4 -- ResolveFieldType

This function reads the field instruction text from a FieldRecord,
extracts the first keyword, uppercases it, and looks it up in a static
map to determine the FLT type code.

```cpp
// @ wpsio:0x2cfda4
// x0 = IProjectionFacetBroker*
// x1 = textStream
// x2 = FieldRecord*
// returns: FLT type code (stored at [FieldRecord + 0xc])
int ResolveFieldType(void* facetBroker, void* textStream, FieldRecord* rec) {
    if (!rec) return 0;

    int fldType = rec->fldType;   // [rec + 0xc]
    if (fldType != -1) return fldType;  // already resolved

    int startPos = rec->unknown_00;  // [rec + 0x00]
    if (startPos == -1) return -1;

    int endPos = rec->position;  // [rec + 0x04]
    if (endPos == -1) {
        endPos = GetStreamLength(textStream);
    }

    int instrLen = endPos - startPos + 1;
    char16_t* instrBuf = new char16_t[instrLen];
    bzero(instrBuf, instrLen * 2);

    // Read field instruction characters from stream
    // via facetBroker->vtable[0x80](facetBroker, startPos, endPos, instrBuf, &outLen)
    facetBroker->ReadText(startPos, endPos, instrBuf, &outLen);

    // Parse the instruction text to extract tokens
    InstrParser parser;
    parser.Init(instrBuf, outLen);
    parser.Parse();

    // Check the first character of the parsed instruction
    char16_t firstChar = parser.GetFirstChar();

    // Strip leading field-begin (0x0b) and field-end (0x0d) markers
    // from the instruction string
    parser.SkipLeadingMarkers();
    parser.SkipTrailingMarkers();

    // Extract the keyword (first non-switch word)
    WStr keyword = parser.ExtractKeyword();

    // Uppercase the keyword
    BSTR bstrKeyword = SysAllocStringLen(keyword.data, keyword.len);
    _Xu2_strupr(bstrKeyword);

    // Look up in the static field type map
    // Map is initialized once (guard-protected) at 0x2d008c
    // with 95 entries from the field name table
    static FieldTypeMap s_fieldTypeMap;
    if (!s_fieldTypeMap.initialized) {
        // s_fieldTypeMap.Init(nameTable, 0x5f /*95 entries*/);
        // @ 0x2d1a48
        // Each entry: { WStr name, int32_t typeId }
        // nameTable @ [0x40e000 + 0xf30]
    }

    auto it = s_fieldTypeMap.Find(bstrKeyword);
    int resolvedType;
    if (it != s_fieldTypeMap.end()) {
        resolvedType = it->typeId;  // [match + 0x28]
    } else {
        resolvedType = 0;  // unknown field type
    }

    SysFreeString(bstrKeyword);
    parser.Cleanup();
    rec->fldType = resolvedType;  // store at [rec + 0xc]
    delete[] instrBuf;
    return resolvedType;
}
```

### sym.func.002cfd4c -- ResolveFieldTypeWithStatus

Wraps `ResolveFieldType` and also updates the record status:

```cpp
// @ wpsio:0x2cfd4c
void ResolveFieldTypeWithStatus(FieldMgr* mgr, void* textStream, int status) {
    FieldRecord* rec = mgr->FindRecord(textStream, 0 /*no remove*/);
    if (!rec) return;

    void* facetBroker = mgr->m_facetBroker;  // [mgr + 0x30] (?)
    int flt = ResolveFieldType(facetBroker, textStream, rec);

    if (flt == 0x38) {  // 56 = Link (OLE link)
        rec->status = status;  // [rec + 0x30]
    }
}
```

## 9. Field Instruction Text Parser (detailed)

### sym.func.002d05e8 -- ParseFieldInstruction

This function tokenizes the field instruction text. It extracts the
field keyword, switches (\\@, \\*, \\#), and arguments.

```cpp
// @ wpsio:0x2d05e8
// x0 = InstrParser (output struct at sp+0x30, size ~0xd0)
// x1 = instrBuf (char16_t*)
// x2 = instrLen
void ParseFieldInstruction(InstrParser* parser, char16_t* instrBuf, int instrLen) {
    // Clear and init the parser output structure
    // parser has fields at offsets:
    //   0x10: tokenized words (WStr)
    //   0x28: switch arguments
    //   0x40: state/flags
    //   0x48: current token
    //   0x58: switch \\@ argument (date format)
    //   0x68: switch \\# argument (numeric format)
    //   0x88: parsed parameter accumulator
    //   0x98: switch \\* argument (format switch)
    //   0xa0: ... additional accumulators
    //   0xb8: ... additional accumulators
    //   0xd0: final output

    // Split instrBuf on space (U+0020) delimiter
    // Delimiter string at 0x39b358: " " (single space, UTF-16)
    WStr_split(parser->tokenList, instrBuf, u" ", 1);

    // Cap instruction length at 0x823 (2083) characters
    int len = min(Xu2_strlen(instrBuf), instrLen);
    parser->instrLen = len + 1;

    // Get first token and extract its first character
    WStr firstToken = parser->tokenList[0];
    char16_t firstChar = firstToken[0];
    parser->firstChar = firstChar;   // stored at sp+0x6e

    // Main parsing loop:
    // Dispatches on token type:
    //   - Empty token (type 0): break out of loop
    //   - Token type 1 (keyword/argument): process as field keyword
    //   - Token type 2 (switch): process as field switch
    while (true) {
        int tokType = GetNextToken(parser);
        if (tokType == 0) break;

        if (tokType == 1) {
            // First keyword token -- if parser->state == 0,
            // this is the field keyword (e.g., "HYPERLINK")
            if (parser->state == 0) {
                // Check if first char is '@' (0x40)
                // '@' prefix triggers special format switch handling
                if (firstChar == 0x40) {
                    // ... handle date-time picture switch
                }
                // Store as a field argument in the argument list
                parser->arguments.Append(currentToken);
            }
        }

        if (tokType == 2) {
            // Switch token -- check the switch character
            char16_t switchChar = parser->firstChar;  // at sp+0x6e
            if (switchChar == 0) {
                // Truncation guard: limit to 0x823 chars
            }
            if (switchChar == '@') {           // \\@ date-time format
                // Invoke date format parser @ 0x175530
                // Store result at parser+0x28 (via 0x049d04)
            } else if (switchChar == '*') {    // \\* format switch
                // @ 0x2d0b84: handle format switch
                // e.g., "MERGEFORMAT", "CHARFORMAT", etc.
            } else if (switchChar == '#') {    // \\# numeric format
                // @ 0x2d0ba0: handle numeric format switch
            } else {
                // Field-specific switch (\\a, \\b, etc.)
                // If letter >= 'A' (0x41), extract as named switch
                // @ 0x2d07a4: sub w2, w8, 0x40; split from '@' offset
            }
        }
    }
}
```

### Field switch character handling

The parser recognizes these switch prefixes after `\`:

```
Switch    Meaning                   Handler offset
------    -----------------------   ---------------
\@        Date-time picture         0x2d0774 -> 0x175530
\*        General format switch     0x2d0b84
\#        Numeric picture           0x2d0ba0
\a-\z     Field-specific switches   0x2d07a4 (letter - '@')
```

## 10. Form Field Property COM Interface GUIDs

The form field property setters query COM interfaces using these GUIDs:

```
Usage                       GUID bytes (from data refs)
--------------------------  -------------------------------------------
Text form field interface   b0b9-165a-e2c0-e040-9b2f-a58f-84ad-e70f
  (data ref @ 0x2f8988)    (used by SetTextFormFieldProp @ 0x2cf830)

Checkbox form field iface   7520-68a1-9a57-2641-a11a-f569-e790-c31b
  (data ref @ 0x2f8998)    (used by SetCheckBoxFormFieldProp @ 0x2cf9a8)

Dropdown form field iface   7b4a-c98c-eae7-9a44-a343-ae94-5911-61XX
  (data ref @ 0x2f89a8)    (used by SetDropDownFormFieldProp @ 0x2cfaa8)
```

Each setter follows the pattern:
1. Find the FieldRecord via `sym.func.002cf784` (searches the record
   vector for a record matching the current stream position)
2. QueryInterface on the record's COM object for the type-specific GUID
3. Dispatch to the appropriate vtable slot based on propId

## 11. DocField Manager Hash Table Structure

### AddDocfieldStart internal (0x2a266c)

The docfield manager at `[KTxDocumentImporter + 0xe0]` uses a hash table
with 8 buckets (stride 0x28 per bucket) to store docfield start/end records.

```cpp
// @ wpsio:0x2a266c
// x0 = docfieldMgr base (8-bucket hash table)
// x1 = KTxDocfieldStart*
// w2 = paraCount (hash key)
// w3 = streamPos
void DocfieldMgr::InsertStart(void* start, int paraCount, int streamPos) {
    // Allocate a 0x18-byte record (linked list node)
    Record* rec = new Record;
    rec->field0 = 0;
    rec->paraCount = paraCount;
    rec->field8 = 0;
    rec->streamPos = streamPos;
    rec->startPtr = start;   // [rec + 0x10]

    // Compute hash bucket: bucket = paraCount * 0x28 + base
    void* bucket = &base[paraCount * 0x28];

    // Copy the start's WStr for hash key lookup
    WStr key(start->field0);

    // Insert into the hash bucket's linked list
    // Uses KTxHasher::operator()(WStr const&) @ 0x295e44
    int hash = KTxHasher(key);
    // ... linked list insertion with load factor check ...
}
```

The hash table has 8 buckets (loop at `0x2a2be4` iterates
`x21 = 0..7`, stride 0x28). Each bucket contains a linked list of
records. The load factor threshold uses floating-point comparison
(`fmul s2, s0, s2; fcmp s2, s1` at `0x2a2724`).

## 12. Updated Address Map (new entries)

| Function | Address | Notes |
|---|---|---|
| `ResolveFieldType` | `0x2cfda4` | reads field instr, uppercases keyword, looks up in 95-entry map |
| `ResolveFieldTypeWithStatus` | `0x2cfd4c` | wraps resolver, checks for Link (0x38) |
| `ParseFieldInstruction` | `0x2d05e8` | tokenizes field instruction text |
| `FieldTypeMap::Init` | `0x2d1a48` | builds map of 95 field keyword->type entries |
| `FieldTypeMap::Insert` | `0x2d1af0` | inserts one entry (0x30-byte node with WStr key + typeId at +0x28) |
| `FieldTypeMap::Find` | `0x2d1cd0` | tree lookup by WStr key |
| `FieldRecordLookup` | `0x2cf784` | finds record by stream position in vector |
| `FieldRecordSearch` | `0x2cfc9c` | linear search for record by position (reverse) |
| `DocfieldMgr::InsertStart` | `0x2a266c` | hash table insert for docfield start |
| `DocfieldMgr::InsertEnd` | `0x2a2b54` | dispatches to 0x2a2acc or 0x2a2a58 |
| Field name table (mixed-case) | `0x39a7e0` | UTF-16: "Bookmark", "Ref", "XE", ... |
| Field name table (all-caps) | `0x39adba` | UTF-16: "BOOKMARK", "REF", ... |
| Switch dispatch table | `0x3113c8` | byte table for SetFormFieldCommonProp case dispatch |
| Text form field GUID | `0x2f8988` | QueryInterface target for text form props |
| Checkbox form field GUID | `0x2f8998` | QueryInterface target for checkbox props |
| Dropdown form field GUID | `0x2f89a8` | QueryInterface target for dropdown props |
