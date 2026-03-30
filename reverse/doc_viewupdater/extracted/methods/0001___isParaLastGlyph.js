// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: __isParaLastGlyph#1
// range: 112324..112521

key:"__isParaLastGlyph",value:function(e){var t=e.papx.pos+e.papx.len;if(e.pos>=t-2)return!0;for(var n=e.makeGlyphAt(e.pos),a=0;a<=2&&n.position<t;)n.isVisible()&&++a,n.next();return n.free(),a<=2}
