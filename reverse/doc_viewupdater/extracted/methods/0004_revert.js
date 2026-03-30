// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: revert#4
// range: 239136..239707

key:"revert",value:function(e,t,n){var a=this;if(this.layers){var o=[],i=t.hostStatus.lookaheadPosOfLayers,r=[];un.collectCardsAfterPos(this.layers.topCards,n,(function(n){r.push(n),n.isWrap?n.pos>=i&&(a._detachShape(e,t,n),o.push(n)):a._detachShape(e,t,n)})),un.collectCardsAfterPos(this.layers.bottomCards,n,(function(n){r.push(n),a._detachShape(e,t,n)})),un.collectCardsAfterPos(this.layers.textframes,n,(function(n){n.pos>=i&&(a._detachShape(e,t,n),o.push(n))}));var s=this.afterRevert(e,t,n,o.sort((function(e,t){return e.pos-t.pos})));return s&&(s.shapeCards=r),s}}
