// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: killScene#2
// range: 268781..268995

key:"killScene",value:function(e){var t=this.hostAgent.packToolkit.packUpdater,n=e.view.textboxCache;n&&n.remove(e.id),t.killPack(e.textbox_page),e.hostPendings&&e.hostPendings.forEach((function(e){e.settled=!0}))}
