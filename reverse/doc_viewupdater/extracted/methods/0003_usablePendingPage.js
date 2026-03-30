// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: usablePendingPage#3
// range: 413898..414387

key:"usablePendingPage",value:function(e,t,n){if(n.isFootnoteSep)return this.viewUpdater.document.getSubDocRange(c.Footnote).len;if(n.isEndnoteSep)return this.viewUpdater.document.getSubDocRange(c.Endnote).len;var a=this.settledPos(t.lastPage);if(a===this.viewUpdater.document.getSubDocRange(c.MainText).len)return n.isFootnoteSep||n.isEndnoteSep;var o=this.viewUpdater.document.getSubDocRange(c.Footnote);return a===o.pos+o.len?n.isEndnoteSep:n.pagePendings.length||this.pendingPos(n)>=a}
