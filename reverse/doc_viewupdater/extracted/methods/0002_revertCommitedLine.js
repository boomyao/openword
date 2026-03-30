// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: revertCommitedLine#2
// range: 153415..153695

key:"revertCommitedLine",value:function(e,t,n){var a=e.lines.indexOf(n),o=e.lines.length;return t.lookaheadPosForPack=e.lines[o-1].range.end,this.dropLines(e,t,{from:a,to:o}),t.settledPos=n.range.begin,t.dataStatus.locate(n.range.begin),xt(t.curPolicies,"revertCommitedLine",e,t)}
