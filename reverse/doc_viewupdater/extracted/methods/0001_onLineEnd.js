// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLineEnd#1
// range: 44509..44941

key:"onLineEnd",value:function(e,t,n){if(!e.hasPuncHang)return!1;if(e.hasPuncHang&&e.isLineBroken&&t.hangPuncPos>1&&t.ccp>2&&t.justifmode!==E.e.TypoJustificationModeExpand){for(var a=void 0,o=t.ccp,i=1;o>=t.hangPuncPos&&(a=n.makeGlyphAt(n.pos-i));--o){var r=n.document.settings.getFELineBreak11();if(o==t.hangPuncPos&&!Q.a.isDefaultHangPunc(a.charCode,r))return a.free(),!1;++i,a.free()}e.isLineBroken=!1,t.rollBack(n,i-1)}return!0}
