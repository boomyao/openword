// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: jumpTo#2
// range: 450554..450833

key:"jumpTo",value:function(e,t,n){var a=n.updatingPage;a>0&&e.layout_pages[a-1].isPageBroken&&(a-=1),t.lastPage=a>0?this.view.layout_pages[a-1]:null,t.updatingIndex=a,n.updatingPage=a,t.startIndex=Math.min(t.startIndex,a),t.sectionInfo||(t.sectionInfo=this.getSectionInfoAt(0))}
