// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getLineRect#1
// range: 211414..211915

key:"getLineRect",value:function(e){var t=this.textflow.corX,n=this.pack.rect;switch(t){case"T2B":var a=n.left,o=n.right,i=n.top;return new Fn.a({left:a,top:i,right:o,bottom:i});case"B2T":var r=n.left,s=n.right,l=n.bottom;return new Fn.a({left:r,top:l,right:s,bottom:l})}var p=this.pack.parent,u=ia.a.transvertPositionFromNode2Target(this.pack,p),c=u.x+e.rect.left,g=u.y+(void 0!==e.originTop?e.originTop:e.rect.top),h=c+e.rect.width,d=g+e.rect.height;return new Fn.a({left:c,top:g,right:h,bottom:d})}
