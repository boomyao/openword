// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: clearPending#1
// range: 371396..371721

key:"clearPending",value:function(e){if(e.pendingNotes){var t=void 0;e.renderInfo&&(e.renderInfo.removed||(e.renderInfo.removed=[]),t=e.renderInfo.removed);var n=this.hostAgent.packToolkit.packUpdater;e.pendingNotes.forEach((function(e){t&&e.renderInfo&&t.push(e.renderInfo),n.killPack(e.note_page)})),delete e.pendingNotes}}
