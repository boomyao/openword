// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reuseUpdatingLine#2
// range: 330586..331185

key:"reuseUpdatingLine",value:function(e,t){var n=t.updatingLine,a=n.range,o=t.dataStatus.final.specTable.getTapx(a.begin,d.b.Include,this.getInnerTableLevel());if(!o.good||a.end!==o.end)return!1;var i=this.outerAgent.getUsableHeightOfPack(e)-t.updatingLineTop;return n.rowHeight&&n.rowHeight.exactly&&!n.isBrokenAfter?n.rect.height<=i:(!e.isBalanced||!(n.isBrokenAfter||n.isBrokenBefore||n.rect.height>i))&&(null!=n.originLeft&&n.rect.left!=n.originLeft&&n.rect.offset(n.originLeft-n.rect.left,0),this.resetLine(e,t,n),this.moveTableLine(t,i),this.updateTableLine(e,t),this.clearOldStatus(e,t),!0)}
