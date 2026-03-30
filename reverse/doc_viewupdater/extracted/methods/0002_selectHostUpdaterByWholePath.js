// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: selectHostUpdaterByWholePath#2
// range: 273038..273278

key:"selectHostUpdaterByWholePath",value:function(e){var t=this,n=this.getHostLevelByScenePath(e[0]),a=n,o=this;return e.slice(1).forEach((function(e){o=t.selectSceneUpdater(e,a),n=o.getHostLevelByScenePath(e),a+=n})),o.getHostUpdaterAt(n)}
