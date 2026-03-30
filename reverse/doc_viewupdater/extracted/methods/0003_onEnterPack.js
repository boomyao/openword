// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onEnterPack#3
// range: 255741..256515

key:"onEnterPack",value:function(e,t,n){var a=this.viewUpdater.noteUpdater;if(e.footnotes&&a.clearPending(e.footnotes),t&&t.footnotes&&t.footnotes.settled&&0!==t.footnotes.settled.length){var o=t.footnotes.settled,i=e.textflow,r=this._ensureFootnotes(e);if(r.prevSettled){var s=[];r.prevSettled.forEach((function(e){o.indexOf(e)<0&&s.push(e)})),s.length&&a.clearSettledNotes(s,r,i)}r.prevSettled=[].concat(h()(o));var l=["T2B","B2T"].includes(i.corX);a.update(o,r,n,l?e.rect.width:e.rect.height,i)}else e.footnotes&&e.footnotes.prevSettled&&e.footnotes.prevSettled.length&&(a.clearSettledNotes(e.footnotes.prevSettled,e.footnotes,e.textflow),delete e.footnotes.prevSettled,e.footnotes.notes.length||e.footnotes.pendingNotes||(a.killNotes(e.footnotes,e),delete e.footnotes))}
