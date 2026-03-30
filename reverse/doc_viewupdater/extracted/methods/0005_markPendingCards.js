// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: markPendingCards#5
// range: 236091..236683

key:"markPendingCards",value:function(e,t,n){var a=this;if(this.layers){var o=this.layers;un.collectCardsAfterPos(o.topCards,n,(function(n){n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||(n.layoutInCell?a._detachShape(e,t,n):a.notLayoutInCellPolicy.detachShape(e,t,n))})),un.collectCardsAfterPos(o.bottomCards,n,(function(n){n.layoutInCell?a._detachShape(e,t,n):a.notLayoutInCellPolicy.detachShape(e,t,n)})),un.collectCardsAfterPos(o.textframes,n,(function(n){n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||a._detachShape(e,t,n)})),this.notLayoutInCellPolicy.markPendingCards(e,t,n)}}
