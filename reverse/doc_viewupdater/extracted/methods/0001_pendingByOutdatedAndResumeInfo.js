// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pendingByOutdatedAndResumeInfo#1
// range: 15989..16419

key:"pendingByOutdatedAndResumeInfo",value:function(e,t){var n=e.hostUpdater,a=n.pageUpdater,o=new Map;this.pendingByRollbacks(e,t),this.obsoleteByOutdatedInfo(o,e),this.obsoleteByBreakingLines(o,e,t),o.forEach((function(e,t){n.pendingByObsoletedPack(t,e)})),t.breakingPacks&&t.breakingPacks.forEach((function(e){var t=e.host,n=e.breakingPack;n.lookahead&&a.selectHostUpdaterByWholePath(n.getWholePath()).pendingForUnpack(n,t)}))}
