// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: fetchFitTextRange#1
// range: 129372..129881

key:"fetchFitTextRange",value:function(e){for(var t=e.chpx.prop.getPropVal("fit_text_id"),n=e.document.getDataLogic("final"),a=e.papx.pos+e.papx.len,o=e.pos,i=e.pos,r=i,s=0;i<a;){e.nextToPos(i);var l=e.glyphIterator.glyphGroup;if(l.isHidden())i=l.pos+l.len;else{var p=e.chpx;if(p.prop.getPropVal("fit_text_id")!==t)break;if(1===l.len&&p.prop.getPropVal("special")){var u=n.getChar(l.pos).charCodeAt(0);if(this.isSeperatorChar(u))break}r=i=l.pos+l.len,s+=l.len}}return e.locate(o),{pos:o,len:r-o,visibleLen:s}}
