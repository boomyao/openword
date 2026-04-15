# WPS Word Web SDK Rendering Architecture

## Overview

The WPS Word Web SDK rendering pipeline is a three-layer architecture:

```
Document Model → Layout Engine → SVG Renderer
  (textStream,     (line breaking,    (SVG text/path
   chpx, papx)      pagination)        elements)
```

All layers run entirely client-side in JavaScript. Output is SVG (not Canvas2D).

## Chunk Inventory (450K lines total)

| Chunk | Lines | Role |
|---|---|---|
| `pc.d51969ce` | 99K | PC platform layer |
| `app-ready-common.5fec8cd2` | 98K | Core: glyph system, text measurement |
| `doc_application_pc.dc05fd15` | 39K | Document model, operations |
| `index-pc.811ec955` | 38K | Entry point, initialization |
| `lazy-pc.8c1e3536` | 38K | Lazy-loaded features |
| `preload-w.5693e374` | 27K | Preloading, core infrastructure |
| `doc_viewupdater.3441a37e` | 19K | **Layout engine** |
| `uilManager_pc.96780e5b` | 16K | UI interaction layer |
| `doc_canvas_manager.93d728d1` | 15K | **SVG renderer** |
| `common.16e0e0df` | 14K | Shared utilities |
| `app-ready-common-1.16e07086` | 11K | More core utils |
| `app-ready-pc.2f75b87b` | 9K | PC-specific |
| `doc_application_base.93c64489` | 5K | Base application |

---

## Layer 1: Layout Engine (`doc_viewupdater`)

**Main Export:** `defaultUpdater` (Module "6a83")

### Core Classes

**ViewUpdater** — Main layout orchestrator
- `init()` — Initialize with data, document, glyphpool
- `updateToPosition(pos)` — Layout up to document position
- `updateRange()` — Layout document range
- `updateOnIdle()` — Progressive layout on idle
- `pushView()` — Push layout results to view
- `updatePage()` / `tryUpdatePage()` — Individual page layout
- `sectionDone()` — Check if section layout complete
- `calcSectionInfo()` — Calculate section boundaries

**ContentUpdater** — Main document content layout
- `snippetUpdaters` — Section/snippet layout
- `textboxUpdater` — Textbox layout
- `hostUpdaters` — Host/frame layout
- `pageUpdater` — Page management
- `sceneUpdater` — Scene/background layout

**PageFactory** — Page creation/management
- `makePage()` / `freePage()` — Lifecycle

**TextLinePolicy** — Typography/line-breaking rules
- `measureChars()` — Measure character widths
- `adjustSpaceWidth()` — Space width adjustments
- `canDoFirstCompress()` — Line head compression
- Asian/CJK line-breaking rules (kinsoku)

### Key Data Structures

**TextLine** — Single line of laid-out text
```
{
  rect: { left, top, right, bottom }  — Line bounding box
  baseline: number                     — Baseline Y position
  glyphGroupInfos: GlyphGroupInfo[]   — Character data
  range: { begin, end }               — Document position range
  isLayoutRTL: boolean                — Right-to-left
  renderInfo: { svgNode, ... }        — Cached SVG
}
```

**ViewPage** — Page representation
```
{
  layout_index: number    — Page number
  section: Section        — Section object
  lines: TextLine[]       — Lines on page
  rect: Rect              — Page rectangle
  contentPage             — Header/footer relationship
  decorativePage          — Decorative elements
}
```

**ViewData** — Full layout state
```
{
  layout_pages: ViewPage[]
  textLineRanges: RBTree     — Spatial index
  pagePos[], pageWidths[], page_heights[]
}
```

### Layout Pipeline
```
updateToPosition(pos)
  → updateUntil(callback)
    → checkUpdatePage(pageIndex)
      → glyphpool.validate(range)    // measure chars
      → TextLinePolicy.measureChars() // apply rules
      → break into TextLines          // line breaking
      → paginate                       // page breaking
```

### Lookahead Mechanism
- `makeLookaheadOfBreakingLine()` — Predict line breaks
- `makeLookaheadOfBreakingPack()` — Predict paragraph breaks
- `makeLookaheadOfRollback()` — Undo prediction

---

## Layer 2: SVG Renderer (`doc_canvas_manager`)

**Main Export:** `defaultManager` (Module "19f2")  
Also exports: `commentManager`, `stylePreviewManager`

### SVG Context Wrapper

Custom context wrapping SVG with Canvas2D-like API:
```
fillText(text, x, y)    — Draw text
strokeText()             — Stroke text
measureText()            — Measure text
fillRect() / strokeRect() — Rectangles
drawImage()              — Images
save() / restore()       — State stack
translate() / scale() / rotate() — Transforms
beginPath() / lineTo() / bezierCurveTo() — Paths
clip() / clipRect()      — Clipping
createLinearGradient() / createRadialGradient()
setLineDash()            — Dash patterns
commitTextBuff()         — Emit buffered text to SVG
```

### Render Classes

**TextPageRenderer** — Full page rendering
- `reset(textpage, typoContext, params)` — Prepare page
- `render()` — Render all content on page

**LineRenderer (TextlineRender)** — Single text line
- `render(textline, typoContext, offsetY)` — Draw line
- `renderMainContent()` — Draw text characters
- `renderChars()` — Character-by-character
- `renderEnclosure()` — Emphasis marks
- `renderRevision()` — Track changes marks

**TableLineRenderer** — Table row rendering
- `render(tableLine, typoContext)` — Draw table row

**GlyphRenderer variants:**
- `NormalCharRender` — Standard characters
- `ConvertCharRender` — Emphasis/special characters
- `LineBreakCharRender` — Break mark symbols
- `SubScriptSuperScriptRender` — Sub/superscript

### SVG Structure
```html
<svg class="text-page" viewBox="0 0 794 1123">
  <defs>...</defs>
  <g>
    <g id="background">...</g>
    <g id="header-footer">...</g>
    <g id="main">...</g>
    <g id="custom-mark">...</g>
    <g id="uilcontrol">...</g>
    <g id="uilcatalog">...</g>
    <g id="wmk">...</g>
    <g id="ink">...</g>
    <g id="compare">...</g>
  </g>
</svg>
```

### TextBuffContext — Text Batching
```
save(id) → group SVG elements
restore() → emit group
setFont(fontFace)
drawText(text, x, y) → queue text element
commitTextBuff() → flush to SVG
```

### RenderInfo Cache
```
renderInfo: {
  svgNode: SVGElement
  renderSvgs: { [name]: SVGElement }
  needRerender: boolean
  expired: boolean
  moved: boolean
}
```

---

## Layer 3: Glyph/Measurement System (`app-ready-common`)

### GlyphPool — Central glyph management
- `validate(range)` — Measure glyphs in range
- `getGlyphGroups(begin, end)` — Get glyph groups
- `getBodyRange(pos)` — Get body range at position
- `glyphBuff` — Buffer of measured glyphs
- `glyphGroups[]` — Groups of related glyphs

### GlyphGroup — Run of text with common properties
```
{
  position: number
  chpx: CharProps
  papx: ParagraphProps
  isRTL: boolean
  isFarEast: boolean
  isComplex: boolean
  font: { family, size, weight, style }
}
```

### GlyphMetrics — Per-character measurements
```
{
  width: number           — Character width
  charWidth: number       — Base character width  
  ascent: number          — Ascent height
  descent: number         — Descent height
  measureAscent: number   — Measured ascent
  measureDescent: number  — Measured descent
}
```

### GlyphIterator — Sequential glyph access
```
seek(pos)       — Move to position
next()          — Advance
glyphGroup      — Current group
position        — Current position
charCode        — Current character
```

### Font Measurement
- `window.APP.fontServer.measureFlow(font)` — Query font metrics
- Per-font metric cache
- Character classification: CJK, Latin, punctuation, special

### Text Width Adjustments
1. **Asian Language**: Single/double byte handling, CJK width multiplication
2. **Punctuation Compression**: Head/tail punctuation at line boundaries
3. **Kinsoku**: Japanese line-breaking prohibition rules
4. **Kerning**: Character pair adjustments

---

## Data Flow

### Edit → Layout → Render
```
1. Document Edit
   → Update textStream, chpx, papx
   → Fire change events

2. GlyphPool
   → Invalidate affected ranges
   → Re-measure characters via fontServer

3. ViewUpdater
   → Mark dirty pages
   → Re-layout (line breaking, pagination)
   → Produce TextLine objects with positions

4. CanvasManager
   → Read TextLine.glyphGroupInfos
   → Create SVG elements
   → Emit to DOM
```

### Property Resolution
```
Document Position → chpxTbl.getProps(pos) → { chpx properties }
                  → papxTbl.getProps(pos) → { papx properties }
                  → stylesheet.resolve()   → merged properties
```

---

## Implementation Strategy for Standalone Viewer

### Phase 1: Core Data Model
- Document text buffer
- Property tables (chpx/papx)
- Style resolution
- Font table

### Phase 2: Text Measurement
- Font loading and metrics
- Character width measurement
- Glyph caching (GlyphPool equivalent)

### Phase 3: Layout Engine
- Line breaking (TextLinePolicy)
- Pagination (ViewUpdater)
- Section/page geometry

### Phase 4: SVG Rendering
- SVG context wrapper
- Text rendering (character positioning)
- Decorations (underline, strikethrough)
- Tables, images, shapes

### Phase 5: Advanced Features
- Headers/footers per page
- Fields (PAGE, DATE, etc.)
- Floating objects (anchors, textboxes)
- Track changes visualization
