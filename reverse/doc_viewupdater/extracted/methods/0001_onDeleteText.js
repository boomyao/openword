// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onDeleteText#1
// range: 8718..9208

key:"onDeleteText",value:function(e,t,n){this.data.glyphpool.onDeleteText(e,t,n),this.lookaheads.remove(t,n.length),this.view.mainPackRanges.remove(t,n.length),this.view.cellPackRanges.remove(t,n.length),this.view.textLineRanges.remove(t,n.length),this.view.tableLineRanges.remove(t,n.length),this.view.frameLineRanges.remove(t,n.length),this.view.shapeCardRanges.remove(t,n.length),this.view.embedShapeRanges.remove(t,n.length),this.view.mathCache&&this.view.mathCache.onDeleteText(e,t,n)}
