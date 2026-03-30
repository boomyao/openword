// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: doCompress#1
// range: 61026..61538

key:"doCompress",value:function(e,t,n){var a=n,o=Math.min(a,t.lineCompress.spaceMaxComSpace),i=0;(a-=o)>0&&(a-=i=Math.min(a,t.lineCompress.puncMaxComSpace));var r=0;a>0&&(r=a),o>0&&(this.doSpaceCompress(t,o),t.lineCompress.spaceMaxComSpace<0&&(t.lineCompress.spaceMaxComSpace=0)),i>0&&(this.doPuncCompress(t,i),t.lineCompress.puncMaxComSpace<0&&(t.lineCompress.puncMaxComSpace=0)),r>0&&(this.doOtherCompress(t,r),t.lineCompress.otherMaxComSpace<0&&(t.lineCompress.otherMaxComSpace=0)),this.addCurComOpToCache(t)}
