// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: acceptUpdatingLine#2
// range: 114812..115446

key:"acceptUpdatingLine",value:function(e,t){var n=this.packToolkit.lanePolicy,a=!1,o=t.forceAccept=n.forcedToAcceptUpdatingLine(e,t);if(n.acceptUpdatingLine(e,t)){var i=t.getUpdatingLinePolicy();0===t.hostStatus.forcedBreakingPos&&console.error("what's wrong!"),a=!(t.hostStatus.forcedBreakingPos&&t.updatingLine.range.end>t.hostStatus.forcedBreakingPos)&&(!i.adjustUpdatingLine(e,t)||n.acceptUpdatingLine(e,t))}return a?(t.hostStatus.forcedBreakingPos&&t.updatingLine.range.end>t.hostStatus.forcedBreakingPos&&(console.error("typo error: adjust line range maybe > raw line range!"),a=!1),a):(o&&(t.updatingLine.originTop=void 0),o)}
