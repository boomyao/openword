// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLineDone#1
// range: 107525..107799

key:"onLineDone",value:function(e,t){var n=e.lines[e.lines.length-1],a=t.updatingLineStatus.maxScanPos+1,o=n.range.end;a-o>1?(n.lookahead=b.makeLookaheadOfBreakingLine(a,t.hostStatus.host,n),t.viewUpdater.lookaheads.attachNode(n.lookahead)):a-o==1&&(n.implicitLookahead=!0)}
