// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: forcedToAcceptUpdatingLine#3
// range: 281252..281705

key:"forcedToAcceptUpdatingLine",value:function(e,t){if(e.footnotes&&e.footnotes.prevSettled&&e.footnotes.prevSettled.length)return!1;if(e.lines.length<=1&&e===e.host.mainpages[0])return!0;if(e.lines.length>1&&t.prevRepeatInfo&&t.prevRepeatInfo.repeatLines.length>0){for(var n=!0,a=0;a<e.lines.length-1;a++){if(!e.lines[a].isRepeatHeaderRow){n=!1;break}}return n}return!e.lines.some((function(e){return e.layoutType!==S.c.TextLine||0!==e.rect.height}))}
