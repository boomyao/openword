# WPS Word Web SDK SVG Renderer — Complete Reverse Engineering

**Source**: `doc_canvas_manager.93d728d1.chunk.en-US.js` (15,721 lines)  
**Webpack chunk**: module `19f2`

---

## 1. Module Structure & Exports

**Main Exports**:
- `defaultManager` → `ac` — Returns `Dl` (PC/Pagination) or `Zl` (Mobile/Web)
- `commentManager` → `oc` — Returns `ec` (comment rendering)
- `stylePreviewManager` → `sc` — Returns `ic` (style preview rendering)

5 webpack modules in this chunk, ~145 external dependencies from shared chunks.

---

## 2. Major Classes

### 2.1 Canvas Managers (Two Rendering Modes)

#### PC/Pagination Mode — `Dl` (line 13839)
Multi-canvas, one SVG per page.

**Properties**:
- `_canvasPool` — Array of canvas instances
- `layoutPage2Canvas` — Map page → canvas
- `pageDumper` — Screenshot dumper
- `afterFirstRender` — Render completion flag

**Methods**:
- `init()` — Initialize rendering
- `generateCanvas(layoutIndex)` — Create new canvas for page
- `onScroll()` — Handle scroll events with viewport caching
- `onResize()` — Handle resize
- `refreshCanvas(forceRefresh, keepCache)` — Update canvas content
- `getCvsList()` — Get visible canvases in viewport
- `getCurrentPagesIndex()` — Get current page indices
- `handleCvsList()` — Manage canvas creation/reuse
- `onSelectionChanged()` — Update selection SVG
- `takeScreenshot()` — Capture page as image
- `getLayoutPageSvg(layoutPage)` — Get page SVG string

#### Mobile/Web Mode — `Zl` (line 14499)
Single SVG, continuous scroll.

**Properties**:
- `rootSvg` — Root SVG element
- `pageRender` — Page renderer instance
- `watermarkSvg` — Watermark layer

**Methods**:
- `refreshCanvas(renderRect, isReset)` — Render visible pages
- `onScroll()` — Viewport update
- `createBox(svgElement)` — Wrap SVG in container
- `getRenderPage()` — Get pages in viewport
- `renderMobilePage()` — Render single page to SVG
- `checkEyeProtectMode()` — Apply eye protection theme

### 2.2 SVG Canvas Wrapper — `il` (line 12556)

Wraps SVG element, provides rendering API for a single page.

**Constructor Properties**:
- `rootSvg` — Root SVG wrapper (`to.a` instance)
- `context` — Main content SVG context
- `hfCtx` — Header/footer context
- `inkCtx` — Ink drawing context
- `watermarkCtx` — Watermark context
- `revisionSvgNodeManager` — Revision tracking
- `commentSvgNodeManager` — Comment tracking

**Methods**:
- `reuse(layout, force)` — Reuse canvas for new page
- `render(textPage, typoContext, baseFont)` — Main render entry
- `refreshCvs(force, keepCache)` — Refresh canvas content
- `clearWhenIdle()` — Clear cache when idle
- `pend()` — Mark as pending/invisible
- `destroy()` — Clean up resources

### 2.3 SVG Root Wrapper — `to.a` (line 12863)

Low-level SVG element management.

- `getSvg()` — Get actual SVG DOM element
- `clear()` — Clear all children
- `reSize(size, options)` — Resize SVG dimensions
- `save(id, existingNode)` — Create `<g>` and push insertion stack
- `restore(keepNode, seekNext)` — Pop insertion stack
- `createG(id)` — Create `<g>` element
- `createPattern(canvas)` — Create pattern from canvas
- `enterChildCtxByNode(svgNode)` — Enter child context
- `resetInsertPos()` / `seekNextInsertPos()` / `seekEndInsertPos()` — Insertion management
- `commitVaildNodesToCurrentChild()` — Merge child nodes

---

## 3. SVG Context — Canvas2D-like API over SVG

The renderer wraps SVG with a Canvas2D-like interface:

### 3.1 Drawing Methods

```
// Text
fillText(text, x, y)
fillTextPos(textArray, xArray, yArray, baseFont)  // Batch text
commitTextBuff(bufferedText)                       // Flush buffered text

// Shapes
fillRect(x, y, width, height)
strokeRect(x, y, width, height)
rect(x, y, width, height)

// Paths
beginPath()
moveTo(x, y)
lineTo(x, y)
stroke()
fill()
closePath()

// Images
use(shapeId, x, y, {width, height})    // Reference shape

// Styling
fillStyle = color
strokeStyle = color
lineWidth = number
textAlign = string
textBaseline = string
fontFace = {fontFamily, fontSize, fontStyle, fontWeight}
setLineDash(pattern)

// State
save()
restore()
translate(x, y)
rotate(angle, cx, cy)
scale(sx, sy)
clipRect(x, y, width, height)

// Masking
beginMask()
mask()

// Fragment
createCtxFragment()    // Create transposed context
```

### 3.2 State Management

Save/restore stack contains:
- Font properties (size, weight, style, family)
- Color properties (fillStyle, strokeStyle)
- Transform matrices
- Clipping regions
- Line attributes (lineWidth, lineDash)
- Opacity/alpha values

---

## 4. Text Rendering Pipeline

### 4.1 TextBuffContext (`Nr`, line 5252)

Buffers text operations for batching to reduce SVG element count.

**Buffers**:
- `normal` — LTR text
- `rtl` — Right-to-left text
- `combine` — Combined characters
- `transpose` — Transposed text (vertical)

**Buffer Structure**:
```javascript
{
  text: [textArray],
  x: [xPositions],
  y: [yPositions],
  attrs: {
    'font-family': string,
    'font-size': string,
    'font-style': string,
    'font-weight': string,
    'fill': string,
    'opacity': number
  },
  horzScale: number,
  vertScale: number,
  baseFont: object
}
```

**Methods**:
- `fillNormal(ctx, text, xPos, yPos, hScale, vScale, baseFont)` — Buffer normal text
- `fillRTL(ctx, text, xPos, yPos, hScale, vScale, baseFont)` — Buffer RTL text
- `fillCombin(ctx, text, xPos, yPos, hScale, vScale, rightPos, baseFont)` — Buffer combined chars
- `fillTranspose(ctx, text, xPos, yPos, hScale, vScale, baseFont)` — Buffer transposed text
- `commit()` — Flush all buffers to SVG context
- `_commitTextBuff(ctx, buffer)` — Commit single buffer

### 4.2 Character Renderer (`nt`, line 1762)

Core character rendering with layout positioning.

**Constructor**: `(canvas, ctx, node, iGetCtx, textflow, glyphBuff, typoContext, yOffset, textNodeBuff)`

**Key Methods**:
- `render(glyphGroupInfo, hScale, vScale, posOffset)` — Render single character
  - Filters non-render characters (spaces, tabs, special)
  - Detects char type (emoji, oMath, tab, line break)
  - Routes to appropriate rendering handler
- `renderCharacter(pos, glyphInfo, scriptPos, isTranspose, hScale, vScale, charIdx, revisionInfo)` — Core rendering
  - Applies font and fill color
  - Handles text baseline positioning (top/middle/bottom)
  - Calls `fillTextPos()` via textNodeBuff
- `renderEmphasis(config)` — Emphasis marks (dots, circles)
- `getOrigin(glyphInfo)` — Character origin position
- `isNonRenderChar(glyphInfo, charCode, isDocField)` — Filter non-renderable
- `scriptPosHandler()` — Superscript/subscript positioning
- `advancePosHandler()` — Advance width offset

### 4.3 Text Line Renderer (`mr`, line 3847)

Renders complete text lines with all elements.

- `render(textLine, typoContext)` — Main entry
  - Checks if line needs clipping
  - Renders paragraph paging marks
  - Sets base font for line
  - Handles auto-numbering
  - Renders sublines and zones
- `renderAutoNum()` — Automatic numbering/bullets
- `renderSublines()` — Text sublines (different vertical modes)
- `renderZone()` — Special zones (two-lines-in-one, equations)

### 4.4 Font State Management

#### FontState Manager (`We`, line 1308)

**Properties**: `size`, `weight`, `style`, `fill`, `family`, `attrs`, `xScale`, `yScale`, `_stateStack`

**Methods**:
- `init()` / `reset()` — Initialize/reset
- `save()` / `restore()` — State stack
- `setFont({size, weight, style, family, fill})` — Set font
- `setScale(xScale, yScale)` — Set scaling
- `fillTextPos(ctx, positions, xCoords, yCoords, baseFont)` — Render at positions
- `drawText(ctx, text, x, y)` — Draw text

#### FangSong Bold Handler (`Ue`, line 1395)
Handles bold rendering for FangSong fonts (special multi-pass offset drawing).

#### Bold Optimization Handler (`Ve`, line 1549)
Stroke-based bold rendering with calculated stroke widths.

#### Font Decorator Wrapper (`Ze`, line 1702)
Wraps font drawing with special font support.

---

## 5. Page Rendering

### 5.1 SVG Structure Per Page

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
    <g id="wmk">...</g>          <!-- watermark -->
    <g id="ink">...</g>
    <g id="compare">...</g>
  </g>
</svg>
```

### 5.2 Rendering Hierarchy

```
Canvas Manager (Dl/Zl)
  → Canvas Wrapper (il) — one per page
    → SVG Root (to.a) — manages SVG DOM
      → Context — Canvas2D-like API
        → Page Renderer (ki) — orchestrates layers
          → Line Renderer (mr) — per text line
            → Character Renderer (nt) — per character
              → TextBuffContext (Nr) — batches text
              → FontState (We) — manages font state
```

---

## 6. Drawing Primitives

### 6.1 Strikethrough (`H`, line 239)
- Renders single/double strike-through lines
- Detects revision markers, applies revision colors
- Uses `beginPath()` → `moveTo()` → `lineTo()` → `stroke()`

### 6.2 Underline (`ae`, line 344)
- Supports: single, double, dotted, dashed, wavy, thick, dash-dot, etc.
- Special markers: triangle (insertion), square (endpoint)
- Revision underlines with distinct colors

### 6.3 Images (`Yi`, line 8318)
- `doRenderShape(shapeObj, shape, size)` — Render image shape
- Scales, rotates, flips, creates SVG `<image>` with xlink:href
- Clip path support

### 6.4 Borders (`Pr`)
- Horizontal/vertical line merging
- Cell border composition for tables
- Complex path generation

### 6.5 Gradients & Patterns
```javascript
var pattern = ctx.createPattern({ dataURL, width, height });
ctx.fillStyle = pattern;
ctx.fillRect(x, y, w, h);
```

### 6.6 Clipping
```javascript
ctx.save();
ctx.clipRect(x, y, width, height);
// ... draw clipped content ...
ctx.restore();
```

---

## 7. Render Caching & Optimization

### 7.1 RenderInfo Cache

```typescript
interface RenderInfo {
  svgNode: SVGElement       // Cached SVG node
  layers: object[]          // Layer info
  expired: boolean          // Needs re-render
  needRerender: boolean     // Force full re-render
  needFirstRender: boolean  // First render pass
  renderRect: Rect          // Bounding rect
  sizeChange: boolean       // Size changed
  moved: boolean            // Position moved
}
```

### 7.2 Canvas Pool Reuse

PC mode (`Dl`) maintains `_canvasPool`:
- Maps layout pages to canvas instances
- Reuses canvas when page content updated
- Removes from pool when page exits viewport

### 7.3 Dirty Flag Tracking

```javascript
var skipRender = !forceUpdate && 
  !hasLayoutUpdate &&
  !hasSelectionChange &&
  !hasFontChange &&
  canvasSize === previousSize;
```

### 7.4 Viewport-based Rendering

- `getCvsList()` — Only render visible pages
- `hitViewPage()` — Find page at scroll position
- `makeCache()` — Pre-cache adjacent pages
- Off-screen pages moved to pending state

### 7.5 Text Batching

`TextBuffContext` accumulates characters with same attributes, flushes when attributes change. Reduces SVG element count significantly.

### 7.6 Layer Structure

Separate SVG groups for:
- Background shapes
- Header/footer (separate context `hfCtx`)
- Main text content
- Overlays (selections, revisions)
- Watermark (separate context)
- Ink drawings
