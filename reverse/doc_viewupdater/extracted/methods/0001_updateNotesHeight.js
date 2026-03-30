// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateNotesHeight#1
// range: 369758..370050

key:"updateNotesHeight",value:function(e,t){var n=Ba.b,a=["T2B","B2T"].includes(t.corX);e.notes.forEach((function(e){n+=a?e.rect.width:e.rect.height})),e.pendingNotes&&e.pendingNotes.forEach((function(e){n+=a?e.rect.width:e.rect.height})),a?e.rect.updateBySize(n):e.rect.updateBySize(null,n)}
