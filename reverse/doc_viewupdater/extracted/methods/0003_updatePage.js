// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updatePage#3
// range: 271904..272100

key:"updatePage",value:function(e,t){this.enterPage(e,t);for(var n=e.pagePendings;n.length>0;){var a=n.pop();if(!a.settled){var o=a.host;a.hostUpdater.updateHost(o,t)}a.free()}this.leavePage(e,t)}
