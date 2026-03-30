// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _splitRange#1
// range: 25199..25494

key:"_splitRange",value:function(e,t){for(var n=t||this.data.doc,a=[],o=e.pos+e.len,i=e.pos,r=-1;i<o;){var s=n.getSubDocType(i);if(-1==s)break;if(s!=r){r=s;var l=n.getSubDocRange(s);if(o<=l.pos+l.len){a.push({pos:i,len:o-i});break}var p=l.pos+l.len-i;a.push({pos:i,len:p}),i+=p}else++i}return a}
