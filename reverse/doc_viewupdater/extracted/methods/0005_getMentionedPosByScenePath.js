// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getMentionedPosByScenePath#5
// range: 303214..303423

key:"getMentionedPosByScenePath",value:function(e){var t=-1,n=this.selectScopeInfo(e),a=n.host,o=n.pack,i=n.line;return i&&(t=o.lines.indexOf(i)),-1===t&&(t=o.lines.length),{viewPage:a,mainPack:o,lineIndex:t}}
