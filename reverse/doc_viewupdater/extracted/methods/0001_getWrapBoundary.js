// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getWrapBoundary#1
// range: 188428..188797

key:"getWrapBoundary",value:function(){if(this._wrapBoundary)return this._wrapBoundary;var e=this.rect,t=this.getWrapPoints();if(t.length){for(var n=t[0].x,a=t[0].x,o=t[0].y,i=t[0].y,r=1;r<t.length;r++)n=Math.min(n,t[r].x),a=Math.max(a,t[r].x),o=Math.min(o,t[r].y),i=Math.max(i,t[r].y);e=O.a.initByRawRect({left:n,top:o,right:a,bottom:i})}return this._wrapBoundary=e,e}
