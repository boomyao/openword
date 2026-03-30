// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: actionExpectNextZone#1
// range: 123124..123470

key:"actionExpectNextZone",value:function(e,t){var n=t.getUpdatingZonePolicy();n.onChpxBegin&&n.onChpxBegin(e,t);var a=this.linkZone(e,t,n.makeZone(e,t));n.initZone(e,t,a);var o=this.onUpdateZoneBegin(e,t,a),i=n.updateZone(e,t);return this.onUpdatedZoneEnd(e,t,a,o),!a||a.typoRange.len<=0?(e.zones.pop(),U.b.LineEnd):i!=U.a.Pass?i:U.b.Checkpoint}
