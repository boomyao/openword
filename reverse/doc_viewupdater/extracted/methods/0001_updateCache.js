// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateCache#1
// range: 391670..391857

key:"updateCache",value:function(e){var t=this;e.updatedPages&&e.updatedPages.forEach((function(e){var n=t.view.layout_pages[e];n&&n.shouldClearCache&&(t.view.clearCache(n),n.reset())}))}
