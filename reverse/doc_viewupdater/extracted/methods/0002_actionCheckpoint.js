// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: actionCheckpoint#2
// range: 148846..149247

key:"actionCheckpoint",value:function(e,t){if(t.getUpdatingLinePolicy().usablePendingLine(e,t)){if(this.compatInPack(e,t))return U.d.Restore;if(this.reusePendingLine(e,t)){var n=this.acceptUpdatingLine(e,t);return!t.updatingLine.renderInfo||t.updatingLine&&t.updatingLine.__oldTop===t.updatingLine.rect.top||(t.updatingLine.renderInfo.moved=!0),delete t.updatingLine.__oldTop,n}}return U.d.ExpectLine}
