// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectWrapCards#2
// range: 327705..328538

key:"collectWrapCards",value:function(e,t,n,a,o){var i=ot.a.getMatrixLocal2Parent(e,e.parent).clone().invert(),r=t.selectLayersByPack(e),s=t.decorativePage&&t.decorativePage.selectLayersByPack(e)||null,l=[],p=n.top,u=n.bottom,c=function(t){t.collectWrapCardsByRect(n).forEach((function(t){var r=ot.a.transformRect(i,t.getWrapBoundary());if(r.intersect(e.rect)){if(a)if(0===t.visualRotation&&(r.top>=n.bottom||r.bottom<=n.top)){var s=t.shapeProperty&&t.shapeProperty.outline&&t.shapeProperty.outline.width;if(s&&Object(B.i)(Object(To.b)(s))<2.25)return}var c=window.APP.data.doc.settings.getLayoutAutoShapesAsWord97();if(0!==r.height||!c){switch(t.wrap_mode){case at.c:case at.f:n.top=p,n.bottom=u;break;case at.e:case at.d:n.top=o.top,n.bottom=o.bottom}O.a.intersects(n,t.getWrapBoundary())&&l.push(t)}}}))};return s&&c(s),r&&c(r),l}
