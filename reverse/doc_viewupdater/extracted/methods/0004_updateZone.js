// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateZone#4
// range: 138654..139001

key:"updateZone",value:function(e,t){var n=t.bForceRenderChar,a=e.zones[e.zones.length-1],o=new y.a(t.dataStatus.data,a.typoRange.data),i=t.updatingZoneStatus||{};return t.bForceRenderChar=!1,At.a.initZone(i,e,t,o),At.a.processZone(a,i),At.a.endZone(a,i),t.bForceRenderChar=n,i.zoneExceed?(e.zoneExceed=!0,e.hasBrokenZone=!0,U.a.LineEnd):U.a.Pass}
