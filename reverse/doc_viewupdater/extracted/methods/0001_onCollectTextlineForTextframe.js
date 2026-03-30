// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onCollectTextlineForTextframe#1
// range: 253118..253453

key:"onCollectTextlineForTextframe",value:function(e,t){if(e.layoutType===rn.c.TextLine){var n=e.range,a=this.document.footnotes.getNotes({begin:n.pos,end:n.pos+n.len});a.length&&(t.anchorOfFootnotes||(t.anchorOfFootnotes=[]),t.anchorOfFootnotes.find((function(t){return t.line===e}))||t.anchorOfFootnotes.push({line:e,footnotes:a}))}}
