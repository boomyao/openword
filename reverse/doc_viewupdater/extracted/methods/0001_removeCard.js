// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: removeCard#1
// range: 430725..431056

key:"removeCard",value:function(e){var t=this;this.doRemove(e,this.shapeCards),this.view.shapeCardRanges.mapInRange(e.pos,e.pos+e.len,d.b.mapToNode,d.b.strictIntersectTest).forEach((function(n){n===e&&t.view.shapeCardRanges.detachNode(e)}));var n=this.getTopRenderInfo();n&&(n.removed||(n.removed=[]),n.removed.push(e.renderInfo))}
