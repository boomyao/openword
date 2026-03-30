// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getWidth#3
// range: 229950..230254

key:"getWidth",value:function(e,t,n){var a=void 0;if(n.lastCard)a=n.lastCard.rect.width;else if(a=ma(t.width||0),!t.widthRule||"auto"===t.widthRule){var o=e.snippetPack;if(!o)return 0;if(e.outer.isWrapTable||1===o.lines.length){if(0===(a=o.getTextRect().width))a=ma(181)}else a=o.packCaps.width}return a}
