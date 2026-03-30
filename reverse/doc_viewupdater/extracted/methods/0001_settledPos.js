// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: settledPos#1
// range: 154972..155361

key:"settledPos",value:function(e){var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]:{pos:0,len:0},n=arguments.length>2&&void 0!==arguments[2]?arguments[2]:null;if(!n){if(!e)return t.pos;n=e.calcBrokenInfo()}return n.brokenLines?n.brokenLines[0].range.begin:n.lastUnbrokenLine&&!n.lastUnbrokenLine.isRepeatHeaderRow?n.lastUnbrokenLine.range.end:e.lines.length?t.pos:t.pos+t.len}
