// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: effectByWrap#1
// range: 308753..309110

key:"effectByWrap",value:function(e,t){var n=!1;return un.collectCardsBetween(e.layers.topCards,{begin:t.range.pos,end:t.range.pos+t.range.len},(function(e){n=!0})),n||un.collectCardsBetween(e.layers.textframes,{begin:t.range.pos,end:t.range.pos+t.range.len},(function(e){n=!0})),n||t.lines.forEach((function(e){e.sublines&&e.sublines.length>0&&(n=!0)})),n}
