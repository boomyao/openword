// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onDeleteText#3
// range: 460683..461231

key:"onDeleteText",value:function(e,t,n){this.data.glyphpool.onDeleteText(e,t,n),this.lookaheads.remove(t,n.length),this.view.textLineRanges.remove(t,n.length),this.view.tableLineRanges.remove(t,n.length),this.view.embedShapeRanges.remove(t,n.length),this.view.shapeCardRanges.remove(t,n.length),this.view.mathCache&&this.view.mathCache.onDeleteText(e,t,n),this.view.commentsRanges.detachNodes(t,t+n.length,d.b.intersectTest).nodes.forEach((function(e){t<=e.pos&&e.pos<=t+n.length&&fi.freeComments(e)})),this.view.commentsRanges.remove(t,n.length)}
