// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcTextboxRange#1
// range: 267948..268339

key:"calcTextboxRange",value:function(e,t){var n={},a=t;if(a.anchor&&a.anchor.body)n.pos=a.anchor.body.pos,n.len=a.anchor.body.len;else{var o=e.layer,i=a.shapeData;a.prevShape&&(i=o.getFirstShape(i));var r=i.private.textRange;if(!r){var s=i.private.clientData;r=s&&s.private.text&&s.private.text.private}var l=e.textboxs.rangeClass.findRangeByRefId(r.refId);n.pos=l.pos,n.len=l.len}return n}
