// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reProcessCurGlyph#1
// range: 76556..77032

key:"reProcessCurGlyph",value:function(e,t,n,a,o){t.curCharRealWidth=a;var i=a-n.width;0!=i&&He.updateLineMdInfo(t,i,n,t.ccp),t.lineCompress.lastNotSpaceGlyph.seekIt(t.thisGlyphIterator),t.bLineCompressed=!0;var r=t.lastGlyphIter;r&&r.glyphGroup.isFarEast()&&(o.papx.prop.getPropVal("kinsoku")&&!r.glyphGroup.isCharBox()&&Q.a.isHeadPunc(r.charCode)||(t.lineCompress.bPrevPrevIsCNJudgeNextCom=!0),Q.a.isTailPunc(r.charCode)&&(t.lineCompress.bPrevPrevIsFETailPunc=!0));return!0}
