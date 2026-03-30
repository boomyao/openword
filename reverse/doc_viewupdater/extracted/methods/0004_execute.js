// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: execute#4
// range: 43905..44506

key:"execute",value:function(e,t,n){if(!t.bHangAnsiPunc&&!t.bHangAsiaPunc)return!1;if(e.hasPuncHang)return!1;if(t.charPos>t.textEnd)return!1;var a=t.thisGlyphIterator,o=a.glyphGroup;if(o.isCharBox()||o.isComplex())return!1;var i=n.getProps().chpx,r=Object(Pe.a)(i.getPropVal("east_asia_language"));if(n.document.settings.getFarEastLineBreakLevel()==E.c.TypoFarEastLineBreakLevelCustom&&xe.a.getPrimaryLangID(r)==Te.b&&!Se.a.typoIsLineBreakBefore(a.charCode,n))return!1;var s=n.document.settings.getFELineBreak11();return!!Q.a.isHangPunc(a.charCode,r,!1,s)&&(e.hasPuncHang=!0,t.hangPuncPos=t.ccp+1,!0)}
