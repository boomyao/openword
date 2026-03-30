// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: killPack#1
// range: 146031..146336

key:"killPack",value:function(e){k("[typo] kill pack"),e.view.detachPack&&e.view.detachPack(e),delete e.packRange,delete e.renderInfo,e.lookahead&&e.view.updater.lookaheads.detachNode(e.lookahead),e.lookahead=void 0,this.dropLines(e,null,{from:0,to:e.lines.length}),this.dropPendingLines(e,null,{from:0})}
