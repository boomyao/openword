// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: typoTwoLines#1
// range: 131649..132151

key:"typoTwoLines",value:function(e,t,n,a,o,i){this.resetLineStatus(n,e,{pos:a.pos,len:i},o);var r=this.createInnerLine(t,n);if(Ye.processLine(r,n),Ye.endLine(r,n,n.dataStatus),r.range.len<=0)return!1;this.resetLineStatus(n,e,{pos:e.dataStatus.pos,len:a.len-r.range.len},o);var s=this.createInnerLine(t,n);if(Ye.processLine(s,n),Ye.endLine(s,n,n.dataStatus),s.range.len<=0)return!1;var l=e.updatingZone;return l.typoRange.len=r.range.len+s.range.len,l.firstLine=r,l.secondLine=s,l.splitGlyphGroup(),!0}
