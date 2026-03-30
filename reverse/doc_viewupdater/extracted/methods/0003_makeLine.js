// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeLine#3
// range: 350401..350824

key:"makeLine",value:function(e,t){var n=t.prevRepeatInfo.repeatLines[e.lines.length].range.pos,a=this.getInnerTableLevel(),o=Object(An.b)(t.dataStatus.final,n,a);t.backupPos=t.dataStatus.pos,t.rowData=o[0],t.dataStatus.locate(n);var i=this.makeTableLine(e,t,o[0],o[1]);i.isRepeatHeaderRow=!0;var r=t.dataStatus.final.getPapx(t.backupPos).prop;return!i.isBrokenBefore&&r&&r.getPropVal("keep_next")&&(i.isKeepWithNext=!0),i}
