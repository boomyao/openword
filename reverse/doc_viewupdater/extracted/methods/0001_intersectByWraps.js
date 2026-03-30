// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: intersectByWraps#1
// range: 240408..240691

key:"intersectByWraps",value:function(e,t,n){var a=this,o={host:e,packs:[],wraps:n};return t.forEach((function(t){var i=a.intersectPackByCards(t,e,n);if(i){var r=t.lines[i.begin].range.begin,s=t.lines[i.end-1].range.end;o.packs.push({pack:t,lineRange:i,range:{begin:r,end:s}})}})),o}
