// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateUntil#2
// range: 449707..450551

key:"updateUntil",value:function(e,t){this.pushView(t);var n=!1,a=!1,o=this.view,i=null,r=t.updatePages,s=t.idle;for(r.updatedPages=r.updatedPages||[],this.updateBackgroundShape();!e(this,r);)n||(a=Date.now(),n=!0,i=this.makeViewStatus(r.updatingPage)),console.log("updatingIndex ",r.updatingPage,"\n            "+(s?"🤣 scheduling ":"")+" from: "+r.from+" to: "+r.to),this.jumpTo(o,i,r),this.pushUpdatingPage(o,i,r),this.linkPage(o,i),this.updatePage(o,i),this.pageDone(o,i,r),r.updatedPages.push(r.updatingPage);if(n&&this.finished(i.updatingIndex+1,!1)){var l=i.updatingIndex+1;o.layout_pages.length-l>0&&this.dropPages(o,{from:l,to:o.layout_pages.length}),this.view.onAllPageDone()}return n&&(this.updateView(o,i,r.updatedPages),this.freeViewStatus(i),a=Date.now()-a,console.log("updateUntil elapse ",a," ms"),Wo.c.addCost("typoCost",a)),r}
