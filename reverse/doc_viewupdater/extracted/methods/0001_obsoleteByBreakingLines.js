// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: obsoleteByBreakingLines#1
// range: 17330..17683

key:"obsoleteByBreakingLines",value:function(e,t,n){var a=null,o=t.mate;n.implicitLines&&n.implicitLines.forEach((function(t){var n=o(t.getWholePath());n&&(n.line.obsoleted=x.All,e.set(n.pack,n.host))})),n.breakingLines&&n.breakingLines.forEach((function(t){a=t.breakingLine;var n=o(a.getWholePath());n&&(n.line.obsoleted=x.All,e.set(n.pack,n.host))}))}
