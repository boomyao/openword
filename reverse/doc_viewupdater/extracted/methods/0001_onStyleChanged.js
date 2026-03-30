// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onStyleChanged#1
// range: 11331..11651

key:"onStyleChanged",value:function(e,t,n,a){var o=this;!this.data.doc.useCoreTypo||this.isMobile?t.forEach((function(t){o.data.glyphpool.onChpxChanged(e,t),o.pendingByOutdatedRange({begin:t.pos,end:t.pos+t.len,lines:[]})})):t.forEach((function(t){o.data.glyphpool.onChpxChanged(e,t),o.flagByRange(t.pos,t.pos+t.len)}))}
