// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reuseUpdatingPage#3
// range: 414390..414753

key:"reuseUpdatingPage",value:function(e,t){if(!t.updatingPage||t.updatingPage.isFootnoteSep||t.updatingPage.isEndnoteSep)return!1;var n=this.pendingPos(t.updatingPage),a=this.settledPos(t.lastPage);return t.updatingPage.pagePendings.length?n?n===a:!t.lastPage||this.pendingPos(t.updatingPage,-1)<0:n===a&&(t.updatingPage.oldTop=t.updatingPage.outer_rect.top,!0)}
