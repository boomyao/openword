// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pendingToHost#1
// range: 182618..183424

key:"pendingToHost",value:function(e,t){var n=this;k("[typo] Pending to host("+t.layoutName+") at page("+t.viewPage.layout_index+")");var a=this.pageUpdater,o=t.hostPendings,i=e.getWholePath(),r=this.getMentionedPosByScenePath(i[i.length-1]),s=!1,l=o.findIndex((function(t){if(e===t.pack)return s=!0;if(!t.pack)return!1;if(!n.compareMentionedPos){var a={thisType:n.constructor?n.constructor.name:"",hostType:t.layoutName,packType:t.pack.layoutName};return t.pack.firstLine&&(a.lineType=t.pack.firstLine.layoutName),window.collectionKmon({type:"pendingToHostError",value:a}),console.error("[pendingToHost] process error",a),!1}return n.compareMentionedPos(n.getMentionedPosByScenePath(t.pack.getScenePath()),r)<=0}));if(!s){var p=On.make(e,t,this);-1===l&&(l=o.length),o.splice(l,0,p),a.pendingToPage(p,i)}}
