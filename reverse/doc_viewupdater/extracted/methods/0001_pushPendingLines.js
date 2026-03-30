// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushPendingLines#1
// range: 153698..153931

key:"pushPendingLines",value:function(e,t,n){var a=t.settledPos,o=e.pendingLines;if(o&&o.length){var i=o.findIndex((function(e){return a<=e.range.begin}));-1===i&&(i=o.length),this.dropPendingLines(e,t,{from:0,to:i},n?x.All:x.None)}}
