// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeComments#1
// range: 408939..409333

key:"makeComments",value:function(t){if(!t.page.range)return null;var n=t.view,a=t.page.range.pos;if(t._prevTable){for(var o=t._prevTable;o._prevTable;)o=o._prevTable;if(!o.page.range)return console.error("[makeComments] _prevTable.page.range is null",o),null;a=o.page.range.pos}var i=n.commentsRanges.findNodeEqualRange(a,a);return i?i.reuse(t):(i=new e(a,t),n.commentsRanges.attachNode(i)),i}
