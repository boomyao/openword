// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: commit#4
// range: 223985..224446

key:"commit",value:function(e){this.update(this.layers);var t=!e.allowover;e.isWrap?(t?this._hitCards(e,this.allWrapCards):(this._hitCards(e,this.notallowWrapCards),e.isSnippetCard&&!e.isWrapTable&&e.isDropCap&&this._hitCards(e,this.allowFrameCards)),this.allWrapCards.push(e),t&&this.notallowWrapCards.push(e)):(t?this._hitCards(e,this.allNoWrapCards):this._hitCards(e,this.notallowNowrapCards),this.allNoWrapCards.push(e),t&&this.notallowNowrapCards.push(e))}
