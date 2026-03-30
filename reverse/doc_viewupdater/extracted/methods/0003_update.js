// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: update#3
// range: 223362..223982

key:"update",value:function(e){var t=this;this.notallowWrapCards=[],this.notallowNowrapCards=[],this.allWrapCards=[],this.allNoWrapCards=[],this.allowFrameCards=[],e.topCards.forEach((function(e){e.isDiagonalShape||(e.allowover||(e.isWrap?t.notallowWrapCards.push(e):t.notallowNowrapCards.push(e)),e.isWrap?t.allWrapCards.push(e):t.allNoWrapCards.push(e))})),e.bottomCards.forEach((function(e){e.allowover||t.notallowNowrapCards.push(e),t.allNoWrapCards.push(e)})),e.textframes.forEach((function(e){e.allowover?!e.isWrapTable&&e.isDropCap&&t.allowFrameCards.push(e):t.notallowWrapCards.push(e),t.allWrapCards.push(e)}))}
