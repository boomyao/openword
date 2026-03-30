// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getTop#2
// range: 230843..231300

key:"getTop",value:function(e,t,n){var a=void 0;if(e.lastCard)a=e.pageCoreRect.top;else{var o=t.vertRel,i=t.vertPos;e.pack&&e.pack.layoutType==S.c.CellPage&&o!=ua.g&&o!=ua.c&&(o=ua.f);var r=e.textflow.corX;switch(o){case ua.f:a=this.calcVertPos_RelPage(i,n,e);break;case ua.g:a=this.calcVertPos_RelPara(i,n,e),"B2T"===r&&(a-=n);break;case ua.d:default:a=this.calcVertPos_RelMargin(i,n,e)}}var s=e.getVisiblePageHeight()-n;return a=Math.max(Math.min(a,s),0)}
