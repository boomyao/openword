// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushPage#1
// range: 414998..415231

key:"pushPage",value:function(e){var t=e.oldTop,n=e.outer_rect.top;e.pagePendings.length||(t?n<t?(e.isMovingUp=!0,this._movePage(e)):n>t?(e.isMovingDown=!0,this._movePage(e)):e.isPageBroken&&this._upSize(e):this.pendingAt(e.page,0))}
