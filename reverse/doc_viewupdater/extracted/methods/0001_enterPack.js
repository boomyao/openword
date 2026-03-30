// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: enterPack#1
// range: 147754..148223

key:"enterPack",value:function(e,t){Tt(t.curPolicies,"onEnterPack",e,t),e.renderInfo&&this.hostAgent.markExpired(e),t.hostStatus.updatingPack=e,t.updatingLineTop=0,e.lines.length>0&&(t.updatingLineTop=t.lastLine.rect.bottom,t.updatingLineTop+=t.lastLine.border.after_width||0,t.updatingLineTop+=t.lastLine.after_space||0),t.dataStatus.locate(t.settledPos),k("[typo] enterPack: settledPos("+t.settledPos+"), lookaheadPosOfLayers("+t.hostStatus.lookaheadPosOfLayers+")")}
