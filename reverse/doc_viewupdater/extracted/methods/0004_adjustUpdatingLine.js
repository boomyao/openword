// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: adjustUpdatingLine#4
// range: 346233..346988

key:"adjustUpdatingLine",value:function(e,n){if(Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"adjustUpdatingLine",this).call(this,e,n),e.viewPage.isDecorativePage&&e.layoutType!==S.c.CellPage)return!0;for(var a=n.updatingLine,o=n.hostStatus.host,i=a.rect.top,r=o.selectLayersByPack(e),s=o.decorativePage&&o.decorativePage.selectLayersByPack(e)||null,l=ot.a.getMatrixLocal2Parent(a,e.parent);this.moveLine(n,a,r,s,l););var p=a.rect.top-i;if(p){var u=this.outerAgent.getUsableHeightOfPack(e)-(n.updatingLineTop+p);u<=0&&n.forceAccept?a.rect.offset(0,i-a.rect.top):(n.updatingLineTop+=p,u<a.rect.height&&(a.isMovingDown=!0,a.conflicting=!0,this.getInnerUpdater().moveDownHost(a,u),this.updateTableLine(e,n),delete a.isMovingDown))}return!0}
