// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushCoreRect#1
// range: 299668..300384

key:"pushCoreRect",value:function(e,t){var n=e.section,a=Object(B.j)(n.getPageWidth()),o=Object(B.j)(n.getPageHeight()),i=n.getOriginPageMargin(),r=e.gutterMargin,s=Object(B.j)(i.top+r.top),l=Object(B.j)(i.bottom+r.bottom),p=Object(B.j)(i.left+r.left),u=a-Object(B.j)(i.right+r.right),c=e.inner_rect,g=Ln.a.isTransposeCoor(n.getTextFlow());return e.header&&(s=s>=0&&!g?Math.max(s,e.header.rect.bottom):Math.abs(s)),e.footer&&(l=l>=0&&!g?Math.max(l,e.outer_rect.height-e.footer.rect.top):Math.abs(l)),e.inner_rect=O.a.initByRawRect({left:p,top:Math.abs(s),right:u,bottom:o-Math.abs(l)}),c&&(e.inner_rect.top>c.top?e.isMovingDown=!0:e.inner_rect.top<c.top&&(e.isMovingUp=!0)),e.conflicting||!O.a.equal(e.inner_rect,c)}
