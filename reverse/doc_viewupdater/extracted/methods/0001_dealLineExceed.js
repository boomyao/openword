// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dealLineExceed#1
// range: 75540..75920

key:"dealLineExceed",value:function(e,t,n,a){var o=!1;if(o||t.lineCompress.bForbidCompress||this.processCharEx(e,t,n,a)&&(o=!0),!o&&_e.execute(e,t,n)&&(o=!0),!o&&E.d.Typo_GridMode_SnapText!=t.gridMode){var i=0,r=t.thisGlyphIterator;i=t.lineCompress.bForbidCompress&&Q.a.isTailCompressPunc(r.charCode)?r.width:r.mi.lineTailWidth,Object(N.e)(t.charPos+i,t.textEnd)||(o=!0)}return o}
