// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onPackBroken#1
// range: 117670..118104

key:"onPackBroken",value:function(e,t){var n=t.hostStatus,a=this.packToolkit,o=a.lanePolicy,i=a.layersPolicy;o.isFinalPackInHost(e)&&(n.lookaheadPosOfLayers=t.settledPos);var r=i.revert(e,t,t.settledPos);if(r&&r.wraps&&r.wraps.length){this.pendingByIntersectInfo(r);var s=r.wraps[r.wraps.length-1];return n.forcedBreakingPos=s.pos,!s.layoutInCell&&s.layouter&&(n.forcedBreakingPos=s.layouter.range.begin),U.c.Rollback}return U.c.Pass}
