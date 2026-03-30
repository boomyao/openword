// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: initZone#2
// range: 168883..169386

key:"initZone",value:function(e,t,n){var a=t.dataStatus,o=t.eqFieldResults;n.typoRange={pos:a.pos-e.range.pos,len:0};var i=0,r="",s=[];if(o){var l=t.eqIndex;if(o[l].charSwitch==z.q){var p=o[l].paramRanges[0].ccp-2;i=t.eqPos+o[l].paramRanges[0].cp+1,r=a.data.doc.getText(i,p),a.locate(i)}else r="",i=t.eqPos,s=o[l].params}else{var u=a.document.fields.getEqField(a.pos);u&&(t.eqPos=u.codeBegin,i=u.codeBegin,r=a.data.doc.textStream.getText(u.codeBegin,u.codeEnd-u.codeBegin))}this.eqHandler.init(a,i,r,s)}
