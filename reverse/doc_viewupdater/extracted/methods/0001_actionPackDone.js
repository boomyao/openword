// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: actionPackDone#1
// range: 151455..151753

key:"actionPackDone",value:function(e,t){return this.forgetPendingLines(e,t),Tt(t.curPolicies,"onPackDone",e,t),t.lookaheadPosForPack&&e.lines.length>0&&(e.lookahead=b.makeLookaheadOfBreakingPack(t.lookaheadPosForPack,t.hostStatus.host,e),t.viewUpdater.lookaheads.attachNode(e.lookahead)),U.d.Term}
