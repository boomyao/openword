// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeEmbedCard#2
// range: 444667..445389

key:"makeEmbedCard",value:function(t,n,a,o){var i={begin:t.begin,end:t.end},r=n.data.doc,s=r.getSubDocType(t.begin),l=r.getEmbedDrawing(t.begin).shapeTreeType,p=Oi.a.getInstance(),u=new na.a({range:i,anchor:t,subDocType:s,shapeTreeType:l,viewPage:a.viewPage,line:a});u.size=p.getShapeInfo({shapeTreeType:l,shapeId:u.id,data:n.data}).rect.size;var c=u.drawingLayout,g=c?c.layoutRect:u.size;return u.setShapeSize(g),u.initTextbox(),u.has_textbox&&(u.updater=o.getTextboxUpdater(),u.updater.pendingToHost(u.textbox_page,u),u.updater.updateTextBox(n,u)),u.isGroup&&u.childShapes&&u.childShapes.forEach((function(t){e.updateShapeTextbox(t,o,n)})),u.updateInnerBoundary(),Mi(u,a.rect.right-a.textStart()),u.startFetchingImg(),u}
