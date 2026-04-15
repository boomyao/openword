# WPS Word Web SDK Document Model — Complete Reverse Engineering

**Source**: `doc_application_pc.dc05fd15.chunk.en-US.js` (39,466 lines)  
**Key class**: `Hn` (DOCDocument) — main document model

---

## 1. Main Document Class (`Hn`, line 7233)

**Constructor**: `(naked_data, text_stream_data, concern_ranges, doc_info)`

**Key Properties**:
- `textStream` — Enhanced text stream wrapper (class `Ue`/`Ke`)
- `subdocs[]` — Array of subdocument regions
- `sections` — Section properties manager (class `bt`)
- `bookmarks` — Bookmark range manager (class `A`)
- `comments` — Comment range manager (class `E.c`)
- `fields` — Field range manager (class `Z`)
- `anchors`, `inlineAnchors` — Anchor managers
- `headersfooters` — Header/footer range manager (class `T`)
- `textboxs` — Textbox range manager (class `Q`)
- `stylesheet` — Style definitions
- `autoNumMgr` — Auto-numbering manager (class `Ct`)
- `datalogics` — Multi-layer text processing pipeline
- `docInfo` — Document metadata

**Subdocument Structure**:
```typescript
interface Subdocument {
  subdoc_type: SubDocType     // MainText=0, Footnote=1, etc.
  subdoc_offset: number       // Start position in global stream
  subdoc_size: number         // Size including boundary
  toDocumentPosition(pos): number  // Local → global position
  contain(pos): boolean
}
```

---

## 2. Text Stream Architecture

**Primary Class**: `Ue` (alias `Ke`, line 2376)

**Layers (stacked bottom-to-top)**:
1. **PureTextStream** (`Ie`) — Base text content
2. **RevisionTextStream** (`Le`) — Tracked changes (insertions/deletions)
3. **FitTextLayer** (`Ye`) — Fit-text formatting
4. **Output layer** — Final merged text

**Methods**:
- `getPureTextStream()` — Base layer (attached to doc observer)
- `getRevisionTextStream()` — Tracked changes layer
- `getFitTextLayer()` — Fit-text overlay
- `update(textRange)` — Update with new data
- `getText(pos, len)` — Retrieve text
- `getTextSize()` — Total size

**Subdocument Regions** (in order within text stream):
- `mainText` (P.MainText)
- `footnote` (P.Footnote)
- `endnote` (P.Endnote)
- `footnoteBody` (P.FootnoteBody)
- `endnoteBody` (P.EndnoteBody)
- `headerFooter` (P.HeaderFooter)
- `textBox` (P.Textbox)
- `macro` (P.Macro)
- `comment` (P.Comment)

Boundary characters (`Re.D`, `Re.F`) mark subdocument boundaries.

---

## 3. Property Tables (chpx/papx)

### 3.1 Character Properties Table (`be`, line 1328)

Extends `me` (PapxTable base). Stores character-level formatting.

**Methods**:
- `insert(pos, len, chpx)` — Insert property range
- `shrink(pos, len)` — Remove property range
- `modifyProp(pos, len, modifier)` — Apply function to properties
- `trySplit(pos)` — Split range at position
- `tryMerge(pos)` — Merge adjacent identical ranges

### 3.2 Paragraph Properties Table (`me`, line 1224)

**Methods**:
- `split(pos, prop?)` — Split at position
- `collectProperites(pos, len)` — Gather all props in range
- `modifyProp(pos, len, modifier)` — Apply function
- `safeMerge(pos, len)` — Merge adjacent same props
- `reset(pos, len, propList)` — Replace properties

### 3.3 Property Range Structure

```typescript
interface PropertyRange {
  pos: number           // Start position
  end: number           // End position
  _node: {
    prop: Property      // ChpxPropBag or PapxPropBag
  }
}
```

### 3.4 Property Access

```typescript
// Character properties at position
chpx = chpxTbl.fetchHintContainPos(HintVT.it_hint1, pos)
// → {pos, len, prop: ChpxPropBag}

// Paragraph properties
papx = papxTbl.fetchHintContainPos(HintVT.it_hint1, pos)
// → {pos, len, prop: PapxPropBag}
```

### 3.5 Property Modification Modes

```typescript
enum PropertyAction {
  Set = 0,       // Replace with new values
  Clear = 1,     // Remove specific props
  Cover = 2,     // Clear then set
  RawSet = 3,    // Raw replacement
  RawCover = 4   // Raw clear + set
}
```

---

## 4. Data Logic Layers

Multi-layer property resolution pipeline:

```
datalogics.prime = textStream.getPureTextStream()
    ↓
datalogics.comment = new Rn(prime, doc)        // Comment placeholders
    ↓
datalogics.revised = new Xt(comment, doc)      // Tracked changes
    ↓
datalogics.final = It.adapt(new Nt(revised, doc), doc)  // Styled output
```

**Data Logic Methods**:
```typescript
interface DataLogic {
  getChpx(pos, rule): {pos, len, prop: ChpxPropBag, good: boolean}
  getPapx(pos, rule): {pos, len, prop: PapxPropBag, good: boolean}
  getChpxWithPap(pos, papx_pos)
  getNextChpx(hint), getNextPapx(hint)
  collectChpxs(pos, len): ChpxPropBag[]
  collectPapxs(pos, len): PapxPropBag[]
  atPapxBound(pos): boolean
  atChpxBound(pos): boolean
  
  // Styled property resolution
  dealChpx(pos, chpx, isSpecial, style, useBodyStyle?, userId?)
}
```

**Access pattern**:
```typescript
final_logic = doc.getDataLogic("final")
chpx = final_logic.getChpx(pos, rule)
papx = final_logic.getPapx(pos, rule)
```

---

## 5. Section Model (`mt`, line 2957)

**Constructor**: `(pos, len, data, document)`

### 5.1 Page Geometry
- `getPageWidth()`, `getPageHeight()`
- `getPageMargin()` → `{top, bottom, left, right}`
- `getPageOrientation()`
- `getGridWidth()`, `getGridHeight()`
- `getGutterMargin()`

### 5.2 Columns
- `getColumnsCount()`
- `hasCompartLine()`
- `getColumnItem(index)` → `{columnWidth, space}`
- `getColumnsBidi()`

### 5.3 Headers/Footers
- `getHeaderFooterRange(type)` — Types: firstHeader/Footer, oddHeader/Footer, evenHeader/Footer
- `isFirstDiff()`, `isOddEvenDiff()`

### 5.4 Other Properties
- `getSnapMode()`, `getTextFlow()`
- `getPageNumStart()`, `getPageNumFormat()`
- `getLineNumbering()`, `getFootnotePr()`, `getEndnotePr()`
- `getBorder(side)`, `getBorderApplyTo()`

### 5.5 Section Collection (`bt`)
```typescript
interface Sections {
  rangeClass: RangeClass<Section>
  length: number
  getSection(pos): Section | null
  getSectionIndexByPos(pos): number
  getItem(index): Section
  isOnlyOneSection(): boolean
}
```

---

## 6. Field System (`L`, line 258)

### 6.1 Field Structure
```
[BEGIN] < instructions > [SEP] < result > [END]
  |        code_range      |    result_range    |
```

**Properties**:
- `type` — PAGE, NUMPAGES, TOC, PAGEREF, FORMTEXT, etc.
- `sep` — Position of field separator
- `codeBegin`, `codeEnd` — Instruction range
- `resultBegin`, `resultEnd` — Result display range
- `locked`, `showCodes`, `needUpdate`

### 6.2 Field Factory
Creates typed fields:
- PAGE → PageField
- NUMPAGES/SECTIONPAGES → PageCountField
- PAGEREF/TOC → BookmarkReferenceField
- FORMTEXT → FormTextField
- MACROBUTTON → MacroButtonField
- FORMCHECKBOX → CheckboxField

### 6.3 Field Collection (`Z`)
```typescript
interface Fields {
  getField(pos): Field
  getAllFields(): Field[]
  getInnerField(pos): Field     // Innermost nested field
  getFields(range): Field[]
}
```

---

## 7. Auto-Numbering (`Ct`, line 3390)

**Constructor**: `(naked_autoNumbers)`

```typescript
interface AutoNumberDefinition {
  levels: NumberingLevel[]     // 0–8 levels
  private: {
    levels: [{
      chpx: ChpxPropBag       // Font for number
      papx: PapxPropBag       // Indent/spacing
      numFormat: string
    }]
  }
}
```

**Methods**:
- `findAutoNum(listId)` — Get definition
- `findListGalleryInfo(listId)` — Gallery metadata
- `getOverrideAutoNum(listId)` — Override definition
- Caching: `cached[listId]`, `galleryCached[listId]`, `overrideCached[listId]`

---

## 8. Document Construction (Builder Pattern)

Class `Ln` (line 7094) — chainable initialization:

```typescript
new Hn(naked_doc, text_stream, concern_ranges, doc_info)
  ├→ Builder setup
  ├→ Subdocuments: mainText, footnote, endnote, textBox, macro, comment
  ├→ TextStream: layered (pure → revision → fittext → output)
  ├→ Headers/Footers
  ├→ Sections → Range tree
  ├→ Bookmarks → Range tree
  ├→ Comments → Range tree
  ├→ Fields → Range tree
  ├→ Footnotes/Endnotes → Note managers
  ├→ initDataLogic() → prime → comment → revised → final
  ├→ Color Manager
  ├→ Review Manager
  └→ initOver: finalization
```

---

## 9. Document Operations

### 9.1 Text Insert
```
insertText(pos, text, chpx?, papxMode?, isNewPara?, papx?)
  → core.insert(pos, text)
  → chpxTbl.insert(pos, text.length, chpx)
  → papxTbl.expand(pos, text.length)
  → if isNewPara: papxTbl.split(pos + len, papx)
  → dispatch: onBeforeInsertText, onInsertText, onPapxChanged
```

### 9.2 Text Delete
```
deleteText(pos, len)
  → papxMerge = papxTbl.safeMerge(pos, len)
  → core.delete(pos, len)
  → chpxTbl.shrink(pos, len)
  → papxTbl.remove(pos, len)
  → dispatch: onBeforeDeleteText, onDeleteText, onPapxChanged
```

### 9.3 Property Modify
```
modifyChpx(pos, len, changes, mode)
  → chpxTbl.modifyProp(pos, len, modifier)
  → dispatch: onChpxChanged

modifyPapx(pos, len, changes, mode)
  → papxTbl.modifyProp(pos, len, modifier)
  → dispatch: onPapxChanged
```

---

## 10. Event System

**Observer interface**:
```typescript
interface DocumentObserver {
  onInsertText(pos, text, chpx, papx, observer, isNewPara)
  onDeleteText(pos, deleted_text, papxTbl_backup)
  onChpxChanged(range, metadata)
  onPapxChanged(range, metadata)
  onSectionxChanged(section)
  onBookmarksChange(bookmark)
  onSettingsChanged()
}
```

Document dispatches events to all attached observers (layout engine, UI, etc.).

---

## 11. Position System

**Global Character Position (GCP)**: All positions are indices in the combined text stream `[0, totalTextSize)`.

```typescript
locateStory(pos): Subdocument      // Which subdoc contains pos
getSubDocType(pos): SubDocType     // 0=MainText, 1=Footnote, etc.
getSubDocOffset(type): number      // Subdoc start in global stream
getSubDocSize(type): number        // Subdoc size
toDocumentPosition(subdoc_pos): number  // Local → global
```

---

## 12. Range Management

All range-based features use a unified range class system:

| Key | Type | Description |
|-----|------|-------------|
| `C.r` | sections | Section ranges |
| `C.b` | bookmarks | Bookmark ranges |
| `C.j` | fields | Field ranges |
| `C.c` | comments | Comment ranges |
| `C.a` | anchors | Floating anchor ranges |
| `C.n` | inlineAnchors | Inline anchor ranges |
| `C.m` | headersfooters | Header/footer ranges |
| `C.u` | textboxs | Textbox ranges |
| `C.g` | documentFields | Document-level fields |
| `C.k` | footnotes | Footnote ranges |
| `C.h` | endnotes | Endnote ranges |

**Collect operation**: `collectRanges(pos, len)` → array of `{classType, ranges[{pos, len, node}]}`
