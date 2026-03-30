// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: adjustShapeCardRect#1
// range: 219282..220129

key:"adjustShapeCardRect",value:function(t,n){var a=t.anchor,o=t.rect,i=o.left,r=o.top,s=t.rect,l=s.width,p=s.height;if(t.offset(-i,-r),i=e.getLeft(a,n,l),r=e.getTop(a,n,p),t.needAlignToOriginCenter)i=i+t.originWidth/2-l/2,r=r+t.originHeight/2-p/2;else if(t.needAdjustForRotate90){var u=i+t.originWidth/2,c=r+t.originHeight/2;i=u-t.originHeight/2+p/2-l/2,r=c-t.originWidth/2+l/2-p/2}t.offset(i,r),0!==t.rotation&&(t.layoutRect=new O.a({raw_rect:t.rect}),Object(Ze.b)(t.rotation,t.layoutRect));var g=t.rect,h=g.left+(t.innerBoundary?t.innerBoundary.left:0),d=g.top+(t.innerBoundary?t.innerBoundary.top:0),y=h+(t.innerBoundary?t.innerBoundary.width:g.width),f=d+(t.innerBoundary?t.innerBoundary.height:g.height);t.boundary={left:h-ga(a.distanceLeft),top:d-ga(a.distanceTop),right:y+ga(a.distanceRight),bottom:f+ga(a.distanceBottom)},t.upper=n.upper}
