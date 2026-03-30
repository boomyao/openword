// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: create#8
// range: 434628..435050

key:"create",value:function(e,t,n,a){var o=this._getShapeCache(e)[n.pos],i=!1,r=this.updaterFactory.getShapeCardFactory();o?r.resetShapeCard(o,n,t,a,t.line,t.viewPage,t.coorSystem):(o=r.makeShapeCard(n,t,a,t.line,t.viewPage,t.coorSystem),i=!0);var s=this.hostAgent.pageUpdater.getTextboxUpdater();return r.makesureTextbox(o,s,t,e.dataStatus,!i),o.updateInnerBoundary(),r.scaleIntoPage(o,t.relRect.width),{shape:o,isNew:i}}
