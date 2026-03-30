// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: isInRevisionHiddleNote#1
// range: 418259..418549

key:"isInRevisionHiddleNote",value:function(e){if(e.lastPage){var t=this.settledPos(e.lastPage),n=e.dataStatus.document,a=n.getSubDocType(t),o=void 0;if(a===c.Footnote?o=n.footnoteBodys.getRefByPos(t):a===c.Endnote&&(o=n.endnoteBodys.getRefByPos(t)),o&&o.isRevisionHidden)return!0}return!1}
