# Pagination Model

## Overview

Compact symbol pointer list for WPS paragraph pagination and page-break behavior in `doc_viewupdater.pretty.js`.

## Symbol pointers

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
