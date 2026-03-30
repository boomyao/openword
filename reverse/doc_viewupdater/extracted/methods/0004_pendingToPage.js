// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pendingToPage#4
// range: 417132..417528

key:"pendingToPage",value:function(e,t){var n=this;this.viewUpdater.schedulerUpdateTask();var a=e.host.viewPage.pagePendings,o=this.selectScenePath(t),i=this.getMentionedPosByScenePath(o),r=a.findIndex((function(e){var a=e.pack.getWholePath(),o=n.compareMentionedPos(n.getMentionedPosByScenePath(n.selectScenePath(a)),i);return 0!==o?o<0:a.length<t.length}));-1===r&&(r=a.length),a.splice(r,0,e)}
