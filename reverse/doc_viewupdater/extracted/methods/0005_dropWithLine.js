// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropWithLine#5
// range: 249007..249769

key:"dropWithLine",value:function(e,t){if(this.pack.layoutType===rn.c.CellPage){var n=this.pack.parent.parent;if(n.anchorOfFootnotes){var a=n.anchorOfFootnotes.findIndex((function(t){return t.line===e}));a>=0&&n.anchorOfFootnotes.splice(a,1)}}else if(this.pack instanceof In.c){var o=this.pack.parent.anchorOfFootnotes;if(o){var i=o.findIndex((function(t){return t.line===e}));i>=0&&o.splice(i,1)}}var r=this.getMainPage(this.pack);if(r&&r.footnotes){var s=e.range,l=s.pos,p=s.len,u=l+p,c=r.footnotes,g=[];c.notes.forEach((function(e){if(e.ref){var t=e.ref,n=t.begin,a=t.end;n>=u||a<=l||g.push(e)}}));var h=c.settled;if(h&&h.length)for(var d=h.length-1;d>=0;--d){var y=h[d];y.pos>=l&&y.pos<u&&h.splice(d,1)}g.length&&this.viewUpdater.noteUpdater.dropNotes(g,c)}}
