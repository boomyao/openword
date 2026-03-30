// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pendingByOutdatedRange#1
// range: 14702..15016

key:"pendingByOutdatedRange",value:function(e){e.lines=e.lines.concat(this.view.collectTextLines(e,(function(e,t){return d.b.strictIntersectTest(e,t)&&!t._node.line.isMoc}))),(e.hostUpdater=this.guessHostUpdater(e))&&(this.makesureOutdatedInfo(e),this.pendingByOutdatedAndResumeInfo(e,this.resumeByLookaheads(e)))}
