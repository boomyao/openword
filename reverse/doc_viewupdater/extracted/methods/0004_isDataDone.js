// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: isDataDone#4
// range: 440159..440440

key:"isDataDone",value:function(e,t){var n=this.mixin_DOCMobileHostAgent_isDataDone(e,t);if(n){var a=this.document.getSubDocRange(c.MainText),o=t.bodyRange;o.pos+o.len<a.pos+a.len&&(t.lookaheadPosForPack=o.pos+o.len,this.hostUpdater.viewUpdater.maxUpdatedPos=o.pos+o.len)}return n}
