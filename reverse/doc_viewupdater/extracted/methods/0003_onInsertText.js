// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onInsertText#3
// range: 460056..460680

key:"onInsertText",value:function(e,t,n,a,o,i,r){if(this.data.glyphpool.onInsertText(e,t,n,a),this.lookaheads.expand(t,n.length),this.view.textLineRanges.expand(t,n.length),this.view.tableLineRanges.expand(t,n.length),this.view.embedShapeRanges.expand(t,n.length),this.view.shapeCardRanges.expand(t,n.length),this.view.commentsRanges.expand(t,n.length),this.view.mathCache&&this.view.mathCache.onInsertText(e,t,n,a),r){var s=this.data.doc.textStream.getPapx(t),l=this.view.commentsRanges.findNodeEqualRange(s.pos,s.pos);l&&(this.view.commentsRanges.detachNode(l),l.reset(t+n.length),this.view.commentsRanges.attachNode(l))}}
