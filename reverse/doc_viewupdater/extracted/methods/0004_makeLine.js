// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeLine#4
// range: 352014..352310

key:"makeLine",value:function(e,t){var n=this.getInnerUpdater().getTableLevel(),a=Object(An.a)(t.dataStatus.final,t.dataStatus.pos,n);return a.range.pos+a.range.len>t.bodyRange.end&&(a.range.len=t.bodyRange.end-a.range.pos),t.frameData=a,this.makeSnippetFromCache(e,t,a)||this.makeSnippet(e,t,a)}
