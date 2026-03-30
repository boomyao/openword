// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: compatWithNextPack#2
// range: 280816..281249

key:"compatWithNextPack",value:function(e,t,n){for(var a=e.rect.bottom,o=this.getPrevPack(e);o&&o.section===e.section&&o.rect.top==e.rect.top;)a=o.rect.bottom>a?o.rect.bottom:a,o=this.getPrevPack(o);if(t&&t.lines&&t.lines.length){var i=e&&e.lines[e.lines.length-1],r=t.lines[0];return n.packUpdater.settledPos(e)==t.lines[0].range.begin&&t.rect&&Math.round(t.rect.top)==Math.round(a)&&i&&!i.isBrokenAfter&&!r.isBrokenBefore}return!1}
