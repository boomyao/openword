// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onTableLineEnd#2
// range: 348195..349046

key:"onTableLineEnd",value:function(e,n){var a=this.outerAgent.packToolkit.notesPolicy;if(a&&n.rowData&&e.tablecells.forEach((function(t,o){if(t.merge_type===We.e.FIRST){var i=t.cell_page&&t.cell_page.textflow;if(i&&["T2B","B2T"].includes(i.corX)||t.diagCell){var r=n.rowData.cellDatas[o],s=r.begin,l=r.end;a.onCollectFootnotesForTransposeAndDiagonals(s,l,e)}}})),!e.isRepeatHeaderRow&&e.anchorOfFootnotes&&e.anchorOfFootnotes.length){for(var o=a.onCommitTextLineForTable(e.parent,n,e),i=e.parent;i&&i.layoutType!==S.c.MainPage;)i=i.parent||i.outer;if(o||e.rect.bottom>i.rect.height-i.footnotes.rect.height){var r=this.getInnerUpdater();e.conflicting=!0,e.tablecells.forEach((function(e){e.cell_page&&r.pendingAt(e.cell_page,0)})),r.updateHost(e,n)}}Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"onTableLineEnd",this).call(this,e,n)}
