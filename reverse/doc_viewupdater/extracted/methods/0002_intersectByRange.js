// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: intersectByRange#2
// range: 240132..240405

key:"intersectByRange",value:function(e,t,n){var a=this,o={host:e,packs:[]};return t.forEach((function(e){var t=a.intersectPackByRange(e,n);if(t){var i=e.lines[t.begin].range.begin,r=e.lines[t.end-1].range.end;o.packs.push({pack:e,lineRange:t,range:{begin:i,end:r}})}})),o}
