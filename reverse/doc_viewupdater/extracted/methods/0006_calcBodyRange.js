// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcBodyRange#6
// range: 314441..314731

key:"calcBodyRange",value:function(e,t){var n=e.viewPage,a=n.section,o=so.g(!this.isFooter,n.isSecFirstPage&&a.isFirstDiff(),n.pageNum%2==0&&a.isOddEvenDiff()),i=a.pos,r=this.document.getHeaderFooterRange(i,o);return r||(console.log("Header/Footer body range not found"),r={pos:0,len:0}),r}
