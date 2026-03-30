// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLineDoneEx#2
// range: 289128..289451

key:"onLineDoneEx",value:function(e,t){var n=this.packToolkit.notesPolicy,a=t.lastLine;if(e.isBalanced){if(a.layoutType===rn.c.TextLine){var o=a.range;if(t.dataStatus.document.footnotes.getNotes({begin:o.pos,end:o.pos+o.len}).length)return e.forceReLayout=!0,U.c.PackBroken}return U.c.Pass}return n.onCommitTextLine(e,t,a)}
