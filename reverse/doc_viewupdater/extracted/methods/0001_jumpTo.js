// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: jumpTo#1
// range: 6535..6781

key:"jumpTo",value:function(e,t){e.updatingIndex=t,e.startIndex=Math.min(e.startIndex,t),e.lastPage=t>0?this.view.layout_pages[t-1]:null,e.sectionInfo=this.getSectionInfoAt(t),k("[typo] Jump to page "+t+" at section "+e.sectionInfo.sectionIndex)}
