// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getHeight#1
// range: 221204..221699

key:"getHeight",value:function(e,t){var n=void 0;if(0!==e.pctSizeVertRel)switch(e.sizeVertRel){case 0:n=e.pctSizeVertRel*t.pageCoreRect.height/1e3;break;case 1:n=e.pctSizeVertRel*t.pageRect.height/1e3;break;case 2:n=e.pctSizeVertRel*t.topMargin/1e3;break;case 3:n=e.pctSizeVertRel*t.bottomMargin/1e3;break;case 4:n=e.pctSizeVertRel*t.insideVertMarginRect.height/1e3;break;case 5:n=e.pctSizeVertRel*t.outsideVertMarginRect.height/1e3;break;default:n=ga(e.sizeVert)}else n=ga(e.sizeVert);return n}
