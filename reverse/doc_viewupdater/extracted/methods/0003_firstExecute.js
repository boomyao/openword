// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: firstExecute#3
// range: 47994..48625

key:"firstExecute",value:function(e,t,n){if(t.ccp<2||2==t.ccp&&t.bForceRenderChar)return!1;if(!this._needRollBack(t,n))return!1;if(void 0!==t.limitEnd&&n.pos>=t.limitEnd)return!1;var a=n.pos-1,o=n.makeGlyphAt(a),i=t.update_begin,r=!1,s=1;r||o.glyphGroup.isCharBox()||o.glyphGroup.isSpec()||!Q.a.isPunc(o.charCode)||s++;for(var l=0;a>i&&s;--a,o.prev())r=o.glyphGroup.isMath(),!we.isHiddenCanSkipGlyph(t,o)&&o.glyphGroup.isClusterStart()&&(--s,++l);return a===i?we.isPartOfWord(t,o,n)?(l++,t.bWholeLineBack=!0):(we.isHiddenCanSkipGlyph(t,o),a++):a++,o&&o.free(),a<n.pos&&t.rollBack(n,n.pos-a),l>0&&(t.isOfficialModeLineBreak=!0),l>0}
