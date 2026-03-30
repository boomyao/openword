// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: typoOneLine#1
// range: 131371..131646

key:"typoOneLine",value:function(e,t,n,a,o){this.resetLineStatus(n,e,a,o);var i=this.createInnerLine(t,n);if(Ye.processLine(i,n),Ye.endLine(i,n,n.dataStatus),i.range.len<=0)return!1;var r=e.updatingZone;return r.typoRange.len=i.range.len,r.firstLine=i,r.splitGlyphGroup(),!0}
