// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _updateFootnotes#1
// range: 370326..370802

key:"_updateFootnotes",value:function(e,t){var n=e.parent;if(e.pendingNotes&&e.pendingNotes.length){this.clearPending(e);var a=Ba.b;return e.notes.forEach((function(e){a+=e.rect.height})),e.rect.updateBySize(null,a),n.parent.conflicting=!0,void this.viewUpdater.contentUpdater.pendingAt(n,0)}if(n.parent.conflicting=!0,this.viewUpdater.contentUpdater.pendingAt(n,0),e.settled&&e.settled.length){var o=n.next;o&&this.viewUpdater.contentUpdater.pendingAt(o,0),delete e.settled}}
