// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _createLayers#4
// range: 432938..433249

key:"_createLayers",value:function(e,t){var n=this.updaterFactory;return e.viewPage.layers||(e.viewPage.layers=n.makeLayers({parent:e.viewPage,viewPage:e.viewPage}),t.hostStatus.host===e.viewPage&&(this.layers=e.viewPage.layers)),this.layers||(this.layers=t.hostStatus.host.createLayersByPack(e,n)),this.layers}
