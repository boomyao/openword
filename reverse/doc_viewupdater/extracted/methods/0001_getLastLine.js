// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getLastLine#1
// range: 202165..202366

key:"getLastLine",value:function(e,t){var n=e.parent;if(!n)return null;var a=n.lines.findIndex((function(t){return t===e}));return a>0?n.lines[a-1]:t&&0!==t.lines.length?t.lines[t.lines.length-1]:null}
