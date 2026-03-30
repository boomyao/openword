// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: execute#8
// range: 50996..51818

key:"execute",value:function(e,t,n){var a=n.pos,o=t.thisGlyphIterator;if(!o)return!1;var i=o.glyphGroup;if(a==t.update_begin)return!i.isCharBox()&&Se.a.typoIsLineBreakAfter(o.charCode,n)&&(t.bWholeLineBack=!0),!1;if(!n.papx.prop.getPropVal("kinsoku"))return!1;if(i.isCharBox()||!Se.a.typoIsLineBreakAfter(o.charCode,n))return!1;var r=t.bWordWrap,s=void 0,l=a,p=t.update_begin;for(s=a-1;s>p;--s){var u=n.makeGlyphAt(s);if(i=u.glyphGroup,Ce.isHiddenCanSkipGlyph(t,u))u.free();else if(i.isCharBox()||!Se.a.typoIsLineBreakAfter(u.charCode,n)){if(r||!this.isCanSkipChar(u)){u.free();break}u.free()}else l=s,u.free()}if(s==p){var c=n.makeGlyphAt(s);!(i=c.glyphGroup).isCharBox()&&Se.a.typoIsLineBreakAfter(c.charCode,n)&&(l=s,t.bWholeLineBack=!0),c.free()}return a-l>0&&t.rollBack(n,a-l),l!=p&&Ce.extendHiddenBefore(t,n,p,l),!0}
