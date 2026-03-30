// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pendingByOutdatedField#1
// range: 15019..15490

key:"pendingByOutdatedField",value:function(e){var t=e.getRange(),n={begin:t.pos,end:t.pos+t.len,lines:[]},a=n.lines.concat(this.view.collectTextLines(n)),o=e.host?e.host.viewPage.section:this.view.layout_pages[0].section;a.forEach((function(t){"SECTIONPAGES"==e.getType()?t.viewPage.section===o&&n.lines.push(t):n.lines.push(t)})),(n.hostUpdater=this.guessHostUpdater(n))&&(this.makesureOutdatedInfo(n),this.pendingByOutdatedAndResumeInfo(n,this.resumeByLookaheads(n)))}
