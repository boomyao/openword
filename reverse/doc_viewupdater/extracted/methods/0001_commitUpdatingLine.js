// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: commitUpdatingLine#1
// range: 107161..107449

key:"commitUpdatingLine",value:function(e,t){var n=this;this.view.attachTextLine(t.updatingLine),t.updatingLine.sublines&&t.updatingLine.sublines.forEach((function(e){e.rect.offset(0,t.updatingLine.rect.top),n.view.attachTextLine(e)})),this.hostAgent.onCommitTextLine(e,t,t.updatingLine)}
