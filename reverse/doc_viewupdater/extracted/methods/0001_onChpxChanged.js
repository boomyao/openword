// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onChpxChanged#1
// range: 9211..9657

key:"onChpxChanged",value:function(e,t){if(this.data.glyphpool.onChpxChanged(e,t),this.view.mathCache&&this.view.mathCache.onChpxChanged(e,t),!this.data.doc.useCoreTypo||this.isMobile){k("[typo] on chpx changed, range:{"+t.pos+", "+(t.pos+t.len)+"}");var n={begin:t.pos,end:t.pos+t.len,lines:[]};this.guessOutdatedTableOnAnchorChanged(n),this.collectAutoNumOutdatedLines(n),this.pendingByOutdatedRange(n)}else this.flagByRange(t.pos,t.pos+t.len)}
