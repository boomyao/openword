// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getWidth#2
// range: 220711..221201

key:"getWidth",value:function(e,t){var n=void 0;if(0!==e.pctSizeHorzRel)switch(e.sizeHorzRel){case 0:n=e.pctSizeHorzRel*t.pageCoreRect.width/1e3;break;case 1:n=e.pctSizeHorzRel*t.pageRect.width/1e3;break;case 2:n=e.pctSizeHorzRel*t.leftMargin/1e3;break;case 3:n=e.pctSizeHorzRel*t.rightMargin/1e3;break;case 4:n=e.pctSizeHorzRel*t.insideHorzMarginRect.width/1e3;break;case 5:n=e.pctSizeHorzRel*t.outsideHorzMarginRect.width/1e3;break;default:n=ga(e.sizeHorz)}else n=ga(e.sizeHorz);return n}
