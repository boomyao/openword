// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: markPendingCards#3
// range: 161440..161863

key:"markPendingCards",value:function(e,t,n){var a=this;if(this.layers){var o=this.layers;un.collectCardsAfterPos(o.topCards,n,(function(n){n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||a._detachShape(e,t,n)})),un.collectCardsAfterPos(o.bottomCards,n,(function(n){a._detachShape(e,t,n)})),un.collectCardsAfterPos(o.textframes,n,(function(n){n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||a._detachShape(e,t,n)}))}}
