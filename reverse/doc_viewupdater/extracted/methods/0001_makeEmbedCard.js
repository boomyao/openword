// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeEmbedCard#1
// range: 209211..209739

key:"makeEmbedCard",value:function(t,n,a,o){var i={begin:t.begin,end:t.end},r=n.data.doc,s=r.getSubDocType(t.begin),l=r.getEmbedDrawing(t.begin).shapeTreeType,p=new na.a({range:i,anchor:t,subDocType:s,shapeTreeType:l,viewPage:a.viewPage,line:a});return p.initTextbox(),p.has_textbox&&(p.updater=o.getTextboxUpdater(),p.updater.pendingToHost(p.textbox_page,p),p.updater.updateTextBox(n,p)),p.isGroup&&p.childShapes&&p.childShapes.forEach((function(t){e.updateShapeTextbox(t,o,n)})),p.updateInnerBoundary(),p.startFetchingImg(),p}
