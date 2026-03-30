// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onInsertText#1
// range: 7778..8276

key:"onInsertText",value:function(e,t,n,a,o){this.data.glyphpool.onInsertText(e,t,n,a),this.lookaheads.expand(t,n.length),this.view.mainPackRanges.expand(t,n.length),this.view.cellPackRanges.expand(t,n.length),this.view.textLineRanges.expand(t,n.length),this.view.tableLineRanges.expand(t,n.length),this.view.frameLineRanges.expand(t,n.length),this.view.shapeCardRanges.expand(t,n.length),this.view.embedShapeRanges.expand(t,n.length),this.view.mathCache&&this.view.mathCache.onInsertText(e,t,n,a)}
