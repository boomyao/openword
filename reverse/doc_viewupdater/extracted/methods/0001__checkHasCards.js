// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _checkHasCards#1
// range: 186677..186876

key:"_checkHasCards",value:function(e){var t=e.viewPage.layers;if(!t)return!1;var n=e.range.begin,a=e.range.end,o=t.collectCardsByRange(n,a);return(o=o.concat(t.collectEmbedsByRange(n,a)))&&o.length}
