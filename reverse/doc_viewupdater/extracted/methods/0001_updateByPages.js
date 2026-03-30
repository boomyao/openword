// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateByPages#1
// range: 20459..20852

key:"updateByPages",value:function(e){for(var t=this.view,n=e.updatingPage,a=e.from,o=e.to,i=e.updatedPages,r="number"==typeof n?n+1:a;r<=o;r++)if(!i||!i.includes(r)){var s=t.layout_pages[r];if(r>0&&this.finished(r>t.pageCount?t.pageCount:r))return this.queryRange(),!0;if(s&&this.checkUpdatePage(s))return e.updatingPage=r,!1;if(!(r<t.pageCount))return e.updatingPage=t.pageCount,!1}return!0}
