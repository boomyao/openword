// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushUpdatingPage#4
// range: 451191..452038

key:"pushUpdatingPage",value:function(e,t,n){var a=this.mobilePageUpdater,o=e.layout_pages,i=t.updatingIndex,r=o.slice(i).findIndex((function(n){return a.usablePendingPage(e,t,n)}));r>0&&(t.dropCount=r,this.dropPages(e,{from:i,to:i+r}),this.view.updateLayoutIndex(i)),t.updatingPage=e.layout_pages[i];var s=i>0?e.layout_pages[i-1]:null;if(s&&!s.isFootnoteSep&&!s.isEndnoteSep){var l=this.document.getSubDocRange(c.MainText),p=this.document.getSubDocRange(c.Footnote),u=this.mobilePageUpdater.settledPos(s);u===l.pos+l.len?(p.len?this.pushFootEndNoteSepPage(e,t,!0,n):this.pushFootEndNoteSepPage(e,t,!1,n),++i):u===p.pos+p.len&&(this.pushFootEndNoteSepPage(e,t,!1,n),++i)}a.reuseUpdatingPage(e,t)||(t.reMakeUpdatingPage=!0,o.splice(i,0,this.pageFactory.makePage(t)),this.view.updateLayoutIndex(i)),n.updatingPage=i,t.updatingPage=e.layout_pages[i]}
