// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: clearAll#3
// range: 389499..389802

key:"clearAll",value:function(e){this.mixin_DOCViewUpdater_clearAll(e),this.data.doc.useCoreTypo&&!this.isMobile||this.dropPages(this.view,{from:0,to:this.view.layout_pages.length}),this.view.secPageCountCache.clear(),this.view.cacheManage&&this.view.cacheManage.clear(),this.commentUpdater.clearAll(e)}
