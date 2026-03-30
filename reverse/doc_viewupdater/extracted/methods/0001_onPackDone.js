// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onPackDone#1
// range: 88967..89315

key:"onPackDone",value:function(t){if(t.lastLine){var n=t.hostStatus.updatingPack;if(n&&0!==n.lines.length){var a=t.dataStatus,o=t.updatingLineStatus,i=a.pos,r=a.getProps().papx;a.locate(a.pos-1);var s=a.getProps().papx;a.rollback(i),(s&&r&&e._isMergeBorder(s,r)||!1)&&null!=o.paraBorder&&(t.lastLine.border.after_width=o.paraBorder.borderAfter)}}}
