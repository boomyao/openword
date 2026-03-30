// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getLineLeft#1
// range: 211918..212103

key:"getLineLeft",value:function(e,t){if(!e)return 0;var n=0;switch(t){case"L2R":n=(e.beforeIndent||0)+Math.abs(e.hangIndent||0);break;case"R2L":n=e.afterIndent||0}return e.rect.left-n}
