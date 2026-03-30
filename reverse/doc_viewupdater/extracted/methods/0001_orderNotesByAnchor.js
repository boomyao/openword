// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: orderNotesByAnchor#1
// range: 255185..255625

key:"orderNotesByAnchor",value:function(e){var t=[];return e.forEach((function(e){var n=e.line,a=e.footnotes,o=n.parent,i=o.parent,r=n.rect.top+(i.rect.height-o.rect.height),s=r+n.rect.height,l=t.find((function(e){return!(r>e.bottom||s<e.top)}));if(l)return l.top=Math.min(l.top,r),l.bottom=Math.max(l.bottom,s),void(l.notes=l.notes.concat(a));t.push({top:r,bottom:s,notes:[].concat(h()(a))})})),t.sort((function(e,t){return e.top-t.top}))}
