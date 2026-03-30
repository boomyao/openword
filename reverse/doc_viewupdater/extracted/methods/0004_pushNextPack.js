// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushNextPack#4
// range: 270312..270585

key:"pushNextPack",value:function(e,t){var n=t.lanePolicy;if(t.lanePolicy.isFinalPackInHost(e)){this.primeHostAgent().pushNextHost(e);var a=n.getNextPack(e);a&&a.host.hostPendings.length>0&&this.updateTextBox(t.dataStatus,a.host)}else this.primeHostAgent().pushNextPack(e)}
