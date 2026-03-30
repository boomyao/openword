// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropRollbacks#1
// range: 113049..113477

key:"dropRollbacks",value:function(e,t,n,a){var o=n,i=a,r=e.host;if(t&&(o=t.hostStatus.lookaheadPosOfLayers),r.rollbacks){var s=[],l=[],p=[],u=0,c=this.viewUpdater.lookaheads;r.rollbacks.forEach((function(e){(u=e.end)<=o?s.push(e):u>i?p.push(e):l.push(e)})),r.conflicting&&(l=l.concat(p),p.length=0),l.length&&(l.forEach((function(e){c.detachNode(e)})),p.forEach((function(e){c.detachNode(e)})),r.conflicting=!0,r.rollbacks=s)}}
