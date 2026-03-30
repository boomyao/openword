// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: killNotes#1
// range: 370805..371222

key:"killNotes",value:function(e,t){var n=t.parent;n.renderInfo&&e.renderInfo&&(n.renderInfo.removed||(n.renderInfo.removed=[]),n.renderInfo.removed.push(e.renderInfo));var a=this.hostAgent.packToolkit.packUpdater;e.notes.forEach((function(e){a.killPack(e.note_page)})),e.pendingNotes&&e.pendingNotes.forEach((function(e){a.killPack(e.note_page)})),e.hostPendings&&e.hostPendings.forEach((function(e){e.settled=!0}))}
