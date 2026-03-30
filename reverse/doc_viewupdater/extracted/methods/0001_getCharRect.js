// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getCharRect#1
// range: 210646..211411

key:"getCharRect",value:function(e){var t=this.line,n=this.textflow,a=n.corX,o=n.isReverseLine,i=this.pack.rect,r=i.top,s=i.right,l=i.bottom,p=i.left;switch(a){case"T2B":var u=o?p+t.rect.top:s-t.rect.top;return new Fn.a({left:u,right:u,top:r,bottom:l});case"B2T":var c=p+t.rect.top;return new Fn.a({left:c,right:c,top:r,bottom:l})}var g=e.begin-1;if(t){var h=this.pack.parent,d=ia.a.transvertPositionFromNode2Target(t,h);t.composeProcess&&t.composeProcess(!0,d),t.isUpdateRequired=!0;var y=t.glyphGroupInfos;if(y&&y.length>0)for(var f=t.range.pos,v=0,k=y.length;v<k;++v){var m=y[v];if(g<m.endOffset+f){var P=g-m.beginOffset-f,b=m.x,T=m.y;if(P>0&&m.widths)for(var x=m.widths,S=0;S<P;++S)b+=x[S];return new Fn.a({left:b,right:b,top:T,bottom:T})}}}return this.colRect}
