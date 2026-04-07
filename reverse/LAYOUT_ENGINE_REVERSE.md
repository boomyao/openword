# WPS Word Web SDK Layout Engine — Complete Reverse Engineering

**Source**: `doc_viewupdater.3441a37e.chunk.en-US.js` (19,526 lines)  
**Webpack chunk**: `af63`, single module exporting `defaultUpdater` (minified: `ji`)

---

## 1. Module Structure

Single webpack module that exports the `DefaultLayoutUpdater` class. This is the main entry point for the entire document layout pipeline. It depends on ~124 external modules from shared chunks (common, index-pc, pc).

---

## 2. Major Classes (~22 identified)

### 2.1 Core Orchestration

#### DOCViewUpdater (`C`)
Main orchestrator for document layout updates.

**Constructor**: `(data, glyphpool, typoinfo, autonum, fieldManager)`

**Key Properties**:
- `lookaheads`: LookaheadToolkit instance
- `view`: View model with pages, layouts, ranges
- `document`: Document model (text, styles, sections)
- `autonum`: Numbering/bullet system

**Observer Methods** (reacts to document model changes):
- `onBeforeInsertText(range)` — Pre-insert layout invalidation
- `onInsertText(range)` — Post-insert range expansion
- `onDeleteText(range)` — Text removal handling
- `onChpxChanged(range)` — Character property changes
- `onPapxChanged(range)` — Paragraph property changes
- `flagByRange(begin, end)` — Mark ranges for update
- `pendingByOutdatedRange(range)` — Queue layout recalculation
- `invalidateView(range)` — Full re-layout trigger

#### MobileViewUpdater (`Di`)
Mobile/single-page rendering orchestrator. Mixes in `DOCViewUpdater` + `DOCLayout`.

**Key Methods**:
- `init(data)` — Initialize with factories
- `updateUntil(condition)` — Incremental layout loop
- `updateViewport()` — Viewport-based update
- `updateToPosition()` — Position-based update
- `jumpTo()` — Section navigation
- `pushUpdatingPage()` — Page queue management
- `checkUpdatePage()` — Page validity check

#### MobilePageUpdater (`vi`)
Page-level layout orchestration.

**Key Methods**:
- `updatePage(page, status)` — Main page layout
- `enterPage()` / `leavePage()` — Page lifecycle
- `updateShapes()` — Floating object positioning
- `updateComments()` — Comment positioning
- `updateLastTable()` — Table finalization

#### DOCSceneUpdater (`di`)
Main document layout scene coordinator.

**Key Methods**:
- `init()` — Initialize host updaters
- `makeLinePolicies()` — Create line layout policies
- `getHostUpdaterAt(level)` — Get updater for layout level

### 2.2 Line Breaking System

#### PackUpdater (`ln`)
Line-by-line layout engine. Uses a **state machine** with actions:

**States**: `Init → Checkpoint → ExpectNextZone → LineBroken → LineEnd → DataEnd → Term`

**Constructor**: `(hostUpdater, linePolicies, lineBreakers)`

**Key Methods**:
- `updateLine(line, lineStatus)` — Main line layout state machine
- `selectZonePolicy()` — Select text/field/note/math zone
- `selectZonePolicyByChpxBegin()` — Character property zone
- `selectZonePolicyBySpecChar()` — Special character (field, footnote) zone

#### TextLineBreaker (`we`)
Character-level line breaking logic.

**Static Methods**:
- `isPartOfWord(glyph, iterator, context)` — Word boundary detection
- `isHiddenCanSkipGlyph(line, glyph)` — Visibility checks
- `extendHiddenBefore(line, dataStatus, begin, end)` — Hidden char extension

#### WordBreaker (`Le`)
Word-break-specific logic.

- `firstExecute(line, lineStatus, context)` — Initial word break attempt
- `execute(line, lineStatus, context)` — Main breaking logic
- Rolls back non-breaking words when space is insufficient

#### OfficialModeBreaker (`Ie`)
Chinese/GB standard compliance breaking. Extends `WordBreaker`.

- `firstExecute()` — Official mode-specific first pass
- `_needRollBack()` — Check if rollback required for single-word lines

#### HeadTailPunctuationBreaker (`Be`)
CJK punctuation hanging/orphaning.

- `execute(line, lineStatus, context, fontInfo, complexInfo)` — Prevents hanging punctuation at line end/start

#### ParagraphPunctuationBreaker (`Oe`)
Paragraph-level punctuation handling.

- `execute(line, lineStatus, context)`
- `isCanSkipChar()` — Determines skippable characters

**Breaking chain** (applied sequentially):
```
TextLineBreaker → WordBreaker → OfficialModeBreaker 
→ HeadTailPunctuationBreaker → ParagraphPunctuationBreaker
```

### 2.3 Height & Spacing

#### LineHeightCalculator (`Ne`)
Computes line height and baseline positioning.

- `calcHeight(line, context, params)` — Main height calculation
- `calcLineHeightInfo(line, context, params)` — Aggregate character metrics
- `calcBaseLinePos(line, context, heightInfo, adjustInfo)` — Baseline positioning
- `isWeekChar()` — Weak character detection (spaces, breaks)
- `isNatureGlyph()` — Glyph classification

**Output**: Sets line `ascent`, `descent`, `baseline`, `rect.bottom`, `adjHeight`

#### CompressionHandler (`He`)
Text compression/expansion for justification.

- `doFirstCompress(line, lineStatus, context)` — Initial compression
- `calcInitSpacing(line, lineStatus, context)` — Spacing computation
- `doCompress()` — Apply compression
- `updateLineMdInfo()` — Track modifications in `lineMdInfo.dxList[]`

#### BorderHandler (`et`)
Paragraph border rendering.

- `onLineBegin()` / `onLineEnd()` / `onPackDone()` — Border lifecycle
- `_calcBdrWidth()` — Width computation
- Handles border merging between consecutive paragraphs

#### SpacingHandler (`tt`)
Paragraph spacing (before/after) management.

- `onLineBegin()` — Spacing initialization
- `_initParaSpacing()` — Space value extraction
- Context-dependent spacing (collapsing rules)

#### IndentHandler (`A`)
Paragraph indentation.

- `execute(line, lineStatus, context)` — Apply indents
- `updateRectByIndent(line, lineStatus, context)` — Adjust line rect
- Handles first-line, hanging, left/right, RTL

### 2.4 Auto-Numbering

#### AutoNumberHandler (`me`)
Bullet/numbering system.

- `execute(line, lineStatus, context)` — Add auto-num if needed
- `calcAutoNumInfo()` — Compute number dimensions
- `createAutoNum()` — Number object creation
- `calcAutoNumText()` — Format number string
- `calcJCOffset()` — Justify/align offset
- `getFontIndex()` — Font selection for numbers

**Output**: `line.auto_num = { width, height, baseline, ascent, jcOffset, followTabInfo, chpx, isBullet, uniqueId }`

### 2.5 Host/Container Management

#### HostAgent (`Pt`)
Layout host (paragraph/table cell/frame) management.

- `makePackToolkit()` — Creates pack updater toolkit
- `onEnterPack()` / `onLeavePack()` — Pack lifecycle
- `acceptUpdatingLine()` — Line acceptance logic
- `revertCommitedLine()` — Rollback handling
- `onParaDone()` — Paragraph completion

### 2.6 Lookahead System

#### Lookahead (`P`)
Tracks range-based layout adjustments.

**Constructor**: `(begin, end, host, breakingPack, breakingLine)`

#### LookaheadFactory (`b`)
- `makeLookaheadOfBreakingLine(endPos, host, line)` — For line breaks
- `makeLookaheadOfBreakingPack(endPos, host, pack)` — For pack breaks
- `makeLookaheadOfRollback(endPos, host, beginPos)` — For layout rollbacks

#### LookaheadToolkit (`T`)
- `collectResumeInfo(range, result)` — Aggregates lookaheads in a range
- `closureRollback(host, range, mate, isForced)` — Computes rollback closure

### 2.7 View/Page

#### ViewPage (`ci`)
Single page layout container.

**Key Properties**:
- `rect` — Page bounding box
- `page.lines[]` — TextLine array
- `layout_index` — Index in layout_pages
- `section`, `pageNum`, `isSecFirstPage` — Section info
- `isTable`, `_prevTable`, `_nextTable` — Table chaining
- `_drawingOffset` — Shape offset

### 2.8 Floating Objects

Shape positioning via anchor points and wrap constraints:

| Wrap Type | Function | Description |
|-----------|----------|-------------|
| Tight | `lt()` | Wrap along shape geometry contour |
| Through | `pt()` | Wrap through shape holes |
| Square | `ut()` | Wrap around bounding rect |
| None | `ct()` | No text wrapping |

---

## 3. Key Data Structures

### 3.1 TextLine

```typescript
interface TextLine {
  // Range in document
  range: { begin: number, end: number, pos: number, len: number }
  
  // Geometry (in twips/pixels)
  rect: { left, top, right, bottom, width, height }
  baseline: number
  ascent: number
  descent: number
  textHeight: number
  adjHeight: number
  strongAscent: number
  strongDescent: number
  baseHeight: number
  
  // Paragraph flags
  is_para_first: boolean
  is_para_last: boolean
  isFirstLineInPara: boolean
  
  // Line state
  isHidden: boolean
  isControlLine: boolean
  isBrokenAfter: boolean     // Ends at a break
  isPackBroken: boolean       // Pack boundary
  isSnippetLine: boolean      // Header/footer/shape
  isLastTable: boolean        // Final table row
  hasPuncHang: boolean        // Hanging punctuation
  isLineBroken: boolean       // Line break occurred
  isOMathPara: boolean        // Math content
  bLineCompressed: boolean    // Compression applied
  
  // Spacing
  before_space: number
  after_space: number
  border: { left_width, right_width, before_width, after_width }
  
  // Character zones (runs with common properties)
  zones: Array<{
    range: { pos, len }
    typoRange: { pos, len }
    type: ZoneType            // Text=0, Field=1, Note=2, Math=3
    glyphGroup: GlyphGroup
  }>
  
  // Auto-numbering
  auto_num: {
    width, height, baseline, ascent,
    jcOffset: number,         // Justification offset
    followTabInfo: object,    // Tab stop info
    chpx: ChpxPropBag,
    isBullet: boolean,
    uniqueId: number
  } | null
  
  // Compression modifications
  lineMdInfo: {
    dxList: Array<{ idx: number, dx: number }>       // Width adjustments
    dOffsetList: Array<{ idx: number, dOffset: number }> // Offset adjustments
  }
  
  // Special content
  tablecells: TableCell[]     // For table lines
  embedShapes: Shape[]        // Embedded objects
  sublines: TextLine[]        // Sub-lines (table cells)
  
  // Hierarchy
  parent: Pack
  host: Host
}
```

### 3.2 ViewPage

```typescript
interface ViewPage {
  rect: { left, top, right, bottom }
  outer_rect: Rect            // Extended with margins
  inner_rect: Rect            // Content area
  layout_index: number        // Index in layout_pages[]
  
  page: {
    lines: TextLine[]
    firstline: TextLine
    lastline: TextLine
    footnotes: SubDoc
    endnotes: SubDoc
    isPageBroken: boolean
    isFootnoteSep: boolean
    isEndnoteSep: boolean
    prevPack: Pack
    range: { pos, len }
  }
  
  // Section/numbering
  section: Section
  pageNum: number
  isSecFirstPage: boolean
  
  // Table chaining
  isTable: boolean
  _prevTable: ViewPage | null
  _nextTable: ViewPage | null
  tableWidth: { width: number }
  _drawingOffset: { x: number, y: number }
  
  // Rendering cache
  renderInfo: RenderInfo
}
```

### 3.3 LineStatus (layout-time state)

```typescript
interface LineStatus {
  charPos: number             // Current character position
  rect: Rect                  // Available width
  ccp: number                 // Character count
  ccpTypo: number             // Typographical count
  
  // Breaking flags
  isRTL: boolean
  bWordWrap: boolean
  bHangAnsiPunc: boolean
  bHangAsiaPunc: boolean
  isLineBroken: boolean
  bWholeLineBack: boolean     // Roll back entire line
  
  // Compression state
  lineCompress: {
    curWidth: number
    bForbidCompress: boolean
    comAtom: object
    spaceComList: any[]
    puncComList: any[]
    lastNotSpaceGlyph: number
  }
  
  // Glyph iterators
  thisGlyphIterator: GlyphIterator
  lastGlyphIter: GlyphIterator
  lastVisibleGlyphIter: GlyphIterator
}
```

### 3.4 Constants

**SubDocType**:
| Value | Name |
|-------|------|
| 0 | MainText |
| 1 | Footnote |
| 2 | Endnote |
| 3 | Textbox |
| 4 | TextboxInHF |

**ZoneType**:
| Value | Name |
|-------|------|
| 0 | Text |
| 1 | Field |
| 2 | Footnote/Endnote |
| 3 | Math |

---

## 4. Core Algorithms

### 4.1 Line Breaking

The line breaking algorithm is a **state machine** in `PackUpdater.updateLine()`:

```
actionInit
  → Select zone policy (text/field/note/math)
  → Call policy.onLineBegin()
  → Initialize line status

actionCheckpoint
  → Save state for potential rollback

actionExpectNextZone
  → Query dataStatus for chpx
  → Create zone object
  → For each glyph in zone:
      1. Check break rules:
         TextLineBreaker.isPartOfWord()
         → WordBreaker.execute()
         → OfficialModeBreaker (GB standard)
         → HeadTailPunctuationBreaker (CJK)
         → ParagraphPunctuationBreaker
      2. Measure glyph width via glyphpool
      3. Accumulate into line width
      4. If width overflow:
         → Try compression (CompressionHandler)
         → If still overflow → actionLineBroken
  → If more zones → loop

actionLineBroken
  → Terminate zone processing
  → Proceed to actionLineEnd

actionLineEnd
  → LineHeightCalculator.calcHeight()
    → Iterate zones for maxAscent, maxDescent
    → Determine line height mode (single/fixed/at-least/exact)
    → Calculate baseline via calcBaseLinePos()
    → Apply grid snapping if enabled
    → Set rect.bottom = rect.top + height
  → BorderHandler.onLineEnd()
  → SpacingHandler applied
  → IndentHandler.execute()
  → Shape wrap adjustments (tight/through/square)
  → Accept or rollback line

actionDataEnd
  → No more text to process
  → Finalize line
```

### 4.2 Pagination

```
MobileViewUpdater.updateUntil()
  → jumpTo(page)              // Locate starting page/section
  → pushUpdatingPage()        // Create/reuse page
  → linkPage()               // Position page in view
  → updatePage()
      → mobilePageUpdater.pushPage()   // Init pack queue
      → mobilePageUpdater.updatePage() // Layout all packs
          → For each pack:
              → DOCSceneUpdater.updateHost()
                  → For each line:
                      → PackUpdater.updateLine()  // Full line breaking
                      → Store in page.lines[]
              → HostAgent.onLeavePack()
      → updateShapes()        // Position floating objects
      → updateComments()      // Position annotations
  → pageDone()
      → composeProcessLayout() // Render page
      → Detect footnote/endnote separators
      → Check page compatibility for chaining
  → Loop until all pages or viewport filled
```

### 4.3 Table Layout

Tables are laid out as a sequence of `TableLine` objects:

1. Table detected as `TableLine` in pack
2. `TableAgent` initialized with row data
3. For each row:
   - Create row pack(s)
   - For each cell: create nested `DOCSceneUpdater`, recursively lay out cell content
   - Measure cell height, align cell heights
   - Commit row pack
4. Table can break across pages
5. Table chaining via `_prevTable`/`_nextTable` on ViewPage

### 4.4 Incremental Update

**Change Detection**:
- Text insert/delete → expand/contract all ranges → queue recalculation
- Property changes → flag affected ranges → `pendingByOutdatedRange()`

**Lookahead Mechanism**:
```
When line/pack breaks → create Lookahead(begin, end, host)
When resuming after change:
  → collectResumeInfo(changeRange) → breakingLines, breakingPacks, rollbacks
  → closureRollback() → expand to include dependent content
  → Re-layout only affected pages
```

**Selective Update**:
1. Find first page containing change
2. Layout forward from that page
3. Stop when reaching pages with compatible layout
4. Reuse unchanged pages

---

## 5. Design Patterns

| Pattern | Usage |
|---------|-------|
| **State Machine** | PackUpdater.updateLine() — Init/Checkpoint/ExpectNextZone/LineBroken/LineEnd/DataEnd/Term |
| **Policy** | ZonePolicy (text/field/math), LinePolicy (text/table/snippet), HostAgent types |
| **Factory** | LookaheadFactory, UpdaterFactory, ShapeCardFactory |
| **Observer** | DOCViewUpdater observes document model changes |
| **Mixin** | `p.a.mix(TargetClass, MixinBase)` — prefixed methods: `mixin_Interface_method` |
| **Toolkit** | packToolkit encapsulates packUpdater + lanePolicy + layersPolicy + embedPolicy + notesPolicy |
