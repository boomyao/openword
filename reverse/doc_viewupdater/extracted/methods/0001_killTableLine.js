// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: killTableLine#1
// range: 191517..191991

key:"killTableLine",value:function(e){var t=e.viewPage.layers,n=null,a=this.primeHostAgent().packToolkit.lanePolicy;e.tablecells.forEach((function(e){if(e.cell_page){var t=e.cell_page.nextPack;t&&(e.cell_page.nextPack=t.prevPack=null);var n=e.cell_page.prevPack;n&&(e.cell_page.prevPack=n.nextPack=null)}})),e.tablecells.forEach((function(e){a.dropPackOfCell(e),(n=e.layers)&&t.removeChild(n)})),e.hostPendings.forEach((function(e){e.settled=!0})),e.view.detachTableLine(e)}
