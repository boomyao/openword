// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: load#8
// range: 388951..389496

key:"load",value:function(e,t){for(var n={view:e,sectionInfo:{}},a=e.layout_pages,o=t.layout_pages,i=!0,r=e.pageCount;r<o.length;r++){var s=o[r];n.sectionInfo.section=this.document.sections.getSection(s.section.pos);var l=this.pageFactory.makePage(n);if(l.shouldClearCache=!0,e.insertPages(r,l),this.linkPage(e,Object.assign(n,{updatingIndex:r,updatingPage:l,lastPage:a[r-1]})),vt.loadObject(l,s,["isSecFirstPage","pageNum"]),!this.contentUpdater.load(l,s,n)){console.warn("[typo] load cache page failed"),i=!1;break}this.pageDone(e,n)}return i}
