// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateHost#1
// range: 181137..181666

key:"updateHost",value:function(e,t){var n=this.makeHostStatus(t),a=e.hostPendings;if(!this.checkHost||this.checkHost(e,n)){for(k("[typo] Enter host("+e.layoutName+") conflicting("+e.conflicting+") at level "+(this.getTableLevel()||0)),this.enterHost(e,n);a.length>0;){var o=a.pop(),i=o.pack;this.bindPackToolkit(i,n),this.pullPrevPack(i,n),n.packUpdater.updatePack(i,n),this.cachePackInfo(i,n),this.pushNextPack(i,n),o.settled=!0}this.leaveHost(e,n),k("[typo] Leave host("+e.layoutName+") at level "+(this.getTableLevel()||0))}}
