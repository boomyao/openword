// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onPapxChanged#1
// range: 9660..10113

key:"onPapxChanged",value:function(e,t,n){if(this.data.glyphpool.onPapxChanged(e,t),this.view.mathCache&&this.view.mathCache.onPapxChanged(e,t),!this.data.doc.useCoreTypo||this.isMobile){k("[typo] on papx changed, range:{"+t.pos+", "+(t.pos+t.len)+"}");var a={begin:t.pos,end:t.pos+t.len,lines:[]};this.guessOutdatedTableOnPapxChanged(a),this.guessOutdatedPrevLineOnPapxChanged(a),this.pendingByOutdatedRange(a)}else this.flagByRange(t.pos,t.pos+t.len)}
