// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: actionUpdatingLineRejected#1
// range: 150408..151036

key:"actionUpdatingLineRejected",value:function(e,t){k("[typo]    Rejected line("+t.updatingLine.range.begin+", "+t.updatingLine.range.end+")");var n=U.c.Pass;return t.dataStatus.locate(t.updatingLine.range.begin),t.dataStatus.isPapxBegin||(n=xt(t.curPolicies,"onParaDone",e,t),U.c.Pass==n)?(t.lookaheadPosForPack=t.updatingLine.range.end,n=xt(t.curPolicies,"onUpdatingLineRejected",e,t),U.c.Pass!==n?(t.updatingLine&&e.lines[e.lines.length-1]===t.updatingLine&&this.dropUpdatingLine(e,t),n):(this.dropUpdatingLine(e,t),U.d.PackBroken)):(t.updatingLine&&e.lines[e.lines.length-1]===t.updatingLine&&this.dropUpdatingLine(e,t),n)}
