// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateComments#1
// range: 412614..412877

key:"updateComments",value:function(e,t){var n=e.comments=fi.makeComments(e);if(n){t.hasUpdate&&(n.expired=!0);var a=e.page.range;if(e._prevTable){for(var o=e._prevTable;o._prevTable;)o=o._prevTable;var i=o.page.range.pos;a={pos:i,len:a.pos+a.len-i}}n.update(a)}}
