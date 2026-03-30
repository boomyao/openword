// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: markSceneExpired#1
// range: 120664..120892

key:"markSceneExpired",value:function(e,t){var n=t.getHostLevelByScenePath(e),a=void 0;for(--n;n>=0;--n)(a=t.getHostUpdaterAt(n).selectScopeInfo(e)).pack.renderInfo.expired=!0,a.host.renderInfo.expired=!0;return a&&a.host.outer}
