// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onPendingByObsoletedPackForTableLine#1
// range: 259169..259612

key:"onPendingByObsoletedPackForTableLine",value:function(e){var t=this.getMainPage(e),n=t&&t.footnotes;if(n){var a=t.textflow,o=["T2B","B2T"].includes(a.corX),i=[];e.anchorOfFootnotes.forEach((function(e){e.footnotes.forEach((function(e){var t=n.notes.find((function(t){return t.ref===e}));t&&(o?t.rect.updateBySize(0):t.rect.updateBySize(null,0),i.push(t))}))}));var r=this.viewUpdater.noteUpdater;r.dropNotes(i,n),r.updateNotesHeight(n,a)}}
