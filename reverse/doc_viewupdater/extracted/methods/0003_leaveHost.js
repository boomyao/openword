// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: leaveHost#3
// range: 262945..263403

key:"leaveHost",value:function(e,t){this.mixin_DOCSceneUpdater_leaveHost(e,t);var n=e.outer,a=new sa(n),o=n?n.parent:null;ba.calcCardOffset(e,a,o?o.textflow:null),ba.calcCardRect(e,a),ba.adjustPackByCard(e);var i=e.snippetPack,r=i.lines[i.lines.length-1];r&&(r.isBrokenAfter||r.range.end<e.outer.range.end)?e.outer.isBrokenAfter=!0:e.outer.isBrokenAfter=!1,this.breakNextPack(e),t.outerStartFromScratch||this.compatWithMemento(e,t)||this.onInnerChanged(e,t)}
