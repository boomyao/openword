// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: commit#6
// range: 238403..238791

key:"commit",value:function(e,t){var n=this;(this.shapeInfos.length>0||this.snippetCards.length>0)&&!this.layers&&this._createLayers(e,t);var a=[];return this._commitShapes(e,t,(function(e){e.shape.isWrap&&a.push(e.shape)})),this._commitSnippets(e,t,(function(o){a.push(o),n.onCommitSnippet&&n.onCommitSnippet(e,t,o)})),a.sort((function(e,t){return e.pos-t.pos})),this.afterCommit(e,t,a)}
