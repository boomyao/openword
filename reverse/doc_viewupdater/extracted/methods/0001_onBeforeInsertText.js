// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onBeforeInsertText#1
// range: 7415..7775

key:"onBeforeInsertText",value:function(e,t,n,a){if(!this.data.doc.useCoreTypo||this.isMobile){k("[typo] on before insert, range:{"+t+", "+t+"}.");var o={begin:t,end:t,lines:[]};this.guessOutdatedTableOnBeforeInsert(o)||this.guessOutdatedFrameOnBeforeInsert(o),this.pendingByOutdatedRange(o)}else this.flagByRange(t,t,(function(e){e.onBeforeInsertText(t,n)}))}
