// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reusePendingLine#1
// range: 151957..152466

key:"reusePendingLine",value:function(e,t){t.updatingLine=this.linkLine(e,e.pendingLines.shift()),t.updatingLine&&t.updatingLine.rect&&(t.updatingLine.__oldTop=t.updatingLine.rect.top);var n=_t(t.curPolicies,"reuseUpdatingLine",e,t);return n?(this.hostAgent.dropRollbacks(e,t,t.updatingLine.range.begin,t.updatingLine.range.end),Tt(t.curPolicies,"onUpdatingLineReused",e,t),t.dataStatus.locate(t.updatingLine.range.end),k("[typo]    Reuse Line at "+t.updatingLine.range.end),n):(this.dropUpdatingLine(e,t),n)}
