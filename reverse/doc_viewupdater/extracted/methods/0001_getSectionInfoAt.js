// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getSectionInfoAt#1
// range: 6784..7210

key:"getSectionInfoAt",value:function(e){var t=this.document.sections,n=0,a={};return 0===e?(a.section=t.getSection(0),a.isSecFirstPage=!0,a.section.getAppendPrevSection()?a.pageNum=1:(a.pageNum=a.section.getPageNumStart(),this.validPageNum(a))):(n=this.view.layout_pages[e-1],this.sectionDone(n)?this.calcSectionInfo(a,e):(a.section=n.section,a.isSecFirstPage=!1,a.pageNum=n.pageNum+1)),a.sectionIndex=t.indexOf(a.section),a}
