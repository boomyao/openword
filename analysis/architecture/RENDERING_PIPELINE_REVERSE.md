# WPS Web SDK Rendering Pipeline — Reverse Engineering Notes

This document records all reverse-engineered rendering functions, module IDs, and their mappings to our implementation.

---

## 1. Unit System (Module 3254)

**WPS module**: `3254` (in `app-ready-common`)
**Key export**: `"j"` — converts twips to CSS px: `twips / 15`

All rendering operates in CSS pixels, not twips.

| WPS Function | Our Implementation | File |
|---|---|---|
| `export "j"` (twips→px) | `twipsToPixels()` | `types.ts` |
| `toFixFontSize()` (truncate 2 decimals) | `toFixFontSize()` | `types.ts` |
| `calcFontsize = parseInt(fontSizeNormal) / 15` | `fontSize / 15` | `property-resolver.ts:127` |

---

## 2. SVG Output Format

**WPS module**: `19f2` (in `doc_canvas_manager`)

### SVG Structure (line 12863, class `to.a`)
```html
<svg class="text-page" version="1.1" xmlns="..." overflow="hidden" viewBox="0 0 W H">
  <defs/>
  <g>
    <rect fill="white"/>  <!-- background -->
    <!-- content -->
  </g>
</svg>
```

### Coordinate Format
- **Positions**: space-separated, `toFixed(2)`, trailing space: `"327.30 356.63 "`
- **Font-size**: `toFixFontSize()` truncation, not `toFixed()`: `"29.33"`
- **Attribute order**: font-family, font-size, font-style, font-weight, fill, x, y

**Our implementation**: `svg-page-renderer.ts`

---

## 3. Text Rendering

### 3.1 Text Batching (class `Nr`, line 5252)

**WPS TextBuffContext** buffers consecutive glyphs with same attributes into single `<text>` elements.

Batch breaks when any of these change:
- font-family, font-size, font-style, font-weight, fill, opacity
- horzScale, vertScale

**Our implementation**: `svg-text-run.ts:batchGlyphs()`

### 3.2 Bold CJK (class `Ve`, line 1549)

WPS uses stroke-based bold for CJK characters instead of `font-weight="bold"`.

**Formula** (doc_canvas_manager line 1549):
```
strokeWidth = Math.min(Math.max(fontSize / 35, 0.4), 1.2)
```

SVG attributes: `stroke="color"`, `stroke-width="0.53"`, `custom-stroke-bold="true"`

**Our implementation**: `svg-utils.ts:calcBoldStrokeWidth()`

### 3.3 Character Scale (commitTextBuff, line 74703)

When `horzScale !== 1`, WPS wraps `<text>` in `<g transform="scale(d,1)">`:
```javascript
// app-ready-common line 74703
var d = 1 != i || 1 != r;
d && (this.save(), this.scale(i, r));
this.__closestGroupOrSvg().appendChild(s);
d && this.restore();
```

`horzScale = character_scale / 100`

**Our implementation**: `svg-page-renderer.ts:renderLineToString()` — wraps in `<g>` when scale !== 1

### 3.4 Superscript/Subscript (class `nt`, line 1762)

**Module 2e59**: `O.a = 0.6` — font size multiplier for super/subscript.

Y positioning:
- Superscript: `yPx -= ascent * (1/0.6 - 1)` ≈ ascent * 0.667 upward
- Subscript: `yPx += descent * (1 - 0.6)` = descent * 0.4 downward

**Our implementation**: `svg-text-run.ts:batchGlyphs()` lines 55-59, `line-breaker.ts` lines 152-155

---

## 4. Decorations

### 4.1 Underlines (class `ae`, line 344, renderSingleUnderline lines 512-589)

18 underline types defined in `UnderlineType` enum:

| Type | WPS ID | Style |
|---|---|---|
| Single | 1 (J.m) | straight line |
| Words | 2 (J.r) | dotted [1,1] 3x width |
| Double | 3 (J.k) | two parallel lines |
| Dotted | 4 (J.i) | dotted [1,2] |
| Thick | 6 (J.n) | straight 3x width |
| Dash | 7 (J.a) | dashed [8,4] |
| DashDot | 9 (J.e) | [8,2,2,2] |
| DashDotDot | 10 (J.g) | [8,3,2,3,2,3] |
| Wave | 11 (J.o) | quadratic bezier |
| DottedHeavy | 12 (J.j) | dotted [2,2] 3x |
| DashedHeavy | 13 (J.b) | dashed [8,4] 3x |
| LongDash | 14 (J.c) | [12,4] |
| LongDashHeavy | 15 (J.d) | [12,3] 3x |
| DashDotHeavy | 16 (J.f) | [8,3,2,3] 3x |
| DashDotDotHeavy | 17 (J.h) | [8,3,2,3,2,3] 3x |
| WavyHeavy | 18 (J.q) | wavy width=2 |
| WavyDouble | 19 (J.p) | double wavy |

Base width: `Math.max(fontSize / 20, 0.8)`, heavy = 3x.

**Our implementation**: `svg-decorations.ts:renderUnderlineToString()`

### 4.2 Strikethrough (class `H`, line 239)

Single/double strikethrough. Y position: `baseline - fontSize * 0.3`.
Width: `Math.max(fontSize / 20, 0.8)`.

**Our implementation**: `svg-decorations.ts:renderStrikeToString()`

### 4.3 Highlight (character background)

Rendered as `<rect>` behind text. Y: `baseline - fontSize * 0.85`, height: `fontSize * 1.2`.

**Our implementation**: `svg-decorations.ts:renderHighlightToString()`

---

## 5. Emphasis Marks (class `pe`, line 1018)

### 5.1 Emphasis Type Enum (module 965c)
- 0 (c) = None
- 1 (e) = Dot
- 2 (b) = Circle
- 3 (a) = UnderDot
- 4 (d) = UnderDotAlt

### 5.2 Emphasis Text Resolution (module 7ed4)

Returns `{ renderText, renderAbove }` based on emphasis_type + east_asia_language:

| Type | ja-JP | zh-CN | zh-TW/HK/MO | ko-KR | Other |
|---|---|---|---|---|---|
| 1 (Dot) | ．(above) | ．(below) | ‧(above) | ˙(above) | ˙(above) |
| 2 (Circle) | 、(above) | 、(above) | 。(above) | 。(above) | 、(above) |
| 3 (UnderDot) | ˚(above) | ˚(above) | 。(above) | ˚(above) | ˚(above) |
| 4 (UnderDotAlt) | ．(below) | ．(below) | ．(below) | ．(below) | ．(below) |

### 5.3 Rendering (pe.render, line 1028)

- Renders one emphasis mark per character, centered horizontally
- Font size: ~50% of text font size
- SVG `text-anchor="middle"` for centering

**Our implementation**: `svg-decorations.ts:renderEmphasisToString()`

---

## 6. Paragraph Borders (renderPapxBorder, line 6349)

### 6.1 Border Styles (module 968d)

25 styles (0-24), commonly used:
- 0=none, 1=single, 2=thick, 3=double
- 4=dotted, 5=dashed, 6=dotDash, 7=triple
- 18=wave

### 6.2 Rendering (Un/Gn/dn functions)

- `Un()` — horizontal borders (top/bottom)
- `Gn()` — vertical borders (left/right)
- `dn()` — sub-line widths for compound borders

Borders rendered at paragraph boundary:
- Top: above first line (y = lineTop - spacePx)
- Bottom: below last line (y = lineBottom + spacePx)
- Left/Right: along edges for all lines

**Our implementation**: `svg-borders.ts:renderBordersToString()`

---

## 7. Auto-Numbering (renderAutoNum, line 3945)

### 7.1 Data Structure

```
autoNum = {
  text: "1.",              // resolved numbering text
  textPoss: [0, 8.5],     // x positions per char
  renderText: ["1", "."],  // individual chars
  isBullet: false,
  chpx: {...},             // numbering font properties
  jcOffset: 0,             // justification offset
  followTabInfo: {...},    // tab after number
  line: { rect, baseline }
}
```

### 7.2 Number Format Codes (nfc)
- 0=decimal, 1=upperRoman, 2=lowerRoman
- 3=upperAlpha, 4=lowerAlpha
- 14=CJK decimal, 23=bullet, 39=circled
- 255=none

### 7.3 Text Resolution (calcAutoNumText, line 1753)

xst pattern substitution: `"%1." → "1."` where %N is replaced by formatted counter for level N.

Follow character appended: 0=tab, 1=space, 2=nothing.

### 7.4 Rendering Paths

1. **Task list**: renders image/icon via `ctx.use()`
2. **Bullet (SVG)**: renders via `ctx.use()` with bullet symbol
3. **Normal numbering**: renders text with `fillTextPos()` at computed positions

**Our implementation**: `numbering-resolver.ts` (resolution), `svg-page-renderer.ts:renderAutoNumToString()` (rendering)

---

## 8. Tab Leaders (line 162-236, module 37e5)

### 8.1 Leader Type Enum (module 4f31)
- 0 (e) = None → "\0"
- 1 (a) = Dot → "."
- 2 (c) = Hyphen → "-"
- 3 (f) = Underscore → "_"
- 4 (b) = MiddleDot → "·" (U+00B7)
- 5 (d) = MiddleDot → "·"

### 8.2 Rendering

1. Get leader char from type
2. Measure char width with font
3. Fill tab width space with repeated chars at charWidth intervals
4. Apply character_scale if present

**Our implementation**: `svg-page-renderer.ts:renderTabLeaderToString()`, `line-breaker.ts` (tab stop lookup)

---

## 9. Line Spacing (doc_viewupdater)

### 9.1 resolveLineHeight

Three modes:
- **Auto** (value/240 multiplier): `naturalHeight * lineSpacing.value / 240`
- **Exact** (twips/15 fixed): `lineSpacing.value / 15`
- **AtLeast** (minimum): `max(naturalHeight, lineSpacing.value / 15)`

### 9.2 BaselineAlign Enum (7 modes)
```
Top=0, Middle=1, Bottom=2,
FixedTop=3, FixedMiddle=4, FixedBottom=5,
MinBottom=6
```

Auto ≥ 240 → Top, Auto < 240 → Middle, Exact → FixedMiddle

**Our implementation**: `line-spacing.ts`

---

## 10. Paragraph Spacing

### 10.1 Auto Spacing
`AUTO_DEFAULT_SPACING = 280tw` when `paraMarginBeforeAuto` / `paraMarginAfterAuto` set.

### 10.2 Contextual Spacing
Zero out when same `baseStyleId` (identity comparison per WPS).

### 10.3 Merge Spacing
`before = max(0, before - prevAfter)` (CSS-like margin collapse).

**Our implementation**: `document-layouter.ts:calcSpaceBefore()`, `calcSpaceAfter()`

---

## 11. Floating Images/Shapes

### 11.1 Shape Rendering (class `Yi`, line 8318)

WPS floating shapes:
- Positioned via `WpsAnchorData`: `sizeHorz/sizeVert` (EMU offsets), `relHorzPos/relVertPos` (relative to)
- Size from `transform2D.extentCx/extentCy` (EMU)
- Images rendered as SVG `<image>` with `xlink:href`
- z-order from `anchorData.zorder`, layer 0 = behind text

### 11.2 Position Resolution

Horizontal relative (relHorzPos):
- 0=character, 1=column, 2=margin, 3=page, 5=insideMargin

Vertical relative (relVertPos):
- 0=line, 1=paragraph, 2=margin, 3=page, 5=insideMargin

EMU to px: `emu / 914400 * 96`

### 11.3 Non-Image Shape Rendering

WPS renders basic shapes as SVG `<rect>` (or path for complex shapes).
- Shape data from `WpsShapeData`: `fill`, `outline`, `transform2D`
- Fill type: 0=none, 1=solid, 2=picture/texture, 3=gradient, 4=pattern
- Currently implemented: solid fill rectangles with stroke
- TODO: gradient fills, preset geometries, line/arrow shapes

**Our implementation**: `document-layouter.ts:resolveFloatingImages()`, `svg-page-renderer.ts:renderFloatingShapeToString()`

### 11.4 Rendering Order (doc_canvas_manager line 9399)

1. Bottom shapes (behindText, z-order ascending)
2. Main content (text, inline images)
3. Text frames
4. Top shapes (in front of text)

**Our implementation**: `document-layouter.ts:resolveFloatingImages()`, `svg-page-renderer.ts:renderFloatingImageToString()`

---

## 11.5 Table Layout

### WPS Table Structure in Text Stream
- Each cell's last paragraph has `papx.tableRow = { tblPr, trPr, tcPr }`
- Cell text ends with `\x07` (cell mark), row ends with `\r`
- Table detection: consecutive paragraphs with tableRow property

### Table Properties
- `tblPr.indent` — table left indent (twips)
- `tblPr.jc` — table justification (0=left, 1=center, 2=right)
- `trPr.height` — row height with rule (auto/exact/atLeast)
- `tcPr.width` — cell width (type: 0=auto, 1=dxa, 2=pct, 3=nil)
- `tcPr.shading` — cell background color
- `tcPr.vertAlign` — cell vertical alignment (0=top, 1=center, 2=bottom)
- `tcPr.gridSpan` — column span
- `tcPr.vertMerge` — vertical merge (0=none, 1=restart, 2=continue)

### Layout Algorithm
1. Detect table regions (scan for `\x07`/`\r` with tableRow papx)
2. Group cells into rows (row ends at `\r` with tableRow)
3. Compute column widths from tcPr.width (dxa → twipsToPixels)
4. Layout text in each cell using LineBreaker
5. Row height = max(cellContentHeights, specified trPr.height)
6. Cell borders: default single-line `#000000`, width 0.67px
7. Table rendered as SVG `<line>` and `<rect>` elements for borders/shading

**Our implementation**: `table-layouter.ts`, `document-layouter.ts` (integration), `svg-page-renderer.ts` (border rendering)

---

## 12. Text Effects

### 12.1 Shadow (chpx.shadow)
Duplicate `<text>` offset by `fontSize/18` (min 0.8px) in +X/+Y, fill=`#808080`.
Main text rendered on top.

**Our implementation**: `svg-page-renderer.ts:renderLineToString()` — shadow branch

### 12.2 Outline (chpx.outLine)
`<text>` with `fill="none"`, `stroke=textColor`, `stroke-width=fontSize/35` (clamped 0.4-1.2).

**Our implementation**: `svg-page-renderer.ts:renderLineToString()` — outLine branch

### 12.3 Emboss (chpx.emboss) / Engrave (chpx.imprint)
Dual-shadow technique (class `Ue`, line 1395):
- **Emboss**: highlight (#ffffff) offset top-left, shadow (#808080) offset bottom-right, face text on top
- **Engrave/Imprint**: shadow (#808080) offset top-left, highlight (#ffffff) offset bottom-right, face text on top
- Offset = `fontSize/24` (min 0.5px)

**Our implementation**: `svg-page-renderer.ts:renderLineToString()` — emboss/imprint branch

---

## 13. Revision/Track Changes Marks

### 13.1 Revision Data
WPS stores revision info in `chpx.revision` with three slots:
- `delete`: marks text as deleted (red strikethrough)
- `insert`: marks text as inserted (blue underline)
- `format`: marks formatting change (no visual change in text)

### 13.2 Rendering
- **Delete**: text color → `#ff0000`, red strikethrough at `baseline - fontSize * 0.3`
- **Insert**: text color → `#0000ff`, blue underline at `baseline + 2`
- **Format**: no visual change in text body

Author-based color mapping not yet implemented (WPS assigns unique colors per author).

**Our implementation**: `property-resolver.ts:resolveChpx()` (revisionType), `svg-page-renderer.ts` (revision rendering)

---

## 14. Field Rendering

### 14.1 Field Structure in Text Stream
- `\x13` = field begin, `\x14` = field separator, `\x15` = field end
- Field code between `\x13` and `\x14`, field result between `\x14` and `\x15`
- Line-breaker skips field code chars, only renders field result
- WPS stores field type and separator offset in rangeClasses.field

### 14.2 PAGE Field Substitution
- Footer textboxes contain PAGE fields → substituted with actual page number
- Detection: scan for `\x13` in footer range, check field.fieldType === "PAGE"
- Result glyphs replaced with page number digits

**Our implementation**: `document-layouter.ts:layoutTextboxBody()`, `line-breaker.ts` (field char handling)

---

## 15. Non-Image Shape Rendering

### 15.1 Shape Type Dispatch
- WPS determines shape rendering based on shapeData contents
- Image shapes: have `imageDataUrl` → render as SVG `<image>`
- Non-image shapes: no imageDataUrl → render based on fill/outline/geometry

### 15.2 Fill Types (pc chunk, lines 40122-40165)
- 0 = FillTypeNone
- 1 = FillTypeBackground
- 2 = FillTypeSolidColor (Fa class, rgba)
- 3 = FillTypePattern (tr class)
- 4 = FillTypeBlip (Ua class, image)
- 5 = FillTypeGradient ($a class, linear/radial)

**Note:** Our data model uses different numbering: 0=none, 1=solid, 2=picture, 3=gradient, 4=pattern

### 15.3 Outline/Stroke (pc chunk, lines 40174-40250)
- Width: `Ti2Px(width / 635, scale)` with 0.75px minimum
- Line caps: butt(0), round(1), square(2)
- Line joins: miter(0), bevel(1), round(2)
- Miter limit: 8

### 15.4 Dash Patterns (pc chunk, lines 40347-40361)
- 0: [] (solid), 1: [1,3], 2: [4,3], 3: [8,3]
- 4: [4,3,1,3], 5: [8,3,1,3], 6: [8,3,1,3,1,3]
- 7: [3,1], 8: [1,1], 9: [3,1,1,1], 10: [3,1,1,1,1,1]

### 15.5 Arrow Types (pc chunk, lines 40364-40431)
- 0=none, 1=triangle, 2=triangleSmall, 3=diamond, 4=oval, 5=triangleSmallOpen

### 15.6 Shape Type Enum (pc chunk, lines 34393-34420)
Picture=1, NormalShape=2, TextBox=3, Table=5, Chart=8, GroupShape=12

### 15.7 Textbox Rendering (doc_canvas_manager, lines 7718-7805)
- Ei class (TextboxShapeRender)
- Creates clipping rect → renders text page inside → SVG group with clipPath
- Textbox detected when shape has text frame + isTextBox flag

**Our implementation**: `document-layouter.ts:resolveFloatingImages()`, `svg-page-renderer.ts:renderFloatingShapeToString()`

---

## 16. Remaining Features (NOT YET IMPLEMENTED)

### 16.1 FangSong Bold (class `Ue`, line 1395) ✅ IMPLEMENTED
Special multi-pass offset drawing for FangSong font bold.
**Implementation**: `svg-text-run.ts:isFangSongFont()` detection, `svg-page-renderer.ts:calcFangSongFixInfo()` + multi-pass rendering.

### 16.2 Enclosure (renderEnclosure, line 3302) ✅ IMPLEMENTED
Character border/enclosure: borderType/borderColor/borderSize → SVG rect around bordered text.
**Implementation**: `line-breaker.ts` (charBorderType/Color/Size passthrough), `svg-decorations.ts:renderEnclosureToString()`, `svg-text-run.ts` (batch by border type).

### 16.3 Two-Lines-In-One (TwoLinesInOne zone, line 3994)
Two lines of text compressed into one line height.

### 16.4 EQ Field zone (line 3998)
Equation field rendering.

### 16.5 Hanging Punctuation (isHangPunc) ✅ IMPLEMENTED
Punctuation characters allowed to extend past the right margin instead of wrapping.
**Implementation**: `line-breaker.ts` — DEFAULT_HANG_PUNC set checked during overflow.

### 16.6 Grid Snapping ✅ IMPLEMENTED
`ceil(height / gridHeightPx) * gridHeightPx` for grid-based layouts.
**Implementation**: `line-spacing.ts:snapToGrid()`, `document-layouter.ts` integration via section grid data.

### 16.7 RTL Text
Requires bidirectional text algorithm (UAX #9).

### 16.8 Footnotes/Endnotes ✅ FOOTNOTES IMPLEMENTED
Subdocument ranges at page bottom with separator line.
**Implementation**: `document-layouter.ts:layoutFootnotes()`, `svg-page-renderer.ts` footnote rendering with separator.

### 16.9 Drop Caps
First letter spans multiple lines with special layout.

### 16.10 Gradient/Pattern Fills ✅ IMPLEMENTED
Shape fills: linear gradient, radial gradient, picture/texture fill, solid fill.
**Implementation**: `document-layouter.ts` (fill type dispatch), `svg-page-renderer.ts` (linearGradient, radialGradient, pattern with image).

### 16.11 Preset Shape Geometries ✅ IMPLEMENTED
rect, roundRect, ellipse, triangle, line, rightArrow, leftArrow, upArrow, downArrow, diamond, pentagon, hexagon, parallelogram, trapezoid, star5, star4, plus/cross, bent connectors.
**Implementation**: `svg-page-renderer.ts:renderFloatingShapeToString()`

### 16.12 Text Wrapping Around Floating Shapes ✅ IMPLEMENTED
Square/tight/topAndBottom wrap modes. Floating shapes reduce available line width.
**Implementation**: `document-layouter.ts:preResolveWrapFloats()`, `calcWrapAdjustment()`

### 16.13 Shape Outline Dash Patterns ✅ IMPLEMENTED
OOXML `<a:prstDash>`: dash, dot, dashDot, lgDash, sysDash, etc. → SVG stroke-dasharray.
**Implementation**: `shared.ts` (parsing), `svg-page-renderer.ts` (dashMap → stroke-dasharray)

### 16.14 Drawing Color Support (srgbClr + sysClr)
OOXML color elements: `<a:srgbClr val="RRGGBB"/>`, `<a:sysClr lastClr="RRGGBB"/>`.
**Implementation**: `shared.ts:readDrawingColor()` — used for shape fill, gradient stops, outline colors.
