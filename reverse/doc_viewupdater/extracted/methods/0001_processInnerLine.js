// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: processInnerLine#1
// range: 171553..172149

key:"processInnerLine",value:function(e,t,n){var a=this.getInnerLineUpdater(t),o=this.createInnerLineStatus(t,n,a),i=this.createInnerLine(e,o),r=t.updatingZone.phoneticArg;return r&&(i.phoneticFont=this.processPhonetic(o,r,n),delete t.updatingZone.phoneticArg),this.eqHandler.initLineStatus(o),Ye.processLine(i,o),this.eqHandler.resetInitPos(t),o.updatingZone&&o.updatingZone.error||o.charPos+o.curCharRealWidth>o.textEnd?(t.updatingZone.error=!0,null):(Ye.endLine(i,o,o.dataStatus),this.eqHandler.updateRect(i),i.rect.width>o.textEnd?(t.updatingZone.error=!0,null):(e.view.attachTextLine(i),i))}
