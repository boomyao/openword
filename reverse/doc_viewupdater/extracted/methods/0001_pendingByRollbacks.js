// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pendingByRollbacks#1
// range: 17686..17870

key:"pendingByRollbacks",value:function(e,t){var n=e.mate,a=e.hostUpdater;t.rollbacks.forEach((function(e){var t=n(e.host.getWholePath(),e.host);t&&a.pendingByRange(t.host,e.range)}))}
