// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pendingAt#1
// range: 183427..183679

key:"pendingAt",value:function(e,t){console.assert(!!e);var n=this.selectPackToolkit(e).packUpdater,a=e.lines.length,o=t;"number"!=typeof o&&(o=a),(o<0||a<o)&&console.error("logic error!"),n.dropLines(e,null,{from:o,to:o}),this.pendingToHost(e,e.host)}
