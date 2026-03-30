// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: resetLine#1
// range: 332495..332801

key:"resetLine",value:function(e,t,n){var a=t.updatingLineTop-n.rect.top;if(n.oldTop=n.rect.top,n.rect.offset(0,a),n.oldIsBrokenBefore=n.isBrokenBefore,n.isHeaderRowProp){var o=this.getLastTableLine(t);o&&!o.isHeaderRow||(n.isHeaderRow=!0,n.isRepeatHeaderRow=!1)}this.initTableLine(e,t,n),n.conflicting=!0}
