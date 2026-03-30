// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeSnippetFromCache#1
// range: 353070..353532

key:"makeSnippetFromCache",value:function(e,t,n){var a=n.range.pos,o=t.hostStatus.host.selectLayersByPack(e),i=(o&&o.getTextframeCards(!1)||[]).find((function(e){return e.pos===a}));if(i){var r=this.makeSnippetLine(e,t,n.range),s=i;i.snippetLine.card=null,r.pack=s.snippetPack,r.card=s,s.outer=s.snippetLine=r,r.reuseSnippetCard=!0;var l=r.pack,p=l.lines[l.lines.length-1];return p&&(p.isBrokenAfter||p.range.end<r.range.end)&&(r.isBrokenAfter=!0),r}return null}
