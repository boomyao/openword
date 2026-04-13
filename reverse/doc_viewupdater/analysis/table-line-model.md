# TableLine Model

This round is a reverse-engineering writeup, not a patch.

The biggest clarification up front is that the current `sample.geometry.wps.json` files are **not** serialized live `TableLine` host objects. They are a **flattened geometry capture** produced by [`reverse/doc_viewupdater/runtime/geometry-capture.js`](../runtime/geometry-capture.js), and that capture walks into `line.tablecells[*].cell_page.lines` and exports those nested lines as `layoutType: "TableLine"`. The richer `tablecells` structure still exists on the live WPS object graph, but it is flattened away before it reaches the baseline JSON.

That schema mismatch matters because the prompt asks for `cells`, `width`, `height`, `top`, `left`, and `type`. In the checked-in baseline JSON:

- `type` is stored as `layoutType`
- `top/left/width/height` are stored as `rect.top`, `rect.left`, and derived from `rect.right - rect.left` / `rect.bottom - rect.top`
- `cells` is **not present at all**
- the live reverse object instead uses `tablecells`

## 1. What Is A TableLine

### Reverse-side path

The reverse pipeline is:

1. `Ao.makeTableLinePolicy()` returns a `Lo` policy instance.
2. `Co.makeLine()` asks the table parser for the current row via `Object(An.b)(...)`, then calls `this.makeTableLine(...)`.
3. `Co.makeTableLine()` builds the actual row host object with `new So.a(...)` and fills `r.tablecells = n.cells.map(...)`.
4. `Lo.makeTableLine()` wraps the base call and runs `calcTableRowPos(...)` to place the row band horizontally.
5. `Jn.leaveHost()` finalizes the host with `calcTableLineHeight(...)`, `adjustTableLineHeight(...)`, merge handling, transpose handling, and pagination state.

Readable line references:

- Factory: `Ao.makeTableLinePolicy()` in [`reverse/doc_viewupdater/normalized/doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 13950-13952
- Policy base: `Co.makeLine()` / `Co.makeTableLine()` in [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 12963-12966 and 13146-13251
- Placement wrapper: `Lo.makeTableLine()` in [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 13386-13389
- Host finalization: `Jn.leaveHost()` / `Jn.calcTableLineHeight()` / `Jn.adjustTableLineHeight()` in [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 7293-7313 and 7387-7598

### Key minified functions from the original chunk

Source: `reverse/chunks/doc_viewupdater.3441a37e.chunk.en-US.js`

`Ao.makeTableLinePolicy` returns `new Lo(...)`:

```js
key:"makeTableLinePolicy",value:function(e,t,n){return new Lo(e,t,n)}
```

`Lo.makeTableLine` is just a placement wrapper over the base builder:

```js
key:"makeTableLine",value:function(e,n,a,o){var i=Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"makeTableLine",this).call(this,e,n,a,o);return this.calcTableRowPos(e,n,a,i),i}
```

`Co.makeTableLine` is the actual TableLine constructor/factory. This is the function that creates the row host `So.a`, fills row-level fields, and builds `r.tablecells`:

```js
key:"makeTableLine",value:function(e,t,n,a){var o=this,i={parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem},r=new So.a(i,{compose:e.compose,tableline:null}),s=this.getLastTableLine(t);r.border={left_width:0,right_width:0,before_width:0,after_width:0},r.after_space=0,r.before_space=0;var l=n.prop.table_row.borders;l&&(r.borderWidth={left:l.left.lineWidth,right:l.right.lineWidth,top:l.top.lineWidth,bottom:l.bottom.lineWidth}),r.horzAlign=wo.Left,void 0!==n.prop.table_row.horzAlignMode&&(2===n.prop.table_row.horzAlignMode?r.horzAlign=wo.Center:3===n.prop.table_row.horzAlignMode&&(r.horzAlign=wo.Right)),r.spacing=0;void 0!==n.prop.table_row.cellMargin&&(r.hasSpacing=!0,r.spacing=n.prop.table_row.cellMargin.x<=15850?Object(B.j)(n.prop.table_row.cellMargin.x/2):0),r.layer=this.getInnerTableLevel(),r.maxTopBorder=0,r.maxTopMargin=0,r.maxBottomMargin=0,r.maxBottomBorder=0,r.tblBtmBorderWidth=0,r.maxTopGap=0,r.isTableFirst=n.isTableFirst,r.isTableLast=n.isTableLast,r.rowHeight=n.prop.table_row.rowHeight,r.cantSplit=n.prop.table_row.cantSplit;var p,u=!1;(p=n.prop.table_row.repeatHeader)&&(!s||s.isHeaderRow&&r.parent===s.parent)&&(u=!0),r.isHeaderRowProp=p,r.isHeaderRow=u,r.range=new M.a(n.begin,n.end,r),r.rect=O.a.initByRawRect({top:t.updatingLineTop,left:0,right:0,bottom:t.updatingLineTop});var c=this.makeRgdxa(n);n.cells.forEach((function(o){var i=t.packUpdater.isPackFirstLine(e,t,r)||!s,p=void 0!==o.border&&void 0!==o.border.top?o.border.top:null==l?void 0:i?l.top:l.insideH;void 0!==p&&(r.maxTopBorder=Math.max(r.maxTopBorder,p.lineWidth+Se.a.getExBorderWidth(p.type,p.lineWidth)),o.topBorderWidth=p.lineWidth);var u=void 0!==o.innerMargin&&void 0!==o.innerMargin.top?o.innerMargin.top:n.prop.table_row.defCellInnerMarginTop;void 0!==u&&(r.maxTopMargin=Math.max(r.maxTopMargin,u));var c=!a,g=void 0!==o.border&&void 0!==o.border.bottom?o.border.bottom:null==l?void 0:c?l.bottom:l.insideH;void 0!==g&&(r.maxBottomBorder=Math.max(r.maxBottomBorder,g.lineWidth+Se.a.getExBorderWidth(g.type,g.lineWidth))),(void 0!==o.border&&void 0!==o.border.bottom?o.border.bottom:null==l?void 0:l.bottom)&&(r.tblBtmBorderWidth=Math.max(r.tblBtmBorderWidth,g.lineWidth+Se.a.getExBorderWidth(g.type,g.lineWidth)));var h=void 0!==o.innerMargin&&void 0!==o.innerMargin.bottom?o.innerMargin.bottom:n.prop.table_row.defCellInnerMarginBottom;void 0!==h&&(r.maxBottomMargin=Math.max(r.maxBottomMargin,h))}));var g=r.isRTL=n.prop.table_row.bidi;r.orgRgdxa=c[0],r.rect.left=0,r.rect.right=c[c.length-1]-c[0],r.leftIndent=Object(B.j)(n.prop.table_row.leftIndent||0),r.rightIndent=Object(B.j)(n.prop.table_row.rightIndent||0),r.maxTopBorder=Object(B.j)(r.maxTopBorder),r.maxTopMargin=Object(B.j)(r.maxTopMargin),r.maxBottomBorder=Object(B.j)(r.maxBottomBorder),r.maxBottomMargin=Object(B.j)(r.maxBottomMargin),r.tblBtmBorderWidth=Object(B.j)(r.tblBtmBorderWidth),r.hasMergedCell=!1;var h=n.cells.length,d=Ve.a.init(r,window.APP.data,n,!t.lastLine);return r.tablecells=n.cells.map((function(e,t){var i=We.b.MIDDLE;0===t&&(i=We.b.HEAD),h-1===t&&(i=We.b.TAIL);var p=new We.c({parent:r,viewPage:r.viewPage,coorSystem:r.coorSystem},{index:t,cell_sum:h,pos_type:i,tablecell:null,height:0,compose:r.compose});p.cell2page_offset=_o.a.initWithOrigin({x:0,y:0}),p.align_type=e.vertAlign||We.a.TOP,1===p.align_type&&(p.align_type=We.a.TOP),p.merge_type=e.vertMerge||We.e.NONE,p.merge_type!==We.e.FIRST||a&&!o.isCellLastMerged(c[t],a)||(p.merge_type=We.e.NONE),p.merge_type===We.e.MIDDLE&&(o._findFirstMergeCell(n,c[t])?(r.hasMergedCell=!0,a&&!o.isCellLastMerged(c[t],a)||(p.merge_type=We.e.LAST)):p.merge_type=We.e.NONE),p.is_diag_cell=!1;var u=_o.a.initWithOrigin({x:g?c[c.length-1]-c[t+1]:c[t]-c[0],y:0});p.rect=O.a.initByRawRect({top:u.y,left:u.x,right:g?c[c.length-1]-c[t]:c[t+1]-c[0],bottom:Number.MAX_SAFE_INTEGER});var y=void 0!==e.innerMargin&&void 0!==e.innerMargin.left?e.innerMargin.left:n.prop.table_row.defCellInnerMarginLeft;y=void 0!==y?Object(B.j)(y):0;var f=void 0!==e.innerMargin&&void 0!==e.innerMargin.right?e.innerMargin.right:n.prop.table_row.defCellInnerMarginRight;f=void 0!==f?Object(B.j)(f):0;var v=void 0!==e.innerMargin&&void 0!==e.innerMargin.top?e.innerMargin.top:n.prop.table_row.defCellInnerMarginTop;v=void 0!==v?Object(B.j)(v):0;var k=void 0!==e.innerMargin&&void 0!==e.innerMargin.bottom?e.innerMargin.bottom:n.prop.table_row.defCellInnerMarginBottom;k=void 0!==k?Object(B.j)(k):0,p.leftMargin=y,p.rightMargin=f,p.topMargin=v,p.bottomMargin=k,d.calcTableBorderWidth(t,p);var m=r.maxTopMargin,P=p.rect.width,b=y;if(r.hasSpacing?(m+=r.maxTopBorder,0===t?(p.tableSpacing=Math.max(2*r.spacing,Object(B.j)((l&&l.left&&l.left.lineWidth||0)/2)),b+=p.tableSpacing,P-=2*r.spacing):(p.tableSpacing=r.spacing,b+=p.tableSpacing,P-=r.spacing),t===n.cells.length-1?P-=2*r.spacing:P-=r.spacing):m=s?Math.max(s.maxBottomBorder,r.maxTopBorder+r.maxTopMargin):r.maxTopBorder+r.maxTopMargin,r.hasSpacing&&e.topBorderWidth&&En.b.isFirstTableLine(r)&&r.borderWidth&&(m+=Object(B.j)(r.borderWidth.top)),r.maxTopGap=Math.max(m,r.maxTopGap),P-=y+f,r.hasSpacing?(b+=p.leftBdrWidth,P-=p.leftBdrWidth+p.rightBdrWidth):(p.leftBdrWidth/2>y&&(b=p.leftBdrWidth/2),(p.leftBdrWidth+p.rightBdrWidth)/2>y+f&&(P-=(p.leftBdrWidth+p.rightBdrWidth)/2-(y+f))),P=Math.max(0,P),m+=En.b.getTableTopSpacing(r),p.merge_type===We.e.NONE||p.merge_type===We.e.FIRST){var T=e.diagonals,x=window.APP.isMobileMode(),S=new Ln.a(x?0:e.textDirection||0);if("L2R"!==S.corX&&(p.isTranspose=!0),T){for(var _=[],w=T.length+1,C=0;C<w;++C){var L=new In.a({parent:p,viewPage:p.viewPage,coorSystem:p.coorSystem},{compose:p.compose,cellpage:null});L.textflow=S,L.rect=O.a.initByRawRect({left:b,top:m,right:b+P,bottom:Number.MAX_SAFE_INTEGER}),_.push(L)}p.initDiagCells(_),p.is_diag_cell=!0}else{var I=new In.a({parent:p,viewPage:p.viewPage,coorSystem:p.coorSystem},{compose:p.compose,cellpage:null});I.textflow=S,I.rect=O.a.initByRawRect({left:b,top:m,right:b+P,bottom:Number.MAX_SAFE_INTEGER}),p.cell_page=I}}return p})),r
```

`Jn.calcTableLineHeight` is the row-band height resolver. It reads `e.tablecells[*].cell_page.rect.height`, merge state, last-line state, and previous merged cells:

```js
key:"calcTableLineHeight",value:function(e){var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]:{},n=e.view.data.doc.getDataLogic("final"),a=Object(Nn.b)(n.getChpx(e.range.end-1).prop);if(!a){var o=n.collectChpxs(e.range.begin,e.range.len-1).some((function(e){return!Object(Nn.b)(e.prop)}));a=!o}var i=0;if(!a){var r=!0;if(e.tablecells.forEach((function(t){var n=t.cell_page,a=0;if(n&&n.range?(a=n.rect.height,t.merge_type!==We.e.FIRST&&(r=!1)):(t.diagCell||t.isTranspose)&&(r=!1),t.merge_type!==We.e.NONE||t.is_diag_cell||t.isTranspose||0===a){if(e.isTableLast||t.merge_type===We.e.LAST){var o;if((o=Object(En.g)(t.rect.left,e))&&o.cell_page&&!o.isTranspose){var s=o.rect.top+o.cell_page.rect.top+o.cell_page.rect.height+o.parent.rect.top-(t.rect.top+t.parent.rect.top);i=Math.max(i,s),r=!1}}}else i=Math.max(i,a+n.rect.top)})),e.rowHeight){var s=Object(B.j)(e.rowHeight.rowHeight||0);e.rowHeight.exactly?i=s:(i-e.maxTopGap-En.b.getTableTopSpacing(e)<s&&(i=s+e.maxTopGap+En.b.getTableTopSpacing(e)),i=Math.min(i,this.tableAgent.getUsableHeightOfLine(e)))}if(i+=e.maxBottomMargin,i+=Object(En.f)(e),e.hasSpacing&&e.isTableLast){var l=window.APP.data.doc.getDataLogic("final").getPapx(e.range.end-1),p=l&&l.prop&&l.prop.table_row&&l.prop.table_row.borders;p&&p.bottom&&(i+=Ve.a.getBorderExWidth(p.bottom))}var u=!1;this.makesureOuterLastLineIsBrokenAfter(e,t);var c=t&&t.lastLine&&t.lastLine.layoutType===S.c.TableLine?t.lastLine:null,g=t&&t.outerPrevPack?t.outerPrevPack:null,h=En.b.findBreakLine(c,e.parent,g);h&&Object(En.d)(e,h)&&(u=!0),e.isBrokenBefore&&(r||u)&&(i=0)}e.tablecells.forEach((function(e){e.rect.bottom=e.rect.top+i})),e.rect.bottom=e.rect.top+i
```

Two short lifecycle helpers matter because they confirm that `TableLine` owns child cell pages and has row-level memo state:

```js
key:"mementoForTableLine",value:function(e,t){var n={};n.lineHeight=e.rect.height,n.isBrokenAfter=e.isBrokenAfter,n.cells=e.tablecells.map((function(e){return null})),e.anchorOfFootnotes&&(n.anchorOfFootnotes=e.anchorOfFootnotes),t.memento=n}
```

```js
key:"killTableLine",value:function(e){var t=e.viewPage.layers,n=null,a=this.primeHostAgent().packToolkit.lanePolicy;e.tablecells.forEach((function(e){if(e.cell_page){var t=e.cell_page.nextPack;t&&(e.cell_page.nextPack=t.prevPack=null);var n=e.cell_page.prevPack;n&&(e.cell_page.prevPack=n.nextPack=null)}})),e.tablecells.forEach((function(e){a.dropPackOfCell(e),(n=e.layers)&&t.removeChild(n)})),e.hostPendings.forEach((function(e){e.settled=!0})),e.view.detachTableLine(e)}
```

### What this means structurally

`TableLine` in WPS is the **row host**. It is not a flat text line. It has:

- one row-level host object (`So.a`)
- row-level geometry and spacing (`rect`, `orgRgdxa`, `leftIndent`, `maxTopGap`, `rowHeight`, `isTableFirst`, `isTableLast`, `cantSplit`, `isHeaderRow`, ...)
- child cells in `tablecells`
- per-cell `cell_page` or `diagCell` containers
- merge state on each cell (`merge_type`)

So the reverse evidence matches the round-37 finding: WPS TableLine is a **shared row-level band**, not a per-cell tag.

### Why the baseline JSON looks different

The baseline capture flattens nested table cell lines on purpose:

- `captureLinesFromContainer()` checks `captureTableCellLines(line, options)` first
- `captureTableCellLines()` looks for `line.tablecells[*].cell_page.lines`
- if present, it recursively exports those child lines as `layoutType: "TableLine"`
- it does **not** export the outer host line itself

See [`reverse/doc_viewupdater/runtime/geometry-capture.js`](../runtime/geometry-capture.js) lines 415-478.

That is why `sample.geometry.wps.json` contains many `TableLine` entries per row band, but no serialized `tablecells` array.

## 2. Fields Of A TableLine

### 2.1 Fields actually present in the checked-in baseline JSON

Concrete example:

```json
{
  "lineId": "line:0:main:19:3:TableLine:root",
  "pageIndex": 0,
  "range": { "pos": 19, "len": 3 },
  "rect": { "left": 125.82, "top": 159.07, "right": 153.85, "bottom": 179.87 },
  "baseline": 174.5,
  "layoutType": "TableLine",
  "textDigest": "83e2a17d",
  "source": "main"
}
```

Field-by-field:

| Field | Value | Meaning |
| --- | --- | --- |
| `lineId` | `line:0:main:19:3:TableLine:root` | Geometry-export identifier. Encodes page, source, range, exported type, and host path. |
| `pageIndex` | `0` | Zero-based page index in the exported snapshot. |
| `range.pos` | `19` | Start position in the WPS text stream after the capture-time leading-invisible trim. |
| `range.len` | `3` | Range length in the same text stream. |
| `rect.left` | `125.82` | Page-local x coordinate. |
| `rect.top` | `159.07` | Page-local y coordinate. |
| `rect.right` | `153.85` | Page-local right edge. |
| `rect.bottom` | `179.87` | Page-local bottom edge. |
| `baseline` | `174.5` | Page-local baseline y, not baseline offset within the line. |
| `layoutType` | `TableLine` | Exported type string. |
| `textDigest` | `83e2a17d` | FNV-like digest of visible text after stripping `\b`, `\r`, `\n`, `\u0001`, `\u00f7`, `\x07`. |
| `source` | `main` | Page source bucket (`main`, `header`, `footer`, `textbox`). |

Derived values for this sample:

- `top = rect.top = 159.07`
- `left = rect.left = 125.82`
- `width = rect.right - rect.left = 28.03`
- `height = rect.bottom - rect.top = 20.80`

### 2.2 Important mismatch: the baseline does not literally contain `cells`

The current `sample.geometry.wps.json` does **not** contain:

- `cells`
- `width`
- `height`
- `top`
- `left`
- `type`

Those are either:

- flattened into `rect`
- renamed to `layoutType`
- or omitted entirely

The omitted part is the important one: the live reverse object uses `tablecells`, not `cells`, and that array is flattened away by `geometry-capture.js`.

### 2.3 Live WPS `tablecells` sub-structure from the reverse code

`Co.makeTableLine()` shows the per-cell fields that are actually attached to the live row host:

- `rect`
- `cell2page_offset`
- `align_type`
- `merge_type`
- `is_diag_cell`
- `isTranspose`
- `leftMargin`
- `rightMargin`
- `topMargin`
- `bottomMargin`
- `tableSpacing`
- border widths computed by `calcTableBorderWidth(...)`
- `cell_page` for normal cells
- `diagCell` pages for diagonal cells

These are created in [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 13184-13247.

So the right mental model is:

- baseline JSON line = flattened export record
- live reverse `TableLine` = row host with `tablecells[*]`

## 3. One-row vs Multi-row Behavior

### Clean single-line row

The first row in `corpus-edu-005` is a clean one-slice row:

- top band: `159.07`
- bottom band: `179.87`
- band height: `20.80`
- emitted TableLines:
  - `19:3` at `left 125.82`, width `28.03`
  - `22:1` at `left 184.67`, width `212.40`
  - `23:3` at `left 428.06`, width `28.02`
  - `26:1` at `left 487.07`, width `197.27`

Every cell contributes exactly one exported nested line, and every exported line shares the same `top`, `bottom`, and `baseline`.

### Clear multi-line row in the same baseline

The row starting at the `230.80` slice is the simplest clean multi-line example in the same sample:

- slice 1 top: `230.80`
- slice 2 top: `251.60`
- slice 3 top: `272.40`
- last slice bottom: `293.20`
- total row band height: `62.40`

Observed exported nested lines:

- slice 1:
  - `37:5`
  - `42:1`
  - `43:4`
  - `54:1`
- slice 2:
  - `47:4`
- slice 3:
  - `51:3`

What this shows:

1. The band height grows by line-slice count, not by any per-cell independent row object.
2. Not every cell continues to every slice.
3. The long cell continues at `251.60` and `272.40`, while shorter cells stop after the first `230.80` slice.
4. Continuation lines stay inside the same row band, but the text width can change inside the cell: `43:4` and `47:4` are both `56.06` wide, while `51:3` narrows to `28.02`.

That matches the reverse code in `Jn.calcTableLineHeight()`: row height is taken from the tallest child cell pack, then copied back into `e.tablecells[*].rect.bottom` and `e.rect.bottom`.

### Another explicit same-baseline example with different cell line counts

On page 2, the approval row beginning at `range 477-548` is even more explicit:

- row band: `96.67 -> 263.07`
- left cell emits `1` line (`485:4`)
- right 3-span cell emits `9` lines (`494:1`, `489:5`, `495:1`, `496:24`, `520:1`, `521:2`, `523:22`, `545:1`, `546:10`)

So in WPS:

- the row band is shared
- cells can contribute very different numbers of child lines inside that band
- the tallest cell determines the band height
- shorter cells do **not** force equal child-line counts

### Row span / vertical merge

`corpus-edu-005` does **not** contain a visible vertical-merge example. My local `scanTable()` pass saw `rowSpan = 1` for every cell in this sample.

So row-span behavior cannot be measured directly from this baseline. The reverse code does show the intended model:

- `merge_type` is stored on each `tablecell`
- `FIRST`, `MIDDLE`, and `LAST` are all handled specially
- `calcTableLineHeight()` checks `merge_type`
- when needed it looks up the previous merged cell via `Object(En.g)(t.rect.left,e)` and borrows height from that cell's `cell_page`

This row-span statement is therefore an **inference from reverse code**, not an observation from `corpus-edu-005`.

## 4. Single-char `TableLine` Anchors

Round 40 changed the picture substantially: the `len: 1` `TableLine` entries in the WPS baseline are **not** an empty-cell-only bucket.

I enumerated every `TableLine` with `range.len === 1` in `corpus-edu-005`, then used a one-off Bun probe at `/tmp/edu005_tableline_probe.ts` to project those positions onto the current OpenWord-imported text stream and dump:

- `doc.text[pos - 5 .. pos + 5]`
- `doc.getPapxAt(pos)`
- `doc.getChpxAt(pos)`
- containing `scanTable()` cell start/end markers

### 4.1 Anchor inventory

All single-char anchors in the checked-in WPS baseline:

- page 0: `22, 26, 31, 35, 42, 54, 93, 99, 106, 108, 109, 110, 111, 112, 124, 125, 126, 127, 128, 129, 130, 131, 132, 364, 418, 425, 426, 464, 465`
- page 1: `494, 495, 520, 545, 564, 589, 590, 622, 627`

That is `38` single-char `TableLine` entries total.

### 4.2 What those anchors hit in the OpenWord text stream

Projected onto the current OpenWord-imported text stream, the characters at those numeric positions are:

- `\x07`: `2`
- `\r`: `8`
- printable or spacing characters: `27`
- EOF: `1`

Representative printable/spacing anchors from the probe:

- `31` -> `"班"`
- `35` -> `"联"`
- `42` -> `"急"`
- `425` -> `" "` (space)
- `426` -> `" "` (space)
- `589` -> `"（"`
- `590` -> `"盖"`

So a `len: 1` `TableLine` cannot be modeled as "the empty-cell control mark" in general.

### 4.3 The only cases that actually look like empty-cell placeholders

The clean empty-cell cases are still real:

Example A: first-row interior empty cell

```json
{
  "lineId": "line:0:main:22:1:TableLine:root",
  "range": { "pos": 22, "len": 1 },
  "left": 184.67,
  "top": 159.07
}
```

OpenWord text-stream probe at `22`:

- raw char: `\x07`
- containing cell: `startPos = 22`, `endPos = 23`
- `pos === cell.startPos === cell.endPos - 1`

Example B: first-row trailing empty cell

```json
{
  "lineId": "line:0:main:26:1:TableLine:root",
  "range": { "pos": 26, "len": 1 },
  "left": 487.07,
  "top": 159.07
}
```

OpenWord text-stream probe at `26`:

- raw char: `\r`
- containing cell: `startPos = 26`, `endPos = 27`
- `pos === cell.startPos === cell.endPos - 1`

Those are the only examples in this sample where the baseline anchor cleanly matches the empty cell's own terminator.

### 4.4 The cases that break `cell.endPos - 1`

The reverted Round 39 trial used `cell.endPos - 1` as the placeholder anchor. The probe shows why that overfits.

In the current OpenWord text stream:

- the row-2 second cell's empty marker is at `30` (`\x07`)
- the row-2 fourth cell's row-end marker is at `34` (`\r`)

But the WPS baseline anchors for that same row are:

- `31:1`
- `35:1`

So even in the simplest "looks empty" row, WPS is already not using the OpenWord cell terminator position directly.

The same problem shows up in the user's Round 39 note:

- OpenWord trial: `30:1`, WPS: `31:1`
- OpenWord trial: `40:1`, WPS: `42:1`

That is enough to rule out any constant `cell.endPos - 1 + k` formula.

More importantly, many `len: 1` anchors in this sample land inside populated cells:

- `418:1` hits a leading in-cell paragraph mark `\r` in a large `gridSpan: 3` cell
- `425:1` and `426:1` hit literal spaces inside `"我是        学生家长..."`
- `589:1` and `590:1` hit printable punctuation/content inside `"学院负责人签名（盖章）： ..."`

So a one-char `TableLine` is not a distinct "empty placeholder object"; it is a generic cell child line whose final exported range happens to have length one.

### 4.5 Reverse-code result: no table-only placeholder mapper found

I did not find literal `_textbufend` / `trimRange` / `placeholder` identifiers in the minified chunk. The normalized reverse file does expose the relevant control flow.

What the reverse code actually does:

1. `Co.makeTableLine()` creates the row host and each cell's `cell_page`, but it does **not** calculate a special placeholder range. See [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 13146-13251.
2. The cell pack body range comes from `calcBodyRange()`, which reads `outerRowData.cellDatas[t.updatingCellIndex]` and hands `begin/end` to the inner updater. See [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 12756-12765.
3. The inner cell line starts at the current `dataStatus.pos` via `createInnerLine()`. See [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 4744-4756 and 5074-5086.
4. Final line range is assigned by the generic line engine in `Ye.endLine()`:
   - it starts from `t.update_begin`
   - it runs `dealLineRule(...)`
   - it runs `_lineEndHideCharFallBack(...)`
   - then it does `e.range.reset(t.update_begin, o)`

See [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 2842-2847 and 2981-2989.

The important limitation is that `_lineEndHideCharFallBack(...)` only rolls back **trailing** hidden/spec glyphs before `e.range.reset(...)`. It does not say "use `cell.end - 1`" or any other table-only placeholder anchor.

### 4.6 What this means for OpenWord

The reverted `cell.endPos - 1` experiment failed because it assumed all `len: 1` WPS `TableLine`s were empty-cell terminators. The baseline and reverse code say otherwise:

- some are true empty-cell terminators
- some are blank paragraph lines inside non-empty cells
- some are actual content/space/punctuation starts inside populated cells
- their final range comes from generic cell-line layout, not a dedicated empty-cell placeholder formula in the row builder

So there is no safe small patch yet. Any future synthesis rule has to start from a more faithful per-cell line model, not from the cell terminator alone.

## 5. Coordinate Frame

The baseline is page-local, not cell-local and not document-global.

Direct evidence:

1. The baseline metadata says `coordinateSpace: "page-local"` in `sample.geometry.wps.json`.
2. `geometry-capture.js` computes absolute line rects, then runs `localizeRect(rectAbs, options.pageOrigin)` before export. See [`geometry-capture.js`](../runtime/geometry-capture.js) lines 394-400.
3. Page origin resets per page in `getPageOrigin(...)`. See [`geometry-capture.js`](../runtime/geometry-capture.js) lines 212-258.

Numeric checks:

- Page 1, first table row:
  - `line:0:main:19:3:TableLine:root` has `left 125.82`, `top 159.07`
  - `line:0:main:22:1:TableLine:root` has `left 184.67`, `top 159.07`
  - if this were cell-local, `left` would start near `0`; it does not
- Page 2, first approval row:
  - `line:1:main:494:1:TableLine:root` has `top 96.67`
  - the previous page's last TableLine is at `top 983.47`
  - `top` resets at the page boundary, so it is not document-global
- Same multi-line cell, same page:
  - `496:24` is at `left 205.67`
  - `520:1` is at `left 541.67`
  - `523:22` is at `left 439.34`
  - those are all page-absolute x coordinates, not row-local x values

So the correct coordinate frame is:

- `range`: text-stream-global
- `rect` / `baseline`: page-local

## 6. Current OpenWord Emission

Current OpenWord behavior in [`src/viewer/layout/table-layouter.ts`](../../../src/viewer/layout/table-layouter.ts):

- `scanTable()` builds rows and cells from `\x07` and row-end `\r`, storing `colIndex`, `gridSpan`, `rowSpan`, and `isMergeContinue`, but it creates no row-band line object. See lines 471-743.
- `layoutCellContent()` is cell-scoped. It resets `cell.lines = []` at line 1001 and only pushes line-breaker output into that single cell at line 1107.
- Empty cells do not get placeholder lines in OpenWord today, because `layoutCellContent()` only runs the breaker over actual text/nested-table segments. If a cell has no content, `cell.lines` stays empty. See lines 1015-1114.
- `layoutTableRow()` loops cell-by-cell and computes `rowHeight` as the max of per-cell content contributions. See lines 1160-1205.
- Transposed cells get a second per-cell pass, but still as child `LayoutLine`s with `cellTransform`, not a row host. See lines 1207-1275.
- `renderRowBorders()` only emits border/shading SVG; it does not emit any row-level line structure. See lines 1309-1455.
- `layoutTable()` flattens every cell's lines into one list with `allLines.push(...cell.lines)`. See lines 1514-1520.
- The export layer marks a line as `TableLine` only when `line.isTableLine || line.cellTransform`. See [`src/viewer/debug/export-geometry-snapshot.ts`](../../../src/viewer/debug/export-geometry-snapshot.ts) lines 325-359.
- `LayoutLine` has an optional `isTableLine?: boolean`, but `table-layouter.ts` never sets it. See [`src/viewer/types.ts`](../../../src/viewer/types.ts) lines 188-196.

So the current OpenWord model is:

- per-cell `LayoutLine`s
- row height = max child height
- no explicit row-band host
- no placeholder synthesis
- no live `tablecells[*].cell_page` hierarchy

That is exactly why the earlier tag-only experiments regressed geometry: they changed the exported label, but not the structure.

## 7. Minimum Viable TableLine Plan

This is the smallest plan that matches the reverse model without pretending the current flat line list is enough.

### Functions to change

1. `src/viewer/layout/table-layouter.ts`
   - split the current row code into:
     - `buildTableRowBand(...)`
     - `layoutTableRowCellPages(...)`
     - `emitTableRowBand(...)`
2. `src/viewer/layout/document-layouter.ts`
   - accept a row-band object instead of only flattened child lines
   - keep pagination decisions at the band level, not per cell
3. `src/viewer/debug/export-geometry-snapshot.ts`
   - recurse into row-band cell pages the same way WPS `geometry-capture.js` does
   - do not export the outer host as a standalone geometry line if the WPS baseline does not
4. `src/viewer/render/svg-page-renderer.ts`
   - render the row-band children using shared band geometry, especially for transposed cells and continuations

### New helper that is missing today

Add one row-band builder helper in `table-layouter.ts`, roughly:

- input: `TableRow`, `Table`, row index, absolute row origin
- output:
  - row host `range`
  - row host `rect`
  - cell slot rects
  - per-cell local content containers
  - placeholder policy for empty/control-only cells
  - merge/transpose metadata

This helper is the missing architectural layer. Current OpenWord jumps directly from table row data to flat cell text lines.

### Guard tests to add

1. A unit test that an empty table cell emits a placeholder TableLine with:
   - one-character control range
   - no visible text digest
   - full cell-slot width
2. A unit test that a simple four-cell row exports one row band whose child cell pages flatten to four TableLines at one shared top.
3. A unit test that a multi-line row expands the row band to the tallest cell while shorter cells stop after their own child-line count.
4. A unit test that export recursion matches WPS flattening: outer row host omitted, child `cell_page.lines` exported as `TableLine`.
5. A targeted geometry fixture around `corpus-edu-005` first-row placeholders and one approval row with leading `\r` placeholders.

### Risks

1. The current `LayoutLine`-only pipeline is too flat. Introducing a row host can break pagination, rendering, and export ordering if done halfway.
2. Placeholder ranges are control-character sensitive (`\x07` vs `\r`). Choosing the wrong marker changes structural diffs immediately.
3. Merge handling is row-band-sensitive. If `FIRST/MIDDLE/LAST` cells stay on the old per-cell code path, the round-37 geometry blow-up is likely to come back.
4. Export can easily double-count if both the outer row host and its child cell lines are emitted.
5. Transposed and diagonal cells depend on the shared row-band height finalization in the reverse code; copying only the basic shape without the `calcTableLineHeight()` semantics will still drift.

## Bottom Line

WPS `TableLine` is a row host with child cell pages. The checked-in geometry baseline does not serialize that host directly; it serializes the child lines after flattening. OpenWord today emits flat per-cell lines with no row host and no placeholder synthesis. The next patch should therefore start by adding the missing row-band abstraction, not by adding another `layoutType` tag.
