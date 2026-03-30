// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getUsableWidthOfPack#3
// range: 267005..267495

key:"getUsableWidthOfPack",value:function(e){var t=e.parent,n=t.outer,a=this.hostUpdater.selectOuterUpdater(n).selectScopeInfo(n.getScenePath()),o=e.textflow;if(!(!!t.hasLinkShape||t.isWrapText)){if("footer"===a.pack.footer_type||"header"===a.pack.footer_type)return a.pack.rect.width;var i=o.isTransposeCoor?a.pack.rect.height-t.top_padding-t.bottom_padding:a.pack.rect.width-t.left_padding-t.right_padding;return e.maxWidth=i,i}return o.isTransposeCoor?e.packCaps.height:e.packCaps.width}
