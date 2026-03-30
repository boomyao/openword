// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: resetSnippetLine#1
// range: 358709..359040

key:"resetSnippetLine",value:function(e,t){var n=t.updatingLine,a=t.updatingLineTop-n.rect.top;n.rect.offset(0,a),n.oldIsBrokenBefore=n.isBrokenBefore,n.isBrokenBefore=t.prevBrokenInfo&&t.prevBrokenInfo.brokenLines&&e.lines.length<=t.prevBrokenInfo.brokenLines.length,n.isBrokenBefore&&(n.prevLine=t.prevBrokenInfo.brokenLines[0])}
