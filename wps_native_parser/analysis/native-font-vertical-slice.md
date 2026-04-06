# Native Font Import Vertical Slice (macOS arm64)

Binaries:
- `/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/wpsio` (importer)
- `/Applications/wpsoffice.app/Contents/Frameworks/office6/kso.framework/kso` (XML reader / font table)

This document records the reverse-engineering of the WPS Office .docx font
import subsystem, recovered from the macOS arm64 binaries using radare2.

---

## 1. Font Table Reader (kso side)

### 1.1 WmlFontTablePart

**Class**: `WmlFontTablePart` (inherits from `OpenXmlPart`)
**Constructor**: `0x5c6a68` (C2) / `0x5c6ad8` (C1, tail-calls C2)
**Signature**: `WmlFontTablePart(Part*, OpenXmlPackage*)`

The reader-side font table part is obtained via `WordMainPart::GetFontTablePart()`
(imported in wpsio at `0x2ea5f0`).

**`WmlFontTablePart::Read(FontTable*)`** at `0x5c6b50`:

```
void WmlFontTablePart::Read(FontTable* fontTable) {
    FontTableHandler handler(fontTable);   // 0x5c3944

    // OpenXmlPart::_Read(tag=0x45025c, handler, progressCallback=0, 0, 0, 0)
    this->_Read(0x00450025c, &handler, nullptr, 0, 0, 0);

    // After reading, release reference on fontTable if non-null
    FontTable* ft = var_18h;   // loaded from stack local
    if (ft != nullptr) {
        ft->vtbl->Release(ft);  // vfunc at vtbl+0x10
    }
}
```

The tag `0x00450025c` encodes the XML namespace+element for `<w:fonts>`.

### 1.2 FontTableHandler

**Constructor**: `0x5c3944`
**Layout**:

| Offset | Size | Purpose |
|--------|------|---------|
| `0x00` | 8 | vtable pointer (at `0x19b8ff0`) |
| `0x08` | 8 | secondary vtable (at `0x19b8ff0 + 0x68`) |
| `0x10` | 8 | `FontTable*` back-pointer |
| `0x18` | 8 | current font index / cursor |

The FontTableHandler is an `XmlAttrHandler` implementation. It processes the
SAX-style events for `<w:font>` elements within `<w:fonts>`.

### 1.3 WmlFont Data Object

**Constructor**: `0x5621b4` (C2) / `0x562260` (C1)
**Object size**: `0x60` bytes (96 decimal)

The constructor initialises four WStr fields and zeroes a block of data:

```cpp
struct WmlFont {
    /* 0x00 */  uint8_t  flags;        // zeroed at [this], bit field
    /* 0x08 */  WStr     name;         // WStr::WStr() at this+0x08
    /* 0x10 */  ???      padding;      // strb wzr at [this], +0x10 => zero byte
    /* 0x00 */  WStr     altName;      // WStr::WStr() at this+0x00 (= this itself, reused)
    /* 0x18 */  WStr     panose;       // WStr::WStr() at this+0x18
    /* 0x20 */  WStr     sig;          // WStr::WStr() at this+0x20
    /* 0x28 */  void*    reserved;     // xzr at this+0x28
    /* 0x30 */  uint32_t charset;      // wzr at this+0x30
    /* 0x38 */  uint128  sigData;      // movi v0.2d, #0 => stur q0 at this+0x38 (16 bytes)
    /* 0x48 */  uint128  sigData2;     // stur q0 at this+0x48 (16 bytes)
    /* 0x58 */  void*    reserved2;    // xzr at this+0x58
};
```

**Key methods**:
- `WmlFont::MakeSig()` at `0x56237c` -- constructs font signature struct
- `WmlFont::MakeEmbedRegular()` at `0x5623dc`
- `WmlFont::MakeEmbedBold()` at `0x56242c`
- `WmlFont::MakeEmbedItalic()` at `0x56247c`
- `WmlFont::MakeEmbedBoldItalic()` at `0x5624cc`
- `WmlFont::operator=(WmlFont const&)` at `0x56251c`

The `WmlFont::Masker` nested class (ctor at `0x562258`) appears to handle
optional-field presence tracking.

### 1.4 FontTable Container

**Imported symbols in wpsio**:
- `FontTable::~FontTable()` at `0x2eb5bc`
- `FontTable::Count()` at `0x2ecf18` -- returns number of fonts
- `FontTable::GetFontByIdex(unsigned int)` at `0x2ecf0c` -- get font by index

FontTable is a simple vector-like container of `WmlFont` entries parsed from
`fontTable.xml`.

---

## 2. Font Importer Object (wpsio side)

### 2.1 KTxDocumentImporter Font-Related Offsets

| Offset on KTxDocumentImporter | Type | Purpose |
|-------------------------------|------|---------|
| `0x88` | `void*` | Filter/event object (used in ImportThemeFontLang, ImportStyles) |
| `0x120` | `KTxFontsImporterBase*` | Cached font importer pointer |

### 2.2 _GetFontImporter() -- Lazy Init Getter

**Address**: `0x26078c`

```cpp
KTxFontsImporterBase* KTxDocumentImporter::_GetFontImporter() {
    KTxFontsImporterBase* cached = this->fontImporter;  // [this + 0x120]
    if (cached != nullptr)
        return cached;

    // Check if we need the DocFonts variant
    bool useFontTable = !sym_func_2dce58(this->field_0x08);

    if (useFontTable) {
        // VARIANT A: KTxFontsImporter (size=0x30)
        void* obj = operator new(0x30);
        IKFontTable* coreFontTable = this->_GetCoreFontTable();
        // Constructor at 0x267210
        KTxFontsImporter_ctor(obj, /*docImporter=*/this, coreFontTable);
    } else {
        // VARIANT B: KTxDocFontsImporter (size=0x48)
        void* obj = operator new(0x48);
        IKFontTable* coreFontTable = this->_GetCoreFontTable();
        // Constructor at 0x266ba4
        KTxDocFontsImporter_ctor(obj, /*docImporter=*/this, coreFontTable);
    }

    this->fontImporter = obj;  // store at [this + 0x120]
    return obj;
}
```

### 2.3 KTxFontsImporter (Variant A, size=0x30)

**RTTI strings** (from `izz`):
- `20KTxFontsImporterBase` at `0x3102f3`
- `16KTxFontsImporter` at `0x31030b`
- `19KTxDocFontsImporter` at `0x31031e`

**Constructor** at `0x267210`:

```cpp
void KTxFontsImporter_ctor(void* this, KTxDocumentImporter* docImp, IKFontTable* fontTable) {
    *(void**)(this + 0x00) = &vtable_KTxFontsImporter;   // 0x3d7000 + 0x8f8
    *(KTxDocumentImporter**)(this + 0x08) = docImp;
    *(IKFontTable**)(this + 0x10) = fontTable;
    *(void**)(this + 0x18) = this + 0x20;  // self-referential for inline storage
    *(void**)(this + 0x20) = nullptr;      // zero init
    *(void**)(this + 0x28) = nullptr;      // zero init
}
```

**Object layout (0x30 bytes)**:

| Offset | Size | Purpose |
|--------|------|---------|
| `0x00` | 8 | vtable ptr |
| `0x08` | 8 | `KTxDocumentImporter*` back-pointer |
| `0x10` | 8 | `IKFontTable*` core font table |
| `0x18` | 8 | inline data ptr (points to `+0x20`) |
| `0x20` | 8 | reserved/zero |
| `0x28` | 8 | reserved/zero |

**Vtable** (partially recovered from call sites):

| vtbl offset | Dispatch | Purpose |
|-------------|----------|---------|
| `+0x10` | `ImportFonts` | `fontImporter->vtbl[+0x10](fontImporter, KTxFonts*)` -- iterates fonts |
| `+0x18` | `ImportFont` | `fontImporter->vtbl[+0x18](fontImporter, int fontIdx, TxFontFamilyName*)` |
| `+0x20` | `GetFontIdByName` | `fontImporter->vtbl[+0x20](fontImporter, WStr const&)` -- returns int fontId |
| `+0x28` | `GetFontIdByIndex` | `fontImporter->vtbl[+0x28](fontImporter, int index)` -- returns int fontId |

### 2.4 KTxDocFontsImporter (Variant B, size=0x48)

Used when `IsNotUseFontTable()` returns true (non-table mode). Has a
ref-counted interface with `os_unfair_lock` for thread safety (lock/unlock
calls at `0x266bbc`/`0x266bf0`).

---

## 3. ImportFonts / ImportFont -- Entry Points

### 3.1 KTxDocumentImporter::ImportFonts(KTxFonts*)

**Address**: `0x260760`

```cpp
void KTxDocumentImporter::ImportFonts(KTxFonts* fonts) {
    KTxFontsImporterBase* imp = this->_GetFontImporter();
    // Tail-call through vtable at offset +0x10
    imp->vtbl->ImportFonts(imp, fonts);
}
```

### 3.2 KTxDocumentImporter::ImportFont(int fontIndex, TxFontFamilyName*)

**Address**: `0x260828`

```cpp
void KTxDocumentImporter::ImportFont(int fontIndex, TxFontFamilyName* ffn) {
    KTxFontsImporterBase* imp = this->_GetFontImporter();
    // Tail-call through vtable at offset +0x18
    imp->vtbl->ImportFont(imp, fontIndex, ffn);
}
```

### 3.3 KTxFonts::Add()

**Address**: `0x2668cc`

Each individual font entry is a `TxFontFamilyName` block allocated as 0x82a
bytes, zero-filled via `bzero(ptr + 2, 0x828)`. The first two bytes store a
`uint16_t` value `0x1000` (the charset marker for "default/auto").

```cpp
TxFontFamilyName* KTxFonts::Add() {
    TxFontFamilyName* entry = new TxFontFamilyName();  // operator new(0x82a)
    *(uint16_t*)entry = 0x1000;  // charset marker
    bzero(entry + 2, 0x828);     // zero rest of struct

    // Push into internal vector<TxFontFamilyName*>
    // The vector is at offsets [this+0x00, this+0x08, this+0x10]
    //   +0x00 = begin pointer
    //   +0x08 = end pointer
    //   +0x10 = capacity pointer
    ...push entry...

    return entry;
}
```

### 3.4 KTxFonts::AddReservedFont(KsoReservedFont, WStr const&)

**Address**: `0x2669d0`

Adds a "reserved" font (default fonts like "Times New Roman", "SimSun", etc.)
into a separate map structure at `[KTxFonts + 0x18]`. The `KsoReservedFont`
enum value is stored at offset `+0x00` of a stack-allocated pair, with the
WStr copy of the font name at `+0x08`.

---

## 4. TxFontFamilyName Struct Layout

**Size**: `0x82a` bytes (2090 decimal)

This is a large struct that mirrors the Word binary FFN (Font Family Name)
record with extended fields.

| Offset | Size | Type | Purpose | Evidence |
|--------|------|------|---------|----------|
| `0x00` | 2 | `uint16_t` | charset / family flags | Init to 0x1000 in `KTxFonts::Add()` |
| `0x02` | 1 | `uint8_t` | `prq` (pitch and family) | Via `_GetNewFfn` signature: `hh` = unsigned char args |
| `0x03` | 1 | `uint8_t` | `fTrueType` flag | Adjacent to pitch |
| `0x04` | 1 | `uint8_t` | charset (ANSI=0, SYMBOL=2, etc.) | Set in `_TxParseThemeFontName` at `[x19+4]` |
| `0x05`-`0x29` | 37 | | PANOSE + FONTSIGNATURE data | From `_GetNewFfn` params: `KFT_FONTSIGNATURE, KFT_PANOSE` |
| `0x2a` | 0x3fe | `char16_t[0x1ff]` | font name (null-terminated UCS-2) | `SetFontName` copies to `this+0x2a`; max `0x3e` bytes or `lsl x9, x8, 1` |
| `0x828` | 2 | `uint16_t` | null terminator / sentinel | Zeroed in `_TxParseThemeFontName` at `[x19+0x828]` |

Evidence for the `+0x2a` name offset: `KTxPropertyHelper::SetFontName` at
`0x298524` computes `add x0, x19, 0x2a` before calling `memcpy`. The size
guard uses `csel x2, x9, x8, lo` where `x8 = 0x3e` (maximum 31 characters
in 16-bit encoding).

`KTxPropertyHelper::SetFontAltName` at `0x2985f4` likely writes to a
secondary name region after the primary name.

---

## 5. Font Property Bag Constants

### 5.1 SetFontToPropertyBag

**Address**: `0x298098`
**Signature**: `SetFontToPropertyBag(KTxDocumentImporter*, WStr const& fontName, unsigned int propId, KPropertyBag*& bag)`

This function:
1. Calls `GetFontIdByName(docImporter, fontName)` to get the integer font ID
2. If result == -1, returns (font not found)
3. If `bag` is null, returns
4. Otherwise: calls `EnsureBag(bag)` at `0x1f178`, then writes the `(propId, fontId)` pair via `WriteProp(bag, propId, fontId)` at `0x1f234`

### 5.2 SetThemeFontToPropertyBag

**Address**: `0x2983fc`
**Signature**: `SetThemeFontToPropertyBag(KTxDocumentImporter*, unsigned int propId, long themeFontCode, KPropertyBag*& bag)`

This function:
1. Calls `GetThemeFontId(docImporter, themeFontCode)` to resolve the theme font
2. Calls `EnsureBag(bag)` at `0x1f178`
3. Writes `(propId, themeFontId)` via `WriteProp` at `0x1f234`

### 5.3 SetNormalStyleToPropertyBag

**Address**: `0x298168`
**Signature**: `SetNormalStyleToPropertyBag(KTxDocumentImporter*, unsigned int styleId, unsigned int propId, KPropertyBag*& bag)`

Gets the core document (`_GetCoreDocument()`) then calls
`vtbl+0xc8 => QueryInterface` for the style collection, then
`vtbl+0xa0 => GetStyleById(styleId, &styleObj)`. If found, writes `(propId, styleObj)`.

The `propId` values used at call sites include:
- The `propId` in `SetFontToPropertyBag` is passed through from callers (style/run property importers)
- `cmp w21, 0xffd` in `SetNormalStyleToPropertyBag` indicates font-related property IDs are below `0xffd`

### 5.4 GetPropSelf

**Address**: `0x298728`

```cpp
void* KTxPropertyHelper::GetPropSelf(KPropertyBag* bag, unsigned int propId) {
    if (bag == nullptr) return nullptr;

    // Extract bucket index: bits [3..27] = propId >> 3 & 0x1ffffff
    uint32_t bucket = (propId >> 3) & 0x1ffffff;
    void* node = *(void**)((char*)bag + bucket * 8 + 0x10);
    if (node == nullptr) return nullptr;

    // Check presence bit
    uint32_t bit = propId & 7;
    uint32_t mask = *(uint32_t*)node;
    if (!((mask >> bit) & 1)) return nullptr;

    // Return value at [node + bit * 8 + 4]
    return *(void**)((char*)node + bit * 8 + 4);
}
```

This reveals the KPropertyBag is a **sparse bitmap-indexed array**:
- The high 25 bits of the property ID select a bucket (pointer at `bag + bucket * 8 + 0x10`)
- The low 3 bits select a slot within that bucket
- Each bucket has a 32-bit presence bitmap at offset 0, followed by 8 value slots

---

## 6. Theme Font Resolution

### 6.1 GetThemeFontId

**Address**: `0x298444`

```cpp
int KTxPropertyHelper::GetThemeFontId(KTxDocumentImporter* docImp, long themeFontCode) {
    // Allocate stack space for a TxFontFamilyName (0x828 bytes + header)
    TxFontFamilyName ffn;
    ffn.charset = 0x1000;              // strh w8 at [sp+0x10]
    bzero(&ffn.name, 0x828);

    IKDocument* coreDoc = docImp->_GetCoreDocument();
    IKFontTable* fontTable = docImp->_GetCoreFontTable();

    // Resolve theme font code to actual font name
    // sym.func.000063dc(themeFontCode, coreDoc, fontTable, &ffn, nullptr)
    _ResolveThemeFontToFfn(themeFontCode, coreDoc, fontTable, &ffn, nullptr);

    // Check if resolution produced a valid name
    uint16_t nameCheck = *(uint16_t*)(&ffn + 0x2a);  // ldrh at var_3ah
    if (nameCheck == 0) {
        return -1;  // theme font not found
    }

    // Look up font ID by name through font importer
    KTxFontsImporterBase* imp = docImp->_GetFontImporter();
    WStr fontName(ffn.name_at_0x2a);  // construct WStr from char16_t*
    int fontId = imp->vtbl->GetFontIdByName(imp, fontName);  // vtbl+0x20
    ~WStr(fontName);
    return fontId;
}
```

### 6.2 _TxParseThemeFontName (kso)

**Address**: `0xaacb5c`
**Signature**: `_TxParseThemeFontName(int* result, void* themeData, void* coreDoc, void* arg3, void* arg4, TxFontFamilyName* ffn, int flag)`

This function resolves theme font references (`majorFont`, `minorFont`) to
concrete font names.

**Key logic**:
1. If `themeData == nullptr` or `coreDoc == nullptr`, return 0
2. Load the theme font code from `*result`:
   - Extract bits `[16..17]`: theme type (1=major, 2=minor)
   - Extract bits `[0..1]`: font script category (1=latin, 2=eastAsian, 3=complexScript)
3. If theme type is out of range (subtract 1, compare > 1), return 0
4. If script category is 0, return 0
5. Call the inner resolver `sym.func.00aacd28` to look up the font:
   - Uses `ksodrawing::ThemeFontScheme::majorFont()` / `minorFont()` (imported at `0x2eba48` / `0x2eba54`)
   - Then `ksodrawing::FontCollection::latinFont()` / `eastAsianFont()` / `complexScriptFont()`
6. Copy resolved name to `ffn->name` at offset `+0x2a` via `_Xu2_strncpy(ffn+0x2a, utf16, 0x3ff)`
7. Set charset byte at `ffn+4` to `0xff`
8. Zero the sentinel at `ffn+0x828`

### 6.3 _TxGetLangDefaultFontByTheme (kso)

**Address**: `0xaad060`
**Signature**: `_TxGetLangDefaultFontByTheme(TxFontFamilyName* ffn, void* themeData, void* langArg)`

Resolves the default font for a given language using the theme. Called during
initial document setup to establish the document's default fonts per script.

### 6.4 ImportThemeFontLang

**Address**: `0x261314`
**Signature**: `KTxDocumentImporter::ImportThemeFontLang(KWpsThemeFontLang const&)`

```cpp
void KTxDocumentImporter::ImportThemeFontLang(const KWpsThemeFontLang& lang) {
    if (this->IsIOBreak()) return;

    void* filterObj = this->field_0x88;
    // Call vtable function at vtbl+0x6f0 on filterObj
    // This retrieves the document's themeFontLang settings object
    void* settings = filterObj->vtbl[0x6f0/8](filterObj);

    // Copy the language data (KWpsThemeFontLang is 12 bytes: 8+4)
    uint32_t langId = *(uint32_t*)(lang + 8);
    *(uint32_t*)(settings + 8) = langId;

    uint64_t fontData = *(uint64_t*)(lang);
    *(uint64_t*)(settings) = fontData;
}
```

`KWpsThemeFontLang` struct (12 bytes):

| Offset | Size | Purpose |
|--------|------|---------|
| `0x00` | 8 | Font language pair (latin + eastAsia names, packed) |
| `0x08` | 4 | Language/bidi identifier |

---

## 7. Core Font Table (KFontTable in kso)

### 7.1 Key Methods

| Address | Method | Purpose |
|---------|--------|---------|
| `0x0c8138` | `_GetNewFfn(TxFontFamilyName const*, TxFontFamilyNameEx&, int, int, char16_t*, uchar charset, uchar pitch, KFT_FONTSIGNATURE, KFT_PANOSE, uint*, int)` | Register a new font entry in the core font table |
| `0x0ca580` | `_UpdateFontCache(TxFontFamilyName const*, uint)` | Update cache after font registration |
| `0x0cc68c` | `SetAltFontName(uint fontIdx, char16_t const*)` | Set alternate font name for substitution |
| `0x0cc3a0` | `CheckAvailableFont(ushort lid, uint*, TxFontFamilyName*)` | Check if a font is available for a given language |
| `0x0cbff0` | `SetDocument(IKDocument*)` | Associate font table with document |
| `0x0cba44` | `SetReservedFont(KsoReservedFont, uint)` | Register a reserved/default font |
| `0x0cbd70` | `GetReservedFont(KsoReservedFont, uint*)` | Retrieve a reserved font index |
| `0x0cbff8` | `IsUsableFont(char16_t const*)` | Check if a font is usable |
| `0x0cb3c0` | `IsEmbeddedFont(char16_t const*)` | Check if font is embedded |
| `0x0cb414` | `_IsPrivateFont(char16_t const*)` | Check if font is private/custom |
| `0x0cc098` | `GetFFNByLid(ushort languageId, uint*)` | Get font by language ID |
| `0x0cc7c8` | `CheckFontFamilyIndex()` | Validate all font family indices |
| `0x0cc564` | `SetMatchFamilyIndex(uint, uint)` | Set matched family index for substitution |

### 7.2 TxFontFamilyNameEx

Extended version of TxFontFamilyName used internally by KFontTable:

The `_GetNewFfn` signature shows the full parameter set for registering a font:
- `TxFontFamilyName const*` -- the parsed font name struct
- `TxFontFamilyNameEx&` -- output extended record
- `int, int` -- family type and weight hints
- `char16_t*` -- alternate name buffer
- `unsigned char charset` -- charset code (0=ANSI, 2=SYMBOL, 128=SHIFTJIS, etc.)
- `unsigned char pitch` -- pitch and family (low 2 bits = pitch, high 4 bits = family)
- `KFT_FONTSIGNATURE` -- Unicode subrange bitfield (4 x uint32 + 4 x uint32)
- `KFT_PANOSE` -- 10-byte PANOSE classification
- `unsigned int*` -- output font index
- `int` -- flags

---

## 8. Font Substitution

### 8.1 Approximate Font Table

**`GetApproximateFontTable()`** at `0x0afe20` in kso returns a pointer to a
static table at address `0x1b34000 + 0x9e0 = 0x1b349e0`. This is a compiled-in
substitution table mapping font names to approximate alternatives.

**`GetApproximateFont(QString const&)`** at `0x0afcf0` looks up a font name
in this table and returns the best match.

### 8.2 Font Substitution Chain in KFontTable

KFontTable implements a multi-stage substitution pipeline:

1. **`_ApproximateCharset(TxFontFamilyNameEx*)`** at `0x0c5f04`
   - Adjusts charset when the requested charset is unavailable on the system

2. **`_ApproximatePanose(KFT_PANOSE*, int, KFT_PANOSE*)`** at `0x0c7354`
   - Uses PANOSE classification to find visually similar fonts

3. **`_ApproximateFamilyName(TxFontFamilyNameEx*, int)`** at `0x0c6958`
   - Substitutes the family name using the built-in approximation table

4. **`_ApproximateTbleFamilyName(TxFontFamilyNameEx*)`** at `0x0c67ac`
   - Table-based family name substitution (generic lookup)

5. **`_ApproximateAltTableFamilyName_Mac(TxFontFamilyNameEx*, int)`** at `0x0c5dfc`
   - macOS-specific substitution (maps Windows font names to Mac equivalents)

6. **`_CheckAltFontName(TxFontFamilyNameEx*, int&)`** at `0x0c8ea8`
   - Checks if the font has an alternate name registered

7. **`_CheckRegFontMapping(TxFontFamilyNameEx*)`** at `0x0cc55c`
   - Checks the Windows registry-style font mapping

8. **`_CheckFontFamilySzName(char16_t const*, uchar*, uchar)`** at `0x0c7e78`
   - Validates font family name encoding

9. **`_CheckEmbedFontNickName(TxFontFamilyNameEx*, int)`** at `0x0ca568`
   - Checks embedded font nicknames

### 8.3 Platform-Specific Substitution

**macOS** (`GetApproximateAltTableFamilyName_Mac` at `0x0c5030`):
Maps common Windows fonts to macOS equivalents (e.g., "MS PGothic" -> system
CJK font).

**Unix/Linux** (`GetApproximateTbleFamilyName_Unix` at `0x0bbdd4` and
`GetApproximateTbleFamilyName_Unix_ET` at `0x0bd1ec`):
Linux-specific font mapping using fontconfig-style name resolution.

### 8.4 Font Availability APIs

- `_TxIsSysFontExisted(...)` at `0xaadf20` -- checks if font exists on system
- `_TxIsSysFontPanose(...)` at `0xaade68` -- checks system font by PANOSE
- `_TxFindSysSupportFont(...)` at `0xaadfa8` -- finds a system font supporting given script
- `_TxMatchFont(...)` at `0xaabf64` -- full font matching with fallback
- `_TxIsFontSupportLanguage(...)` at `0xaad2d4` -- checks language coverage
- `KFT_IsFontHasEmptyGlyph(...)` at `0x236974` -- checks for missing glyphs
- `KFT_IsSymbolFont(...)` at `0x236108` -- checks if font is a symbol font
- `KFT_Is_CJKFont(...)` at `0x235b84` -- checks if font is CJK
- `KFT_Is_BidiFont(...)` at `0x235b94` -- checks if font is BiDi

---

## 9. Embedded Font Support

### 9.1 Embed Font Import Chain

| Address | Method | Purpose |
|---------|--------|---------|
| `0x261730` | `ImportEmbedTTFFont(IStream*, WStr const&)` | Import an embedded TTF font from stream |
| `0x261314` | `ImportThemeFontLang(KWpsThemeFontLang const&)` | Import theme font language settings |
| `0x2616ac` | `ImportEmbedFontForDoc(void*, kbase::ks_wstring*)` | Import embedded font for document |
| `0x2616d8` | `_GetEmbedFontImporter()` | Lazy-init getter for embed font importer |
| `0x26175c` | `ImportEmbedFontForOOXML(IStream*, WStr const&, WStr const&)` | Import embedded font from OOXML package |

### 9.2 WmlFontTablePart::AddEmbedFontPart

**Address**: `0x5c6c04`

Adds an embedded font stream reference to the font table part. Called during
OOXML package traversal when `<w:embedRegular>`, `<w:embedBold>`,
`<w:embedItalic>`, or `<w:embedBoldItalic>` elements are encountered.

### 9.3 KFT APIs for Embedded Fonts

- `KFT_AddEmbedFont(...)` at `0x234394` -- register an embedded font
- `KFT_RemoveEmbedFont(...)` at `0x234a40` -- remove an embedded font
- `KFT_Is_PrivateFont(...)` at `0x2341d8` -- check if font is private
- `KFT_Is_FullTypeFont(...)` at `0x234e18` -- check if full font (vs subset)
- `KFT_GetUnLoadedPrivateFonts(...)` at `0x234de4` -- list unloaded private fonts
- `KFT_LoadPrivateFont(...)` at `0x2373d0` -- load a private font file
- `KFT_GetFontFilePath(...)` at `0x234c7c` -- get font file path

---

## 10. Font-Related Orchestrator Call Order

From the orchestrator (see `native-import-orchestrator-phases.md`), font
import happens **before** style import:

```
Phase N:     Import font table
               WordMainPart::GetFontTablePart()
               WmlFontTablePart::Read(FontTable*)
               KTxDocumentImporter::ImportFonts(KTxFonts*)
                 -> _GetFontImporter()
                 -> fontImporter->ImportFonts(fonts)
                    -> for each font: KTxFonts::Add() + populate TxFontFamilyName
                    -> KFontTable::_GetNewFfn() to register in core

Phase N+1:   Import theme font language
               KTxDocumentImporter::ImportThemeFontLang(KWpsThemeFontLang)
                 -> writes to filter object's theme lang settings

Phase N+2:   Import embedded fonts (if present)
               KTxDocumentImporter::ImportEmbedTTFFont(stream, name)
               KTxDocumentImporter::ImportEmbedFontForOOXML(stream, name, relId)

Phase N+3:   Import styles (uses font IDs established above)
               KTxDocumentImporter::ImportStyles(KTxStyles*)
```

This ordering is confirmed by the ImportStyles function at `0x26085c` which
references `this+0x88` (the filter object) -- the same field that
`ImportThemeFontLang` writes to -- meaning theme fonts must be resolved before
styles can reference them.

---

## 11. Charset Encoding Constants

From the `TxFontFamilyName` struct and `_TxParseThemeFontName` analysis:

| Value | Constant | Meaning |
|-------|----------|---------|
| `0x00` | ANSI_CHARSET | Western (Latin) |
| `0x01` | DEFAULT_CHARSET | System default |
| `0x02` | SYMBOL_CHARSET | Symbol font |
| `0x4D` (77) | MAC_CHARSET | Macintosh |
| `0x80` (128) | SHIFTJIS_CHARSET | Japanese |
| `0x81` (129) | HANGUL_CHARSET | Korean |
| `0x86` (134) | GB2312_CHARSET | Simplified Chinese |
| `0x88` (136) | CHINESEBIG5_CHARSET | Traditional Chinese |
| `0xA1` (161) | GREEK_CHARSET | Greek |
| `0xA2` (162) | TURKISH_CHARSET | Turkish |
| `0xB1` (177) | HEBREW_CHARSET | Hebrew |
| `0xB2` (178) | ARABIC_CHARSET | Arabic |
| `0xCC` (204) | RUSSIAN_CHARSET | Cyrillic |
| `0xFF` (255) | OEM_CHARSET | OEM / don't care |

The value `0x1000` used as the initial charset in `KTxFonts::Add()` appears to
be a WPS-specific sentinel meaning "charset not yet determined" -- it uses bits
above the standard 8-bit range.

---

## 12. Theme Font Encoding

From the `_TxParseThemeFontName` bit extraction at `0xaacb98`:

```
Theme font code word layout:
  bits [0..1]  = script category:  1=latin, 2=eastAsian, 3=complexScript
  bits [16..17] = theme type:       1=majorFont, 2=minorFont
```

The `_TxParseThemeFontIndex` function at `0xaad2e0` provides an alternative
entry point for parsing theme font indices.

Theme font resolution uses `ksodrawing::ThemeFontScheme` (kso symbols):
- `ThemeFontScheme::majorFont()` at `0x2eba48` -- returns `FontCollection*`
- `ThemeFontScheme::minorFont()` at `0x2eba54` -- returns `FontCollection*`
- `FontCollection::latinFont()` at `0x2eba18`
- `FontCollection::eastAsianFont()` at `0x2eba00`
- `FontCollection::complexScriptFont()` at `0x2eba0c`
- `FontCollection::typefaceFor(QString const&)` at `0x2eb9f4`

The `FontScheme` class in kso (at symbols `0x643d94` ff.) manages theme font
definitions:
- `FontScheme::SetName(WStr const&)` at `0x643d94`
- `FontScheme::_SetDftMajorFont()` at `0x643d98`
- `FontScheme::_SetDftMinorFont()` at `0x644a9c`
- `FontScheme::MakeDftFontSchema()` at `0x6457a0`

---

## 13. wo::serialFontName (kso)

**Address**: `0x2eab90` (imported in wpsio)
**Signature**: `wo::serialFontName(char const* xmlTag, int fontSlot, ISerialAcceptor*)`

This function serialises a font name reference for the OOXML writer. The
`fontSlot` parameter selects which font slot (0=ascii/latin, 1=eastAsia,
2=hAnsi, 3=cs) to serialise.

The related RTTI at `0x1570371` shows this uses a lambda:
`wo::serialFontName(...)::$_0` -- capturing the font table lookup for deferred
serialisation.

---

## 14. Summary: Font Import Data Flow

```
                     OOXML Package
                          |
                    fontTable.xml
                          |
                          v
              WmlFontTablePart::Read()
                          |
                   FontTableHandler
                    (SAX parsing)
                          |
                          v
                    FontTable object
                    (vector<WmlFont>)
                          |
          +---------------+---------------+
          |                               |
    KTxFonts::Add()               ImportThemeFontLang()
    (for each <w:font>)           (theme font settings)
          |                               |
    TxFontFamilyName              ThemeFontScheme
    struct (0x82a bytes)          majorFont / minorFont
          |                               |
          v                               v
    KTxDocumentImporter::ImportFont()
          |
    _GetFontImporter()
          |
    KTxFontsImporter::ImportFont()
          |
          v
    KFontTable::_GetNewFfn()
    (registers in core model)
          |
    +-----+------+
    |            |
    | if not     | _ApproximateCharset()
    | available  | _ApproximatePanose()
    |            | _ApproximateFamilyName()
    |            | _ApproximateAltTableFamilyName_Mac()
    |            |
    v            v
    Font ID   Substituted Font ID
    (uint32)  (uint32)
          |
          v
    Used by style/paragraph/run importers
    via SetFontToPropertyBag(propId, fontId)
```
