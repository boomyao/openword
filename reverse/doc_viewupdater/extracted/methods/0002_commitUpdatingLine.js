// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: commitUpdatingLine#2
// range: 152829..153412

key:"commitUpdatingLine",value:function(e,t){var n=t.updatingLine,a=n.rect.height,o=n.reuseInfo;n.rect.top=t.updatingLineTop,n.rect.top+=n.border.before_width||0,n.rect.top+=n.before_space||0,n.rect.top=Math.min(this.hostAgent.getUsableTopOfPack(e),n.rect.top),n.rect.bottom=n.rect.top+a,o&&o.oldTop!==n.rect.top&&n.renderInfo&&(n.renderInfo.moved=!0),delete n.reuseInfo,Tt(t.curPolicies,"commitUpdatingLine",e,t),t.updatingLine=null,t.lastLine=n,t.updatingLineTop=n.rect.bottom,t.updatingLineTop+=n.border.after_width||0,t.updatingLineTop+=n.after_space||0,t.settledPos=n.range.end}
