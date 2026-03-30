// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessOutdatedTableOnBeforeInsert#1
// range: 12822..13140

key:"guessOutdatedTableOnBeforeInsert",value:function(e){var t=e.begin,n=e.end,a=!1,o=null;return this.view.tableLineRanges.forEachHintInRange(t,n,(function(t){(o=t._node.line).obsoleted=x.All,d.b.calcBoundary(e,t),e.lines.push(o),a=!0}),(function(e,n){return n.begin===t&&n._node.line.tablecells[0].merge_type>1})),a}
