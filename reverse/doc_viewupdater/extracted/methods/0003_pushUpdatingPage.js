// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushUpdatingPage#3
// range: 392702..393354

key:"pushUpdatingPage",value:function(e,t){var n=this.contentUpdater,a=e.layout_pages,o=t.updatingIndex,i=a.slice(o).findIndex((function(e){return n.usablePendingPage(e)}));i>0&&(t.dropCount=i,this.dropPages(e,{from:o,to:o+i})),t.updatingPage=e.layout_pages[o],n.reuseUpdatingPage(e,t)?(e.layout_pages[o].shouldClearCache=this.view.shouldClearCache(o,0),k("[typo] reuse page ",o,o&&e.layout_pages[o-1].mainRange,e.layout_pages[o].mainRange)):(k("[typo] make page ",o,o&&e.layout_pages[o-1].mainRange,e.layout_pages[o]&&e.layout_pages[o].mainRange),t.reMakeUpdatingPage=!0,e.insertPages(o,this.pageFactory.makePage(t))),t.updatingPage=e.layout_pages[o]}
