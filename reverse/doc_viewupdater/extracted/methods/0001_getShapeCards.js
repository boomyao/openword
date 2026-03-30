// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getShapeCards#1
// range: 428425..428744

key:"getShapeCards",value:function(){var e=this,t=void 0;if(this.childLayers&&this.childLayers.forEach((function(e){e.shapeCards&&e.shapeCards.length&&(t=t?t.concat(e.shapeCards):e.shapeCards)})),t&&t.length){var n=[].concat(this.shapeCards);return t.forEach((function(t){e.insertByPos(t,n)})),n}return this.shapeCards}
