// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getMentionedPosByScenePath#9
// range: 416785..417030

key:"getMentionedPosByScenePath",value:function(e){var t=-1,n=this.selectScopeInfo(e),a=n.host,o=n.pack,i=n.line;return o||console.error("get mentioned pos",e),i&&(t=o.lines.indexOf(i)),-1===t&&(t=o.lines.length),{viewPage:a,pack:o,lineIndex:t}}
