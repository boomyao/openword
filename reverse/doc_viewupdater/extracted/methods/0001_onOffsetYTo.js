// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onOffsetYTo#1
// range: 401885..402413

key:"onOffsetYTo",value:function(e){if(this.svgNode){this.svgNode.setAttribute("transform","translate("+Math.round(this.rect.left-this._drawingOffset.x)+", "+Math.round(e)+")");var t=null,n=this.svgNode.querySelectorAll("g[id^=shape_]");t=Y.isMobile?window.APP.workspace.webshapeDraw:window.APP.workspace.canvasHandler.webshapeDraw,n.forEach((function(e){t&&t.updateWebshape(e.id.split("_").reverse()[0])}));var a=window.APP.workspace.canvasHandler.mediaShapeBase;a&&n.forEach((function(t){a&&a.updateMediaShape(t.id,{y:e})}))}}
