// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: adjCellPackHeight#1
// range: 326034..326621

key:"adjCellPackHeight",value:function(e,t){if(void 0===t.diagIndex&&!e.parent.isTranspose){var n=0;if(e.lines&&e.lines.length>0){var a=e.lines[e.lines.length-1];Object(En.h)(e.lines.length-1,e,t.hostStatus.dataStatus.glyphpool,!1)?(n=a.rect.top,n-=a.border.before_width||0,n-=a.before_space||0):(n+=a.rect.bottom,n+=a.border.after_width||0,n+=a.after_space||0)}e.rect.bottom=e.rect.top+n;var o=t.hostStatus.host.selectLayersByPack(e);o&&e.range&&o.collectWrapCardsByRange(e.range.pos,e.range.pos+e.range.len).forEach((function(t){e.rect.bottom=Math.max(e.rect.bottom,t.rect.bottom)}))}}
