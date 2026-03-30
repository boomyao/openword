// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: checkFootnotesNum#1
// range: 311033..311378

key:"checkFootnotesNum",value:function(e,t){var n=this,a=[];e.mainpages.forEach((function(e){e.footnotes&&e.range&&a.push(e.range)}));var o=window.APP.data.doc.notesRefNumManager.checkNum(e,a);return o&&o.length?(Object(ze.f)(o).forEach((function(e){var t={begin:e.pos,end:e.pos+e.len,lines:[]};n.viewUpdater.pendingByOutdatedRange(t)})),to):no}
