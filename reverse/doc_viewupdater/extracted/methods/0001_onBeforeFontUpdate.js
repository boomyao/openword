// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onBeforeFontUpdate#1
// range: 10597..11048

key:"onBeforeFontUpdate",value:function(e,t){var n=this;this.data.glyphpool.onFontUpdate(e,t),this.view.mathCache&&this.view.mathCache.onFontUpdate(e,t),!this.data.doc.useCoreTypo||this.isMobile?t.forEach((function(e){k("[typo] on font update, range:{"+e.pos+", "+(e.pos+e.len)+"}"),n._splitRange(e).forEach((function(e){n.pendingByOutdatedRange({begin:e.pos,end:e.pos+e.len,lines:[]})}))})):t.forEach((function(e){n.flagByRange(e.pos,e.pos+e.len)}))}
