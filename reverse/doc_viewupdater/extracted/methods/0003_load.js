// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: load#3
// range: 146955..147229

key:"load",value:function(e,t){var n=this;return e.lines=t.lines.map((function(t){var a=n.selectLinePolicyByLine(t),o=null;if(a.load)o=a.makeLine(e,{}),a.load(o,t);else{var i=n.selectLinePolicyByLine({layoutType:rn.c.TextLine});o=i.makeLine(e,{}),i.load(o,t)}return o})),!0}
