// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: resetSnippetPack#1
// range: 359439..359714

key:"resetSnippetPack",value:function(e,t){var n=t.updatingLine,a=n.pack,o=1===e.lines.length;if(a.oldPackCaps=a.packCaps,a.packCaps=this.calcSnippetPackCaps(n,n.card,e,t,o),n.isBrokenBefore){var i=n.prevLine.pack;a.prevPack=i,i.nextPack=a}else a.prevPack&&(a.prevPack=null)}
