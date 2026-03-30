// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcTableWidth#1
// range: 345599..345954

key:"calcTableWidth",value:function(e,t,n){var a=this,o=Object(An.c)(t.dataStatus.document,n.range.begin,this.getInnerTableLevel());if(!o)return console.error("[calcTableWidth] can not find table"),0;var i=void 0,r=void 0;return o.rows.forEach((function(e){var t=a.makeRgdxa(e);i=i?Math.min(i,t[0]):t[0],r=r?Math.max(r,t[t.length-1]):t[t.length-1]})),r-i}
