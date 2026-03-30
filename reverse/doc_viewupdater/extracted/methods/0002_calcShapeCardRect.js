// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcShapeCardRect#2
// range: 442687..443146

key:"calcShapeCardRect",value:function(e,t){var n=e.anchor,a=t.data.shapeManager;e.size=a.getShapeInfo({shapeTreeType:0,shapeId:e.id,data:t.data}).rect.size;var o=e.drawingLayout,i=o?o.layoutRect:e.size,r=O.a.initByRawRect({left:0,right:i.width,top:0,bottom:i.height});e.setRect(r);var s=r.left-Ri(n.distanceLeft),l=r.top-Ri(n.distanceTop),p=r.right+Ri(n.distanceRight),u=r.bottom+Ri(n.distanceBottom);e.boundary={left:s,top:l,right:p,bottom:u},e.size=r.size}
