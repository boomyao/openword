// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onSnippetLineEnd#1
// range: 356866..357427

key:"onSnippetLineEnd",value:function(e,t,n){var a=e.card;if(a.upper=t.parent,a.renderInfo&&a.renderInfo.oldInfo){var o=a.rect,i=o.left,r=o.top,s=a.renderInfo.oldInfo,l=s.oldLeft;s.oldTop==r&&l==i||(a.renderInfo.moved=!0),delete a.renderInfo.oldInfo}a.anchorOfFootnotes&&a.anchorOfFootnotes.length&&this.outerUpdater.hostAgents[0].packToolkit.notesPolicy.onCommitSnippetLine(e,a,t,n);if(!e.isBrokenAfter){var p=n.dataStatus.makeGlyphAt(e.range.end-1);e.isPackBroken=!1,Q.a.isPageBreak(p.charCode)&&(e.isPackBroken=!0),p.free(),n.dataStatus.locate(e.range.end)}}
