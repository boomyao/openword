# Standalone DOCX-to-SVG Viewer — Architecture Plan

## Pipeline

```
.docx bytes
  → ZipReader (existing: src/ooxml/opc/)
  → DocumentIR (existing: src/ooxml/import/)
  → WpsDocumentOutput (existing: src/ooxml/wps/document-generator.ts)
  → LayoutDocument (new: thin adapter)
  → LayoutEngine (new)
  → SVG pages (new)
```

---

## Decision 1: Data Model → Reuse WPS Flat Text Stream

The existing codebase already converts `DocumentIR` into the WPS flat format (`WpsDocumentOutput`) via `document-generator.ts` and `text-stream-assembler.ts`. This flat format (text string + positional `chpxRuns[]`/`papxRuns[]`) is exactly what a layout engine needs.

**Key interface**:
```typescript
interface LayoutDocument {
  text: string;                                    // flat text, \r-separated paragraphs
  chpxRuns: PropertyRun<ChpxProperties>[];         // character formatting runs
  papxRuns: PropertyRun<PapxProperties>[];          // paragraph formatting runs
  sections: SectionDef[];                           // page dimensions, margins
  fontTable: FontDef[];                             // font definitions
  styles: StyleSheet;                               // resolved style chain
  numbering: NumberingDefs;                          // auto-numbering
  subdocMap: SubdocMap;                             // subdocument regions
  rangeClasses: RangeClasses;                       // anchors, fields, bookmarks
}
```

---

## Decision 2: Layout Engine → 3-Class MVP (not 22)

WPS has 22 classes because it handles editing (incremental relayout, lookaheads, rollbacks). For a read-only viewer, most complexity is unnecessary.

**MVP core**:

1. **`DocumentLayouter`** — orchestrator: sections → pages → lines
2. **`LineBreaker`** — the heart: state machine producing `LayoutLine` from text range + available width
3. **`FontMeasurer`** — wraps browser `canvas.measureText()`

**Skip entirely**: Incremental layout, lookaheads, rollbacks (editing-only features).

**Key data structures**:
```typescript
interface LayoutGlyph {
  position: number;              // document position
  char: string;
  x: number;                     // x offset within line
  width: number;
  font: ResolvedFont;
  color: string;
}

interface LayoutLine {
  range: { begin: number; end: number };
  rect: { left: number; top: number; right: number; bottom: number };
  baseline: number;
  ascent: number;
  descent: number;
  glyphs: LayoutGlyph[];
  isParaFirst: boolean;
  isParaLast: boolean;
}

interface LayoutPage {
  pageIndex: number;
  section: SectionDef;
  rect: { left: number; top: number; width: number; height: number };
  contentRect: { left: number; top: number; width: number; height: number };
  lines: LayoutLine[];
}
```

---

## Decision 3: SVG Renderer → PC Mode (one SVG per page)

Advantages:
- Each page is independent, can be lazily rendered
- Viewport culling is natural
- Pages can be exported as standalone SVGs

**Port the WPS `TextBuffContext` pattern**: accumulate characters with same font into a single `<text>` element with per-character `x` positions. This dramatically reduces DOM node count.

```html
<svg class="page" viewBox="0 0 {widthPx} {heightPx}">
  <g id="background"><!-- page bg, borders --></g>
  <g id="content">
    <text font-family="Calibri" font-size="16" fill="#000"
          x="96,106.4,116.8" y="37.3">ABC</text>
  </g>
</svg>
```

---

## Decision 4: Font Measurement → Browser Canvas2D

Use `CanvasRenderingContext2D.measureText()` with an offscreen canvas:
1. Set `ctx.font = "italic bold 16px Calibri"`
2. Call `ctx.measureText(char)` for width + bounding box metrics
3. Cache results per `(fontKey, charCode)`

**Interface** (swappable for server-side):
```typescript
interface FontMeasurer {
  measureChar(char: string, font: ResolvedFont): number;
  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number };
}
```

---

## Decision 5: Module Structure

```
src/
  ooxml/                          # [EXISTING] DOCX parser
    ir/                           # DocumentIR types
    opc/                          # ZIP/OPC reading
    import/                       # DOCX import pipeline
    wps/                          # WPS format conversion

  viewer/                         # [NEW] Standalone viewer
    types.ts                      # Core types

    document/                     # Document model adapter
      layout-document.ts          # WpsDocumentOutput → LayoutDocument
      property-resolver.ts        # Style resolution (chpx/papx inheritance)
      font-resolver.ts            # Char → font family (ASCII/EastAsia/Complex)

    measurement/                  # Font measurement
      font-measurer.ts            # FontMeasurer interface
      canvas-measurer.ts          # Browser Canvas2D implementation
      metric-cache.ts             # Glyph metric caching

    layout/                       # Layout engine
      document-layouter.ts        # Sections → pages → lines
      line-breaker.ts             # Core line-breaking state machine
      line-height.ts              # Line height / baseline calculation
      indent-handler.ts           # Paragraph indentation
      spacing-handler.ts          # Paragraph before/after spacing
      alignment.ts                # Horizontal alignment (left/center/right/justify)
      numbering.ts                # [Phase 2] Bullet/numbering
      table-layouter.ts           # [Phase 3] Table layout

    render/                       # SVG rendering
      svg-page-renderer.ts        # Page → SVG element
      text-buff-context.ts        # Text batching (WPS pattern)
      line-renderer.ts            # Line → SVG text elements
      decoration-renderer.ts      # Underline, strikethrough, borders

    app/                          # Application shell
      viewer.ts                   # Main viewer component
      viewport.ts                 # Scroll/viewport management
      page-pool.ts                # Lazy page rendering

    index.ts                      # Public API
```

---

## Decision 6: Build Order (Phases)

### Phase 1: Single-page text rendering (2-3 days)

**Goal**: Render first page of simple DOCX as SVG with correct character positions.

1. `LayoutDocument` adapter from `WpsDocumentOutput`
2. `CanvasFontMeasurer` using `<canvas>.measureText()`
3. `property-resolver.ts` — resolve chpx at position (font, size, bold, italic, color)
4. `font-resolver.ts` — pick font family per character script
5. `LineBreaker` — consume characters, measure widths, break at word/CJK boundaries
6. `DocumentLayouter` — iterate paragraphs, call LineBreaker, stack lines, page break on overflow
7. `SvgPageRenderer` with `TextBuffContext` — group glyphs by font, emit `<text>` elements
8. Wire up: DOCX → parse → layout → render → display

**Deliverable**: HTML page that loads DOCX and shows a crude but position-correct rendering.

### Phase 2: Multi-page with formatting (3-5 days)

1. Multi-page: section properties, page breaks
2. Paragraph spacing (before/after), line spacing (single/1.5/double/exact/atLeast)
3. Indentation (left, right, first-line, hanging)
4. Horizontal alignment (left/center/right/justify)
5. Text decorations: underline, strikethrough
6. Numbering/bullets
7. Headers/footers
8. Viewport management: lazy rendering, scroll, page pool

### Phase 3: Tables and objects (5-7 days)

1. Table layout: column widths, row heights, cell content (recursive)
2. Table borders, cell shading
3. Inline images
4. Floating objects with basic positioning
5. Text wrapping
6. Background colors/shading

### Phase 4: Polish (ongoing)

1. CJK kinsoku, punctuation compression, grid snapping
2. RTL text
3. Fields (PAGE, NUMPAGES, DATE)
4. Footnotes/endnotes
5. Textboxes
6. Superscript/subscript
7. Character spacing, kerning

---

## What to Reuse vs. Design Fresh

| Component | Approach | Rationale |
|-----------|----------|-----------|
| Flat text stream model | **Reuse** | Already built in `src/ooxml/wps/` |
| Property names/defaults | **Reuse** | Same names from dispatch tables |
| Style resolution | **Reimplement** | Simpler without editing support |
| Line-breaking state machine | **Reimplement inspired by** | Start with 1 breaker, not 6 |
| GlyphPool/GlyphBuff/GlyphGroup | **Design fresh** | Only need read-only iteration |
| TextBuffContext (text batching) | **Port closely** | Essential for SVG performance |
| SVG page structure | **Port closely** | `<svg>`/`<g>` layers work well |
| Canvas2D-like SVG context | **Skip** | Over-abstraction for our needs |
| Viewport/page pool | **Design fresh** | WPS version coupled to editing UI |
| Incremental layout/lookaheads | **Skip entirely** | Editing-only feature |

---

## Risks

1. **Font measurement accuracy** — Browser `measureText()` won't match Word exactly → accept approximate rendering
2. **Font availability** — Build fallback chains in `font-resolver.ts`
3. **Table layout complexity** — Defer to Phase 3, start with fixed-width columns
4. **Large document performance** — Viewport-based lazy layout + `requestIdleCallback`

---

## Entry Point

```typescript
// src/viewer/app/main.ts
async function render(docxBytes: ArrayBuffer) {
  const docIR = await parseDocx(docxBytes);
  const wpsOutput = convertDocumentIRToWps(docIR);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = new CanvasFontMeasurer();
  const layouter = new DocumentLayouter(layoutDoc, measurer);
  const pages = layouter.layoutAll();
  const renderer = new SvgPageRenderer();
  const container = document.getElementById("viewer")!;
  for (const page of pages) {
    container.appendChild(renderer.renderPage(page));
  }
}
```
