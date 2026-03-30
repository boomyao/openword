// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateLine#3
// range: 329643..330104

key:"updateLine",value:function(e,t){var n={dataStatus:t.dataStatus,rowData:t.rowData,startFromScratch:!0,lastLineIsBrokenAfter:e.lines.length>1&&t.lastLine.isBrokenAfter,enterHostStatus:t.hostStatus.enterHostStatus,enterFromeTable:t.hostStatus.outerEnterFromeTable},a=t.updatingLine;this.initTableLine(e,t,a);var o=this.getInnerUpdater();this.pendingToTableLine(a,o),o.updateHost(a,n),this.onTableLineEnd(a,n),n.dataStatus.locate(a.range.end),delete t.rowData}
