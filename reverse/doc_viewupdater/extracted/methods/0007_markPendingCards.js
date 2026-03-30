// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: markPendingCards#7
// range: 312612..313164

key:"markPendingCards",value:function(e,t,n){var a=this;if(this.layers){var o=this.layers,i=t.bodyRange,r={begin:n,end:i.pos+i.len};un.collectCardsBetween(o.topCards,r,(function(n){n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||n.layoutInCell&&a._detachShape(e,t,n)})),un.collectCardsBetween(o.bottomCards,r,(function(n){n.layoutInCell&&a._detachShape(e,t,n)})),un.collectCardsBetween(o.textframes,r,(function(n){n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||a._detachShape(e,t,n)})),this.notLayoutInCellPolicy.markPendingCardsBetween(e,t,r)}}
