# Native Drawing & Math Import Vertical Slice

Recovery of how WPS Office's `wpsio.framework` imports drawing objects (pictures,
shapes, charts) and math equations from OOXML `.docx` files.

Binary: `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio`
(macOS arm64)

---

## 1. Drawing Import Architecture Overview

### 1.1 Key Classes

| Class | Role |
|-------|------|
| `KTxDocumentImporter` | Central importer; owns drawing sub-importer at offset `+0x160` |
| `KTxDrawingImporter` | Drawing import orchestrator (size 0x38); lives inside a 0x350-byte internal data object |
| `IKTxDrawingImporter` | Interface for drawing import |
| `IKTxDrawingCallBack` | Callback interface for drawing events |
| `KDxDrawingCallBack` | Concrete callback implementation (RTTI at `0x30e873`) |
| `DmlDrawingCallback` | DML-specific callback (destructor at `0x2eaa58`) |
| `DmlCbDrawingHandler` | Handles DML drawing parsing, takes `DmlDrawingCallback*` + `OpenXmlPart*` |
| `WmlDrawing` | Parsed `<w:drawing>` element; has `MakeAnchor()` / `MakeInline()` |
| `DmlShape` | Parsed DML shape; has type queries `IsPicture()`, `IsGroupShape()`, `IsGraphicFrame()`, `IsCanvas()` |
| `DmlPicture` | Parsed DML picture; has `GetBlipFill()`, `GetNvPicDrawingPr()` |
| `vml::KVmlPicture` | Container for VML `<w:pict>` content |
| `vml::KVmlPictureData` | Data within a VML picture; has `GetShapePtr()`, `DetachOle()`, `DetachCtrol()` |
| `vml::KVmlShape` | A VML shape; has `IsPicture()`, `MakePath()` |
| `AlternativeContentDrawing` | MC:AlternateContent wrapper; dispatches DML vs VML path |
| `MetroBlobDocument` | Handles embedded MetroBlob packages |
| `CbDrawingPart` | Callback-driven drawing part reader |
| `MetroDrawingPart` | Reads `MetroDrawingPart::Read(WpShapeBase*)` |
| `ChartDrawingPart` | Reads chart-drawing parts |
| `DrawingDocument` | Top-level drawing document container |

### 1.2 Sub-Importer Ownership in `KTxDocumentImporter`

```
Offset   Field                       Accessor
+0x088   coreDocument (IKDocBase*)    (vtable at +0x7f8 for coreMathMgr factory)
+0x0b0   coreMathMgr (lazily created) _GetCoreMathMgr()
+0x0c0   sdtManager                   _GetSdtManager()
+0x150   importModeHelper             IsPasteOrDrop() / IsInsertFile()
+0x160   drawingImporter              GetDrawingImporter() / _GetDrawingImporter()
+0x170   curTextStream                _GetCurTextStream()
+0x178   textStreamNotifyCenter       _GetTextStreamNotifyCenter()
+0x180   mathMgr                      _GetMathMgr()
```

---

## 2. Drawing Import Entry Points

### 2.1 `_GetDrawingImporter()` — Lazy Initialization

```
addr: 0x00260394
KTxDocumentImporter::_GetDrawingImporter():
    x19 = this->drawingImporter  // [this + 0x160]
    if x19 != null:
        return x19
    // Lazy-create
    x19 = new(0x38)   // KTxDrawingImporter is 0x38 bytes
    x8  = this->vtable[0x70 / 8]   // vtable slot 14 → virtual method
    x2  = this->vfunc_0x70()        // get drawing callback
    KTxDrawingImporter::KTxDrawingImporter(x19, this, x2)  // 0x2b2474 → 0x2b23fc
    this->drawingImporter = x19     // store at +0x160
    return x19
```

### 2.2 `KTxDrawingImporter` Constructor (at `0x2b23fc`)

```
KTxDrawingImporter::KTxDrawingImporter(this, docImporter, drawingCallBack):
    this->vtable = vtable_KTxDrawingImporter   // 0x3d9000 + 0x920
    this->field_0x28 = 0     // zero pair at +0x28
    this->field_0x20 = 0
    this->docImporter = docImporter   // +0x08
    this->drawingCallBack = drawingCallBack  // +0x10
    // Allocate internal data (0x350 bytes)
    data = new(0x350)
    init_data(data, docImporter, drawingCallBack)  // 0x2af3e0
    this->internalData = data  // +0x18
```

Layout:
```
KTxDrawingImporter (0x38 bytes):
  +0x00  vtable
  +0x08  docImporter (KTxDocumentImporter*)
  +0x10  drawingCallBack
  +0x18  internalData (0x350-byte object)
  +0x20  subObject (lazy, 0x48 bytes)  // created at 0x2b2578
  +0x28  field_28
  +0x30  field_30
```

### 2.3 `GetDrawingHelper()` and `_GetDrawingCallBack()`

```
addr: 0x00262fb8
GetDrawingHelper():
    return nullptr   // stub — returns xzr

addr: 0x00264708
_GetDrawingCallBack():
    return nullptr   // stub — returns xzr (base class, overridden in subclass)
```

Both are stubs in the base `KTxDocumentImporter`. They are overridden in derived
classes. `_GetDrawingCallBack()` is called from `_GetDrawingImporter()` via
vtable slot 0x70.

### 2.4 C-level Entry Points

```
addr: 0x001fcb90  _TxGetDrawingByGcp(drawingCanvas, gcpIndex, outWmlDrawing, outRect)
    // QueryInterface for IKDrawingCanvas, then vtable[0x338/8] to get shape at GCP

addr: 0x001fc3c8  _TxIsEmbededDrawing(shape)
    // Gets anchor from shape, checks anchor type == 7 → returns true (inline drawing)

addr: 0x0009ccf0  __TxCreateClipDrawingImporter(out)
    // Factory for clipboard drawing importer (GUID-based dispatching)

addr: 0x001fc9a0  _IsInlineShape(shape)
addr: 0x001fb854  _TxGetAnchorFromShape(shape)
addr: 0x001fb9e8  _TxGetOutterShape(shape)
addr: 0x001fb8e4  _TxGetShapeAnchorGCP(shape)
```

---

## 3. DML vs VML Dispatch

### 3.1 `AlternativeContentDrawing` — The MC:AlternateContent Bridge

OOXML wraps drawings in `<mc:AlternateContent>` with:
- `<mc:Choice Requires="wps">` → DML path (`<w:drawing>`)
- `<mc:Fallback>` → VML path (`<w:pict>`)

WPS models this with `AlternativeContentDrawing` (imports from external library):

```
AlternativeContentDrawing::IsDML() const         // 0x2ec2a0
AlternativeContentDrawing::GetDrawing() const     // 0x2ec288 — returns WmlDrawing*
AlternativeContentDrawing::GetVmlPict() const     // 0x2ec294 — returns vml::KVmlPicture*
```

There is also a VML-level alternate content class:
```
vml::KVmlAlternativeContent::Requires() const     // 0x2ec678
vml::KVmlAlternativeContent::JdeCtrlDataId() const // 0x2ec66c
```

### 3.2 Run-Level Shape Attachment

`KTxRun` has distinct methods for each path:

```
KTxRun::AddDmlShape(WmlDrawing*)       @ 0x0028e164   type_tag = 8
KTxRun::AddVmlShape(vml::KVmlPicture*) @ 0x0028e384   type_tag = 9
KTxRun::AddNewDmlShape()               @ 0x0028e274   type_tag = 0x25
KTxRun::AddNewVmlShape()               @ 0x0028e494   type_tag = 0x22
KTxRun::AddDocShape(unsigned int)      @ 0x002900d8
```

#### `AddDmlShape` Pseudocode

```c
void KTxRun::AddDmlShape(WmlDrawing* drawing) {
    RunItem* item = new RunItem();  // 0x18 bytes
    item->type = 8;                 // DML shape marker
    item->data = nullptr;
    item->wmlDrawing = drawing;     // at item+0x10
    this->items.push_back(item);    // std::vector at this+0x18
}
```

#### `AddVmlShape` Pseudocode

```c
void KTxRun::AddVmlShape(vml::KVmlPicture* pic) {
    RunItem* item = new RunItem();  // 0x18 bytes
    item->type = 9;                 // VML shape marker
    item->data = nullptr;
    item->vmlPicture = pic;         // at item+0x10
    this->items.push_back(item);    // std::vector at this+0x18
}
```

### 3.3 Run-Level Content Item Factory (`0x0028ccb8`)

This factory handles types 0x18..0x25 (subtracts 0x18, then dispatches through
jump table at `0x3107ec`):

```
Jump table at 0x3107ec (14 entries, byte offsets):
  0x18 → new(0x38) + init @ 0x2db9b8          (unknown drawing-related)
  0x19 → new(0x38) + KTxMathPara-like(w1=1)   (MathPara variant)
  0x1a → new(0x38) + KTxParagraph()            (paragraph)
  0x1b → new(0x18) + vml::KVmlPicture()        (VML picture container)
  0x1c → new(0x10) + WmlDrawing()              (DML drawing container)
  0x1d → new(0x28) + KTxSection()              (section break)
  0x1e → new(0x08)                             (marker: 8 bytes of 0xFF)
  ... (remaining entries handle footnotes via 0x28cdc0)
```

Type tags summary:
```
Tag  Meaning                       Created at
 8   DML shape (AddDmlShape)       run-level, attaches WmlDrawing*
 9   VML shape (AddVmlShape)       run-level, attaches KVmlPicture*
0x0d MathPara                      paragraph-level (AddMathPara)
0x0e Math                          paragraph-level (AddMath)
0x18 Drawing-related sub-object    run-level factory
0x19 MathPara variant              run-level factory
0x1a Paragraph                     run-level factory
0x1b VML picture                   run-level factory
0x1c WmlDrawing                    run-level factory
0x1d Section                       run-level factory
0x22 New VML shape                 run-level (AddNewVmlShape)
0x25 New DML shape                 run-level (AddNewDmlShape)
```

---

## 4. Picture / Image Import Chain

### 4.1 DML Picture Model

```
DmlPicture:
    GetBlipFill()          @ 0x2e96a8   → returns BlipFill (contains Blip reference)
    GetNvPicDrawingPr()    @ 0x2e96b4   → non-visual picture drawing properties

DmlShape:
    IsPicture() const      @ 0x2ecce4   → bool
    IsGraphicFrame() const @ 0x2ecca8   → bool
    GetSpPr()              @ 0x2eb4b4   → shape properties
    GetNvDrawingPr()       @ 0x2eb4a8   → non-visual drawing properties
    GetShapeType() const   @ 0x2ecc84
    GetName() const        @ 0x2eccc0
    GetCompatExtSpid()     @ 0x2eccb4
```

### 4.2 Blip → IKBlipAtom Chain

The image data flows through:

```
Blip::IsEmbed()                               @ 0x2eae3c
ksodrawing::Blip::Blip(IKBlipAtom*)           @ 0x2e9e58
ksodrawing::Blip::setBlipAtom(IKBlipAtom*)    @ 0x2e9e28
ksodrawing::Blip::imageLayer()                @ 0x2e9e1c
ksodrawing::Blip::blipSvg()                   @ 0x2e9e40
ksodrawing::Blip::effects()                   @ 0x2e9e4c
ksodrawing::Blip::setUseLocalDpi(bool)        @ 0x2e9e34

ksodrawing::Fill::setBlip(Blip const&)        @ 0x2e9f54
ksodrawing::Fill::mutableBlip()               @ 0x2e9e88
ksodrawing::Fill::setBlipDpi(uint)            @ 0x2e9e70

ksodrawing::AbstractShape::setPicture(Fill const&)  @ 0x2e9954
ksodrawing::AbstractShape::mutablePicture()         @ 0x2e99d8
ksodrawing::AbstractShape::hasPictureProp() const   @ 0x2eb970
ksodrawing::AbstractShape::removePictureProp()      @ 0x2e9a08
```

The import chain for `<a:blip r:embed="rId...">` is:

1. XML parsing produces a `DmlPicture` object
2. `DmlPicture::GetBlipFill()` retrieves the blip-fill data
3. `Blip::IsEmbed()` checks whether the blip references an embedded image (vs linked)
4. The relationship ID is resolved via the `OpenXmlPart` system:
   - `OpenXmlPart::GetPartUrl(WStr const&, bool)` at `0x2ea458`
   - The part URL maps the `rId` to an image stream within the package
5. An `IKBlipAtom*` is created to hold the raw image data
6. `ksodrawing::Blip::setBlipAtom(IKBlipAtom*)` binds the atom to the Blip model
7. The Blip is set on a Fill: `ksodrawing::Fill::setBlip(Blip const&)`
8. The Fill is set on the shape: `ksodrawing::AbstractShape::setPicture(Fill const&)`

Evidence string: `KTxDrawingImporter__ImportBlipData` at `0x33c3ca` confirms a
dedicated method for importing the blip binary data.

### 4.3 VML Picture Model

```
vml::KVmlPicture::KVmlPicture()       @ 0x2eada0   — constructor
vml::KVmlPicture::Count()             @ 0x2ead94
vml::KVmlPicture::Get(uint)           @ 0x2ead88

vml::KVmlPictureData::GetShapePtr()   @ 0x2eade8   — get KVmlShape*
vml::KVmlPictureData::DetachOle()     @ 0x2eadf4   — extract OLE data
vml::KVmlPictureData::DetachCtrol()   @ 0x2eaddc   — extract ActiveX control

vml::KVmlShape::IsPicture() const     @ 0x2ec834
vml::KVmlShape::MakePath()            @ 0x2eae24
vml::KVmlShape::SetIsPasteAsCanvasInnerShape(bool) @ 0x2eae18

vml::KVmlImageData::RelId() const     @ 0x2ec3d8   — relationship ID for the image
```

The VML image relationship ID is obtained via `vml::KVmlImageData::RelId()`.

### 4.4 SVG Support

```
ksodrawing::Svg::Svg(IKBlipAtom*)                @ 0x2e9d80
ksodrawing::Svg::setCachePngBlipAtom(IKBlipAtom*) @ 0x2e9d68
```

WPS supports SVG images with a PNG fallback cached via `setCachePngBlipAtom`.

---

## 5. WmlDrawing — The `<w:drawing>` Container

```
WmlDrawing::WmlDrawing()    @ 0x2e9744   — constructor (size = 0x10)
WmlDrawing::~WmlDrawing()   @ 0x2e9750
WmlDrawing::MakeAnchor()    @ 0x2e972c   — create anchor positioning
WmlDrawing::MakeInline()    @ 0x2e9738   — create inline positioning
```

A `WmlDrawing` is 0x10 bytes. It can be converted to either anchor (floating) or
inline positioning. This maps directly to the OOXML `<wp:anchor>` vs `<wp:inline>`
distinction.

---

## 6. MetroBlob / Alternate Content Handling

### 6.1 `ImportMetroBlob`

```
addr: 0x002604cc
KTxDocumentImporter::ImportMetroBlob(IKShape* shape, WmlDrawing* drawing, tagRECT* rect):
    importer = this->_GetDrawingImporter()     // lazy-init at +0x160
    // tail-call to the actual import at 0x2b6c50
    return importer->ImportMetroBlobImpl(shape, drawing, rect)
```

### 6.2 MetroBlob Import Flow (`0x2b6c50`)

```
func_0x2b6c50(this_drawingImporter, wmlDrawing, rect):
    internalData = this->internalData  // +0x18
    // Allocate 0x10-byte descriptor if needed at internalData+0x300
    if internalData->metroDesc == null:
        internalData->metroDesc = new(0x10)
    // Store shape/drawing pair
    internalData->metroDesc->wmlDrawing = wmlDrawing
    internalData->metroDesc->rect = rect
    // Get/create the sub-handler at +0x28
    subHandler = this->GetOrCreateSubHandler()   // 0x2b280c
    // Dispatch to shape import @ 0x2c3e00
    return doShapeImport(this, wmlDrawing)
```

### 6.3 `MetroBlobDocument`

```
MetroBlobDocument::Open(IStream*)           @ 0x2ea9d4
MetroBlobDocument::GetDownRevPart()         @ 0x2ea9bc
MetroBlobDocument::GetE2oDocXmlPart()       @ 0x2ea9c8
```

RTTI: `KDxMetroBlobDocument` (at `0x30f3f7`) — this is a parser-stack-level
document handler for reading the MetroBlob package. It contains:
- `DownRevPart` — downlevel revision (fallback content)
- `E2oDocXmlPart` — the Ecma-to-OPC document XML

### 6.4 `EndMetroImport` / Chart Template Import

```
addr: 0x00260508
KTxDocumentImporter::EndMetroImport():
    importer = this->_GetDrawingImporter()
    importer->someFunc(1)              // 0x2b320c — finalize
    this->_ReleaseImportModeHelper()   // 0x25eba8
    return 0

addr: 0x0026053c
KTxDocumentImporter::BeginChartTemplateImport():
    chartHelper = new(0x38)
    chartHelper->init(this->coreDoc, this)  // 0x2d6be0
    this->importModeHelper = chartHelper    // +0x150
    importer = this->_GetDrawingImporter()
    return importer->beginChartMode()       // 0x2b2f1c

addr: 0x00260590
KTxDocumentImporter::EndChartTemplateImport():
    importer = this->_GetDrawingImporter()
    importer->someFunc(1)
    this->_ReleaseImportModeHelper()
```

---

## 7. Chart Import

```
ChartPart::GetDrawingPart()                          @ 0x2eb5a4
ChartDrawingPart::Read(XmlAttrHandler*)              @ 0x2ea8e4 (labelled as such)
ContainDrawingPart::GetChartPart(char16_t const*)    @ 0x2eaa58 (labelled)
chart::KCTChartPartImportHandler::init(KCTChart*, IKDrawingHelper*) @ 0x2eafbc

TemplateDrawingPackage::Open(IStream*)               @ 0x2eab54
TemplateDrawingPackage::GetChartPart()               @ 0x2eab48
```

Charts are imported through `ChartPart`, which owns a `ChartDrawingPart`. The
chart import handler (`KCTChartPartImportHandler`) requires both the chart model
object and a drawing helper.

---

## 8. OLE Object Import

The VML path handles OLE objects via `vml::KVmlOleData`:

```
vml::KVmlOleData::KVmlOleData()            @ 0x2ead7c
vml::KVmlOleData::SetProgId(WStr const&)   @ 0x2ead70
vml::KVmlOleData::SetLinkType(VmlOleLinkType) @ 0x2ead28
vml::KVmlOleData::SetUpdateMode(VmlOleUpdateMode) @ 0x2ead4c
vml::KVmlOleData::SetLinkStr(WStr const&)  @ 0x2ead1c
vml::KVmlOleData::SetLink(int)             @ 0x2ead58
vml::KVmlOleData::SetLocked(int)           @ 0x2ead64
vml::KVmlOleData::SetShapeIdStr(WStr const&) @ 0x2ead40
vml::KVmlOleData::SetAspectType(WStr const&) @ 0x2ead34

// Read-side
vml::KVmlOleData::ProgId() const           @ 0x2ec390
vml::KVmlOleData::Rid() const              @ 0x2ec36c
vml::KVmlOleData::Link() const             @ 0x2ec378
vml::KVmlOleData::Locked() const           @ 0x2ec384
vml::KVmlOleData::LinkStr() const          @ 0x2ec39c
vml::KVmlOleData::LinkType() const         @ 0x2ec3a8
vml::KVmlOleData::UpdateMode() const       @ 0x2ec360
vml::KVmlOleData::AspectType() const       @ 0x2ec33c
vml::KVmlOleData::ShapeIdStr() const       @ 0x2ec354
vml::KVmlOleData::FieldCodes() const       @ 0x2ec348
```

OLE data includes the ProgID (e.g., "Excel.Sheet.12"), a relationship ID for the
embedded OLE binary, link type (embedded vs linked), and update mode.

ActiveX controls are handled by `vml::KVmlCtrolData`:
```
vml::KVmlCtrolData::SetClassId(WStr const&)  @ 0x2eadb8
vml::KVmlCtrolData::SetShapeId(WStr const&)  @ 0x2eadc4
vml::KVmlCtrolData::ClassId() const          @ 0x2ec3c0
vml::KVmlCtrolData::ShapeId() const          @ 0x2ec3cc
vml::KVmlCtrolData::BinRid() const           @ 0x2ec3b4
```

---

## 9. `ksodrawing` Namespace — Drawing Model Layer

The `ksodrawing` namespace provides the document-model-level drawing objects
(likely shared across Word, PPT, and Excel importers):

### Shape Hierarchy
```
ksodrawing::AbstractShape                — base class
    ::setOffset(QPointF)                 — position
    ::setExtents(QSizeF)                 — size
    ::setRotation(Angle)                 — rotation
    ::setPresetGeometry(PresetShapeType) — e.g., rect, ellipse, etc.
    ::setPicture(Fill)                   — set picture fill
    ::setStyle(ShapeStyle)               — apply theme style
    ::setHyperlink(ShapeHyperlink)       — click action
    ::setLock(ShapeLock, bool)           — lock/unlock editing
    ::setTextBox(bool)                   — is text box
    ::setButton(bool)                    — is action button
    ::setDescription(char16_t*)          — alt text
    ::setTitle(char16_t*)                — shape title
    ::mutableFill(Fill)                  — background fill
    ::mutableOutline(Outline)            — border/line
    ::mutableEffects()                   — shadow/glow/etc
    ::mutablePicture()                   — picture fill accessor

ksodrawing::GroupShape                   — group of shapes
    ::childAt(int)                       — get child shape
    ::setChildOffset(QPointF)
    ::setChildExtents(QSizeF)

ksodrawing::ShapeStyle
    ::setFillReference(StyleMatrixReference)
    ::setLineReference(StyleMatrixReference)
    ::setEffectReference(StyleMatrixReference)
    ::setFontReference(FontReference)
```

### Fill / Blip Model
```
ksodrawing::Fill
    ::setBlip(Blip const&)
    ::mutableBlip()
    ::setBlipDpi(uint)
    ::setRotateWithShape(bool)

ksodrawing::Blip
    ::Blip(IKBlipAtom*)
    ::setBlipAtom(IKBlipAtom*)
    ::setUseLocalDpi(bool)
    ::imageLayer()
    ::blipSvg()
    ::effects()
```

### 3D and Effects
```
ksodrawing::Shape3D       — 3D extrusion/bevel
ksodrawing::Scene3D       — 3D scene (camera, lights)
ksodrawing::Outline       — line properties
ksodrawing::PictureLayer  — picture effects layer
```

### Theme / SmartArt
```
ksodrawing::KThemeElementsTrans::readTransform(XmlRoAttr*, uint, ThemeBaseStyles*, IKDrawingHelper*)
ksodrawing::KThemeDefObjectTrans::transform(XmlRoAttr*, ITheme*, IKDrawingHelper*, IKClientData*)
ksodrawing::smartart::TransformSmartArt::readTransform(...)
```

### DML↔VML Conversion
```
ksodrawing::Dml2VmlType(AbstractShape const*, PresetShapeType)  @ 0x2e98c4
```

This function converts DML preset shape types to VML shape type codes, used when
round-tripping or when the fallback representation is needed.

---

## 10. Math Import Architecture

### 10.1 Key Classes

| Class | Role |
|-------|------|
| `KTxMathMgr` | Math manager; size 0x278; stored at `KTxDocumentImporter+0x180` |
| `KTxMathPara` | Math paragraph (OMML `<m:oMathPara>`) |
| `KTxMathContents` | Container for math content items; has AddMath*() methods |
| `KTxMathContentItem` | Base for all math content items; 0x18 bytes (type + ptr + payload) |
| `KTxMathRun` | Math run (OMML `<m:r>`) |
| `KTxMathAcc` | Accent (OMML `<m:acc>`) |
| `KTxMathBar` | Overbar/underbar (OMML `<m:bar>`) |
| `KTxMathBox` | Box (OMML `<m:box>`) |
| `KTxMathBorderBox` | Border box (OMML `<m:borderBox>`) |
| `KTxMathDelimiter` | Delimiter (OMML `<m:d>`) |
| `KTxMathEqArr` | Equation array (OMML `<m:eqArr>`) |
| `KTxMathFraction` | Fraction (OMML `<m:f>`) |
| `KTxMathFunc` | Function (OMML `<m:func>`) |
| `KTxMathFunction` | Function (alternate) |
| `KTxMathGroupChar` | Group character (OMML `<m:groupChr>`) |
| `KTxMathLimLow` | Lower limit (OMML `<m:limLow>`) |
| `KTxMathLimUpp` | Upper limit (OMML `<m:limUpp>`) |
| `KTxMathMatrix` | Matrix (OMML `<m:m>`) |
| `KTxMathNary` | N-ary operator (OMML `<m:nary>`) |
| `KTxMathPhantom` | Phantom (OMML `<m:phant>`) |
| `KTxMathRadical` | Radical/root (OMML `<m:rad>`) |
| `KTxMathScrPre` | Pre-script (OMML `<m:sPre>`) |
| `KTxMathScrSub` | Subscript (OMML `<m:sSub>`) |
| `KTxMathScrSup` | Superscript (OMML `<m:sSup>`) |
| `KTxMathScrSubSup` | Sub-superscript (OMML `<m:sSubSup>`) |
| `_KTxMathNotifyReceiver` | Notification receiver for math content changes |

### 10.2 Math Manager Initialization

```
addr: 0x002647f8
KTxDocumentImporter::_GetMathMgr():
    mgr = this->mathMgr  // [this + 0x180]
    if mgr != null:
        return mgr
    mgr = new(0x278)
    coreMathMgr = this->coreMathMgr  // [this + 0xb0]
    if coreMathMgr == null:
        coreDoc = this->coreDocument          // [this + 0x88]
        coreMathMgr = coreDoc->vtable[0x7f8/8]()  // factory method
        this->coreMathMgr = coreMathMgr       // store at +0xb0
    KTxMathMgr::init(mgr, this, coreMathMgr)  // 0x26f9d0 → 0x26f8f0
    this->mathMgr = mgr                       // store at +0x180
    return mgr
```

### 10.3 `KTxMathMgr::init()` (`0x26f8f0`)

```
KTxMathMgr::init(this, docImporter, coreMathMgr):
    this->docImporter = docImporter    // +0x00
    this->coreMathMgr = coreMathMgr    // +0x08
    bzero(this + 0x18, 0x240)          // clear 8 deques (each 0x30 stride)
    this->field_0x258 = -1
    // Create notify receiver (0x10 bytes)
    receiver = new(0x10)
    receiver->vtable = vtable_MathNotify  // 0x3d8000 + 0x830
    receiver->mathMgr = this
    this->notifyReceiver = receiver    // +0x10
    // Register with text-stream notification center
    center = docImporter->_GetTextStreamNotifyCenter()
    center->addReceiver(receiver)
    // Init 8 priority queues (stride 0x30 each from +0x18)
    for i in 0..7:
        init_deque(this + 0x18 + i * 0x30)
```

### 10.4 Paragraph-Level Math Entry

```
addr: 0x0028a01c
KTxParagraph::AddMathPara():
    item = new(0x18) KTxContentItem
    item->type = 0x0d              // MathPara tag
    item->ptr = nullptr
    item->init(0x0d, nullptr)      // via 0x288b28
    this->items.push_back(item)    // vector at this+0x18
    return item->payload           // at item+0x10

addr: 0x0028a130
KTxParagraph::AddMath():
    item = new(0x18) KTxContentItem
    item->type = 0x0e              // Math tag
    item->ptr = nullptr
    item->init(0x0e, nullptr)      // via 0x288b28
    this->items.push_back(item)
    return item->payload
```

### 10.5 `KTxMathContents` — Content Item Container

`KTxMathContents` uses the factory at `0x26b528` for all its Add methods. The
factory switches on a type tag (0..0x2a) through a jump table at `0x310334`.

```
KTxMathContents::GetType()              → returns 1 (constant)
KTxMathContents::AddRun()               → creates item with tag=0x0a, calls factory(0x0a)
KTxMathContents::AddMath()              → creates item with tag=9
KTxMathContents::AddMathAcc()           → creates item with tag=0x0b
KTxMathContents::AddMathBar()           → creates item with tag=0x0c
KTxMathContents::AddMathBox()           → ...
KTxMathContents::AddMathDen()           → ...
KTxMathContents::AddMathNum()           → ...
KTxMathContents::AddMathArg()           → ...
KTxMathContents::AddMathFName()         → ...
KTxMathContents::AddMathLim()           → ...
KTxMathContents::AddMathMatrixRow()     → ...
KTxMathContents::AddMathSub()           → ...
KTxMathContents::AddMathSup()           → ...
KTxMathContents::AddMathDegree()        → ...
KTxMathContents::AddMathFunc()          → ...
KTxMathContents::AddMathFraction()      → ...
KTxMathContents::AddMathDelimiter()     → ...
KTxMathContents::AddMathEqArr()         → ...
KTxMathContents::AddMathGroupChar()     → ...
KTxMathContents::AddMathLimLow()        → ...
KTxMathContents::AddMathLimUpp()        → ...
KTxMathContents::AddMathMatrix()        → ...
KTxMathContents::AddMathNary()          → ...
KTxMathContents::AddMathPhantom()       → ...
KTxMathContents::AddMathRad()           → ...
KTxMathContents::AddMathScrPre()        → ...
KTxMathContents::AddMathScrSub()        → ...
KTxMathContents::AddMathScrSup()        → ...
KTxMathContents::AddMathScrSubSup()     → ...
KTxMathContents::AddMathBorderBox()     → ...
KTxMathContents::AttachMathContentItem(KTxMathContentItem*) → appends to vector at +0x08
KTxMathContents::DetachMathContentItem(uint)                → removes by index
```

### 10.6 Math Content Item Factory (`0x26b528`)

```c
// Factory dispatched by tag 0..0x2a via jump table at 0x310334
KTxMathContentItem* createMathItem(this, uint tag, KTxDocumentImporter* ctx) {
    this->type = tag;       // +0x00
    this->context = ctx;    // +0x08
    if (tag > 0x2a) goto default;
    
    switch (tag) {
    case 0:  // KTxMathContents (nested)
        payload = new(0x38)
        // vtable at 0x3d8000+0x8a0, zero fields, flag=0
        break;
    case 1:  // KTxMathContents (with flag)
        payload = new(0x38)
        // same vtable, flag=1 at +0x30
        break;
    case 2:  // KTxMathFraction  
        payload = new(0x40)
        // default accent value 0x222b at +0x28
        break;
    case 3:  // another sub-container (0x30 bytes)
        break;
    case 4:  // another sub-container (0x30 bytes)
        break;
    case 0x0a: // KTxMathRun
        payload = new(0x58)
        KTxRun::KTxRun(payload)
        // vtable at 0x3d8000+0x4b8
        break;
    // ... (see KTxMathAcc constructor for tag=0x0b pattern)
    
    // Tags 5,6,7: delegate to KTxDocumentImporter methods
    // (NewBookmarkEnd, NewDocfieldStart, NewSdtRevStart, etc.)
    }
    this->payload = payload;  // +0x10
}
```

### 10.7 KTxMathAcc Constructor Example (`0x26b2ec`)

```c
KTxMathAcc::KTxMathAcc(this) {
    this->vtable = *(reloc + 0x128) + 0x10;  // KTxMathAcc vtable
    this->defaultAccent = 0x0302;             // Unicode combining circumflex
    memset(this + 0x08, 0, 0x20);             // clear 32 bytes
}
// Object size: 0x30 bytes
```

### 10.8 `_KDxFldSimpleOnMath` Connection

RTTI at `0x30e678`: `_KDxFldSimpleOnMath` — this is a parser-stack handler for
`<w:fldSimple>` elements that appear inside math contexts. There are parallel
handlers:
- `_KDxFldSimple` (generic)
- `_KDxFldSimpleOnPara` (in paragraph context)
- `_KDxFldSimpleOnMath` (in math context)
- `_KDxHyperlink` / `_KDxHyperlinkOnPara` / `_KDxHyperlinkOnMath`
- `_KDxInsDelContentOnMath` / `_KDxInsDelContentOnMathCtrl`

This shows that the WPS parser stack has specialized handlers for elements that
can appear inside `<m:oMath>` content, ensuring correct nesting.

### 10.9 `KTxTextStream::AddMathSpan`

RTTI reveals a lambda inside `KTxTextStream::AddMathSpan`:
```
KTxTextStream::AddMathSpan(KTxMathRun*, char16_t const*, uint, kso::KPropertyBag*)
```
This is the lowest-level method that adds actual math text content (a span of
characters with formatting) into the text stream model.

---

## 11. Import String Table for OMML

The string table in the binary contains the OMML element names used during parsing:

```
0x33ad88  "oMath"           — <m:oMath>
0x33ad8e  "oMathScript"     — script property  
0x33ad9a  "oMathAlign"      — alignment property
0x33ada5  "oMathBreak"      — line break in math
```

The parser uses these string constants to match element names during SAX parsing.

---

## 12. Complete Import Call Chain

### DML Drawing Path
```
WordMainPart::Read(WmlContentCallBack*, ...)
  → SAX parser encounters <w:drawing>
    → WmlDrawing::WmlDrawing()
    → WmlDrawing::MakeInline() or WmlDrawing::MakeAnchor()
    → DmlCbDrawingHandler(DmlDrawingCallback*, OpenXmlPart*)
      → parses <wp:inline>/<wp:anchor> → DmlShape / DmlPicture
      → DmlPicture::GetBlipFill() → resolve rId → IKBlipAtom
    → KTxRun::AddDmlShape(WmlDrawing*)  [type=8]
    → KTxDocumentImporter::ImportMetroBlob(IKShape*, WmlDrawing*, tagRECT*)
      → _GetDrawingImporter()
      → drawingImporter->doImport(shape, wmlDrawing, rect)
```

### VML Drawing Path
```
WordMainPart::Read(WmlContentCallBack*, ...)
  → SAX parser encounters <w:pict>
    → vml::KVmlPicture::KVmlPicture()
    → parse VML shapes into vml::KVmlShape / KVmlPictureData
    → KTxRun::AddVmlShape(vml::KVmlPicture*)  [type=9]
```

### MC:AlternateContent Path
```
SAX encounters <mc:AlternateContent>
  → AlternativeContentDrawing is created
  → AlternativeContentDrawing::IsDML()
    → if true:  AlternativeContentDrawing::GetDrawing() → WmlDrawing* → DML path
    → if false: AlternativeContentDrawing::GetVmlPict() → KVmlPicture* → VML path
```

### Math Path
```
SAX encounters <m:oMathPara>
  → KTxParagraph::AddMathPara()  [type=0x0d]
  → _GetMathMgr() → KTxMathMgr (0x278 bytes, 8 deques)

SAX encounters <m:oMath>
  → KTxParagraph::AddMath()  [type=0x0e]
  → KTxMathContents manages child items

SAX encounters <m:acc>, <m:bar>, <m:f>, etc.
  → KTxMathContents::AddMathAcc(), AddMathBar(), AddMathFraction(), etc.
  → Each creates KTxMathContentItem via factory at 0x26b528
  → Nested KTxMathContents for sub-expressions (e.g., numerator, denominator)

SAX encounters <m:r>
  → KTxMathContents::AddRun() [tag=0x0a]
  → Creates KTxMathRun (0x58 bytes, embeds a KTxRun)
  → KTxTextStream::AddMathSpan() adds text to model
```

---

## 13. Serialization (Export Side, for Reference)

The export side uses `wo::KDrawingSerializer`:
```
wo::KDrawingSerializer::serialFill(...)       @ 0x2eabcc
wo::KDrawingSerializer::serialColor(...)      @ 0x2eabd8
wo::KDrawingSerializer::serialOutline(...)    @ 0x2eabe4
wo::KDrawingSerializer::serialScene3D(...)    @ 0x2eabf0
wo::KDrawingSerializer::serialShape3D(...)    @ 0x2eabfc
```

Also relevant for the legacy binary-format bridge:
```
KDrawingContainer::Parse(IStream*, IStream*, int)   @ 0x2ea98c
KDrawingContainer::GetBkShape(KShape**)             @ 0x2ea974
KDrawingContainer::GetShapes(KShape**)              @ 0x2ea998
KDrawingGrpContainer::Parse(IStream*, IStream*, IKDrawingClientHost*) @ 0x2eaaf4
KDgIOSourceImpl::Translate(IIOAcceptor*, KDrawingGrpContainer*)       @ 0x2ea824
```

These bridge from the binary `.doc` drawing format (Escher records) to the same
`ksodrawing` model.

---

## 14. Key Offsets Summary

| Address | Symbol |
|---------|--------|
| `0x00260394` | `KTxDocumentImporter::_GetDrawingImporter()` |
| `0x002604cc` | `KTxDocumentImporter::ImportMetroBlob(...)` |
| `0x00260508` | `KTxDocumentImporter::EndMetroImport()` |
| `0x0026053c` | `KTxDocumentImporter::BeginChartTemplateImport()` |
| `0x00262fb0` | `KTxDocumentImporter::GetDrawingImporter()` — returns `[this+0x160]` |
| `0x00262fb8` | `KTxDocumentImporter::GetDrawingHelper()` — stub returns null |
| `0x00264708` | `KTxDocumentImporter::_GetDrawingCallBack()` — stub returns null |
| `0x002647f8` | `KTxDocumentImporter::_GetMathMgr()` |
| `0x0025f118` | `KTxDocumentImporter::_GetCoreMathMgr()` |
| `0x0028e164` | `KTxRun::AddDmlShape(WmlDrawing*)` |
| `0x0028e384` | `KTxRun::AddVmlShape(vml::KVmlPicture*)` |
| `0x0028e274` | `KTxRun::AddNewDmlShape()` |
| `0x0028e494` | `KTxRun::AddNewVmlShape()` |
| `0x0028a01c` | `KTxParagraph::AddMathPara()` |
| `0x0028a130` | `KTxParagraph::AddMath()` |
| `0x0026b528` | Math content item factory (jump table dispatch) |
| `0x0028ccb8` | Run-level content item factory |
| `0x002b23fc` | `KTxDrawingImporter` constructor |
| `0x002b6c50` | ImportMetroBlob implementation |
| `0x0026f8f0` | `KTxMathMgr::init(...)` |
| `0x0026b4f0` | `KTxMathPara::KTxMathPara()` |
| `0x0026b2ec` | `KTxMathAcc::KTxMathAcc()` |
