// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: endLine#1
// range: 82267..83046

key:"endLine",value:function(e,t){var n=t.dataStatus;t.rollBack=function(n,a){t.ccp-=a;for(var o=a;o>0;){var i=e.zones[e.zones.length-1];if(!i)break;i.typoRange.len<=o?((o-=i.typoRange.len)<=0&&n.locate(i.getDataRange().pos),e.zones.pop()):(i.rollBack(o,n),o=0)}t.thisGlyphIterator=n.glyphIterator,t.lastGlyphIter.seek(n.pos-1)},qe.updateTabGlyph(t),_e.onLineEnd(e,t,n);var a=0;!n.isDataEnd&&!e.isLineBroken&&t.ccp>0&&!e.zoneExceed&&(a=this.dealLineRule(e,t,n),a+=this._lineEndHideCharFallBack(e,t,n)),e.isOfficialModeLineBreak=t.isOfficialModeLineBreak,t.lineCompress.bForbidCompress||He.onLineEnd(t,e,a),e.lineMdInfo=t.lineMdInfo;var o=n.pos;e.range.reset(t.update_begin,o),e.textWidth=t.charPos+(e.after_indent||0),Ne.calcHeight(e,t,n),t.lastGlyphIter&&t.lastGlyphIter.free()}
