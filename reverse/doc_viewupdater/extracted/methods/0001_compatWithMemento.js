// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: compatWithMemento#1
// range: 192199..192606

key:"compatWithMemento",value:function(e,t){var n=t.memento;return!e.anchorOfFootnotes&&!n.anchorOfFootnotes&&(n.cells.length===e.tablecells.length&&(!n.cells.some((function(t,n){if(t){var a=e.tablecells[n],o=a.cell_page?a.cell_page:a.diagCell&&a.diagCell.pages[0];return We.e.FIRST===a.merge_type&&(!o||o.rect.height!==t.packHeight)}}))&&(e.rect.height===n.lineHeight&&e.isBrokenAfter===n.isBrokenAfter)))}
