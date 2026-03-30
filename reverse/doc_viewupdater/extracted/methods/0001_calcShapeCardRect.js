// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcShapeCardRect#1
// range: 218712..219279

key:"calcShapeCardRect",value:function(t,n){var a=t.anchor,o=e.getWidth(a,n),i=e.getHeight(a,n),r=void 0;if(a.shapeData.hasArtWord&&(t.isAutoSize||!t.isWrapText)&&(r=window.APP.data.shapeManager.shapeMap.getTextRect(t.shape_tree_type,t.id))){var s=O.a.initByDocRect(r),l=a.shapeData.padding;o=s.width+ga(l.leftPadding+l.rightPadding+a.effectExtentLeft+a.effectExtentRight),i=s.height+ga(l.topPadding+l.bottomPadding+a.effectExtentTop+a.effectExtentBottom)}var p=O.a.initByOriginAndSize({x:0,y:0},{width:o,height:i});return t.setRect(p),t.sizeFromAnchor=p.size,t.rect}
