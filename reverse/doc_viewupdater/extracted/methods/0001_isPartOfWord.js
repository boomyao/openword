// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: isPartOfWord#1
// range: 45521..46180

key:"isPartOfWord",value:function(e,t,n){var a=t.glyphGroup;if(a.isTab())return!1;if(a.chpx.getPropVal("asian_layout"))return!1;if(a.isComplex()&&a.isNeedWordBreaking())return!0;if(a.isGlyphComplex())return!0;if(E.e.TypoJustificationModeExpand===window.APP.data.doc.settings.getJustificationMode()&&this.isNoPartOfWord_ModeExpand(t.charCode))return!1;if(a.isMath()){var o=n.data.typoinfo.mathCache,i=t.position||t.posInBuff||a.pos,r=o.get(i);if(r)return!r.isOpText}var s=!1;return(a.isNormal()||Q.a.isNonBreakSpace(t.charCode)||a.isEmbedDrawing()&&a.isNeedWordBreaking()||a.isSpec()||a.isCharBox()||a.isZeroChar()||a.chpx.getPropVal("fit_text_id"))&&(s=!0),s}
