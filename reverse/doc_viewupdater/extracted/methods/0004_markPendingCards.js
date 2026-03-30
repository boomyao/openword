// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: markPendingCards#4
// range: 225568..226007

key:"markPendingCards",value:function(e,t,n){var a=this;if(this.layers&&this.layers.layoutCards){un.collectCardsAfterPos(this.layers.layoutCards,n,(function(n){var o=t.hostStatus.enterHostStatus;if(!(n.isWrap&&n.pos<o.lookaheadPosOfLayers)&&(a._removeCard(a.layers,n),a.parent._detachShape(e,t,n),n.layouter)){var i=n.layouter.host&&n.layouter.host.layers;i&&i.removeCard(n),n.layouter.shapeCache&&delete n.layouter.shapeCache[n.pos]}}))}}
