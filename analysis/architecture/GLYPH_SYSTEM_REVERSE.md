# WPS Word Web SDK Glyph/Measurement System — Complete Reverse Engineering

**Source**: `app-ready-common.5fec8cd2.chunk.en-US.js` (98,214 lines)  
**Key module**: `d09f` (line 81809) — Property dispatch tables

---

## 1. GlyphPool System

The GlyphPool is the central text measurement infrastructure. It manages character metrics, groups text runs, and provides iteration.

### 1.1 GlyphBuff (`P`, line ~72720)

Stores character data and metrics at each document position.

**Properties**:
- `buffs` — SparseArray of character records
- `size` — Total character count

**Per-Position Record** (`buffs.at(position)`):
- `charCode` — Numeric character code
- `char` — Character string
- `mi` — Metrics info `{ width, lineHeaderWidth, minWidth }`

**Methods**:
- `setCharAndCharCode(pos, charCode)` — Update character
- `getCharCode(pos)` — Retrieve character code
- `getChar(pos)` — Retrieve character string
- `getText(begin, len)` — Extract substring
- `getMi(pos)` — Get metrics at position
- `setMi(pos, metrics)` — Store metrics
- `fillMi(begin, end, metrics)` — Fill range with same metrics
- `setChars(text, range)` — Bulk character load
- `onInsert(pos, count)` — Handle text insertion
- `onRemove(pos, count)` — Handle text deletion
- `isLowSurrogatesOfCombineChar(pos)` — Surrogate pair check
- `isHighSurrogatesOfCombineChar(pos)` — Emoji check

### 1.2 GlyphGroup (`E`, line ~72551)

A range of consecutive text with common formatting properties.

**Properties** (inherits ITRange):
- `begin`, `end` — Position range
- `charFlag` — Character classification flags
- `customCharFlag` — Custom character properties
- `chpx` — ChpxPropBag (character properties)
- `papx` — PapxPropBag (paragraph properties)
- `font` — `{ fontStyle, fontWeight, fontSize, fontFamily }`
- `metrics` — Cached glyph metrics
- `typomi` — Cached typography metrics

**Methods**:
- `init()` — Initialize range [0, 0] and flags
- `setFont(style, weight, size, family)` — Configure font
- `setFontSize(size)` — Update font size
- `clone()` — Deep copy with properties
- `shareHint` (getter) — Returns `chpx.getPropVal("share_hint")`

### 1.3 GlyphGroups Tree (`T`, line ~72604)

Interval tree of GlyphGroup nodes for range queries.

**Methods**:
- `setGlyphGroupFlag(flagFn, range)` — Apply function to groups in range
- `trySplit(pos)` — Split group at position if needed
- `dropGroups(begin, end)` — Remove and return groups
- `collectGroups(begin, end)` — Map to nodes in range
- `mergeGlyphGroup(glyphPool, dataLogic, range)` — Try merge adjacent groups
- `canMerge(group1, group2, glyphBuff)` — Test mergeability
  - Checks: charFlag, bidiLevel, documentFields, isCombine, fontFamily
  - Character class consistency (digits, ASCII, CJK, punctuation)
- `tryMerge(pos, glyphPool, dataLogic)` — Conditional merge at boundary

### 1.4 GlyphIterator (`S`, line ~72404)

Sequential iterator over glyphs with change tracking.

**Properties**:
- `glyphGroups` — Tree reference
- `glyphBuff` — Buffer reference
- `groupHint` — Tree cursor
- `glyphGroup` — Current group
- `position` — Current absolute position

**Navigation Methods**:
- `seek(pos)` — Jump to position
- `seekIt(other)` — Copy position from another iterator
- `next()` / `prev()` — Advance/retreat
- `clone(reuse?)` — Create independent copy

**Access Methods**:
- `char` (getter) — Current character
- `charCode` (getter) — Current character code
- `width` (getter) — Current metrics width
- `lineHeaderWidth` (getter) — List marker width
- `minWidth` (getter) — Minimum wrappable width
- `metrics` (getter) — GlyphGroup metrics
- `mi` (getter) — GlyphBuff metrics at position

**Query Methods**:
- `isRevisionHidden()` — Query visibility
- `isHidden()`, `isSpecHidden()`, `isVisible()` — Visibility checks
- `isSeparator()` — Word boundary
- `isSpec()` — Special character

### 1.5 GlyphMetrics Structure

```typescript
interface GlyphMetrics {
  width: number           // Character/cluster width (primary layout value)
  charWidth: number       // Individual character width
  ascent: number          // Above-baseline height
  descent: number         // Below-baseline height
  measureAscent: number   // Measured ascent (with adjustments)
  measureDescent: number  // Measured descent (with adjustments)
  height: number          // Total = ascent + descent
  lineHeaderWidth: number // For list markers
  minWidth: number        // Minimum wrappable width
  fontSize: number        // Size in points
}
```

### 1.6 Font Measurement Pipeline

```
1. GlyphIterator/GlyphGroup has font: {fontFamily, fontSize, bold, italic}
2. window.APP.fontServer.measureFlow({fontFamily, fontSize, bold, italic, ...})
3. Browser API (via canvas/measureText)
4. Returns GlyphMetrics: {ascent, descent, width, height}
5. Cached in GlyphBuff.mi[pos] and GlyphGroup.metrics
```

**Adjustment** (calcGlyphMeasure): For non-ASCII fonts with `useCoreMeasure`:
```
metrics.descent *= 1.03616
metrics.height *= 1.03616
```

### 1.7 Height Calculation (calcHeightMax)

Iterates glyphs in range, classifies characters:
- **Weak**: spaces, punctuation → lower contribution
- **Strong**: normal chars, embeds → full height
- **Math**: special baselines

Returns: `{ baseHeight, maxCharHeight, maxAscent, maxDescent, allWeakChar, maxStrongAscent, maxStrongDescent }`

---

## 2. Property Dispatch Tables (Module d09f)

### 2.1 ChpxPropBag Dispatch Table (`q`, line 82494)

Maps server camelCase property names to internal snake_case names:

| Server Property | Internal Property | Transform |
|---|---|---|
| `baseStyle` | `_basestyleObjId` | `e.baseStyle.objID` |
| `shareHint` | `share_hint` | direct |
| `fontColor` | `font_color` | ColorClass.color |
| `fontSizeNormal` | `font_size_normal` | direct |
| `fontSizeCs` | `font_size_cs` | direct |
| `fontNameAscii` | `font_name_ascii` | direct |
| `fontNameComplex` | `font_name_complex` | direct |
| `fontNameAsiaEast` | `font_name_asia_east` | direct |
| `fontNameFtcbi` | `font_name_ftcbi` | direct |
| `bold` | `bold` | direct |
| `italic` | `italic` | direct |
| `underline` | `underline` | direct |
| `underlineType` | `underline_type` | lookup table* |
| `underlineColor` | `underline_color` | ColorClass.colorEx |
| `strike` | `strike` | direct |
| `doubleStrike` | `double_strike` | direct |
| `emphasisType` | `emphasis_type` | direct |
| `scriptPos` | `script_pos` | direct |
| `vanish` | `vanish` | direct |
| `snapToGrid` | `snap_to_grid` | direct |
| `special` | `special` | direct |
| `spacing` | `spacing` | direct |
| `characterScale` | `character_scale` | direct |
| `position` | `position` | direct |
| `kerning` | `kerning` | direct |
| `border` | `border` | direct |
| `borderType` | `border_type` | direct |
| `borderColor` | `border_color` | ColorClass.color |
| `borderSize` | `border_size` | `Math.round(convertUnit(e.borderSize))` |
| `highlightColor` | `highlight_color` | ColorClass.colorEx |
| `shadingFillColor` | `shading_fill_color` | ColorClass.color |
| `shadingBackColor` | `shading_back_color` | ColorClass.color |
| `shadingTexture` | `shading_texture` | direct |
| `symbolFontName` | `symbol_fontname` | direct |
| `symbolChar` | `symbol_char` | direct |
| `outLine` | `outline` | direct |
| `shadow` | `shadow` | direct |
| `language` | `language` | direct |
| `eastAsiaLanguage` | `east_asia_language` | direct |
| `complexLanguage` | `complex_language` | direct |
| `aisanLayout` | `asian_layout` | direct |
| `fitText` | `fit_text` | direct |
| `fitTextId` | `fit_text_id` | direct |
| `caps` | `caps` | direct |
| `smallCaps` | `small_caps` | direct |
| `emboss` | `emboss` | direct |
| `imprint` | `imprint` | direct |
| `boldCs` | `bold_cs` | direct |
| `italicCs` | `italic_cs` | direct |
| `rightToLeftText` | `right_to_left_text` | direct |
| `complexScript` | `complex_script` | direct |
| `clearType` | `line_break_code` | direct |
| `ligatures` | `ligatures` | direct |
| `numberForm` | `number_form` | direct |
| `numberSpacing` | `number_spacing` | direct |
| `oMath` | `o_math` | direct |
| `oMathScript` | `o_math_script` | direct |
| `oMathAlign` | `o_math_align` | direct |
| `oMathBreak` | `o_math_break` | direct |
| `contextualAlternates` | `contextual_alternates` | direct |
| `revision` | `revision` | RevisionHistoryBag |
| `woUserID` | `wo_user_id` | direct |
| `pTabAlignment` | `p_tab_alignment` | direct |
| `pTabLeader` | `p_tab_leader` | direct |
| `pTabRelativeTo` | `p_tab_relative_to` | direct |

*underlineType lookup: 0→l, 1→m, 3→k, 4→i, 6→n, 7→a, 9→e, 10→g, 11→o, 12→j, 13→b, 14→c, 15→d, 16→f, 17→h, 18→q, 19→p

### 2.2 ChpxPropBag Defaults (`z`, line 82290)

```javascript
{
  _basestyleObjId: 0,
  share_hint: 0,
  font_color: null,
  font_size_normal: 200,        // 10pt (in half-points)
  font_size_cs: 200,
  font_name_ascii: DefaultAsciiFont,
  font_name_complex: DefaultComplexFont,
  font_name_asia_east: DefaultEastAsiaFont,
  font_name_ftcbi: DefaultComplexFont,
  bold: false,
  italic: false,
  underline: 0,                 // none
  underline_type: 0,            // solid
  underline_color: "#000000",
  strike: false,
  double_strike: false,
  emphasis_type: 0,
  script_pos: 0,                // normal (1=superscript, 2=subscript)
  vanish: false,
  snap_to_grid: true,
  spacing: 0,                   // twips
  special: false,
  character_scale: 100,         // percent
  position: 0,                  // twips
  kerning: null,
  border_type: 0,
  border_color: "#000000",
  border_size: 10,
  highlight_color: "#ffffff",
  shading_fill_color: null,
  shading_back_color: null,
  shading_texture: -1,
  symbol_fontname: 0,
  symbol_char: 0,
  outline: false,
  shadow: false,
  language: null,
  east_asia_language: "zh-CN",
  complex_language: 0,
  asian_layout: null,
  fit_text: 0,
  fit_text_id: 0,
  caps: false,
  small_caps: false,
  emboss: false,
  imprint: false,
  bold_cs: false,
  italic_cs: false,
  right_to_left_text: false,
  complex_script: false,
  line_break_code: 0,
  ligatures: 0,
  number_form: 0,
  number_spacing: 0,
  o_math: 0,
  o_math_script: 0,
  o_math_align: 0,
  o_math_break: 0,
  contextual_alternates: 0,
  revision: null,
  wo_user_id: 0,
  p_tab_alignment: 0,
  p_tab_leader: 0,
  p_tab_relative_to: 0
}
```

### 2.3 PapxPropBag Dispatch Table (`X`, line 82729)

| Server Property | Internal Property | Transform |
|---|---|---|
| `baseStyle` | `_basestyleObjId` | `e.baseStyle.objID` |
| `dropCap` | `drop_cap` | direct |
| `lineSpacing` | `line_spacing` | direct |
| `paraMarginBefore` | `para_margin_before` | direct |
| `paraMarginBeforeAuto` | `para_margin_before_auto` | direct |
| `paraLineUnitMarginBefore` | `para_lineunit_margin_before` | direct |
| `paraMarginAfter` | `para_margin_after` | direct |
| `paraMarginAfterAuto` | `para_margin_after_auto` | direct |
| `paraLineUnitMarginAfter` | `para_lineunit_margin_after` | direct |
| `alignMode` | `horizontal_align_mode` | `parseInt()` |
| `bidi` | `bidi` | direct |
| `snapToGrid` | `snap_to_grid` | direct |
| `tabStops` | `tab_stops` | direct |
| `autoSpaceDn` | `auto_space_dn` | direct |
| `autoSpaceDE` | `auto_space_de` | direct |
| `windowControl` | `widow_control` | direct |
| `keepNext` | `keep_next` | direct |
| `keepLines` | `keep_lines` | direct |
| `pageBreakBefore` | `page_break_before` | direct |
| `outLineLevel` | `out_line_level` | direct |
| `textAlign` | `vertical_align_mode` | `G[parseInt()]`* |
| `supLineNum` | `sup_line_num` | direct |
| `supAutoHyphens` | `sup_auto_hyphens` | direct |
| `wordWrap` | `word_wrap` | direct |
| `overflowPunct` | `overflow_punct` | direct |
| `topLinePunct` | `topline_punct` | direct |
| `kinsoku` | `kinsoku` | direct |
| `contextualSpacing` | `contextual_spacing` | direct |
| `adjustRightIndent` | `adjust_right_indent` | direct |
| `shadingFillColor` | `shading_fill_color` | ColorClass.color |
| `shadingBackColor` | `shading_back_color` | ColorClass.color |
| `shadingTexture` | `shading_texture` | direct |
| `borderTop` | `border_top` | direct |
| `borderLeft` | `border_left` | direct |
| `borderBottom` | `border_bottom` | direct |
| `borderRight` | `border_right` | direct |
| `borderBetween` | `border_between` | direct |
| `leftIndentChars` | `left_indent_chars` | direct |
| `leftIndentAbs` | `left_indent_abs` | direct |
| `firstLineIndentChars` | `first_line_indent_chars` | direct |
| `firstLineIndentAbs` | `first_line_indent_abs` | direct |
| `rightIndentChars` | `right_indent_chars` | direct |
| `rightIndentAbs` | `right_indent_abs` | direct |
| `listLevel` | `list_level` | direct |
| `listId` | `list_id` | direct |
| `nestLevel` | `nest_level` | direct |
| `type` | `type` | direct |
| `paraType` | `para_type` | direct |
| `picTextFrame` | `pic_text_frame` | clone if object |
| `tableRow` | `table_row` | deep clone if 3rd param true |
| `revision` | `revision` | RevisionHistoryBag |
| `paraId` | `para_id` | direct |

*textAlign maps: 0→auto, 1→top, 2→middle, 3→bottom, 4→alphabetic

### 2.4 PapxPropBag Defaults (`K`, line 82356)

```javascript
{
  _basestyleObjId: 0,
  drop_cap: null,
  line_spacing: null,
  para_margin_before: 0,
  para_margin_after: 0,
  para_margin_before_auto: false,
  para_margin_after_auto: false,
  para_lineunit_margin_before: 0,
  para_lineunit_margin_after: 0,
  horizontal_align_mode: 0,     // left
  bidi: false,
  snap_to_grid: true,
  tab_stops: null,
  auto_space_de: true,          // auto space between EN and CJK
  auto_space_dn: true,
  widow_control: true,
  keep_next: false,
  keep_lines: false,
  page_break_before: false,
  out_line_level: 9,            // not outline
  vertical_align_mode: 0,       // auto
  sup_line_num: false,
  sup_auto_hyphens: true,
  word_wrap: false,
  overflow_punct: true,
  topline_punct: false,
  kinsoku: true,
  contextual_spacing: false,
  adjust_right_indent: true,
  shading_back_color: null,
  shading_fill_color: null,
  shading_texture: -1,
  border_top: null,
  border_right: null,
  border_bottom: null,
  border_left: null,
  border_between: null,
  left_indent_chars: 0,
  left_indent_abs: 0,
  first_line_indent_chars: 0,
  first_line_indent_abs: 0,
  right_indent_chars: 0,
  right_indent_abs: 0,
  nest_level: 0,
  list_level: 0,
  list_id: -1,                  // no list
  type: 0,
  para_type: 0,
  table_row: null,
  revision: null,
  pic_text_frame: null,
  para_id: null
}
```

### 2.5 Horizontal Alignment Enum (`U`, line 82270)

| Value | Name |
|-------|------|
| 0 | Auto |
| 1 | Left |
| 2 | Center |
| 3 | Right |
| 4 | Adjust (Justify) |
| 5 | FullAdjust |
| 6 | MiddleAdjust |
| 7 | CenterAcross |
| 8 | HighAdjust |
| 9 | LowAdjust |
| 10 | ThaiFullAdjust |

### 2.6 Property Conflicts (`Z`, line 82410)

Mutually exclusive properties — setting one auto-clears the other:
- `strike` ↔ `double_strike`
- `caps` ↔ `small_caps`

---

## 3. Property Bag Classes

### 3.1 PropBag Base (`Y`, line 82416)

**Methods**:
- `getPropSelf(name)` — Direct property (no default)
- `getProp(name)` — Returns `{val, def}` where `def=true` if from defaults
- `getPropVal(name)` — `this[name] ?? this.def[name]`
- `setProps(obj, exclusions)` — Bulk set with exclusion map
- `copy(dest, src, deep)` — Copy properties
- `clearProps(names)` — Delete named properties
- `isEqualProp(a, b)` — Deep equality
- `intersect(obj)` — Mark "mixed" properties (`this.mixMarks[name] = true`)
- `basestyle` — Getter/setter for style inheritance chain

### 3.2 ChpxPropBag (`J`, line 82887)

Extends `Y`. Character properties.

- `duplicate()` — Clone
- `initFromServer(e)` — Apply `q[propName]` handlers from server data
- `clearAll(skipServer)` — Clear props (per `H` exclusion filter)
- `def` (getter) → `z` (default values)

### 3.3 PapxPropBag (`Q`, line 82920)

Extends `Y`. Paragraph properties.

- `duplicate(deep)` — Clone (optional deep copy of `table_row`)
- `initFromServer(e, deep)` — Apply `X[propName]` handlers
- `getTabCapsInfo(pos, seekToFirst)` — Tab stop query → `{bRet, code, tabEndPos, leadingChar, isCustom, leadType}`
- `hasAutoNum()` — Check `list_id != -1 && list_level in [0,9]`
- `clearAll(skipServer)` — Clear per `W` filter
- `basestyle` (getter) — Resolve via stylesheet
- `text_frame` (getter) — Extract from pic_text_frame or table_row.wrapInfo

---

## 4. Style System

### 4.1 StyleDef (`L`, line 81881)

Represents a document style (Normal, Heading 1, etc.).

**Properties**:
- `id` — Style ID (integer)
- `name` — Style name
- `apply`, `visible`, `hide` — Display flags
- `properties.chpx` — ChpxPropBag
- `properties.papx` — PapxPropBag
- `_nextstyleObjId` — Next paragraph style
- `_linkStyleObjId` — Linked style
- `_extStyleObjId` — Extended style

### 4.2 StyleSheet (`R`, line 81913)

Manages all document styles.

**Properties**:
- `_stylesheet` — `{name → StyleDef}` map
- `_objIdToStyleMap` — `{objID → StyleDef}` map
- `_default` — `{chpx: new J, papx: new Q}`
- `_normalStyleRef` — Cached Normal style

**Methods**:
- `getStyleByObjId(objID)` — Lookup by object ID
- `findStyle(id, name)` — Find by ID or name
- `getStyle(styleObj)` — **Key method**: Resolve with full inheritance chain
  - Traverses basestyle links
  - Applies all chpx/papx in order
  - Caches resolved result per style name
- `getStyleByProp(propBag)` — Resolve basestyle from propBag
- `getPrimeStyle(styleDef)` — Raw properties without inheritance
- `getNextStyle(propBag)` — Follow nextstyle chain
- `getNormalStyle()` — Cached Normal style
- `getAllStyles()` — Sorted visible/applied styles

**Resolution Flow**:
```
propBag._basestyleObjId → StyleDef → StyleDef.basestyle → ... → Normal
                          ↓
                    Collect all chpx/papx
                          ↓
                    Apply in order (base → derived)
                          ↓
                    Cache result
```

---

## 5. Font System

### 5.1 Font Name Resolution

Priority order:
1. Direct chpx properties: `font_name_ascii`, `font_name_asia_east`, `font_name_complex`
2. Theme fonts via language (majorFont/minorFont from theme.fontScheme)
3. Default fonts per script

### 5.2 Character-Script Mapping

- **CJK**: `charCode >= 0x4E00 && charCode <= 0x9FA5` (and variant ranges)
- **Latin**: `0x41-0x5A` (A-Z), `0x61-0x7A` (a-z), `0x30-0x39` (0-9)
- **Punctuation**: via `isPunc(charCode)` utility
- **Emoji**: via surrogate pair detection
- **Space/Tab**: special handling

### 5.3 GlyphGroup Font Object

```javascript
{
  fontStyle: "normal" | "italic",
  fontWeight: "normal" | "bold" | number,
  fontSize: string,    // e.g., "12px"
  fontFamily: string   // e.g., "Calibri, sans-serif"
}
```

Built from chpx:
- `bold` → `fontWeight: "bold"`
- `italic` → `fontStyle: "italic"`
- `font_size_normal` → `fontSize` (converted from half-points to px)
- `font_name_*` → `fontFamily` (per script classification)

### 5.4 Font Server

```
window.APP.fontServer.measureFlow({fontFamily, fontSize, bold, italic, ...})
→ {ascent, descent, width, height}
→ Cached in GlyphBuff.mi[pos]
```

---

## 6. Text Stream & Property Tables

### 6.1 Property Table Access

```
DataLogic.getChpx(pos, mode) → {pos, len, prop: ChpxPropBag}
DataLogic.getPapx(pos, mode) → {pos, len, prop: PapxPropBag}
```

Position-based: returns the property bag active at the given document position.

### 6.2 Range Classes

Used for special ranges (sections, bookmarks, fields, footnotes):
- `findNodeContainPos(pos)` — Find range containing position
- `attachNode(node)` / `detachNode(node)` — Insert/remove
- `collectRanges(pos, end)` — Gather overlapping ranges

### 6.3 SubDocument Regions

| Type | Value | Description |
|------|-------|-------------|
| mainText | 0 | Body text |
| footnote | 1 | Footnotes |
| endnote | 2 | Endnotes |
| textbox | 3 | Textboxes |
| textboxInHF | 4 | Textboxes in header/footer |

### 6.4 Server Property Exclusions

Properties NOT cleared by `clearAll(skipServer=true)`:

**Chpx** (`H`): revision, special, share_hint, language, east_asia_language, complex_language, symbol_fontname, symbol_char

**Papx** (`W`): drop_cap, nest_level, para_type, type, table_row, para_id
