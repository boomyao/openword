// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getUsableHeightOfPack#7
// range: 323963..324623

key:"getUsableHeightOfPack",value:function(e){if(e.host.rowHeight&&e.host.rowHeight.exactly)return Number.MAX_SAFE_INTEGER;if(e.host.isHeaderRow||e.host.isRepeatHeaderRow)return Number.MAX_SAFE_INTEGER;if(e.parent.diagCell||e.parent.isTranspose)return Number.MAX_SAFE_INTEGER;if(e.host.cantSplit&&(1!=e.host.layer||window.APP.data.doc.compatMode<15))return Number.MAX_SAFE_INTEGER;var t=this.hostUpdater.sceneUpdater,n=e.getScenePath(),a=t.rootScope(n),o=t.selectScopeInfo(n),i=t.selectHostAgent(o.pack);if(!i.isAllowTableBreak())return Number.MAX_SAFE_INTEGER;var r=i.getUsableHeightOfPack(o.pack);return n.slice(a.to).forEach((function(e){r-=e.rect.top})),r}
