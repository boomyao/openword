// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeSnippet#1
// range: 352672..353067

key:"makeSnippet",value:function(e,t,n){var a=this.makeSnippetLine(e,t,n.range),o=this.makeSnippetCard(a,t,n),i=this.makeSnippetPack(a,o,e,t);if(a.pack=o.snippetPack=i,a.card=o,o.outer=o.snippetLine=a,o.updater=this.getInnerUpdater(),a.isWrapTable=o.isWrapTable=n.frameProp.isWrapTable,!a.isWrapTable){var r=t.dataStatus.papx.prop.drop_cap;a.isDropCap=o.isDropCap=!(!r||0===r.position)}return a}
