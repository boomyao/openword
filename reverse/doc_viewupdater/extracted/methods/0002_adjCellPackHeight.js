// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: adjCellPackHeight#2
// range: 426691..427328

key:"adjCellPackHeight",value:function(e,t){if(void 0!==t.diagIndex||e.parent.isTranspose){var n=e.parent;if(n.nextMergedCell){for(var a=n.nextMergedCell;a.nextMergedCell;)a=a.nextMergedCell;e.rect.bottom=a.parent.rect.bottom-n.parent.rect.top}else e.rect.bottom=e.parent.rect.height}else{var o=0;if(e.lines&&e.lines.length>0){var i=e.lines[e.lines.length-1],r=i.range.end<t.bodyRange.pos+t.bodyRange.len;Object(En.h)(e.lines.length-1,e,t.hostStatus.dataStatus.glyphpool,!1)&&!r?(o=i.rect.top,o-=i.border.before_width||0,o-=i.before_space||0):(o+=i.rect.bottom,o+=i.border.after_width||0,o+=i.after_space||0)}e.rect.bottom=e.rect.top+o}}
