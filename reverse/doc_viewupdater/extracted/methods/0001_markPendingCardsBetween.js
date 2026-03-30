// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: markPendingCardsBetween#1
// range: 226246..226606

key:"markPendingCardsBetween",value:function(e,t,n){var a=this;if(this.layers&&this.layers.layoutCards){un.collectCardsBetween(this.layers.layoutCards,n,(function(n){var o=t.hostStatus.enterHostStatus;if(!(n.isWrap&&n.pos<o.lookaheadPosOfLayers)&&(a.parent._detachShape(e,t,n),n.layouter)){var i=n.layouter.host&&n.layouter.host.layers;i&&i.removeCard(n)}}))}}
