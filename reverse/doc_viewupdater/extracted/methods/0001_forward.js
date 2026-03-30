// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: forward#1
// range: 73907..74138

key:"forward",value:function(e,t){var n=arguments.length>2&&void 0!==arguments[2]&&arguments[2];e.charPos+=t,e.bLineCompressed&&!n&&(e.charPos=e.textEnd),e.canDoCompress()?e.minCharPos+=e.thisGlyphIterator.minWidth:e.minCharPos+=t}
