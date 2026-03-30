// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: clearPacks#1
// range: 305611..306050

key:"clearPacks",value:function(e,t,n,a){e.renderInfo&&(e.renderInfo.removed||(e.renderInfo.removed=[]));for(var o=function(t){var n=e.mainpages[t];n.renderInfo&&e.renderInfo.removed.push(n.renderInfo),a.packUpdater.killPack(n),e.hostPendings.forEach((function(t){if(n===t.pack)return e.hostPendings.splice(e.hostPendings.indexOf(t),1),void e.pagePendings.splice(e.pagePendings.indexOf(t),1)}))},i=t;i<t+n;++i)o(i);e.mainpages.splice(t,n)}
