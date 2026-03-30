// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getUsableHeightOfPack#9
// range: 424906..425317

key:"getUsableHeightOfPack",value:function(e){if(e.host.rowHeight&&e.host.rowHeight.exactly)return Number.MAX_SAFE_INTEGER;if(e.parent.diagCell||e.parent.isTranspose)return Number.MAX_SAFE_INTEGER;var t=this.hostUpdater.sceneUpdater,n=e.getScenePath(),a=t.rootScope(n),o=t.selectScopeInfo(n),i=t.selectHostAgent(o.pack).getUsableHeightOfPack(o.pack);return n.slice(a.to).forEach((function(e){i-=e.rect.top})),i}
