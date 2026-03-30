// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropPacksInHost#4
// range: 274114..274454

key:"dropPacksInHost",value:function(e){var t=this,n=this.hostAgent.packToolkit.packUpdater,a=e.mainpages;a&&(a.forEach((function(e){var t=e.footnotes,a=e.endnotes;t&&t.notes.forEach((function(e){n.killPack(e.note_page)})),a&&a.notes.forEach((function(e){n.killPack(e.note_page)})),n.killPack(e)})),a.forEach((function(e){t.freePack(e)})))}
