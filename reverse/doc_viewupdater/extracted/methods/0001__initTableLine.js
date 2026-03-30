// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _initTableLine#1
// range: 341598..342084

key:"_initTableLine",value:function(e,t,n){if(n.isBrokenBefore=!n.isRepeatHeaderRow&&t&&t.brokenLines&&e.length<=t.brokenLines.length,n.isBrokenBefore){var a=t.brokenLines[e.length-1];n.tablecells.forEach((function(e,t){var n=a.tablecells[t];if(n&&e.cell_page&&n.cell_page){e.cell_page.prevPack=n.cell_page,n.cell_page.nextPack=e.cell_page;var o=e.cell_page.prevPack.rect,i=o.top,r=o.left;e.cell_page.rect.updateByOrigin(r,i),e.cell_page.rect.updateByWidth(e.cell_page.rect.width)}}))}}
