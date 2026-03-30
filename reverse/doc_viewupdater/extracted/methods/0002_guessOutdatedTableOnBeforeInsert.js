// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessOutdatedTableOnBeforeInsert#2
// range: 459494..460053

key:"guessOutdatedTableOnBeforeInsert",value:function(e){var t=e.begin,n=e.end,a=!1,o=null,i=null,r=null,s=this.view;return s.tableLineRanges.forEachHintInRange(t,n,(function(t){(i=t._node.line).obsoleted=x.All,d.b.calcBoundary(e,t),e.outdatedTable=!0,e.lines.push(i),r&&(e.lines.push(r),e.end=r.range.end),a=!0}),(function(e,n){if(i=n._node.line,o=i.viewPage.page,n.begin===t&&n._node.line.tablecells[0].merge_type>1)return!0;if(n.end===t&&o.lines[o.lines.length-1]===i){var a=s.layout_pages[i.viewPage.layout_index+1];return a&&(r=a.page.lines[0]),!0}})),a}
