// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: moveTableLine#1
// range: 332804..333428

key:"moveTableLine",value:function(e,t){var n=this,a=e.updatingLine;if(!!a.isBrokenBefore!=!!a.oldIsBrokenBefore||a.hasLayoutNotInCell)a.tablecells.forEach((function(e){var t=e.cell_page;t&&n.getInnerUpdater().pendingAt(t,0)}));else if(a.rect.top===a.oldTop){var o=a.host;o.isMovingUp?(a.isMovingUp=!0,this.getInnerUpdater().moveUpHost(a)):o.isMovingDown?(a.isMovingDown=!0,this.getInnerUpdater().moveDownHost(a,t)):o.isUpSize&&(a.isUpSize=!0,this.getInnerUpdater().upHostSize(a,t))}else a.rect.top<a.oldTop?(a.isMovingUp=!0,this.getInnerUpdater().moveUpHost(a)):(a.isMovingDown=!0,this.getInnerUpdater().moveDownHost(a,t))}
