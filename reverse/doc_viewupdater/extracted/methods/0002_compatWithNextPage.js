// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: compatWithNextPage#2
// range: 414756..414995

key:"compatWithNextPage",value:function(e,t){return t&&this.settledPos(e)===this.pendingPos(t)&&e.rect.bottom===t.rect.top&&!t.pagePendings.length&&(t.isTable?t._nextTable&&!t.comments:t.comments&&!t.comments.pending)&&t.page.lines.length}
