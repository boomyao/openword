// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: isDataDone#3
// range: 287394..287662

key:"isDataDone",value:function(e,t){var n=this.mixin_DOCHostAgent_isDataDone(e,t);if(n){var a=this.document.getSubDocRange(c.MainText),o=t.bodyRange;o.pos+o.len<a.pos+a.len&&(t.lookaheadPosForPack=o.pos+o.len,this.getViewUpdater().maxUpdatedPos=o.pos+o.len)}return n}
