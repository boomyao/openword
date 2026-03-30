// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reuseUpdatingLine#1
// range: 104053..104594

key:"reuseUpdatingLine",value:function(e,t){var n=e.lines[e.lines.length-1];if(n.hasBrokenZone||n.isMoc)return!1;if(!n.sublines){var a=this.hostAgent.packToolkit.embedPolicy,o=a.getReuseShapes(e,t,n.range);return!o.some((function(e){return!e.isWrapText||e.isAutoSize||e.renderInfo&&e.renderInfo.needRerender}))&&(t.updatingLineStatus=this.makeLineStatus(e,t),o.forEach((function(e){a.reuse(n,t.updatingLineStatus,e),a.add(n,t.updatingLineStatus,e)})),n.isUpdateRequired=!0,n.reuseInfo={},n.reuseInfo.oldTop=n.rect.top,n.reset(),!0)}return!1}
