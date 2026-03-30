// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessOutdatedTableOnPapxChanged#1
// range: 12212..12458

key:"guessOutdatedTableOnPapxChanged",value:function(e){var t=e.end,n=null;this.view.tableLineRanges.forEachHintInRange(t,t,(function(t){(n=t._node.line).obsoleted=x.All,d.b.calcBoundary(e,t),e.outdatedTable=!0,e.lines.push(n)}),d.b.endWithTest)}
