// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessOutdatedTableOnAnchorChanged#1
// range: 14079..14372

key:"guessOutdatedTableOnAnchorChanged",value:function(e){var t=e.begin,n=e.end;this.view.shapeCardRanges&&this.view.shapeCardRanges.forEachHintInRange(t,n,(function(t){var n=t._node;n.isWrap&&!n.layoutInCell&&(d.b.calcBoundary(e,n.layouter),e.lines.push(n.layouter))}),d.b.strictContainTest)}
