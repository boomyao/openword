// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: load#7
// range: 298890..299344

key:"load",value:function(e,t,n){var a=this,o=this.primeHostAgent().packToolkit.lanePolicy;return this.pushCoreRect(e,n),e.mainpages=[],t.mainpages.forEach((function(t){var i=o.makePack(e);e.mainpages.push(i),a.primeHostAgent().load(i,t);var r=t.packRange||i.range;if(r){var s=r.pos,l=r.len;i.packRange=new Mn(s,s+l,i),n.view.attachPack(i)}i.brokenInfo=i.calcBrokenInfo()})),e.mainpages.length&&(e.conflicting=!0,this.pendingToHost(e.mainpages[0],e)),!0}
