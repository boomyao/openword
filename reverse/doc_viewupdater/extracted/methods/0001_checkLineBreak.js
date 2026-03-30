// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: checkLineBreak#1
// range: 69978..70361

key:"checkLineBreak",value:function(e){if(e.curPapx){if(e.dataStatus.papx!=e.curPapx&&e.lineUpdater.packUpdater.selectLinePolicy){var t=e.lineUpdater.packUpdater.selectLinePolicy(e.pack,e.packStatus)!=e.packStatus.getUpdatingLinePolicy();if(t){var n=e.lastGlyphIter.glyphGroup;n.isRevisionHidden()&&n.isParaBreak()&&e.maxScanPos--}return t}}else e.curPapx=e.dataStatus.papx;return!1}
