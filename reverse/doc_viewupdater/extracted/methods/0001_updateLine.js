// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateLine#1
// range: 103467..103724

key:"updateLine",value:function(e,t){var n=t.updatingLine,a=t.updatingLineStatus=this.makeLineStatus(e,t);a.zoneBrokenInfo=t.zoneBrokenInfo,n.range=new M.a(t.dataStatus.pos,0,n),this.onTextLineBegin(e,t,n,a),this.update(e,t,n,a),this.onTextLineEnd(e,t,n,a)}
