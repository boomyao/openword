// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: selectScenePath#2
// range: 263641..263885

key:"selectScenePath",value:function(e){var t=this,n=this.pageUpdater,a=null,o=n.getHostLevelByScenePath(e[0]);return e.slice(1).find((function(e){if(o===t.getTableLevel())return!0;a=n.selectSceneUpdater(e,o),o+=a.getHostLevelByScenePath(e)}))}
