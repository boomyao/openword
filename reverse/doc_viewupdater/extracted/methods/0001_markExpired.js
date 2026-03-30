// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: markExpired#1
// range: 120895..121207

key:"markExpired",value:function(e){var t=e.getScenePath(),n=this.hostUpdater.sceneUpdater,a=this.hostUpdater.selectScopeInfo(t),o=void 0;for(e.renderInfo.expired=!0,a.host&&a.host.renderInfo&&(a.host.renderInfo.expired=!0);o=this.markSceneExpired(t,n);)t=o.getScenePath(),n=n.selectOuterUpdater(o).sceneUpdater}
