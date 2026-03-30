// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _commitShapes#1
// range: 240694..241186

key:"_commitShapes",value:function(e,t,n){var a=this;this.shapeInfos.forEach((function(o){var i=o.shape,r=o.relativeInfo;if(!a.notLayoutInCellPolicy.commit(e,t,o,n)){var s=i.rect,l=s.top,p=s.left,u=s.right,c=s.bottom;o.oldRect={top:l,left:p,right:u,bottom:c},ha.adjustShapeCardRect(i,r),a.notAllowoverPolicy.commit(i),a._attachShape(e,t,i),e.host.conflicting=!0,(o.isNew||l!==i.rect.top||p!==i.rect.left)&&(o.isChanged=!0),n&&n(o),i.renderInfo&&(i.renderInfo.moved=!0)}})),this.shapeInfos=[]}
