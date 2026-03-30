// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: create#6
// range: 237847..238328

key:"create",value:function(e,t,n,a){if(!(n.wrapMode!==at.b&&n.pos<e.hostStatus.lookaheadPosOfLayers)){var o=this.notLayoutInCellPolicy.create(e,t,n,a);if(o)return o;var i=this._getShapeCache(e)[n.pos],r=!1;i?i=ha.resetShapeCard(i,n,null,a,t.line,t.viewPage,t.coorSystem):(i=ha.makeShapeCard(n,t,a,t.line,t.viewPage,t.coorSystem),r=!0);var s=this.hostAgent.pageUpdater.getTextboxUpdater();return ha.makesureTextbox(i,s,t,e.dataStatus,!r),i.updateInnerBoundary(),{shape:i,isNew:r}}}
