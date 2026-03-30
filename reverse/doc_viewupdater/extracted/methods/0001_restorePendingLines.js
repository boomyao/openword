// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: restorePendingLines#1
// range: 154093..154403

key:"restorePendingLines",value:function(e,t){var n=e.pendingLines,a=n[n.length-1];e.lines=e.lines.concat(n),e.pendingLines=[],t.updatingLineTop=a.rect.bottom,t.updatingLineTop+=a.border.after_width||0,t.updatingLineTop+=a.after_space||0,t.settledPos=a.range.end,t.lastLine=a,t.dataStatus.locate(t.settledPos)}
