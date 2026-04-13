# Reverse Symbol Index — `doc_viewupdater`

Persistent index of WPS Web viewer internals, reverse-engineered from the `doc_viewupdater` chunk. **Every codex round MUST read this file before touching `src/`.** Use the `file:line` pointers to do targeted `Read(offset, limit)` calls instead of grepping the raw chunks.

**Primary sources** (same bytes, different levels of readability):
- `reverse/chunks/doc_viewupdater.3441a37e.chunk.en-US.js` — original minified (532 KB)
- `reverse/beautified/doc_viewupdater.3441a37e.chunk.en-US.js` — beautified (1.1 MB)
- `reverse/doc_viewupdater/normalized/doc_viewupdater.pretty.js` — normalized & identifier-hinted (692 KB) — **prefer this file for reading**
- `reverse/doc_viewupdater/normalized/doc_viewupdater.normalized.js` — intermediate (736 KB)

Paths in the index below are relative to `reverse/doc_viewupdater/normalized/doc_viewupdater.pretty.js` unless noted.

**Quick lookup**: `bun scripts/reverse-grep.ts <pattern> [--file pretty|analysis|all]`

**Update protocol**:
1. When you locate a new symbol that may be useful to a future round, append an entry to the relevant section.
2. Each entry: symbol + file:line + one-line purpose + 1-2 line quoted excerpt.
3. Do NOT duplicate; prefer updating an existing entry with sharper info.
4. If an entry's line numbers shift after a re-normalization, update them in a single commit.

---

## Line engine (generic line construction)

- **`Ye.endLine()`** — `pretty.js:2842-2847` and `:2981-2989`
  > finalizes a `LayoutLine`: runs `dealLineRule(...)`, `_lineEndHideCharFallBack(...)`, then `e.range.reset(t.update_begin, o)`
  > this is where the final `range` is stamped — placeholder/empty anchors come out of generic logic, not table-specific code

- **`He.onLineEnd()`** — `pretty.js:1690-1698`
  > line-end hanging-punctuation rollback that can cancel a broken line before `Ye.endLine()` stamps the final range
  > `if(e.hasPuncHang&&e.isLineBroken...){ ... e.isLineBroken=!1,t.rollBack(n,i-1) }`

- **`Ye.initLine()`** — `pretty.js:2375-2393`
  > seeds line-status spacing/grid inputs before glyph layout: raw `lineSpacing`, `gridHeight`, `gridMode`, and `snapToGrid`
  > `t.lineSpacing=Se.a.getLineSpacing(l); ... t.gridMode=... p.getSnapMode(), t.snapToGrid=l.getPropVal("snap_to_grid")`

- **`packStatus.vertAlignMode`** — `pretty.js:2377`
  > caches the paragraph vertical-align mode onto line status before `Re.a.adjust(...)` chooses the height/baseline band
  > `t.lineFlow=this,t.vertAlignMode=Object(Xe.a)(l,g),t.gridMode=...`

- **`dealLineRule(...)`** — called from `Ye.endLine()` (`pretty.js:~2842`)
  > applies line-rule semantics (auto/exact/atLeast) before range reset
  > specific line TBD — locate when next touched

- **`_lineEndHideCharFallBack(...)`** — called from `Ye.endLine()` (`pretty.js:~2842`)
  > rolls back trailing hidden/spec glyphs before `range.reset`
  > only acts on trailing chars, not on cell/table-specific anchors

- **`createInnerLine()`** — `pretty.js:4744-4756` and `:5074-5086`
  > starts an inner (nested) line at `dataStatus.pos`
  > used by cell-content sub-updaters to begin a new child line

- **`Ne.calcHeightMax()`** — `pretty.js:1990-2027`
  > computes line metrics from glyph categories, keeping separate weak-char, nature-glyph, and normal-text ascent/descent buckets
  > `if(!C.isCharBox()&&this.isWeekChar(w)) { ... l=Math.max(l,L.ascent),p=Math.max(p,L.descent) }`

- **`Ne.calcHeight()`** — `pretty.js:1964-1971`
  > final line-height gate: feeds `maxCharHeight` + `baseHeight` into `Re.a.adjust(...)`, then applies `calcBaseLinePos(...)`
  > `var o=Re.a.adjust(t,a.maxCharHeight,a.baseHeight),i=this.calcBaseLinePos(e,t,a,o),r=o.height;`

- **`Re.a.adjust(...)`** — `pretty.js:1969`
  > shared line-channel height resolver invoked from `Ne.calcHeight()` before `rect.bottom` is finalized
  > `var o=Re.a.adjust(t,a.maxCharHeight,a.baseHeight),i=this.calcBaseLinePos(e,t,a,o),r=o.height;`

- **`Ne.calcBaseLinePos()`** — `pretty.js:2031-2047`
  > resolves baseline placement from the chosen line-height band, defaulting to the WPS `0.8 * height` fallback
  > `case E.b.Typo_caBottom:o=i+.8*(s-r); ... default:o=.8*s`

- **`Ne.isWeekChar()`** — `pretty.js:2054-2056`
  > classifies weak glyphs for line-height purposes; paragraph breaks are explicitly weak chars
  > `return(t.isSpace()||t.isFullWidthSpace()||t.isTab()||t.isParaBreak()||t.isLineBreak())&&(n=!0),n`

- **`H.adjustMargin()`** — `pretty.js:1065-1089`
  > expands line width to the section char grid when `adjust_right_indent` is enabled and the grid mode is not line-only/none
  > `if(E.d.Typo_GridMode_LineOnly!=a&&E.d.Typo_GridMode_None!=a)... e.rect.updateByWidth(Object(B.j)(s))`

- **`_initParaSpacing()`** — `pretty.js:3244-3258`
  > converts line-unit paragraph before/after spacing through the section grid height and snap mode before applying `paraSpacingScale`
  > `r=l.getGridHeight()||0,s=l.getSnapMode() ... p.value*r/100 ... g.value*r/100`
- **`tt.onLineBegin()`** — `pretty.js:3167-3219`
  > computes paragraph `before_space` at line start; `"a.before_space=o.paraSpace.beforeSpace-u.after_space"` and page-top cases skip it when `0===n.updatingLineTop`

- **`packStatus.lineSpacingScale`** — `pretty.js:3570` and `:16338`
  > normal page flow initializes line/paragraph spacing scales to `1`; only mobile reading mode overrides them later
  > `n.paraSpacingScale=1,n.lineSpacingScale=1` / `window.APP.isMobileMode()&&(a.paraSpacingScale=...,a.lineSpacingScale=...)`

## Pack progression / host handoff

- **`PackUpdater.enterPack()`** — `pretty.js:5261-5263`
  > seeds vertical layout for the next pack from the committed last line, carrying `rect.bottom + border.after_width + after_space`
  > `e.lines.length>0&&(t.updatingLineTop=t.lastLine.rect.bottom,... +=t.lastLine.after_space||0)`

- **`PackUpdater.commitUpdatingLine()`** — `pretty.js:5386-5388`
  > commits the line box and advances `updatingLineTop` from `rect.bottom + border.after_width + after_space`, so downstream drift follows committed line height directly
  > `n.rect.bottom=n.rect.top+a ... t.updatingLineTop=n.rect.bottom,t.updatingLineTop+=n.border.after_width||0,t.updatingLineTop+=n.after_space||0`

- **`PackUpdater.settledPos()`** — `pretty.js:5454-5463`
  > resolves the next text position from broken lines or the last unbroken line; this is text-stream progress, not a Y coordinate
  > `return n.brokenLines?...range.begin:n.lastUnbrokenLine?...range.end:e.lines.length?t.pos:t.pos+t.len`

- **`DOCHostUpdater.cachePackInfo()`** — `pretty.js:6745-6749`
  > stores `packRange` using the previous pack's cached end plus the current pack's `settledPos(...)`, so later host entry can reuse text progress
  > `s=a.settledPos(e,e.bodyRange,r)... l&&l.packRange&&(p=l.packRange.end)... e.packRange=new Mn(p,s,e)`

- **`DOCLanePolicy.acceptUpdatingLine()`** — `pretty.js:5959-5965`
  > general pack-fit gate adds host `maxBottomBorder` and `maxBottomMargin`, and keeps non-last `TableLine.maxBottomBorder` in the height budget
  > `c=o+i+r+l+p+(u.maxBottomBorder||0)+(u.maxBottomMargin||0); if(a.layoutType!==S.c.TableLine||a.isTableLast||(c+=a.maxBottomBorder),...)`

---

## TableLine (row-band host + cell pages)

TOC: [`table-line-model.md`](./table-line-model.md). Runtime model: [`table-line-runtime-model.md`](./table-line-runtime-model.md). Anchors: [`table-line-anchors.md`](./table-line-anchors.md). OpenWord gap: [`table-line-openword-gap.md`](./table-line-openword-gap.md).

- **`Ao.makeTableLinePolicy()`** — `pretty.js:13950-13952`
  > factory for the TableLine policy wrapper
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`Co.makeLine()`** — `pretty.js:12963-12966`
  > base line-policy factory (not table-specific)
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`Co.getLastTableLine()`** — `pretty.js:13141-13142`
  > returns the previous committed line only when it is already a `TableLine`, feeding repeat-header and top-gap decisions
  > `return e.lastLine&&e.lastLine.layoutType===S.c.TableLine?e.lastLine:null`

- **`Co.makeTableLine()`** — `pretty.js:13146-13251`
  > **creates the row host + per-cell `cell_page`**; does NOT calculate a placeholder range — the child cell lines fall out of generic cell-line layout
  > empty-cell placeholder "kind" of entries (`len:1` in baseline) are generic cell child lines, not a distinct object
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md) and [`table-line-anchors.md`](./table-line-anchors.md)

- **`Lo.makeTableLine()`** — `pretty.js:13386-13389`
  > placement wrapper for the TableLine policy
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`calcBodyRange()`** — `pretty.js:12756-12765`
  > reads `outerRowData.cellDatas[t.updatingCellIndex]` and hands cell `begin/end` to the inner updater
  > this is where cell pack body range enters the line engine
  > see [`table-line-anchors.md`](./table-line-anchors.md)

- **`ko.getUsableHeightOfPack()`** — `pretty.js:12770-12782`
  > table-cell host-agent split gate: exact rows, header/repeat-header rows, diagonal/transposed cells, and `cantSplit` rows all bypass normal height limits
  > `if(e.host.rowHeight&&e.host.rowHeight.exactly)return Number.MAX_SAFE_INTEGER; ... if(e.host.cantSplit&&(1!=e.host.layer||...))return Number.MAX_SAFE_INTEGER`

- **`DOCHostAgent.onEnterPack()`** — `pretty.js:3923-3940`
  > seeds `bodyRange` from `calcBodyRange(...)`, then advances `settledPos` from the previous pack's `packRange.end` or `settledPos(...)`
  > `var l=this.calcBodyRange(e,t),p=l.pos... if(c.packRange)... p=c.packRange.end ...`

- **`Jn.leaveHost()`** — `pretty.js:7293-7313`
  > finalization hook when leaving a TableLine host during layout
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`Jn.calcTableLineHeight()`** — `pretty.js:7387-7598`
  > computes row-band height across all cell pages (the "shared row band" height)
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`Jn.adjustTableLineHeight()`** — `pretty.js:7387-7598`
  > post-adjustment to row-band height (vertical merge, transposed cells, etc.)
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

- **`TableLine.maxBottomMargin`** — `pretty.js:13177-13182`
  > row host caches the largest bottom inner margin across cells, then converts it to px before height resolution
  > `var h=...defCellInnerMarginBottom; void 0!==h&&(r.maxBottomMargin=Math.max(r.maxBottomMargin,h))`

- **`TableLine.maxTopGap`** — `pretty.js:13214-13215`
  > per-row top band seed for child cell pages; combines current top margin/border or previous-row bottom border, then adds table top spacing
  > `m=s?Math.max(s.maxBottomBorder,r.maxTopBorder+r.maxTopMargin):... r.maxTopGap=Math.max(m,r.maxTopGap) ... m+=En.b.getTableTopSpacing(r)`

- **`Jn.updateTransposeAndDiagonals()`** — `pretty.js:7491-7556`
  > transpose/diagonal reflow subtracts `Object(En.e)(e)` from last-row cell heights, showing that helper is an extra bottom trailer outside core cell-page height
  > `if(e.isTableLast&&(L=Object(En.e)(e)),u) { ... var U=e.rect.bottom-p.parent.rect.top-L; ... }`

- **Cell page sub-objects** — `pretty.js:13184-13247`
  > per-cell `cell_page` structures created inside `Co.makeTableLine()`
  > see [`table-line-runtime-model.md`](./table-line-runtime-model.md)

### Known extraction: baseline serialization
- **`geometry-capture.js:415-478`** — in `reverse/doc_viewupdater/runtime/geometry-capture.js`
  > how `sample.geometry.wps.json` is produced — flattens TableLine children after localization
  > `localizeRect(rectAbs, options.pageOrigin)` at `:394-400`; `getPageOrigin(...)` at `:212-258`

---

## Pagination / page break

- **`La.onParaDone()`** — `pretty.js:9435-9453`
  > page-break-before gate at paragraph start; breaks the current pack only after checking for visible/non-repeat content
  > `if(this.initParaBreak(t.dataStatus.pos,t),!t.paraBreak.pageBreakBefore)return U.c.Pass; ... return n?U.c.PackBroken:U.c.Pass`

- **`La.onPackBroken()`** — `pretty.js:9543-9561`
  > pagination reflow entry for widow-control, keep-with-next, and keep-lines after a pack split
  > `if(this.initParaBreak(e.lines[e.lines.length-1].range.begin,t),!(t.paraBreak.widowControl||t.paraBreak.keepLines||t.paraBreak.keepNext))return U.c.Pass;`

- **`La.initParaBreak()`** — `pretty.js:9562-9566`
  > snapshots paragraph pagination flags from PAPX onto `t.paraBreak`
  > `a.widowControl=n.getPropVal("widow_control"),a.keepNext=n.getPropVal("keep_next"),a.keepLines=n.getPropVal("keep_lines"),a.pageBreakBefore=n.getPropVal("page_break_before")`

- **`La.onUpdatingLineRejected()`** — `pretty.js:9458-9460`
  > records whether the rejected overflow line would have ended the paragraph before widow handling runs
  > `return t.nextToParaLastLine=this.isParaLastLine(t.updatingLine,t),U.c.Pass`

- **`La.dealDrawingSplitRule()`** — `pretty.js:9463-9490`
  > resolves wrap-card split points and consults `dealKeepTogether(...)` before moving the next line top
  > `var n=void 0,a=e.lines[e.lines.length-1],o=this.calcSplitPos(e,t),i=o.splitType,r=o.posY;`

- **`La.calcSplitPos()`** — `pretty.js:9493-9515`
  > maps the current line into parent coordinates and picks the nearest wrap-card edge as the split target
  > `a&&a.collectWrapCardsByRect(i).forEach((function(e) { r.push(e) }));`

- **`_getMoveDownOffset()`** — `pretty.js:3732-3758`
  > wrap-card move-down helper with a line-grid exception: when the section snap mode is `De.b`, exact line spacing equal to the current band can clamp the move distance
  > `e.section&&e.section.getSnapMode()===De.b ... b&&b.rule===E.a.RowHeightRule_Exact&&b.value===m&&(P=Math.min(P,m))`

- **`La.isParaLastLine()`** — `pretty.js:9536-9538`
  > paragraph-tail predicate shared by rejected-line, widow, and keep-with-next logic
  > `return t.dataStatus.final.getPapx(e.range.begin).end==e.range.end`

- **`La.dealOrphanLine()`** — `pretty.js:9573-9584`
  > widow/orphan resolver; selects the line to reflow when `widowControl` is active, excluding TableLine/wrap-table/snippet cases
  > `if(t.paraBreak.widowControl) { ... !o||o.sublines||i||o.isPackBroken||r||o.isWrapTable||o.isSnippetLine ... ||(n=o) }`

- **`La.dealKeepWithNext()`** — `pretty.js:9589-9612`
  > walks backward across paragraph starts to keep adjacent paragraphs on the same page, with special handling for TableLine and wrap-table hosts
  > `if(this.initParaBreak(s.range.begin,t),!s||s.isPackBroken||!t.paraBreak.keepNext&&!s.isKeepWithNext||!l&&!p||p&&s.host.isWrapTable)break;`

- **`La.dealKeepTogether()`** — `pretty.js:9616-9625`
  > `keepLines` handler; backtracks to the paragraph start when a non-table paragraph should stay together
  > `if(i&&!i.isPackBroken&&!i.isWrapTable&&!s&&t.paraBreak.keepLines&&!r)for(; i; ) { if(i.is_para_first) { a=i ... } }`

- **`La.reflowToLine()`** — `pretty.js:9566-9568`
  > commits the chosen keep/widow boundary by reverting layout back to that line
  > `return n.packUpdater.revertCommitedLine(t,n,e)`

---

## Section break / document end

- **`DOCViewUpdater.sectionDone()`** — `pretty.js:257-264`
  > base section-complete gate: a page finishes its section once the main range reaches the section end or the concern-range end
  > `var n=t.pos+t.len,a=this.document.concernRanges[0].pos+this.document.concernRanges[0].len; if(n>=e.section.end||n>=a)return!0`

- **`PageUpdater.compatWidthNextSection()`** — `pretty.js:10884-10886`
  > allows continuous-section carry-on only when the next section keeps mark type `w.a` and matches orientation, text flow, and page size
  > `t.getMarkType()==w.a&&e.getPageOrientation()==t.getPageOrientation()&&e.getTextFlow()==t.getTextFlow()`

- **`PageUpdater.getSectionByPack()`** — `pretty.js:10889-10900`
  > resolves the effective section for a pack from the previous settled pack end, not just the host page’s current section pointer
  > `if(i)if(i.packRange)o=i.packRange.end; ... return n.sections.getSection(o)`

- **`PageUpdater.dockPackInHost()`** — `pretty.js:10996-11001`
  > stamps pack-level section state during docking: refreshes `e.section`, then marks `isSecFirstPack` / `isSecLastPack`
  > `e.section=this.getSectionByPack(e,t); ... e.isSecFirstPack=!0 ... Math.round(o.right)===Math.round(n.inner_rect.right)&&(e.isSecLastPack=!0)`

- **`DOCViewUpdater.linkPage()`** — `pretty.js:15278-15280`
  > binds the new page to its absolute Y origin, then copies computed `sectionInfo` (`section`, `isSecFirstPage`, `pageNum`) onto the page
  > `a&&(o+=a.outer_rect.bottom),n.outer_rect.updateByOrigin(null,o),Object.assign(n,t.sectionInfo)`
- **`DOCViewUpdater.sectionDone()` [note-aware override]** — `pretty.js:15244-15252`
  > note-aware override of the base section gate: refuses section completion while settled footnotes/endnotes remain on the page
  > `if(t.footnotes&&t.footnotes.settled&&t.footnotes.settled.length)return!1; if(t.endnotes&&t.endnotes.settled&&t.endnotes.settled.length)return!1`

---

## Header / footer band
- **`DOCViewUpdater.getSectionInfoAt()`** — `pretty.js:252-253`
  > seeds per-page section state before layout: section pointer, `isSecFirstPage`, and WPS `pageNum`
  > `0===e?(a.section=t.getSection(0),a.isSecFirstPage=!0,a.section.getAppendPrevSection()?a.pageNum=1:(a.pageNum=a.section.getPageNumStart(),this.validPageNum(a)))`
- **`DOCViewUpdater.validPageNum()`** — `pretty.js:986-988`
  > parity fixup for section page numbers on odd/even section breaks before header/footer variant selection
  > `(t==w.b&&e.pageNum%2!=0||t==w.e&&e.pageNum%2==0)&&e.pageNum++`
- **`DOCViewUpdater.calcSectionInfo()`** — `pretty.js:15262-15263`
  > carries `pageNum` across section transitions, respecting `appendPrevSection`, first-page state, and `validPageNum(...)`
  > `e.section.getAppendPrevSection()?e.pageNum=a.pageNum+1:(e.pageNum=e.section.getPageNumStart(),e.isSecFirstPage?this.validPageNum(e):e.pageNum+=1)`
- **`co.calcBodyRange()`** — `pretty.js:12374-12379`
  > resolves the active header/footer subdoc range from first-page and odd/even state before laying out the pack
  > `o=so.g(!this.isFooter,n.isSecFirstPage&&a.isFirstDiff(),n.pageNum%2==0&&a.isOddEvenDiff())`
- **`co.getUsableHeightOfPack()`** — `pretty.js:12383-12385`
  > caps header/footer pack growth to half of the page height before `calcPackRect()` anchors the band
  > `return.5*e.viewPage.outer_rect.height`
- **`co.calcPackRect()`** — `pretty.js:12388-12396`
  > sizes and anchors the header/footer pack from the last line bottom, then pins it to `header2Top` or `pageHeight - footer2Bottom`
  > `a=e.lines[e.lines.length-1].getLineBottom() ... this.isFooter ? e.rect.top=e.rect.bottom-a : e.rect.bottom=r+a`
- **`PageUpdater.pushCoreRect()`** — `pretty.js:11825-11830`
  > shrinks the content page against committed header/footer packs by consuming `header.rect.bottom` and `pageHeight - footer.rect.top`
  > `e.footer&&(l=...Math.max(l,e.outer_rect.height-e.footer.rect.top)...),e.inner_rect=...`
- **`calcVertPos_RelPage()`** — `pretty.js:8933-8948`
  > page-relative floating-anchor Y resolver uses half of `header2Top` / `footer2Bottom` for header/footer-relative positioning on normal pages
  > `case ka.d: ... r=n.section.getPageHeader2Top(); i=n.viewPage.isDecorativePage?Pa:ma(r)/2`
- **`getTop()`** — `pretty.js:8894-8910`
  > floating-anchor Y dispatcher; paragraph-relative hosts route through `calcVertPos_RelPara(...)`, then clamp to visible page height
  > `case ua.g:a=this.calcVertPos_RelPara(i,n,e),"B2T"===r&&(a-=n); ... return a=Math.max(Math.min(a,s),0)`
- **`calcVertPos_RelPara()`** — `pretty.js:8954-8955`
  > paragraph-relative floating-anchor Y = `paragraphRect.top` plus the decoded vertical offset; no header/footer half-distance enters here
  > `return n.paragraphRect.top+this.calcVertOffset_RelPara(e)`
- **`go.pushDecorativePage()`** — `pretty.js:12473-12515`
  > seeds decorative header/footer hosts at the section’s header/footer bands before content-page binding
  > `y.rect=... { left:u,top:g,right:c,bottom:g } ... v.rect=... { left:u,top:h,right:c,bottom:h }`
- **`go.getHeader()` / `go.getFooter()`** — `pretty.js:12533-12541`
  > chooses first-page vs odd/even header/footer variants for the decorative page updater
  > `return t&&e.isFirstDiff()? ... : ... (!e.isOddEvenDiff()||n%2 ? odd : even)`
---

## Floating shapes / textbox
- **`oa.makeEmbedCard()`** — `pretty.js:8004-8015`
  > creates an embedded drawing card, initializes `textbox_page`, and immediately runs textbox layout through the textbox updater
  > `p.initTextbox(),p.has_textbox&&(p.updater=o.getTextboxUpdater(),p.updater.pendingToHost(p.textbox_page,p),p.updater.updateTextBox(n,p))`
- **`Ye.processEmbedDrawing()`** — `pretty.js:2683-2737`
  > converts an inline/embed drawing into a fixed-width glyph, sets ascent/descent from the embed alignment, then hands it to the embed policy
  > `s=t.embedPolicy.create(e,t,n.pos); ... i.setMetrics({ ascent:A,descent:E,...height:L }),this.processNormalChar(...),t.embedPolicy.add(s,t,n.pos)`

- **`commitEmbed()`** — `pretty.js:16817-16819`
  > attaches the embed shape to the page-local embed map used by later page export / rendering passes
  > `this.insertByPos(e,this.embedShapes),this.viewPage.embed_shape_map||(this.viewPage.embed_shape_map={}),this.viewPage.embed_shape_map[e.id]=e`

- **`ha.makesureTextbox()`** — `pretty.js:8395-8400`
  > ensures a floating shape with text owns a `textbox_page`; reused shapes go through `moveHost(...)`, fresh shapes get `calcTextBoxPackRect(...)`
  > `if(t.has_textbox)... n.moveHost(o,t),n.updateTextBox(o,t) ... t.textbox_page.rect=r,t.updater=n,n.pendingToHost(...),n.updateTextBox(o,t)`

- **`ha.calcTextBoxPackRect()`** — `pretty.js:8449-8473`
  > sizes the textbox pack from the stored textbox rect, expanding the unconstrained axis and capping the width to page core or the narrowest section column
  > `"L2R"===i.corX?a.updateByHeight(Number.MAX_SAFE_INTEGER):a.updateByWidth(Number.MAX_SAFE_INTEGER) ... a.updateByWidth(r)`

- **`Fa.calcTextboxRange()`** — `pretty.js:10450-10466`
  > resolves textbox body text either from `anchor.body` or from the shape's private `textRange.refId` inside `doc.textboxs.rangeClass`
  > `a.anchor&&a.anchor.body?n.pos=a.anchor.body.pos... : ... l=e.textboxs.rangeClass.findRangeByRefId(r.refId),n.pos=l.pos,n.len=l.len`

- **`Ha.leaveHost()`** — `pretty.js:10545-10560`
  > textbox host finalization: auto-fit can pend the outer wrap/embed shape again, expire parent render info, and refresh the top shape's inner boundary
  > `o=(n=e.autoFitByContent(...))||window.APP.isWebMode()||window.APP.isMobileMode() ... n&&e.isTopShape&&e.updateInnerBoundary()`

- **`Ha.updateTextBox()`** — `pretty.js:10596-10602`
  > reflows a textbox host from scratch, then restores the caller's document position after the nested update finishes
  > `var n={dataStatus:e,startFromScratch:!0},a=e.pos||0; this.updateHost(t,n),e.locate(a)`

- **`Un.updateHost()`** — `pretty.js:6722-6733`
  > generic scene-host updater used by textbox scenes too; drains `hostPendings` through the normal `packUpdater.updatePack(...)` loop
  > `this.bindPackToolkit(i,n),this.pullPrevPack(i,n),n.packUpdater.updatePack(i,n),this.cachePackInfo(i,n),this.pushNextPack(i,n)`

- **`Sn` textbox host status ctor** — `pretty.js:6466-6471`
  > textbox host-status wrapper marks nested host updates as textbox subdocs and keeps table level at zero
  > `n.outerStartFromScratch=e.startFromScratch,n.hostSubdocType=c.Textbox,n.tableLevel=0,n.isInTextbox=!0,n`

---

## Punctuation compression / line wrap

- **`_e.execute()`** — `pretty.js:1677-1686`
  > detects whether the current non-char glyph may hang outside the line when `overflow_punct` is enabled
  > `if(!t.bHangAnsiPunc&&!t.bHangAsiaPunc)return!1; ... return!!Q.a.isHangPunc(a.charCode,r,!1,s)&&(e.hasPuncHang=!0,t.hangPuncPos=t.ccp+1,!0)`

- **`_e.onLineEnd()`** — `pretty.js:1690-1700`
  > converts a would-be break back into a hanging-punctuation line end by rolling glyphs back from `hangPuncPos`
  > `if(e.hasPuncHang&&e.isLineBroken&&t.hangPuncPos>1... ) { ... e.isLineBroken=!1,t.rollBack(n,i-1) }`

- **`He.doFirstCompress()`** — `pretty.js:2071-2085`
  > first-pass glyph compression when the next glyph would exceed the line, gated by `hasPuncHang`, `bForbidCompress`, and current CCP
  > `if(t.bForbidCompress||e.hasPuncHang||0===t.ccp)return!1; ... this.doCompress(e,t,l);`

- **`He.reAdjustSpace()`** — `pretty.js:2094-2098`
  > trims the compression target for non-char glyphs unless kinsoku or line-break-after/head-punct rules force full width retention
  > `return r==s||t.papx.prop.getPropVal("kinsoku")||Se.a.typoIsLineBreakAfterOrHeadPunc(i.charCode,t)||Q.a.isTailPunc(i.charCode)&&(e.lineCompress.curWidth=s,a-=r-s),a`

- **`He.canDoCompress()`** — `pretty.js:2340-2359`
  > second-pass compression gate that consumes cached FE punctuation state and consults kinsoku before squeezing the current glyph
  > `t.lineCompress.bPrevPrevIsCNJudgeNextCom&&(l=...); ... if(Se.a.typoIsLineBreakBefore(o.charCode,n)) { ... return ... ||c }`

- **`He.doCompressAgain()`** — `pretty.js:2321-2333`
  > second-pass overflow compression after the line is already compressed; bails immediately when `hasPuncHang` is set
  > `if(e.hasPuncHang)return!1; ... if(!this.canDoCompress(e,t,n,s))return!1;`

- **`Ye.processSpace()`** — `pretty.js:2658-2670`
  > handles overflowing spaces and records whether leading-end spaces (`bExistLESs` / `bLESsCanCompress`) may be reclaimed by compression
  > `if(e.isOverLineEndBySpace=!0,!t.lineCompress.bLESsCanCompress&&t.charPos<=t.textEnd&&!t.lineCompress.bForbidCompress) { ... t.lineCompress.bExistLESs=!0 ... }`

- **`Ye.dealLineExceed()`** — `pretty.js:2611-2617`
  > overflow decision order for a normal glyph: try current-glyph adjustment/compression first, then hanging punctuation, then tail-width fit
  > `if(o||t.lineCompress.bForbidCompress||this.processCharEx(e,t,n,a)&&(o=!0),!o&&_e.execute(e,t,n)&&(o=!0),!o&&...)`

- **`Ye.processCharEx()`** — `pretty.js:2621-2628`
  > current-glyph overflow handler; uses `minWidth`/`lineTailWidth` before falling back to `He.doFirstCompress()`
  > `if(s.isCharBox()||this._canUseMinWidth(...)) { ... } return l?this.reProcessCurGlyph(...):!!He.doFirstCompress(e,t,n)`

- **`Ye._canUseMinWidth()`** — `pretty.js:2994-3001`
  > decides whether a glyph may use `minWidth` instead of full width, with extra kinsoku checks for tail punctuation against the previous glyph
  > `var o=Se.a.typoIsLineBreakAfterOrHeadPunc(e,t),i=!o; ... !l||(a?Se.a.typoIsLineBreakBeforeEx(e,t,s):Se.a.typoIsLineBreakBefore(e,t)) ...`

---

## Table geometry (row height, grid, borders)

- **`Jn.calcTableLineHeight()`** — see TableLine section
- Row `hRule` handling committed at `f93b14c`: non-`exact` heights treated as minimums (landed in `table-layouter.ts` based on reverse observation)

---

## Outstanding questions (open research)

1. Where exactly does WPS decide which char of a paragraph becomes the `range.pos` for a `len:1` TableLine inside a populated cell?
2. How are merged-cell (vMerge FIRST/MIDDLE/LAST) row-band heights finalized across multiple rows?
3. What is the relationship between `Co.makeTableLine` cell pages and the flat baseline output — what is dropped vs kept in `geometry-capture.js`?
4. Where is the obfuscated name for `widowControl` / `keepNext` propagation through pagination?

Append answers here as they are discovered.
