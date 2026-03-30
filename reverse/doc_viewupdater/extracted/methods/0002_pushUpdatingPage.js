// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushUpdatingPage#2
// range: 302122..302422

key:"pushUpdatingPage",value:function(e,t){var n=this.primeHostAgent(),a=n.packToolkit.lanePolicy,o=a.getFinalPackInHost(t.lastPage),i=a.getFirstPackInHost(t.updatingPage);o?i&&!n.compatWithNextPack(o,i)&&this.pendingAt(i,0):i&&i.lines&&i.lines.length&&0!=i.lines[0].range.begin&&this.pendingAt(i,0)}
