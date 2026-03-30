// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: fillPackInSection#1
// range: 279578..279897

key:"fillPackInSection",value:function(e,t){var n=e.host,a=this.makePack(n),o=n.mainpages.indexOf(e);o==n.mainpages.length-1?n.mainpages.push(a):n.mainpages.splice(o+1,0,a),a.section=t,a.textflow=new Ln.a(t.sepx&&t.sepx.textFlow||0);var i=this.calcPackRect(n,o+1);return a.rect=i,a._calculateTransposedCoordination(),a}
