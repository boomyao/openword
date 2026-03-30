// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: moveDownPack#1
// range: 184944..185262

key:"moveDownPack",value:function(e,t,n){if(e&&e.lines.length){var a=this.getFirstBrokenLineIndex(e,n),o=this.getTruncatedLineIndex(e,t),i=a>=0?a:e.lines.length,r=(i=Math.min(i,o>=0?o:e.lines.length))>0?this.getLastCompatLineIndex(e,i):0,s=-1;(s=r>=0?r:a>=0&&o>=0?Math.min(a,o):Math.max(a,o))>=0&&this.pendingAt(e,s)}}
