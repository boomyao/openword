// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: create#4
// range: 227336..227720

key:"create",value:function(e,t,n,a){if(!this.mateOf(e,n))return null;var o=e.hostStatus.enterHostStatus;if(!(n.wrapMode!==at.b&&n.pos<o.lookaheadPosOfLayers)){var i=this.parent._getShapeCache(e)[n.pos],r=!1;return i?i=ha.resetShapeCard(i,n,null,a,t.line,t.viewPage,t.coorSystem):(i=ha.makeShapeCard(n,null,a,t.line,t.viewPage,t.coorSystem),r=!0),i.layoutInCell=!1,{shape:i,isNew:r}}}
