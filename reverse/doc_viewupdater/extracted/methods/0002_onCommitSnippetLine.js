// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onCommitSnippetLine#2
// range: 254609..255011

key:"onCommitSnippetLine",value:function(e,t,n,a){var o=t.anchorOfFootnotes;if(o&&o.length){var i=this.getMainPage(n),r=this._ensureFootnotes(i),s=this.viewUpdater.noteUpdater,l=this.orderNotesByPos(o),p=!1,u=i.textflow,c=(["T2B","B2T"].includes(u.corX)?i.rect.width:i.rect.height)-e.rect.top;return l.some((function(e,t){e.top,e.bottom;var n=e.notes;return p=s.update(n,r,a,c-0,u).hasBrokenNote})),p}}
