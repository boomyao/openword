// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeSureFirstPack#1
// range: 277162..277553

key:"makeSureFirstPack",value:function(e){var t=e.mainpages&&e.mainpages[0];if(!t){t=this.makePack(e),e.mainpages=[t];var n=this.getSectionByPack(t);t.section=n,t.textflow=new Ln.a(n.sepx&&n.sepx.textFlow||0),this.hostUpdater.pendingAt(t,0)}var a=this.calcPackRect(e,0),o=!O.a.equal(t.rect,a);t.rect=a,t._calculateTransposedCoordination(),(e.conflicting||o)&&this.hostUpdater.pendingAt(t,0)}
