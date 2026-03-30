// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: killScene#1
// range: 261926..262367

key:"killScene",value:function(e){if(e){var t=e.selectLayersByPack(e.pack);if(t)e.viewPage.layers.removeChild(t);var n=e.snippetPack.nextPack;n&&(e.snippetPack.nextPack=n.prevPack=null,n.host.outer.prevLine=null);var a=e.snippetPack.prevPack;a&&(e.snippetPack.prevPack=a.nextPack=null,e.outer.prevLine=null),this.primeHostAgent().packToolkit.lanePolicy.dropPacksInHost(e),e.hostPendings&&e.hostPendings.forEach((function(e){e.settled=!0}))}}
