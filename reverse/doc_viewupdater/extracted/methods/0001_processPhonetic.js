// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: processPhonetic#1
// range: 170949..171550

key:"processPhonetic",value:function(e,t,n){var a=this,o=e.dataStatus.glyphpool.glyphBuff.getBuffs(),i=n.pos,r=n.pos+n.len,s={},l=parseInt(t.jc);if(Number.isInteger(l)?s.algin=l:s.algin=0,t.hps){var p=parseInt(t.hps);if(Number.isInteger(p)){var u=p/2*4/3;s.fontSize=u.toString()}else s.fontSize="1"}else{var c=e.dataStatus.glyphIterator.glyphGroup;s.fontSize=c.font.fontSize}return s.fontFamily=t.font,o.size<r&&(e.dataStatus.locate(r),e.dataStatus.locate(i)),o.forEach(i,r,(function(e,t,n){if(t[n]){var o=t[n].mi,i=a.charMeasure.getCharManorWithMeasure(t[n].char,s).width;o&&o.setFixedWidth(i)}})),s}
