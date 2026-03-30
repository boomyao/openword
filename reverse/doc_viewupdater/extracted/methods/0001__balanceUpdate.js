// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _balanceUpdate#1
// range: 293767..294309

key:"_balanceUpdate",value:function(e,t){var n=e.hostPendings;if(!this.checkHost||this.checkHost(e,t)){k("[typo] Enter host("+e.layoutName+") conflicting("+e.conflicting+") at level "+(this.getTableLevel()||0)),this.enterHost(e,t);for(var a=n[n.length-1].pack.section;n.length>0&&n[n.length-1].pack.section===a;){var o=n.pop(),i=o.pack;this.bindPackToolkit(i,t),t.packUpdater.updatePack(i,t),this.cachePackInfo(i,t),o.settled=!0}var r=this.leaveHost(e,t);return k("[typo] Leave host("+e.layoutName+") at level "+(this.getTableLevel()||0)),r}}
