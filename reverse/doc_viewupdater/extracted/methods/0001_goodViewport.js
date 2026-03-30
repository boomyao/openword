// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: goodViewport#1
// range: 21892..22154

key:"goodViewport",value:function(e){if(this.data.doc.useCoreTypo){var t=this.view,n=t.pageCount;if(n){var a=t.outer_rects[n-1],o=e.bottom;if(a&&a.top+a.height>=o)return!0}return this.finished()}var i=this.view.getPageByView(e);if(i)return this.updateByPages(i)}
