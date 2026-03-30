// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: extendHiddenBefore#1
// range: 46415..46634

key:"extendHiddenBefore",value:function(e,t,n,a){for(var o=a-1,i=t.makeGlyphAt(o);o>n&&this.isHiddenCanSkipGlyph(e,i);)--o,i.prev();return o==n&&this.isHiddenCanSkipGlyph(e,i)?(i.free(),!0):(e.lastGlyphIter.seek(o),!0)}
