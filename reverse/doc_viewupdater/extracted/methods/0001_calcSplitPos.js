// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcSplitPos#1
// range: 245007..245673

key:"calcSplitPos",value:function(e,t){var n=e.lines[e.lines.length-1],a=e.host.layers,o=this.getMetrixLocal2Parent(n,e.parent),i=this.translate(o,{left:n.rect.left,right:n.rect.right,top:n.rect.top,bottom:n.rect.bottom}),r=[];a&&a.collectWrapCardsByRect(i).forEach((function(e){r.push(e)}));var s=_a,l=n.rect.top;if(!r.length)return{splitType:s,posY:l};for(var p=Number.MAX_SAFE_INTEGER,u=Number.MIN_SAFE_INTEGER,c=!1,g=!1,h=0;h<r.length;++h){var d=r[h].boundaryRect;c=i.top<d.top&&i.bottom>=d.top,g=i.top<d.bottom&&i.bottom>=d.bottom,p=p>d.top?d.top:p,u=u<d.bottom?d.bottom:u}return p-=e.rect.top-1,u-=e.rect.top-1,c&&(s=wa,l=p),g&&(s=Ca,l=u),{splitType:s,posY:l}}
