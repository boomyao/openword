// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropPages#2
// range: 398602..399015

key:"dropPages",value:function(e,t){var n=this,a=t.from,o=t.to,i=!(arguments.length>2&&void 0!==arguments[2])||arguments[2],r=a,s=o;"number"!=typeof s&&(s=r+1);var l=this.pageFactory,p=e.layout_pages,u=p.slice(r,s);u.forEach((function(e){n.contentUpdater.killPage(e),n.decorativeUpdater.killPage(e)})),u.forEach((function(e){l.freePage(e),i&&e.onDelete()})),i&&e.deletePages(r,s-r),this.clearLayoutPage2Canvas(u)}
