// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onPackDone#3
// range: 118107..118438

key:"onPackDone",value:function(e,t){var n=this.packToolkit,a=n.lanePolicy,o=n.layersPolicy,i=n.embedPolicy;a.isFinalPackInHost(e)?(o.dropPendingCardsInHost(e,t,t.settledPos),i.dropPendingCardsInHost(e,t,t.settledPos),a.dropPendingPacksInHost(e,t)):(o.restorePendingCards(e,t,t.settledPos),i.restorePendingCards(e,t,t.settledPos))}
