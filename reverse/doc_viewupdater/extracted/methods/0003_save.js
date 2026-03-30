// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: save#3
// range: 146708..146952

key:"save",value:function(e,t){var n=this,a=!1;return t.lines=e.lines.map((function(e){var t={},o=n.selectLinePolicyByLine(e);if(o.save)a|=o.save(e,t);else{var i=n.selectLinePolicyByLine({layoutType:rn.c.TextLine});a|=i.save(e,t)}return t})),a}
