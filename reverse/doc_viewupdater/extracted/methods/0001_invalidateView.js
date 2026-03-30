// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: invalidateView#1
// range: 11654..12209

key:"invalidateView",value:function(e,t){if(!this.document.useCoreTypo){t=t||{pos:0,len:this.document.getTextSize()},k("[typo] invalidate view, range: {"+t.pos+", "+(t.pos+t.len)+"}");for(var n=0;n<8;++n){var a=this.document.getSubDocRange(n),o={pos:Math.max(t.pos,a.pos),len:Math.min(t.pos+t.len,a.pos+a.len)-Math.max(t.pos,a.pos)};o.len>0&&this.pendingByOutdatedRange({begin:o.pos,end:o.pos+o.len,lines:[]})}this.view.pagePos=[],this.view.pageWidths=[],this.view.page_heights=[],this.view.outer_rects=[],this.view.pageCount=0,this.view.layout_pages=[]}}
