// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _getRepeatHeaderInfoInPack#1
// range: 289824..290195

key:"_getRepeatHeaderInfoInPack",value:function(e,t,n,a,o){if(0!==e.lines.length&&t){for(var i=0,r=e.lines.length-1;r>=0;r--){var s=e.lines[r],l=a.getTapx(s.range.end-1);if(!l.prop||Object(An.g)(t,l)){n.isOver=!0;break}s.isHeaderRow&&Va.l(this.document,l.begin,t.begin,o)&&(n.repeatLines.unshift(s),i++,n.totalHeight+=s.rect.height)}n.isAllRepeatLine=e.lines.length===i}}
