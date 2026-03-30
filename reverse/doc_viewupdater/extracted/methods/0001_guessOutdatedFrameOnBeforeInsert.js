// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessOutdatedFrameOnBeforeInsert#1
// range: 13143..13467

key:"guessOutdatedFrameOnBeforeInsert",value:function(e){if(!this.view.frameLineRanges)return!1;var t=e.begin,n=e.end,a=!1,o=null;return this.view.frameLineRanges.forEachHintInRange(t,n,(function(t){o=t._node.line,e.begin=Math.min(e.begin,t.begin),e.lines.push(o),a=!0}),(function(t,n){return n.end===e.begin})),e.end=t+1,a}
