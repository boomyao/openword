// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropPages#3
// range: 456437..456967

key:"dropPages",value:function(e,t){var n=this,a=t.from,o=t.to;"number"!=typeof o&&(o=a+1);var i=this.pageFactory,r=e.layout_pages;r.slice(a,o).forEach((function(e){n.mobilePageUpdater.killPage(e)}));var s=r.splice(a,o-a);s.forEach((function(e){e._prevTable&&(e._prevTable._nextTable=e._nextTable,e._prevTable.tableWidth&&e._prevTable.width<e._prevTable.tableWidth.width&&(e._prevTable.tableWidth.expired=!0)),e._nextTable&&(e._nextTable._prevTable=e._prevTable),delete e._prevTable,delete e._nextTable,e.onDel(),i.freePage(e)}))}
