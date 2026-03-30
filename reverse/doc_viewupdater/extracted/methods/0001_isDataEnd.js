// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: isDataEnd#1
// range: 123716..123934

key:"isDataEnd",value:function(e,t){var n=t.dataStatus;if(t.forceEnd&&n.pos>=t.forceEnd||t.limitEnd&&n.pos>=t.limitEnd)return!0;var a=t.packStatus.bodyRange;return t.dataStatus.pos>=a.pos+a.len||t.dataStatus.isDataEnd}
