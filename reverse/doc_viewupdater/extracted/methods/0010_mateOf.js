// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: mateOf#10
// range: 282941..283233

key:"mateOf",value:function(e,t){var n=t.dataStatus.document.fields,a=t.dataStatus.pos,o=n.getField(a);if(o&&"MACROBUTTON"==o.type){var i=t.dataStatus.document,r=this.getField(i,t.dataStatus.pos),s=i.getDataLogic("final").getText(r.pos,r.len);if(this.getResult(s).length>=1)return!0}return!1}
