// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: __checkLineBreakCode#1
// range: 112524..112820

key:"__checkLineBreakCode",value:function(e,t){if(t.lines.length<=1)return!1;var n=t.lines[t.lines.length-2];if(e.dataStatus.glyphpool.glyphBuff.getCharCode(n.range.end-1)===z.m){var a=e.dataStatus.final.getChpx(n.range.end-1);if(a.prop&&3==a.prop.getPropVal("line_break_code"))return!0}return!1}
