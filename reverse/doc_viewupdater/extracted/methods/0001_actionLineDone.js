// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: actionLineDone#1
// range: 149562..150100

key:"actionLineDone",value:function(e,t){Tt(t.curPolicies,"onLineDone",e,t),k("[typo]    Line("+t.lastLine.layoutName+") done at "+t.settledPos);var n=U.c.Pass,a=this.isBrokenByLastLine(e,t);if(a!=U.d.Init)return n=xt(t.curPolicies,"onParaDone",e,t),U.c.Pass!=n?n:(n=xt(t.curPolicies,"onLineDoneEx",e,t),U.c.Pass!=n?n:a);if(t.dataStatus.isPapxBegin){if(n=xt(t.curPolicies,"onParaDone",e,t),U.c.Pass!=n)return n;t.setUpdatingLinePolicy(this.selectLinePolicy(e,t))}return n=xt(t.curPolicies,"onLineDoneEx",e,t),U.c.Pass!=n?n:U.d.Checkpoint}
