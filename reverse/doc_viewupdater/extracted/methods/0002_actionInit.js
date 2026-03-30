// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: actionInit#2
// range: 148421..148843

key:"actionInit",value:function(e,t){if(this.hostAgent.isDataDone(e,t))return this.pushPendingLines(e,t,!0),U.d.DataDone;var n=xt(t.curPolicies,"onInitPack",e,t);if(U.c.Pass!=n)return n;if(t.dataStatus.isPapxBegin&&(n=xt(t.curPolicies,"onParaDone",e,t),U.c.Pass!=n))return n;var a=!0;return t.hostStatus.balanceStatus&&(a=!1),this.pushPendingLines(e,t,a),t.setUpdatingLinePolicy(this.selectLinePolicy(e,t)),U.d.Checkpoint}
