// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getFirstBrokenLineIndex#1
// range: 185265..185472

key:"getFirstBrokenLineIndex",value:function(e,t){var n=-1,a=e.calcBrokenInfo(),o=e.lines[e.lines.length-1];return a.brokenLines?n=e.lines.length-a.brokenLines.length:o.range.end<t.end&&(n=e.lines.length),n}
