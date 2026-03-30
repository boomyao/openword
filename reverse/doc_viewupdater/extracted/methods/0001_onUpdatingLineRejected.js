// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onUpdatingLineRejected#1
// range: 87997..88379

key:"onUpdatingLineRejected",value:function(t,n){if(n.lastLine){var a=n.dataStatus.final.getPapx(n.lastLine.range.begin);a&&(n.updatingLine.range.begin<a.pos||n.updatingLine.range.begin>=a.end)&&(n.lastLine.border.after_width=e._calcBdrWidth(a.prop.border_bottom),n.lastLine.sublines&&n.lastLine.sublines.forEach((function(e){e.border.after_width=n.lastLine.border.after_width})))}}
