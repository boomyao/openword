// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: composeProcess#1
// range: 166647..167052

key:"composeProcess",value:function(e,t){var n=this;if(!this.error){var a=this.parent.glyphGroupInfos.find((function(e){return e.zone===n&&e.zone.typoRange.pos==n.typoRange.pos}));if(a){var o=this.label==z.q?this.parent.baseline-this.line.baseline:0,i={x:a.x,y:t.y+o};this.label&&this.label==z.q?(this.line.isUpdateRequired=!0,this.line.composeProcess(e,i)):this.label&&this.switch.calcOrigin(this,e,i)}}}
