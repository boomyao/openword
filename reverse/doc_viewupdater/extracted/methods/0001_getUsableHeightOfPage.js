// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getUsableHeightOfPage#1
// range: 461629..461849

key:"getUsableHeightOfPage",value:function(e){if(e.isTable){if(this.typoDisableTableBreak)return Number.MAX_SAFE_INTEGER}else if(this.typoDisablePageBreak)return Number.MAX_SAFE_INTEGER;return this.typoHeight-e.rect.top}
