// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: acceptUpdatingLine#9
// range: 281708..282207

key:"acceptUpdatingLine",value:function(e,t){var n=e.section,a=e.host,o=n.getColumnsCount(),i=t.updatingLine;if(i.isSnippetLine&&i.isBrokenAfter&&o>1)return a.conflicting=!0,!1;if(this.mixin_DOCLanePolicy_acceptUpdatingLine(e,t)){var r=t.getUpdatingLinePolicy();if(t.hasReachBottom&&r.collectIntersectCards){var s=ot.a.getMatrixLocal2Parent(i,e.parent);return!r.collectIntersectCards(e,t,s).some((function(e){return e.viewPage.isDecorativePage&&(e.isSnippetCard||e.has_textbox)}))}return!0}return!1}
