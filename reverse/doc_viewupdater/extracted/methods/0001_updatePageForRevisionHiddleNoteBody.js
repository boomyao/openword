// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updatePageForRevisionHiddleNoteBody#1
// range: 418552..419083

key:"updatePageForRevisionHiddleNoteBody",value:function(e,t){this.enterPage(e,t),this.killPage(e),e.onDel(),e.page.isMoc=!0;var n=this.settledPos(t.lastPage),a=t.dataStatus.document,o=a.getSubDocType(n),i=void 0;o===c.Footnote?i=a.footnoteBodys.getNoteBody(n):o===c.Endnote&&(i=a.endnoteBodys.getNoteBody(n));var r=i,s={pos:r.pos,len:r.len},l=new R.a({parent:e.page,viewPage:e.viewPage,coorSystem:e.page.coorSystem},{textline:{range:s}});e.page.lines.push(l),e.page.rect.updateByHeight(0),e.page.marginAfter=0,this.leavePage(e,t)}
