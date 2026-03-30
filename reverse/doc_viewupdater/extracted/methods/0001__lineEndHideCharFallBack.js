// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _lineEndHideCharFallBack#1
// range: 86453..86757

key:"_lineEndHideCharFallBack",value:function(e,t,n){for(var a=t.ccp-1,o=n.makeGlyphInLineAt(t.ccp-1,e);a>=0&&(!o.glyphGroup||o.glyphGroup.isMath()||Ce.isHiddenCanSkipGlyph(t,o));--a,o.prev());if(o&&o.free(),a<t.ccp-1){if(t.forceRenderChar&&a<0)return 0;var i=t.ccp-a-1;return t.rollBack(n,i),i}return 0}
