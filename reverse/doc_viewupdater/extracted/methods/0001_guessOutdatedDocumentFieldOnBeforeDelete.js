// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessOutdatedDocumentFieldOnBeforeDelete#1
// range: 13821..14076

key:"guessOutdatedDocumentFieldOnBeforeDelete",value:function(e){var t=e.begin;this.view.textLineRanges.mapInRange(t,t,(function(e){return e._node.line}),(function(e,n){return n.end===t})).forEach((function(e){e.documentFields&&(e.isUpdateRequired=!0)}))}
