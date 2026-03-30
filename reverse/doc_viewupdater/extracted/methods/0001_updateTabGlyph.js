// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateTabGlyph#1
// range: 32699..33498

key:"updateTabGlyph",value:function(e){var t=function(e){return Object(B.j)(Math.floor(Object(B.f)(e)))};if(e.lastTabGlyph){var n=e.lastTabCaps.tabEndPos-e.lastTabPos,a=Math.max(0,t(e.textEnd-e.charPos)),o=t(e.charPos)-e.lastTabPos;switch(e.lastTabCaps.code){case se.a:n=Math.min(a,Math.max(0,n-(o>>1)));break;case se.d:n=Math.max(0,n-o);break;case se.b:e.firstDecimalPos!==pe?o=e.firstDecimalPos-e.lastTabPos:(a=Math.max(0,t(e.textEnd-e.charPos)),o=t(e.charPos-e.lastTabPos)),n=Math.min(a,Math.max(0,n-o))}n<0&&(n=0);var i=e.lastTabGlyph.glyphBuff.getMi(e.lastTabGlyph.position);return i.setFixedWidth(n),i.shared&&delete(i=i.clone()).shared,i.leadingChar=e.lastTabCaps.leadingChar,e.lastTabGlyph.typomi=i.clone(),e.lastTabGlyph.typomi.setFixedWidth(n),e.charPos+=n,e.lastTabGlyph=null,!0}return!1}
