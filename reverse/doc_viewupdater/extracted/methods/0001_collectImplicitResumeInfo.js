// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectImplicitResumeInfo#1
// range: 16903..17138

key:"collectImplicitResumeInfo",value:function(e,t){var n=e.begin;t.implicitLines=this.view.textLineRanges.mapInRange(n,n,(function(e){return e._node.line}),(function(e,t){return t._node.line.implicitLookahead&&d.b.endWithTest(e,t)}))}
