// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onCommitTextLineForTable#1
// range: 253785..254606

key:"onCommitTextLineForTable",value:function(e,t,n){var a=n.anchorOfFootnotes;if(!n.isRepeatHeaderRow&&a&&a.length){for(var o=this.getMainPage(e),i=this._ensureFootnotes(o),r=this.viewUpdater.noteUpdater,s=a.find((function(e){var t=e.line;if(!t)return!0;var n=t.parent.parent;return!(!n.isTranspose&&!n.diagCell)||void 0})),l=s?this.orderNotesByPos(a):this.orderNotesByAnchor(a),p=!1,u=n.rect.top,c=n.parent,g=!1;c&&c!==o;){if(u+=c.rect.top,c.layoutType===rn.c.SnippetScene){u=c.outer.rect.top,g=!0;break}c=c.parent}var h=o.textflow,d=(["T2B","B2T"].includes(h.corX)?o.rect.width:o.rect.height)-u-(s&&e.lines[0]===n?n.rect.height:0);if(s)for(var y=0;y<a.length;)a[y].line?++y:a.splice(y,1);return l.some((function(e,n){var a=e.top,o=e.bottom,l=e.notes;return p=r.update(l,i,t,d-(s||g?0:0===n?o:a),h).hasBrokenNote})),p}}
