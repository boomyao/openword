// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: afterCommit#1
// range: 238794..239011

key:"afterCommit",value:function(e,t,n){var a=t.hostStatus.host,o=a.mainpages||[e],i=[];return o.forEach((function(t){t.isBalanced&&t.section&&t.section.end<=e.section.begin||i.push(t)})),this.intersectByWraps(a,i,n)}
