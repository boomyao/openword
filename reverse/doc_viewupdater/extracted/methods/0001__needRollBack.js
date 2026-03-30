// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _needRollBack#1
// range: 48628..49131

key:"_needRollBack",value:function(e,t){if(!e.enableOfficialSingleWordNotMakeLine)return!1;var n=!1;if(t.subdocType!=c.MainText||t.papx.prop.getPropVal("nest_level")>0)return n;var a=["T2B","B2T"].includes(e.pack.textflow.corX);if(e.isOfficialModeForceNoLineBreak||a)return n;var o=t.pos-1;if(o<0)return n;var i=t.makeGlyphAt(o);if(this._nextGlyphIsParaEnd(i))n=!0;else{var r=i.glyphGroup,s=i.charCode;this._nextGlyphIsParaEnd(i)&&!r.isCharBox()&&!r.isSpec()&&Q.a.isPunc(s)&&(n=!0)}return i&&i.free(),n}
