// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onBeforeDeleteText#1
// range: 8279..8715

key:"onBeforeDeleteText",value:function(e,t,n){if(!this.data.doc.useCoreTypo||this.isMobile){k("[typo] on before delete, range:{"+t+", "+(t+n.length)+"}.");var a={begin:t,end:t+n.length,lines:[]};this.guessOutdatedTableOnAnchorChanged(a),this.guessOutdatedTableOnBeforeDelete(a),this.guessOutdatedDocumentFieldOnBeforeDelete(a),this.pendingByOutdatedRange(a)}else this.flagByRange(t,t+n.length,(function(e){e.onBeforeDeleteText(t,n)}))}
