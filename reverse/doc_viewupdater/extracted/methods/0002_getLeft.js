// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getLeft#2
// range: 230461..230840

key:"getLeft",value:function(e,t,n){var a=void 0,o=e.frameProp;if(t.lastCard)a=t.lastCard.rect.left;else switch(o.horiAnchor){case pa.e:a=this.calcHoriPos_RelMargin(t,o,n);break;case pa.g:a=this.calcHoriPos_RelPage(t,o,n);break;case pa.b:default:a=this.calcHoriPos_RelColumn(t,o,n)}return t.isInTable()&&(a=Math.min(a,t.pageRect.right-n)),a+=this.offsetRule(e,t),a=Math.max(a,0)}
