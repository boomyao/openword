// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updatePage#6
// range: 410018..410382

key:"updatePage",value:function(e,t){if(!this.isInRevisionHiddleNote(t)){e.page.isMoc&&(this.killPage(e),delete e.page.isMoc),this.enterPage(e,t);for(var n=e.pagePendings,a=!1;n.length>0;){var o=n.pop();if(!o.settled){var i=o.host;o.hostUpdater.updateHost(i,t),a=!0}o.free()}return t.hasUpdate=a,this.leavePage(e,t),a}this.updatePageForRevisionHiddleNoteBody(e,t)}
