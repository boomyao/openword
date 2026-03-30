// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: intersect#1
// range: 188215..188425

key:"intersect",value:function(e,t){var n=e.left,a=e.top,o=e.right,i=e.bottom,r=new Fn.a(this.rect);return t&&(r.left-=t.x,r.right-=t.x,r.top-=t.y,r.bottom-=t.y),!(r.right<=n||r.bottom<=a||o<=r.left||i<=r.top)}
