// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reuseUpdatingLine#3
// range: 358191..358473

key:"reuseUpdatingLine",value:function(e,t){var n=t.updatingLine;return!(0==n.range.len||!n.card)&&(n.card.begin<t.hostStatus.lookaheadPosOfLayers||(this.resetLine(e,t),this.moveSnippetCard(e,t),this.updateSnippetLine(e,t),this.onSnippetLineEnd(n,e,t),this.clearOldStatus(e,t)),!0)}
