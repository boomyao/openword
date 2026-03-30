// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcSectionInfo#1
// range: 392242..392699

key:"calcSectionInfo",value:function(e,t){for(var n=this.document.sections,a=this.view.layout_pages[t-1],o=a.getMainRange(),i=t-1;!o&&i>0;){--i,o=this.view.layout_pages[i].getMainRange()}var r=n.getSection(o.pos+o.len-1);e.section=n.getSection(o.pos+o.len),r===e.section?e.isSecFirstPage=!1:e.isSecFirstPage=!0,e.section.getAppendPrevSection()?e.pageNum=a.pageNum+1:(e.pageNum=e.section.getPageNumStart(),e.isSecFirstPage?this.validPageNum(e):e.pageNum+=1)}
