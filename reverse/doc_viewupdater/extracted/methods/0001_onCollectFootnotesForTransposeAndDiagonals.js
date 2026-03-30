// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onCollectFootnotesForTransposeAndDiagonals#1
// range: 253456..253782

key:"onCollectFootnotesForTransposeAndDiagonals",value:function(e,t,n){var a=this.document.footnotes.getNotes({begin:e,end:t});a.length&&(n.anchorOfFootnotes||(n.anchorOfFootnotes=[]),a.forEach((function(e){n.anchorOfFootnotes.find((function(t){return t.footnotes.includes(e)}))||n.anchorOfFootnotes.push({footnotes:[e]})})))}
