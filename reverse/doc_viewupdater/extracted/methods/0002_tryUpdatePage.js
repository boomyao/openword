// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: tryUpdatePage#2
// range: 397565..397958

key:"tryUpdatePage",value:function(e,t){if(0==t)return!0;var n=e.layout_pages[t-1];if(!n||!n.mainpages||!n.mainpages.length)return!1;if(!n.expired())return!0;var a=n.mainRange;if(!a||!a.len)return!1;var o=e.data.doc.getBodyRange(0);if(a.pos+a.len>=o.end)return!1;var i=n.mainpages[n.mainpages.length-1],r=i.range;return!(!r||r.pos+r.len!=a.pos+a.len)&&!i.lines[i.lines.length-1].isBrokenAfter}
