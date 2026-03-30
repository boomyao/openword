// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateHost#3
// range: 306053..306720

key:"updateHost",value:function(e,t){var n=this.makeHostStatus(t),a=e.hostPendings;if(!this.checkHost||this.checkHost(e,n)){for(k("[typo] Enter host("+e.layoutName+") conflicting("+e.conflicting+") at level "+(this.getTableLevel()||0)),this.enterHost(e,n);a.length>0;){var o=a.pop(),i=o.pack;this.bindPackToolkit(i,n),this.dockPack(i,n);var r=this.checkBeforeUpdate(i,n);this.actionInPackState(r,i,n,t),r===to&&(n.packUpdater.updatePack(i,n),o.settled=!0,(r=this.checkAfterUpdate(i))===no&&0===a.length&&(r=this.checkFootnotesNum(e,n)),this.actionInPackState(r,i,n,t))}this.leaveHost(e,n),k("[typo] Leave host("+e.layoutName+") at level "+(this.getTableLevel()||0))}}
