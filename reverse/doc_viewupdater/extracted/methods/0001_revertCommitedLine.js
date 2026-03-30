// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: revertCommitedLine#1
// range: 115449..115781

key:"revertCommitedLine",value:function(e,t){var n=t.hostStatus,a=this.packToolkit,o=a.lanePolicy,i=a.layersPolicy;o.isFinalPackInHost(e)&&(n.lookaheadPosOfLayers=t.settledPos);var r=i.revert(e,t,t.settledPos);return r&&r.wraps&&r.wraps.length?(this.pendingByIntersectInfo(r),n.forcedBreakingPos=t.settledPos,U.c.Rollback):U.c.Pass}
