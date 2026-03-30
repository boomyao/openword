// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: queryRange#1
// range: 20855..21122

key:"queryRange",value:function(){var e=this.document.subdocs[c.MainText],t=this.document.concernRanges[0];if(this.data.glyphpool.isQuerying||e.getTextSize()<=t.len)return!1;this.data.api.queryRangeAsync({gcpCurrent:t.len,length:Math.min(5e3,e.getTextSize()-t.len)})}
