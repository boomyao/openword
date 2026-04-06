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

## Next Steps

1. Recover the field instruction parser (the callback chain from
   `WmlContentCallBack` through `_KDxFldSimple*` into `AddField`)
2. Map the `mso_word::FLT` enum values to OOXML field types
3. Trace how the `IProjectionLookupFacet` token dictionary is consumed
   during field type classification
4. Recover the field begin/end marker lifecycle
   (`NewDocfieldStart` → `AddDocfieldStart` → `DelDocfieldStart`)
5. Recover the form field property setters
   (`SetTextFormFieldProp`, `SetCheckBoxFormFieldProp`,
   `SetDropDownFormFieldProp`, `SetFormFieldCommonProp`)
