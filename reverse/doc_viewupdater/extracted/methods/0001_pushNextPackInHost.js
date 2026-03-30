// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushNextPackInHost#1
// range: 280350..280813

key:"pushNextPackInHost",value:function(e,t){var n=e.host,a=n.mainpages.indexOf(e),o=n.mainpages&&n.mainpages[a+1];if(!o){o=this.makePack(n),n.mainpages.push(o);var i=this.getSectionByPack(o,t);o.section=i,o.textflow=new Ln.a(i.sepx&&i.sepx.textFlow||0);var r=this.calcPackRect(n,a+1);return o.rect=r,o._calculateTransposedCoordination(),void this.hostUpdater.pendingAt(o,0)}var s=this.compatWithNextPack(e,o,t);!n.conflicting&&s||this.hostUpdater.pendingAt(o,0)}
