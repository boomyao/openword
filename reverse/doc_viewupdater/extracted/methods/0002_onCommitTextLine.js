// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onCommitTextLine#2
// range: 252096..252782

key:"onCommitTextLine",value:function(e,t,n){if(n.layoutType!==rn.c.TextLine)return U.c.Pass;var a=n.range,o=this.document.footnotes.getNotes({begin:a.pos,end:a.pos+a.len});if(o.length){var i=e,r=e.textflow,s=["T2B","B2T"].includes(r.corX);n.hasFootnotes=!0;var l=this._ensureFootnotes(i),p=(s?i.rect.width:i.rect.height)-(n.rect.bottom+(n.after_space||0)),u=this.viewUpdater.noteUpdater.update(o,l,t,p,r).hasNotFlowAny,c=i.lines.indexOf(n);if(u&&(c>0||l.prevSettled&&l.prevSettled.length)){s?l.rect.updateByWidth(i.rect.width-n.rect.top):l.rect.updateByHeight(i.rect.height-n.rect.top);var g=t.packUpdater.revertCommitedLine(e,t,n);return g==U.c.Pass?U.c.PackBroken:g}}return U.c.Pass}
