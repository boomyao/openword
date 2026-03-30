// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reLayout#1
// range: 307276..307728

key:"reLayout",value:function(e,t){var n=this,a=this.primeHostAgent().packToolkit.lanePolicy,o=e.section,i=e.host,r=a.getPacksInSection(i,o),s=a.getPrevPack(r[0]);t.lookaheadPosOfLayers=s&&s.range?s.range.pos+s.range.len:0,i.renderInfo&&(i.renderInfo.removed||(i.renderInfo.removed=[]),r.forEach((function(e){e.renderInfo&&i.renderInfo.removed.push(e.renderInfo)}))),r.forEach((function(e){e.isBalanced=!1,t.packUpdater.killPack(e),n.pendingAt(e,0)}))}
