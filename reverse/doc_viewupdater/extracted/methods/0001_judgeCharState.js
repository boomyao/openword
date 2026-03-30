// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: judgeCharState#1
// range: 135473..135839

key:"judgeCharState",value:function(e,t){var n=e.dataStatus;if(n.papx.prop.getPropVal("kinsoku"))if(Q.a.isHeadPunc(t)){if(46!==t&&Q.a.isTailPunc(t))return zt}else if(46!==t&&Q.a.isTailPunc(t))return Vt;var a=n.papx.prop.getPropVal("word_wrap"),o=n.glyphIterator.glyphGroup.charInfo;return!a&&(o.isAlpha||o.isNum||o.isDigit||o.isArabic)?Q.a.isNormalSpace(t)?jt:Wt:Zt}
