// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushNextPack#6
// range: 305235..305608

key:"pushNextPack",value:function(e,t){if(!e.pendingLines||!e.pendingLines.length){var n=this.primeHostAgent().packToolkit.lanePolicy,a=e.host;if(n.isFinalPackInHost(e)){var o=a.mainpages.indexOf(e);if(o<a.mainpages.length-1){var i=o+1,r=a.mainpages.length-i;this.clearPacks(a,i,r,t)}}n.isFinalPackInHost(e)?this.primeHostAgent().pushNextHost(e):n.pushNextPackInHost(e,t)}}
