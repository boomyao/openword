// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectCardsByRange#1
// range: 428907..429159

key:"collectCardsByRange",value:function(e,t){var n=this.view.shapeCardRanges,a=this.viewPage.layout_index;return n.mapInRange(e,t,d.b.mapToNode,d.b.strictIntersectTest).filter((function(n){return n.viewPage.layout_index===a&&(e<=n.begin&&n.end<=t)}))}
