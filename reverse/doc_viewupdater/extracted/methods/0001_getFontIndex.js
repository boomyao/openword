// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getFontIndex#1
// range: 37665..38227

key:"getFontIndex",value:function(e,t){var n=void 0;switch(e.charClass){case X.a.CC_FarEast:n=t.getPropVal("font_name_asia_east");break;case X.a.CC_Ascii:n=t.getPropVal("font_name_ascii");break;case X.a.CC_Shared:var a=t.getPropVal("share_hint");a===Z.c?n=t.getPropVal("font_name_asia_east"):a===Z.a?n=t.getPropVal("font_name_complex"):a===Z.b&&(n=t.getPropVal("font_name_ftcbi"));break;case X.a.CC_NoFarEast:n=t.getPropVal("font_name_complex");break;case X.a.CC_Complex:n=t.getPropVal("font_name_ftcbi");break;default:n=t.getPropVal("font_name_ascii")}return n}
