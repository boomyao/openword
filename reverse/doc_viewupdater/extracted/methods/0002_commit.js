// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: commit#2
// range: 158435..158872

key:"commit",value:function(e,t){var n=this;if(t.updatingLineStatus){var a=t.updatingLineStatus.embedShapes;t.updatingLineStatus.subLineStatus&&(a=[],t.updatingLineStatus.subLineStatus.forEach((function(e){a=a.concat(e.embedShapes)}))),a&&0!==a.length&&(!this.layers&&this._createLayers(e,t),a.forEach((function(a){var o=t.updatingLine;a.outer=o instanceof j.a?o.parent:o,n._attachShape(e,t,a),a.renderInfo&&(a.renderInfo.moved=!0)})))}}
