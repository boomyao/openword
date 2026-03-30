// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectEmbedsByRange#1
// range: 429162..429416

key:"collectEmbedsByRange",value:function(e,t){var n=this.view.embedShapeRanges,a=this.viewPage.layout_index;return n.mapInRange(e,t,d.b.mapToNode,d.b.strictIntersectTest).filter((function(n){return n.viewPage.layout_index===a&&(e<=n.begin&&n.end<=t)}))}
