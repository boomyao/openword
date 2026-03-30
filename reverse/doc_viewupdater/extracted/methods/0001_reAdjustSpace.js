// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reAdjustSpace#1
// range: 56632..56936

key:"reAdjustSpace",value:function(e,t,n){var a=n,o=e.thisGlyphIterator,i=o.glyphGroup;if(i.isCharBox())return a;var r=o.width,s=o.minWidth;return r==s||t.papx.prop.getPropVal("kinsoku")||Se.a.typoIsLineBreakAfterOrHeadPunc(i.charCode,t)||Q.a.isTailPunc(i.charCode)&&(e.lineCompress.curWidth=s,a-=r-s),a}
