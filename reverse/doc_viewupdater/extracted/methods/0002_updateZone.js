// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateZone#2
// range: 128742..129146

key:"updateZone",value:function(e,t){var n=t.textEnd-t.minCharPos,a=t.dataStatus.chpx.prop.getPropVal("fit_text"),o=Object(B.j)(a);if(!(n<o&&e.zones.length>1)){var i=t.charPos,r=t.minCharPos,s=e.zones[e.zones.length-1],l=this.initZoneStatus(e,t);return s.fitTextWidth=o,At.a.processZone(s,l),At.a.endZone(s,l),t.charPos=i+o,t.minCharPos=r+o,t.maxScanPos=Math.max(t.dataStatus.pos,t.maxScanPos),U.a.Pass}}
