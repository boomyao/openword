// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: farAwayFromUpdatingPage#1
// range: 301695..302119

key:"farAwayFromUpdatingPage",value:function(e,t){if(!t.updatingPage||t.updatingPage.section!==t.sectionInfo.section)return!0;var n=this.settledPos(e,t),a=this.pendingPos(e,t);if(n==a){var o=this.primeHostAgent().packToolkit.lanePolicy,i=o.getFinalPackInHost(t.lastPage),r=o.getFirstPackInHost(t.updatingPage);if(r&&r.lines&&r.lines.length&&r.lines[0].isBrokenBefore)return!i||!i.calcBrokenInfo().brokenLines}return n+500<a}
